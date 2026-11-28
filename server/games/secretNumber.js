const { assert, log, shuffle, range } = require('../util');

const TICKETS = ['plus', 'mul', 'div', 'zero'];
const TNAME = { plus: 'Plus', mul: 'Multiply', div: 'Divide', zero: 'Zero' };

function zeroCount(a, b) {
  const lo = Math.min(a, b), hi = Math.max(a, b);
  let z = 0;
  for (let x = lo + 1; x < hi; x++) z += String(x).split('').filter(ch => ch === '0').length;
  return z;
}
function ticketResult(t, a, b) {
  if (t === 'plus') { const s = a + b; return s <= 20 ? '3–20' : s >= 180 ? '180–199' : String(s); }
  if (t === 'mul') return `last digit ${(a * b) % 10}`;
  if (t === 'div') return String(Math.floor(Math.max(a, b) / Math.min(a, b)));
  return `${zeroCount(a, b)} zero${zeroCount(a, b) === 1 ? '' : 's'}`;
}
function piecesFor(points) {
  if (points >= 16) return 3;
  if (points >= 11) return 2;
  if (points >= 6) return 1;
  if (points === 5) return 0;
  if (points >= 0) return -1;
  return -2;
}

function score(s, now) {
  const n = s.n;
  s.points = Array(n).fill(0);
  s.breakdown = range(n).map(() => []);
  for (let i = 0; i < n; i++) {
    let allRight = true;
    for (let j = 0; j < n; j++) {
      const g = s.guesses[i][j];
      const right = g === s.nums[j];
      if (!right) allRight = false;
      if (g === null || g === undefined) continue;
      if (i === j) s.points[i] += right ? 5 : -5;
      else s.points[i] += right ? 1 : -1;
    }
    if (allRight) { s.points[i] += 5; s.breakdown[i].push('+5 perfect sheet'); }
  }
  for (let j = 0; j < n; j++) {
    const leaks = range(n).filter(i => i !== j && s.guesses[i][j] === s.nums[j]).length;
    s.points[j] -= leaks;
    if (leaks) s.breakdown[j].push(`−${leaks} (others found your number)`);
  }
  s.delta = s.points.map(piecesFor);
  if (n > 1) {
    const low = Math.min(...s.points);
    const lows = range(n).filter(i => s.points[i] === low);
    if (lows.length === n) s.delta = s.delta.map(d => d - 1);
    else s.delta[shuffle(lows)[0]] -= 3;
  }
  s.pieces = s.pieces.map((p, i) => p + s.delta[i]);
  const order = range(n).sort((a, b) => s.pieces[b] - s.pieces[a] || s.points[b] - s.points[a]);
  s.ranking = order;
  s.prison = n >= 5 ? order.slice(-2) : n >= 3 ? order.slice(-1) : [];
  s.phase = 'over'; s.over = true;
  s.result = `${s.names[order[0]]} finishes first with ${s.pieces[order[0]]} pieces.` + (s.prison.length ? ` To prison: ${s.prison.map(i => s.names[i]).join(', ')}.` : '');
  log(s, s.result);
}

