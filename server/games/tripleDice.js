const { assert, log, shuffle, range, rint, cmpArr } = require('../util');

const PREDS = { zero: 'ZERO (exactly 0)', min: 'MIN (above 0, below 7)', more: 'MORE (7 to 10)', max: 'MAX (above 10)' };
const POINTS = { 2: [6, 0], 3: [6, 3, 0], 4: [6, 3, 1, 0], 5: [6, 3, 1, 0, 0], 6: [6, 3, 1, 0, 0, 0] };

function setRank(vals) {
  const v = [...vals].sort((a, b) => b - a);
  if (v[0] === v[1] && v[1] === v[2]) return { type: 3, name: `Triple ${v[0]}`, score: [3, v[0]] };
  if (v[0] - v[1] === 1 && v[1] - v[2] === 1) return { type: 2, name: `Straight ${v[2]}-${v[0]}`, score: [2, v[0]] };
  if (v[0] === v[1]) return { type: 1, name: `Double ${v[0]}`, score: [1, v[0], v[2]] };
  if (v[1] === v[2]) return { type: 1, name: `Double ${v[1]}`, score: [1, v[1], v[0]] };
  return { type: 0, name: `Single ${v.join('-')}`, score: [0, ...v] };
}
function predOk(p, pts) {
  if (p === 'zero') return pts === 0;
  if (p === 'min') return pts > 0 && pts < 7;
  if (p === 'more') return pts >= 7 && pts <= 10;
  if (p === 'max') return pts > 10;
  return false;
}

