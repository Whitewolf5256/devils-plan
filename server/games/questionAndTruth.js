const { assert, log, shuffle, range } = require('../util');

const SUITS = ['♠', '♥', '♦', '♣'];
const RN = [null, 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const isLetter = r => r === 1 || r >= 11;
const cardName = c => RN[c.r] + SUITS[c.s];

function randomRow() {
  const deck = [];
  for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) deck.push({ r, s });
  const row = shuffle(deck).slice(0, 8);
  for (let s = 0; s < 4; s++) {
    const idx = row.map((c, i) => c.s === s ? i : -1).filter(i => i >= 0);
    const ranks = idx.map(i => row[i].r).sort((a, b) => a - b);
    idx.forEach((i, k) => row[i] = { r: ranks[k], s });
  }
  return row;
}
function validRow(row) {
  if (!Array.isArray(row) || row.length !== 8) return 'Choose exactly 8 cards';
  const seen = new Set();
  for (const c of row) {
    if (!c || !Number.isInteger(c.r) || c.r < 1 || c.r > 13 || !Number.isInteger(c.s) || c.s < 0 || c.s > 3) return 'Bad card';
    const k = c.r + ':' + c.s;
    if (seen.has(k)) return 'Each card can only be used once';
    seen.add(k);
  }
  for (let s = 0; s < 4; s++) {
    const rs = row.filter(c => c.s === s).map(c => c.r);
    for (let i = 1; i < rs.length; i++) if (rs[i] <= rs[i - 1]) return `${SUITS[s]} cards must increase from left to right`;
  }
  return null;
}
const positions = (row, pred) => row.map((c, i) => pred(c, i) ? i + 1 : 0).filter(Boolean);
function answer(row, q) {
  switch (q.kind) {
    case 'sum3': {
      const p = (q.pos || []).map(Number);
      assert(p.length === 3 && new Set(p).size === 3 && p.every(x => x >= 1 && x <= 8), 'Choose three different positions');
      return { q: `Sum of positions ${p.join(', ')}`, a: String(p.reduce((t, x) => t + row[x - 1].r, 0)) };
    }
    case 'sumSuit': { const s = Number(q.suit); assert(s >= 0 && s < 4, 'Pick a suit'); return { q: `Sum of ${SUITS[s]} cards`, a: String(row.filter(c => c.s === s).reduce((t, c) => t + c.r, 0)) }; }
    case 'sumLetter': return { q: 'Sum of letter cards (A J Q K)', a: String(row.filter(c => isLetter(c.r)).reduce((t, c) => t + c.r, 0)) };
    case 'sumNumber': return { q: 'Sum of number cards (2–10)', a: String(row.filter(c => !isLetter(c.r)).reduce((t, c) => t + c.r, 0)) };
    case 'countLetter': return { q: 'How many letter cards', a: String(row.filter(c => isLetter(c.r)).length) };
    case 'countNumber': return { q: 'How many number cards', a: String(row.filter(c => !isLetter(c.r)).length) };
    case 'countRank': { const r = Number(q.rank); assert(r >= 1 && r <= 13, 'Pick a rank'); return { q: `How many ${RN[r]}s`, a: String(row.filter(c => c.r === r).length) }; }
    case 'posSuit': { const s = Number(q.suit); assert(s >= 0 && s < 4, 'Pick a suit'); return { q: `Positions of ${SUITS[s]} cards`, a: positions(row, c => c.s === s).join(', ') || 'none' }; }
    case 'posPair': return { q: 'Positions of cards sharing a rank with another card', a: positions(row, (c, i) => row.some((d, j) => j !== i && d.r === c.r)).join(', ') || 'none' };
    case 'posNeighbor': return { q: 'Positions of cards exactly one rank from another card', a: positions(row, (c, i) => row.some((d, j) => j !== i && Math.abs(d.r - c.r) === 1)).join(', ') || 'none' };
    case 'posHigh': { const m = Math.max(...row.map(c => c.r)); return { q: 'Position(s) of the highest card', a: positions(row, c => c.r === m).join(', ') }; }
    case 'posLow': { const m = Math.min(...row.map(c => c.r)); return { q: 'Position(s) of the lowest card', a: positions(row, c => c.r === m).join(', ') }; }
  }
  throw new Error('Unknown question');
}