module.exports = {
  id: 'secret-number', name: 'Secret Number', season: 1, min: 2, max: 11,
  options: [
    { key: 'contact', label: 'Contact time', default: 10, choices: [5, 10, 20, 30, 60].map(v => ({ value: v, label: v + ' min' })) },
  ],
  setup({ n, names, options, now }) {
    const pool = shuffle(range(100).map(i => i + 1));
    return {
      n, names, nums: pool.slice(0, n), pieces: Array(n).fill(3),
      tickets: range(n).map(() => ({ plus: 1, mul: 1, div: 1, zero: 1 })),
      requests: [], reqId: 1, notes: range(n).map(() => []), done: Array(n).fill(false),
      guesses: range(n).map(() => Array(n).fill(null)), submitted: Array(n).fill(false),
      phase: 'contact', deadline: now + (Number(options.contact) || 10) * 60000,
      over: false, result: '', log: ['Contact phase begins. Nobody knows any number — not even their own.'],
    };
  },
  action(s, seat, a, now) {
    if (a.type === 'guess') {
      assert(s.phase === 'guess' || s.phase === 'contact', 'Too late');
      const g = Array.isArray(a.guesses) ? a.guesses : [];
      s.guesses[seat] = range(s.n).map(j => {
        const v = g[j];
        if (v === null || v === undefined || v === '') return null;
        const x = Number(v);
        return Number.isInteger(x) && x >= 1 && x <= 100 ? x : null;
      });
      if (a.final) {
        assert(s.phase === 'guess', 'Submit your sheet in the guessing phase');
        s.submitted[seat] = true;
        if (s.submitted.every(Boolean)) score(s, now);
      }
      return;
    }
    assert(s.phase === 'contact', 'The contact phase is over');
    if (a.type === 'buy') {
      assert(s.pieces[seat] >= 1, 'You need a piece to buy a ticket set');
      s.pieces[seat]--;
      TICKETS.forEach(t => s.tickets[seat][t]++);
      log(s, `${s.names[seat]} bought an extra ticket set.`);
      return;
    }
    if (a.type === 'request') {
      const to = Number(a.to);
      assert(TICKETS.includes(a.ticket), 'Pick a ticket');
      assert(to >= 0 && to < s.n && to !== seat, 'Pick another player');
      assert(s.tickets[seat][a.ticket] > 0, `You have no ${TNAME[a.ticket]} ticket left`);
      assert(!s.requests.some(r => r.from === seat && r.to === to), 'You already have a pending request with that player');
      s.requests.push({ id: s.reqId++, from: seat, to, ticket: a.ticket, t: now });
      return;
    }
    if (a.type === 'cancel') {
      s.requests = s.requests.filter(r => !(r.id === a.id && r.from === seat));
      return;
    }
    if (a.type === 'respond') {
      const r = s.requests.find(x => x.id === a.id && x.to === seat);
      assert(r, 'Request no longer exists');
      s.requests = s.requests.filter(x => x !== r);
      if (!a.accept) { s.notes[r.from].push({ with: seat, ticket: r.ticket, text: 'declined', t: now }); return; }
      assert(s.tickets[seat][r.ticket] > 0, `You have no ${TNAME[r.ticket]} ticket to match`);
      assert(s.tickets[r.from][r.ticket] > 0, 'They no longer have that ticket');
      s.tickets[seat][r.ticket]--; s.tickets[r.from][r.ticket]--;
      const res = ticketResult(r.ticket, s.nums[seat], s.nums[r.from]);
      s.notes[seat].push({ with: r.from, ticket: r.ticket, text: res, t: now });
      s.notes[r.from].push({ with: seat, ticket: r.ticket, text: res, t: now });
      log(s, `${s.names[r.from]} and ${s.names[seat]} entered a contact room.`);
      return;
    }
    if (a.type === 'done') {
      s.done[seat] = !s.done[seat];
      if (s.done.every(Boolean)) { s.phase = 'guess'; s.deadline = now + 180000; s.requests = []; log(s, 'Everyone is done. Fill in your guessing sheet!'); }
      return;
    }
    throw new Error('Unknown action');
  },
  tick(s, now) {
    if (now < s.deadline) {
      const before = s.requests.length;
      s.requests = s.requests.filter(r => now - r.t < 120000);
      return before !== s.requests.length;
    }
    if (s.phase === 'contact') { s.phase = 'guess'; s.deadline = now + 180000; s.requests = []; log(s, 'Contact time is over. Fill in your guessing sheet!'); return true; }
    if (s.phase === 'guess') { score(s, now); return true; }
    return false;
  },
  view(s, seat, now) {
    const over = s.over;
    return {
      phase: s.phase, deadline: s.deadline, n: s.n, tnames: TNAME, tickets: seat >= 0 ? s.tickets[seat] : null,
      pieces: s.pieces, done: s.done, submitted: s.submitted,
      incoming: s.requests.filter(r => r.to === seat), outgoing: s.requests.filter(r => r.from === seat),
      notes: seat >= 0 ? s.notes[seat] : [], myGuesses: seat >= 0 ? s.guesses[seat] : null,
      nums: over ? s.nums : null, allGuesses: over ? s.guesses : null, points: over ? s.points : null,
      delta: over ? s.delta : null, ranking: over ? s.ranking : null, prison: over ? s.prison : null,
      over, result: s.result, log: s.log.slice(-30),
    };
  },
};
