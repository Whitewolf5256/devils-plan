const { assert, log, shuffle, range } = require('../util');

const ALL = [1, 2, 3, 4, 5, 6, 7, 8];

module.exports = {
  id: 'remove-one', name: 'Remove One', season: 2, min: 2, max: 7,
  options: [
    { key: 'timer', label: 'Decision timer', default: 45, choices: [{ value: 0, label: 'None' }, { value: 30, label: '30s' }, { value: 45, label: '45s' }, { value: 90, label: '90s' }] },
  ],
  setup({ n, names, options, now }) {
    const s = {
      n, names, active: range(n), safe: [], eliminated: null, points: Array(n).fill(0), tokens: Array(n).fill(0),
      lastWin: Array(n).fill(0), lots: shuffle(range(n)), round: 0, total: n > 3 ? 3 * (n - 3) + 6 : 6,
      discarded: range(n).map(() => []), sitting: Array(n).fill(null), placed: Array(n).fill(null), kept: Array(n).fill(null),
      phase: 'place', timer: Number(options.timer) || 0, deadline: null, history: [], settlements: [],
      over: false, result: '', log: [],
    };
    log(s, `${s.total} rounds. Lowest unique kept card wins each round.`);
    startRound(s, now);
    return s;
  },
  action(s, seat, a, now) {
    assert(s.active.includes(seat), 'You are safe — enjoy the show');
    if (s.phase === 'place') {
      assert(a.type === 'place', 'Place two cards');
      assert(!s.placed[seat], 'Already placed');
      const L = Number(a.left), R = Number(a.right), av = avail(s, seat);
      assert(L !== R && av.includes(L) && av.includes(R), 'Choose two different available cards');
      s.placed[seat] = [L, R];
      if (s.active.every(i => s.placed[i])) toChoose(s, now);
      return;
    }
    if (s.phase === 'choose') {
      assert(a.type === 'keep', 'Choose which card to keep');
      assert(s.kept[seat] === null, 'Already chosen');
      const k = Number(a.card);
      assert(s.placed[seat].includes(k), 'Keep one of your two cards');
      s.kept[seat] = k;
      if (s.active.every(i => s.kept[i] !== null)) resolve(s, now);
      return;
    }
    throw new Error('Wait for the next round');
  },
  tick(s, now) {
    if (!s.deadline || now < s.deadline || s.over) return false;
    if (s.phase === 'place') {
      s.active.forEach(i => { if (!s.placed[i]) { const av = avail(s, i).sort((a, b) => a - b); s.placed[i] = [av[0], av[1]]; s.autoKeep = s.autoKeep || {}; s.autoKeep[i] = true; } });
      toChoose(s, now); return true;
    }
    if (s.phase === 'choose') {
      s.active.forEach(i => { if (s.kept[i] === null) s.kept[i] = s.placed[i][0]; });
      resolve(s, now); return true;
    }
    if (s.phase === 'result') { afterRound(s, now); return true; }
    return false;
  },
  view(s, seat) {
    const showPairs = s.phase !== 'place';
    return {
      n: s.n, round: s.round, total: s.total, phase: s.phase, active: s.active, safe: s.safe, eliminated: s.eliminated,
      points: s.points, tokens: s.tokens, deadline: s.deadline,
      avail: seat >= 0 ? avail(s, seat) : [], forced: seat >= 0 && s.active.includes(seat) && avail(s, seat).length === 2,
      discarded: s.discarded, sitting: s.sitting,
      placedDone: s.placed.map(Boolean), keptDone: s.kept.map(k => k !== null),
      placed: showPairs ? s.placed : s.placed.map((p, i) => i === seat ? p : null),
      myKept: seat >= 0 ? s.kept[seat] : null,
      kept: s.phase === 'result' || s.over ? s.kept : null,
      history: s.history.slice(-8), settlements: s.settlements, nextSettle: nextSettle(s),
      over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};

function avail(s, i) { return ALL.filter(c => !s.discarded[i].includes(c) && s.sitting[i] !== c); }
function nextSettle(s) {
  if (s.active.length <= 3) return s.total;
  return Math.ceil((s.round || 1) / 3) * 3;
}
function startRound(s, now) {
  s.round++;
  if ((s.round - 1) % 6 === 0 && s.round > 1) {
    s.discarded = range(s.n).map(() => []); s.sitting = Array(s.n).fill(null);
    log(s, 'All eight cards return to every hand.');
  }
  s.placed = Array(s.n).fill(null); s.kept = Array(s.n).fill(null); s.autoKeep = {};
  s.phase = 'place';
  s.deadline = s.timer ? now + s.timer * 1000 : null;
  // forced placements
  s.active.forEach(i => { const av = avail(s, i); if (av.length === 2) s.placed[i] = av.sort((a, b) => a - b); });
  if (s.active.every(i => s.placed[i])) toChoose(s, now);
}
function toChoose(s, now) {
  s.phase = 'choose';
  s.deadline = s.timer ? now + Math.max(20, s.timer * 0.66) * 1000 : null;
}
function resolve(s, now) {
  const counts = {};
  s.active.forEach(i => counts[s.kept[i]] = (counts[s.kept[i]] || 0) + 1);
  const uniques = Object.keys(counts).filter(k => counts[k] === 1).map(Number).sort((a, b) => a - b);
  let winner = null;
  if (uniques.length) {
    winner = s.active.find(i => s.kept[i] === uniques[0]);
    s.points[winner] += uniques[0]; s.tokens[winner] += 1; s.lastWin[winner] = s.round;
    log(s, `Round ${s.round}: ${s.names[winner]} wins with ${uniques[0]} (+${uniques[0]} points, +1 token).`);
  } else log(s, `Round ${s.round}: every number was shared — no winner.`);
  s.history.push({ round: s.round, kept: s.active.map(i => [i, s.kept[i]]), winner });
  s.active.forEach(i => {
    const [L, R] = s.placed[i];
    const k = s.kept[i], w = k === L ? R : L;
    s.discarded[i].push(k);
    s.sitting[i] = w;
  });
  s.phase = 'result';
  s.deadline = now + 6000;
}
function rankSeats(s, seats) {
  return [...seats].sort((a, b) => s.points[b] - s.points[a] || s.tokens[b] - s.tokens[a] || s.lastWin[b] - s.lastWin[a] || s.lots.indexOf(a) - s.lots.indexOf(b));
}
function afterRound(s, now) {
  const r = s.round;
  if (r === s.total) {
    s.active.forEach(i => s.points[i] += s.tokens[i]);
    const rank = rankSeats(s, s.active);
    s.settlements.push({ round: r, rank, points: rank.map(i => s.points[i]) });
    s.safe.push(...rank.slice(0, Math.max(1, rank.length - 1)));
    s.eliminated = rank.length > 1 ? rank[rank.length - 1] : null;
    s.over = true; s.phase = 'over'; s.deadline = null;
    s.result = `${s.names[rank[0]]} takes the prize!` + (s.eliminated !== null ? ` ${s.names[s.eliminated]} is eliminated.` : '');
    log(s, s.result);
    return;
  }
  if (r % 3 === 0 && s.active.length > 3) {
    s.active.forEach(i => s.points[i] += s.tokens[i]);
    const rank = rankSeats(s, s.active);
    s.settlements.push({ round: r, rank, points: rank.map(i => s.points[i]) });
    const leader = rank[0];
    s.safe.push(leader);
    s.active = s.active.filter(i => i !== leader);
    log(s, `Settlement after round ${r}: ${s.names[leader]} leads with ${s.points[leader]} and is SAFE.`);
    s.active.forEach(i => s.points[i] = 0);
    s.points[leader] = s.points[leader];
  }
  startRound(s, now);
}
