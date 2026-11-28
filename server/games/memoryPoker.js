const { assert, log, shuffle, range, deck52, evalPoker5, POKER_NAMES, cmpArr } = require('../util');

module.exports = {
  id: 'memory-poker', name: 'Memory Poker', season: 3, min: 1, max: 16,
  options: [
    { key: 'deals', label: 'Deals', default: 3, choices: [1, 3, 5, 7].map(v => ({ value: v, label: String(v) })) },
    { key: 'memo', label: 'Memorise time', default: 20, choices: [10, 20, 30, 45].map(v => ({ value: v, label: v + 's' })) },
  ],
  setup({ n, names, options, now }) {
    const s = {
      n, names, deals: Number(options.deals) || 3, memoMs: (Number(options.memo) || 20) * 1000, deal: 0, points: Array(n).fill(0),
      over: false, result: '', log: [], extra: 0,
    };
    startDeal(s, now);
    return s;
  },
  action(s, seat, a, now) {
    if (a.type === 'ready') {
      assert(s.phase === 'memo', 'Not now');
      s.ready[seat] = true;
      if (s.ready.every(Boolean)) toPick(s, now);
      return;
    }
    if (a.type === 'pick') {
      assert(s.phase === 'pick', 'Not picking now');
      assert(!s.picks[seat], 'Your pick is locked');
      const p = (a.picks || []).map(Number);
      assert(p.length === 2 && p[0] !== p[1] && p.every(x => x >= 0 && x < 16), 'Choose two different face-down cards');
      s.picks[seat] = p;
      if (s.picks.every(Boolean)) reveal(s, now);
      return;
    }
    throw new Error('Unknown action');
  },
  tick(s, now) {
    if (!s.deadline || now < s.deadline || s.over) return false;
    if (s.phase === 'memo') { toPick(s, now); return true; }
    if (s.phase === 'pick') { reveal(s, now); return true; }
    if (s.phase === 'reveal') { next(s, now); return true; }
    return false;
  },
  view(s, seat) {
    const show = s.phase === 'memo' || s.phase === 'reveal' || s.over;
    return {
      deal: s.deal, deals: s.deals, extra: s.extra, phase: s.phase, deadline: s.deadline, points: s.points,
      grid: show ? s.grid : null, community: s.phase === 'memo' ? null : s.community, ready: s.ready,
      myPicks: seat >= 0 ? s.picks[seat] : null, pickDone: s.picks.map(Boolean),
      results: s.phase === 'reveal' || s.over ? s.results : null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};

function startDeal(s, now) {
  s.deal++;
  const d = shuffle(deck52());
  s.grid = d.slice(0, 16); s.community = d.slice(16, 19);
  s.picks = Array(s.n).fill(null); s.ready = Array(s.n).fill(false); s.results = null;
  s.phase = 'memo'; s.deadline = now + s.memoMs;
  log(s, s.deal > s.deals ? `Tie-break deal ${s.deal - s.deals}` : `Deal ${s.deal} of ${s.deals}: memorise the sixteen cards!`);
}
function toPick(s, now) { s.phase = 'pick'; s.deadline = now + 30000; }
function reveal(s, now) {
  const res = range(s.n).map(i => {
    if (!s.picks[i]) return { seat: i, none: true };
    const hand = [...s.community, ...s.picks[i].map(p => s.grid[p])];
    const sc = evalPoker5(hand);
    return { seat: i, picks: s.picks[i], score: sc, name: POKER_NAMES[sc[0]] };
  });
  const valid = res.filter(r => !r.none).sort((a, b) => cmpArr(b.score, a.score));
  let winner = null;
  if (valid.length) {
    const top = valid.filter(r => cmpArr(r.score, valid[0].score) === 0);
    if (top.length === 1 && s.n > 1) { winner = top[0].seat; s.points[winner]++; }
    if (s.n === 1) { winner = 0; s.points[0] += valid[0].score[0]; }
  }
  s.results = { hands: res.map(r => ({ seat: r.seat, picks: r.picks || null, name: r.none ? 'No pick' : r.name })), winner };
  log(s, winner !== null ? (s.n === 1 ? `You made ${res[0].name} (+${valid[0].score[0]}).` : `${s.names[winner]} wins the deal with ${res[winner].name}!`) : 'The deal is a draw.');
  s.phase = 'reveal'; s.deadline = now + 10000;
}
function next(s, now) {
  if (s.deal >= s.deals) {
    const best = Math.max(...s.points);
    const top = range(s.n).filter(i => s.points[i] === best);
    if (top.length > 1 && s.extra < 5) { s.extra++; return startDeal(s, now); }
    s.over = true; s.phase = 'over'; s.deadline = null;
    s.result = top.length === 1 ? `${s.names[top[0]]} wins Memory Poker with ${best} point${best === 1 ? '' : 's'}!` : 'The match is a draw.';
    log(s, s.result);
    return;
  }
  startDeal(s, now);
}