module.exports = {
  id: 'triple-dice', name: 'Triple Dice', season: 2, min: 2, max: 6,
  options: [
    { key: 'rounds', label: 'Rounds', default: 4, choices: [2, 3, 4].map(v => ({ value: v, label: String(v) })) },
    { key: 'timer', label: 'Decision timer', default: 45, choices: [{ value: 0, label: 'None' }, { value: 30, label: '30s' }, { value: 45, label: '45s' }, { value: 90, label: '90s' }] },
  ],
  setup({ n, names, options, now }) {
    const s = {
      n, names, seats: shuffle(range(n)), rounds: Number(options.rounds) || 4, round: 0, total: Array(n).fill(0),
      timer: Number(options.timer) || 0, leader: null, phase: 'predict', deadline: null, over: false, result: '', log: [], roundLog: [],
    };
    s.leader = s.seats[0];
    log(s, `Seat order: ${s.seats.map(i => names[i]).join(' → ')}`);
    startRound(s, now);
    return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'predict') {
      assert(a.type === 'predict' && PREDS[a.pred], 'Choose a prediction card');
      assert(!s.pred[seat], 'Prediction locked');
      s.pred[seat] = a.pred;
      if (s.pred.every(Boolean)) startTrick(s, now);
      return;
    }
    if (s.phase === 'commit') {
      assert(s.order[s.turn] === seat, 'Not your turn');
      const ids = (a.dice || []).map(Number);
      assert(ids.length === 3 && new Set(ids).size === 3, 'Commit exactly three dice');
      const hand = s.dice[seat];
      assert(ids.every(id => hand.some(d => d.id === id && !d.used)), 'Pick dice you still hold');
      commit(s, seat, ids, now);
      return;
    }
    throw new Error('Wait…');
  },
  tick(s, now) {
    if (!s.deadline || now < s.deadline || s.over) return false;
    if (s.phase === 'predict') {
      s.pred = s.pred.map(p => p || 'none');
      startTrick(s, now); return true;
    }
    if (s.phase === 'commit') {
      const seat = s.order[s.turn];
      const free = s.dice[seat].filter(d => !d.used).sort((a, b) => (a.color === 'w' ? 0 : 1) - (b.color === 'w' ? 0 : 1) || a.v - b.v);
      log(s, `${s.names[seat]} ran out of time — lowest dice committed.`);
      commit(s, seat, free.slice(0, 3).map(d => d.id), now); return true;
    }
    if (s.phase === 'trickResult') { afterTrick(s, now); return true; }
    if (s.phase === 'roundResult') { if (s.round >= s.rounds) finish(s); else startRound(s, now); return true; }
    return false;
  },
  view(s, seat) {
    const revealPriv = s.phase === 'trickResult' || s.phase === 'roundResult' || s.over;
    return {
      n: s.n, round: s.round, rounds: s.rounds, trick: s.trick, phase: s.phase, seats: s.seats, total: s.total, roundPts: s.roundPts,
      deadline: s.deadline, preds: PREDS, myPred: seat >= 0 ? s.pred[seat] : null, predDone: s.pred.map(Boolean),
      allPreds: s.phase === 'roundResult' || s.over ? s.pred : null,
      dice: s.dice.map((h, i) => h.map(d => ({ id: d.id, color: d.color, used: d.used, v: (d.color === 'w' || i === seat || (revealPriv && d.used) || s.over) ? d.v : null }))),
      order: s.order, turn: s.turn, leader: s.leader,
      commits: s.commits.map((c, i) => c && c.map(d => ({ color: d.color, v: d.color === 'w' || revealPriv || i === seat || s.commits.every(Boolean) ? d.v : null }))),
      roundSummary: s.phase === 'roundResult' || s.over ? s.roundSummary : null,
      trickResult: s.trickResult, roundLog: s.roundLog, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};

function startRound(s, now) {
  s.round++;
  s.trick = 0;
  s.pred = Array(s.n).fill(null);
  s.roundPts = Array(s.n).fill(0);
  s.roundLog = [];
  let id = 0;
  s.dice = range(s.n).map(() => [
    ...range(9).map(() => ({ id: id++, color: 'w', v: rint(1, 6), used: false })),
    { id: id++, color: 'r', v: rint(1, 6), used: false }, { id: id++, color: 'b', v: rint(1, 6), used: false },
  ]);
  s.commits = Array(s.n).fill(null);
  s.order = []; s.turn = 0; s.trickResult = null;
  s.phase = 'predict';
  s.deadline = s.timer ? now + s.timer * 1000 * 1.5 : null;
  log(s, `Round ${s.round}: dice rolled. Make your secret prediction.`);
}
function startTrick(s, now) {
  s.trick++;
  const k = s.seats.indexOf(s.leader);
  s.order = range(s.n).map(j => s.seats[(k + j) % s.n]);
  s.turn = 0; s.commits = Array(s.n).fill(null); s.trickResult = null;
  s.phase = 'commit';
  s.deadline = s.timer ? now + s.timer * 1000 : null;
}
function commit(s, seat, ids, now) {
  const ds = ids.map(id => s.dice[seat].find(d => d.id === id));
  ds.forEach(d => d.used = true);
  s.commits[seat] = ds;
  s.turn++;
  if (s.turn < s.n) { s.deadline = s.timer ? now + s.timer * 1000 : null; return; }
  // score the trick
  const sets = range(s.n).map(i => ({ seat: i, ...setRank(s.commits[i].map(d => d.v)) }));
  const sorted = [...sets].sort((a, b) => cmpArr(b.score, a.score));
  const table = POINTS[s.n];
  let pos = 0;
  const awarded = Array(s.n).fill(0);
  while (pos < sorted.length) {
    let end = pos;
    while (end + 1 < sorted.length && cmpArr(sorted[end + 1].score, sorted[pos].score) === 0) end++;
    const share = table.slice(pos, end + 1).reduce((t, x) => t + x, 0) / (end - pos + 1);
    for (let j = pos; j <= end; j++) awarded[sorted[j].seat] = share;
    pos = end + 1;
  }
  awarded.forEach((p, i) => s.roundPts[i] += p);
  const best = sorted.filter(x => cmpArr(x.score, sorted[0].score) === 0).map(x => x.seat);
  let lead = best[0];
  if (best.length > 1) {
    best.sort((a, b) => (s.total[b] + s.roundPts[b]) - (s.total[a] + s.roundPts[a]) || s.order.indexOf(a) - s.order.indexOf(b));
    lead = best[0];
  }
  s.leader = lead;
  s.trickResult = { sets: sets.map(x => ({ seat: x.seat, name: x.name, pts: awarded[x.seat], dice: s.commits[x.seat].map(d => ({ color: d.color, v: d.v })) })), leader: lead };
  s.roundLog.push({ trick: s.trick, ...s.trickResult });
  log(s, `Trick ${s.trick}: ${sorted.map(x => `${s.names[x.seat]} ${x.name} (+${fmt(awarded[x.seat])})`).join(', ')}.`);
  s.phase = 'trickResult';
  s.deadline = now + 6000;
}
function afterTrick(s, now) {
  if (s.trick < 3) return startTrick(s, now);
  // end of round
  const lines = [];
  range(s.n).forEach(i => {
    const p = s.pred[i], pts = s.roundPts[i];
    let gain = pts;
    if (p === 'zero' && pts === 0) gain = 40;
    else if (p !== 'zero' && predOk(p, pts)) gain = pts * 2;
    s.total[i] += gain;
    lines.push(`${s.names[i]}: ${fmt(pts)} trick pts, ${p === 'none' ? 'no card' : p.toUpperCase()} ${predOk(p, pts) ? '✓' : '✗'} → +${fmt(gain)}`);
  });
  log(s, `Round ${s.round} scores — ${lines.join('; ')}`);
  s.roundSummary = lines;
  s.phase = 'roundResult';
  s.deadline = now + 9000;
}
function finish(s) {
  s.over = true; s.phase = 'over'; s.deadline = null;
  const best = Math.max(...s.total);
  const w = range(s.n).filter(i => s.total[i] === best);
  s.result = `${w.map(i => s.names[i]).join(' & ')} win${w.length === 1 ? 's' : ''} with ${fmt(best)} points!`;
  log(s, s.result);
}
function fmt(x) { return Number.isInteger(x) ? String(x) : x.toFixed(2).replace(/0+$/, ''); }