module.exports = {
  id: 'question-and-truth', name: 'Question and Truth', season: 2, min: 2, max: 2,
  options: [
    { key: 'timer', label: 'Decision timer', default: 60, choices: [{ value: 0, label: 'None' }, { value: 60, label: '60s' }, { value: 120, label: '120s' }] },
  ],
  setup({ names, options, now }) {
    const timer = Number(options.timer) || 0;
    return {
      names, rows: [null, null], tokens: [10, 10], round: 0, phase: 'setup', bids: [null, null], winner: null,
      qa: [], timer, deadline: timer ? now + 240000 : null, over: false, result: '', lastBid: null,
      log: ['Lay out your secret row of 8 cards. Same-suit cards must increase left to right.'],
    };
  },
  action(s, seat, a, now) {
    if (s.phase === 'setup') {
      assert(!s.rows[seat], 'Your row is locked in');
      const row = a.type === 'random' ? randomRow() : (a.row || []).map(c => ({ r: Number(c.r), s: Number(c.s) }));
      const err = validRow(row);
      assert(!err, err);
      s.rows[seat] = row;
      log(s, `${s.names[seat]} has locked in a row.`);
      if (s.rows[0] && s.rows[1]) startRound(s, now);
      return;
    }
    if (s.phase === 'bid') {
      assert(a.type === 'bid', 'Place your bid');
      assert(s.bids[seat] === null, 'Bid already placed');
      const b = Number(a.amount);
      assert(Number.isInteger(b) && b >= 0 && b <= s.tokens[seat], `Bid 0–${s.tokens[seat]}`);
      s.bids[seat] = b;
      if (s.bids[0] !== null && s.bids[1] !== null) resolveBids(s, now);
      return;
    }
    if (s.phase === 'act') {
      assert(seat === s.winner, 'Your opponent won this action');
      const opp = s.rows[1 - seat];
      if (a.type === 'declare') {
        const ranks = (a.ranks || []).map(Number);
        assert(ranks.length === 8 && ranks.every(r => r >= 1 && r <= 13), 'Name a rank for all 8 positions');
        const ok = ranks.every((r, i) => opp[i].r === r);
        s.qa.push({ round: s.round, by: seat, q: `DECLARES ${ranks.map(r => RN[r]).join(' ')}`, a: ok ? 'CORRECT' : 'wrong' });
        log(s, `${s.names[seat]} declares… ${ok ? 'CORRECT!' : 'wrong.'}`);
        if (ok) { s.over = true; s.phase = 'over'; s.deadline = null; s.result = `${s.names[seat]} reads the truth and wins!`; log(s, s.result); return; }
      } else if (a.type === 'ask') {
        const res = answer(opp, a.q || {});
        s.qa.push({ round: s.round, by: seat, q: res.q, a: res.a });
        log(s, `${s.names[seat]} asks: ${res.q} → ${res.a}`);
      } else throw new Error('Ask or declare');
      startRound(s, now);
      return;
    }
    throw new Error('Not now');
  },
  tick(s, now) {
    if (!s.deadline || now < s.deadline || s.over) return false;
    if (s.phase === 'setup') {
      [0, 1].forEach(i => { if (!s.rows[i]) { s.rows[i] = randomRow(); log(s, `${s.names[i]} was dealt a random row.`); } });
      startRound(s, now); return true;
    }
    if (s.phase === 'bid') { [0, 1].forEach(i => { if (s.bids[i] === null) s.bids[i] = 0; }); resolveBids(s, now); return true; }
    if (s.phase === 'act') { log(s, `${s.names[s.winner]} let the action expire.`); startRound(s, now); return true; }
    return false;
  },
  view(s, seat) {
    const opp = 1 - seat;
    return {
      phase: s.phase, round: s.round, myRow: seat >= 0 ? s.rows[seat] : null, rowLocked: seat >= 0 ? !!s.rows[seat] : false,
      oppLocked: seat >= 0 ? !!s.rows[opp] : false, myTokens: seat >= 0 ? s.tokens[seat] : null,
      warn: [0, 1].map(i => s.tokens[i] < 5), myBid: seat >= 0 ? s.bids[seat] : null, bidDone: s.bids.map(b => b !== null),
      winner: s.winner, lastBid: s.lastBid, qa: s.qa, deadline: s.deadline, suits: SUITS, rn: RN,
      rows: s.over || seat < 0 && s.over ? s.rows : null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};

function startRound(s, now) {
  s.round++;
  if (s.round > 60) { s.over = true; s.phase = 'over'; s.deadline = null; s.result = 'Draw — 60 rounds without a correct declaration'; log(s, s.result); return; }
  if (s.round >= 2) s.tokens = s.tokens.map(t => t + 2);
  s.bids = [null, null]; s.phase = 'bid'; s.winner = null;
  s.deadline = s.timer ? now + s.timer * 1000 : null;
}
function resolveBids(s, now) {
  const [a, b] = s.bids;
  s.tokens[0] -= a; s.tokens[1] -= b;
  if (a === b) {
    s.lastBid = { round: s.round, winner: null };
    log(s, `Round ${s.round}: equal bids — no one acts.`);
    return startRound(s, now);
  }
  s.winner = a > b ? 0 : 1;
  s.lastBid = { round: s.round, winner: s.winner };
  log(s, `Round ${s.round}: ${s.names[s.winner]} wins the bid.`);
  s.phase = 'act';
  s.deadline = s.timer ? now + s.timer * 1000 * 1.5 : null;
}
