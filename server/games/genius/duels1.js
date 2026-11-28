/* The Genius — card, bidding and betting duels */
const { assert, log, shuffle, range, rint, pick } = require('../../util');
const { startBetting, betAction } = require('../betting');
const GM = (season, type, day) => ({ season, meta: { show: 'genius', type, day } });
const T = (s, now, sec) => s.timer ? now + sec * 1000 : null;
const timerOpt = (def = 45) => ({ key: 'timer', label: 'Decision timer', default: def, choices: [{ value: 0, label: 'None' }, { value: 30, label: '30s' }, { value: 45, label: '45s' }, { value: 90, label: '90s' }] });
const end = (s, msg) => { s.over = true; s.phase = 'over'; s.deadline = null; s.result = msg; log(s, msg); };

/* ---------- heads-up poker frame (Indian Poker, Indian Hold'em, Double-sided Poker) ---------- */
function headsUp(cfg) {
  return {
    id: cfg.id, name: cfg.name, ...cfg.where, min: 2, max: 2, secret: true,
    options: [timerOpt(45), { key: 'chips', label: 'Starting chips', default: cfg.chips || 30, choices: [{ value: 20, label: '20' }, { value: 30, label: '30' }, { value: 50, label: '50' }] }],
    active: s => s.phase === 'bet' ? [s.hand.toAct] : s.phase === 'side' ? [0, 1].filter(i => s.hand.side[i] === null) : [],
    setup({ names, options, now }) {
      const s = { n: 2, names, chips: Array(2).fill(Number(options.chips) || cfg.chips || 30), timer: Number(options.timer) || 0, handNo: 0, carry: 0, first: rint(0, 1), deck: [], last: null, phase: 'between', deadline: now + 1500, over: false, result: '', log: [] };
      return s;
    },
    action(s, seat, a, now) {
      const h = s.hand; assert(h, 'Wait for the next hand');
      if (s.phase === 'side') { assert(h.side[seat] === null, 'Locked'); cfg.side(s, seat, a); if (h.side.every(x => x !== null)) huShow(s, now); return; }
      assert(s.phase === 'bet' && h.toAct === seat, 'Not your turn');
      const r = betAction(s, s.chips, h, seat, a, s.names);
      if (a.type === 'fold' && cfg.foldPenalty) { const pen = cfg.foldPenalty(s, seat); if (pen) { const p = Math.min(pen, s.chips[seat]); s.chips[seat] -= p; s.chips[1 - seat] += p; log(s, `${s.names[seat]} folded a strong hand and pays a ${p}-chip penalty.`); } }
      if (r.alive.length <= 1) return huAward(s, r.alive, 'fold', now);
      if (!r.done) { s.deadline = T(s, now, 45); return; }
      if (cfg.side) { s.phase = 'side'; s.deadline = T(s, now, 30); return; }
      huShow(s, now);
    },
    tick(s, now) {
      if (s.over || !s.deadline || now < s.deadline) return false;
      if (s.phase === 'between') { huDeal(s, now); return true; }
      if (s.phase === 'side') { [0, 1].forEach(i => { if (s.hand.side[i] === null) cfg.side(s, i, { side: 'a' }); }); huShow(s, now); return true; }
      const h = s.hand; this.action(s, h.toAct, { type: h.committed[h.toAct] === h.bet ? 'check' : 'fold' }, now); return true;
    },
    view(s, seat) {
      const h = s.hand;
      return { phase: s.phase, chips: s.chips, handNo: s.handNo, carry: s.carry, deadline: s.deadline, last: s.last,
        hand: h ? { pot: h.pot, bet: h.bet, cap: h.cap, committed: h.committed, toAct: h.toAct, board: h.board || [], side: h.side ? h.side.map(x => x !== null) : null } : null,
        seen: h && seat >= 0 ? cfg.seen(s, seat) : null, over: s.over, result: s.result, log: s.log.slice(-30) };
    },
  };
  function huDeal(s, now) {
    if (s.chips.some(c => c <= 0)) return end(s, `${s.names[s.chips[0] > 0 ? 0 : 1]} wins — the other player is out of chips.`);
    s.handNo++;
    const h = { pot: s.carry, committed: [0, 0], folded: [false, false], dealt: [true, true], first: (s.first + s.handNo) % 2, side: cfg.side ? [null, null] : null };
    s.carry = 0;
    cfg.deal(s, h);
    [0, 1].forEach(i => { s.chips[i] -= 1; h.committed[i] = 1; h.pot += 1; });
    h.cap = Math.min(s.chips[0], s.chips[1]) + 1; h.bet = 1;
    s.hand = h; s.phase = 'bet'; startBetting(2, h); s.deadline = T(s, now, 45);
    log(s, `Hand ${s.handNo}: ante 1.`);
  }
  function huShow(s, now) {
    const h = s.hand, w = cfg.compare(s);
    s.last = cfg.reveal(s);
    if (w === null) { s.carry = h.pot; log(s, `Tie — the pot of ${h.pot} carries over.`); s.last.winner = null; }
    else { s.chips[w] += h.pot + (h.bonus && h.bonus[w] ? Math.min(h.bonus[w], s.chips[1 - w]) : 0); if (h.bonus && h.bonus[w]) s.chips[1 - w] -= Math.min(h.bonus[w], s.chips[1 - w]); log(s, `${s.names[w]} wins the pot of ${h.pot}.`); s.last.winner = w; }
    s.hand = null; s.phase = 'between'; s.deadline = now + 6000;
  }
  function huAward(s, alive, why, now) { const h = s.hand; s.chips[alive[0]] += h.pot; s.last = { fold: true, winner: alive[0] }; log(s, `${s.names[alive[0]]} takes ${h.pot} (fold).`); s.hand = null; s.phase = 'between'; s.deadline = now + 4000; }
}
function draw(s, make) { if (!s.deck.length) s.deck = shuffle(make()); return s.deck.pop(); }
const indianPoker = headsUp({
  id: 'indian-poker', name: 'Indian Poker', where: GM(1, 'Death match', 6), chips: 30,
  deal(s, h) { h.cards = [draw(s, () => range(20).map(i => i % 10 + 1)), draw(s, () => range(20).map(i => i % 10 + 1))]; },
  seen: (s, seat) => ({ opp: s.hand.cards[1 - seat] }),
  foldPenalty: (s, seat) => s.hand.cards[seat] === 10 ? 10 : 0,
  compare: s => s.hand.cards[0] === s.hand.cards[1] ? null : s.hand.cards[0] > s.hand.cards[1] ? 0 : 1,
  reveal: s => ({ cards: s.hand.cards }),
});
const IH_RANK = ['High card', 'Pair', 'Straight', 'Three of a kind'];
function ihEval(c, board) { const v = [c, ...board].sort((a, b) => a - b); if (v[0] === v[2]) return [3, v[0]]; if (v[1] - v[0] === 1 && v[2] - v[1] === 1) return [2, v[2]]; if (v[0] === v[1] || v[1] === v[2]) return [1, v[1], v[0] === v[1] ? v[2] : v[0]]; return [0, v[2], v[1], v[0]]; }
const cmpA = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0); } return 0; };
const indianHoldem = headsUp({
  id: 'indian-holdem', name: "Indian Hold'em", where: GM(2, 'Death match', 7), chips: 20,
  deal(s, h) { const mk = () => range(40).map(i => i % 10 + 1); h.cards = [draw(s, mk), draw(s, mk)]; h.board = [draw(s, mk), draw(s, mk)]; },
  seen: (s, seat) => ({ opp: s.hand.cards[1 - seat], oppHand: IH_RANK[ihEval(s.hand.cards[1 - seat], s.hand.board)[0]] }),
  foldPenalty: (s, seat) => ihEval(s.hand.cards[seat], s.hand.board)[0] >= 2 ? 10 : 0,
  compare: s => { const c = cmpA(ihEval(s.hand.cards[0], s.hand.board), ihEval(s.hand.cards[1], s.hand.board)); return c === 0 ? null : c > 0 ? 0 : 1; },
  reveal: s => ({ cards: s.hand.cards, board: s.hand.board, hands: s.hand.cards.map(c => IH_RANK[ihEval(c, s.hand.board)[0]]) }),
});
const doubleSided = headsUp({
  id: 'double-sided-poker', name: 'Double-sided Poker', where: GM(3, 'Death match', 4), chips: 40,
  deal(s, h) { h.cards = [0, 1].map(() => { const a = rint(0, 24) * 2 + (Math.random() < .5 ? 1 : 0); let b; do b = rint(0, 49); while (b % 2 === a % 2); return { a: Math.min(a, 49), b }; }); h.bonus = [0, 0]; },
  seen: (s, seat) => ({ mine: s.hand.cards[seat], opp: { shown: s.hand.cards[1 - seat].a } }),
  side(s, seat, a) { const sd = a.side === 'both' ? 'both' : a.side === 'b' ? 'b' : 'a'; s.hand.side[seat] = sd; },
  compare(s) {
    const h = s.hand, val = (i, which) => which === 'b' ? h.cards[i].b : h.cards[i].a;
    const res = [0, 1].map(i => h.side[i]);
    for (const i of [0, 1]) if (res[i] === 'both') { const o = 1 - i, ov = res[o] === 'both' ? Math.max(h.cards[o].a, h.cards[o].b) : val(o, res[o]); if (h.cards[i].a > ov && h.cards[i].b > ov) { h.pot *= 2; h.bonus[i] = 10; return i; } return o; }
    const x = val(0, res[0]), y = val(1, res[1]); return x === y ? null : x > y ? 0 : 1;
  },
  reveal: s => ({ cards: s.hand.cards, sides: s.hand.side }),
});
doubleSided.adapted = true;

/* ---------- Black and White (S2 death match) ---------- */
const blackAndWhite = {
  id: 'black-and-white', name: 'Black and White', ...GM(2, 'Death match', 9), min: 2, max: 2, secret: true,
  options: [timerOpt(45)],
  active: s => s.phase === 'lead' ? [s.leader] : s.phase === 'follow' ? [1 - s.leader] : [],
  setup({ names, options, now }) { const s = { names, n: 2, timer: Number(options.timer) || 0, hands: [range(9), range(9)], pts: [0, 0], round: 0, leader: rint(0, 1), hist: [], over: false, result: '', log: [] }; bwRound(s, now); return s; },
  action(s, seat, a, now) {
    const t = Number(a.tile); assert(s.hands[seat].includes(t), 'Play one of your tiles');
    if (s.phase === 'lead') { assert(seat === s.leader, 'Not your lead'); s.lead = t; s.hands[seat] = s.hands[seat].filter(x => x !== t); s.phase = 'follow'; s.deadline = T(s, now, 45); return; }
    assert(s.phase === 'follow' && seat !== s.leader, 'Not your turn');
    s.hands[seat] = s.hands[seat].filter(x => x !== t);
    const L = s.leader, w = s.lead > t ? L : t > s.lead ? seat : null;
    if (w !== null) { s.pts[w]++; s.leader = w; }
    s.hist.push({ round: s.round, leader: L, colors: [s.lead % 2 ? 'white' : 'black', t % 2 ? 'white' : 'black'], winner: w });
    log(s, `Round ${s.round}: ${s.names[L]} ${s.lead % 2 ? '⚪' : '⚫'} vs ${s.names[seat]} ${t % 2 ? '⚪' : '⚫'} — ${w === null ? 'tie' : s.names[w] + ' scores'}.`);
    bwRound(s, now);
  },
  tick(s, now) { if (s.over || !s.deadline || now < s.deadline) return false; const seat = s.phase === 'lead' ? s.leader : 1 - s.leader; this.action(s, seat, { tile: Math.min(...s.hands[seat]) }, now); return true; },
  view(s, seat) { return { phase: s.phase, round: s.round, leader: s.leader, pts: s.pts, myHand: seat >= 0 ? s.hands[seat] : null, oppLeft: seat >= 0 ? s.hands[1 - seat].map(x => x % 2 ? 'white' : 'black').sort() : null, leadColor: s.phase === 'follow' ? (s.lead % 2 ? 'white' : 'black') : null, hist: s.hist, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function bwRound(s, now) {
  const left = s.hands[0].length;
  if (left === 0) { if (s.pts[0] === s.pts[1]) { s.hands = [range(9), range(9)]; log(s, 'Level after 9 rounds — overtime with fresh tiles.'); } else return end(s, `${s.names[s.pts[0] > s.pts[1] ? 0 : 1]} wins Black and White ${Math.max(...s.pts)}–${Math.min(...s.pts)}.`); }
  if (Math.max(...s.pts) > Math.min(...s.pts) + s.hands[0].length) return end(s, `${s.names[s.pts[0] > s.pts[1] ? 0 : 1]} wins Black and White ${Math.max(...s.pts)}–${Math.min(...s.pts)}.`);
  s.round++; s.phase = 'lead'; s.deadline = T(s, now, 45);
}

/* ---------- Black and White II (S3) ---------- */
const lamp = p => p >= 80 ? 5 : p >= 60 ? 4 : p >= 40 ? 3 : p >= 20 ? 2 : 1;
const blackAndWhite2 = {
  id: 'black-and-white-2', name: 'Black and White II', ...GM(3, 'Death match', 1), min: 2, max: 2, secret: true,
  options: [timerOpt(45)],
  active: s => s.phase === 'lead' ? [s.leader] : s.phase === 'follow' ? [1 - s.leader] : [],
  setup({ names, options, now }) { const s = { names, n: 2, timer: Number(options.timer) || 0, pts: [99, 99], wins: [0, 0], round: 0, maxRounds: 9, leader: rint(0, 1), hist: [], over: false, result: '', log: [] }; s.round = 1; s.phase = 'lead'; s.deadline = T(s, now, 45); return s; },
  action(s, seat, a, now) {
    const b = Number(a.bid); assert(Number.isInteger(b) && b >= 0 && b <= s.pts[seat], `Bid 0–${s.pts[seat]}`);
    if (s.phase === 'lead') { assert(seat === s.leader, 'Not your lead'); s.lead = b; s.pts[seat] -= b; s.phase = 'follow'; s.deadline = T(s, now, 45); return; }
    assert(s.phase === 'follow' && seat !== s.leader, 'Not your turn');
    s.pts[seat] -= b; const L = s.leader, w = s.lead > b ? L : b > s.lead ? seat : null;
    if (w !== null) { s.wins[w]++; s.leader = w; }
    s.hist.push({ round: s.round, leader: L, colors: [s.lead >= 10 ? 'white' : 'black', b >= 10 ? 'white' : 'black'], winner: w });
    log(s, `Round ${s.round}: ${w === null ? 'tie' : s.names[w] + ' wins'} (${s.wins[0]}–${s.wins[1]}).`);
    if (s.wins.some(x => x >= 5)) return end(s, `${s.names[s.wins[0] >= 5 ? 0 : 1]} wins Black and White II!`);
    if (s.round >= s.maxRounds) { if (s.wins[0] !== s.wins[1]) return end(s, `${s.names[s.wins[0] > s.wins[1] ? 0 : 1]} wins ${Math.max(...s.wins)}–${Math.min(...s.wins)}.`); s.pts = [33, 33]; s.maxRounds += 3; log(s, 'Level — 3 overtime rounds with 33 points each.'); }
    s.round++; s.phase = 'lead'; s.deadline = T(s, now, 45);
  },
  tick(s, now) { if (s.over || !s.deadline || now < s.deadline) return false; const seat = s.phase === 'lead' ? s.leader : 1 - s.leader; this.action(s, seat, { bid: 0 }, now); return true; },
  view(s, seat) { return { phase: s.phase, round: s.round, leader: s.leader, wins: s.wins, myPts: seat >= 0 ? s.pts[seat] : null, lamps: s.pts.map(lamp), leadColor: s.phase === 'follow' ? (s.lead >= 10 ? 'white' : 'black') : null, hist: s.hist, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};

/* ---------- Betting Black and White (S3 final death match) ---------- */
const bettingBW = {
  id: 'betting-black-and-white', name: 'Betting Black and White', ...GM(3, 'Death match', 11), min: 2, max: 2, secret: true,
  options: [],
  active: s => s.phase === 'arrange' ? [0, 1].filter(i => !s.plan[i]) : s.phase === 'match' ? [s.lower] : [],
  setup({ names, now }) { return { names, n: 2, plan: [null, null], chips: [0, 0], idx: 0, phase: 'arrange', deadline: now + 300000, hist: [], over: false, result: '', log: ['Order your ten tiles and spread 30 chips across them.'] }; },
  action(s, seat, a, now) {
    if (s.phase === 'arrange') {
      assert(!s.plan[seat], 'Locked'); const order = (a.order || []).map(Number), bets = (a.bets || []).map(Number);
      assert(order.length === 10 && new Set(order).size === 10 && order.every(x => x >= 0 && x <= 9), 'Order all ten tiles 0–9');
      assert(bets.length === 10 && bets.every(x => Number.isInteger(x) && x >= 1) && bets.reduce((t, x) => t + x, 0) === 30, 'Spread exactly 30 chips, at least 1 per tile');
      s.plan[seat] = { order, bets }; if (s.plan[0] && s.plan[1]) bbwNext(s, now); return;
    }
    assert(s.phase === 'match' && seat === s.lower, 'Not your decision');
    const o = 1 - seat, need = s.plan[o].bets[s.idx] - s.plan[seat].bets[s.idx];
    if (a.type === 'fold') { s.chips[o] += s.plan[seat].bets[s.idx] + s.plan[o].bets[s.idx]; s.hist.push({ i: s.idx, fold: seat }); log(s, `Pair ${s.idx + 1}: ${s.names[seat]} folds.`); s.idx++; return bbwNext(s, now); }
    const from = Number(a.from); // -1 = chips already won, else index of a later tile
    if (from === -1) { assert(s.chips[seat] >= need, 'Not enough won chips'); s.chips[seat] -= need; }
    else { assert(from > s.idx && from < 10 && s.plan[seat].bets[from] - 1 >= need, 'Take chips from a later tile (leave at least 1)'); s.plan[seat].bets[from] -= need; }
    s.plan[seat].bets[s.idx] += need; bbwResolve(s, now);
  },
  tick(s, now) { if (s.over || now < s.deadline) return false; if (s.phase === 'arrange') { [0, 1].forEach(i => { if (!s.plan[i]) s.plan[i] = { order: shuffle(range(10)), bets: Array(10).fill(3) }; }); bbwNext(s, now); return true; } if (s.phase === 'match') { this.action(s, s.lower, { type: 'fold' }, now); return true; } return false; },
  view(s, seat) { const me = seat >= 0 ? s.plan[seat] : null; return { phase: s.phase, idx: s.idx, chips: s.chips, myPlan: me, oppBet: s.plan[1 - seat] && s.phase !== 'arrange' ? s.plan[1 - seat].bets[s.idx] : null, oppColor: s.plan[1 - seat] && s.phase !== 'arrange' && s.idx < 10 ? (s.plan[1 - seat].order[s.idx] % 2 ? 'white' : 'black') : null, lower: s.lower, done: s.plan.map(Boolean), hist: s.hist, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function bbwNext(s, now) {
  if (s.idx >= 10) return end(s, s.chips[0] === s.chips[1] ? 'A perfect tie!' : `${s.names[s.chips[0] > s.chips[1] ? 0 : 1]} wins with ${Math.max(...s.chips)} chips.`);
  const b0 = s.plan[0].bets[s.idx], b1 = s.plan[1].bets[s.idx];
  if (b0 === b1) return bbwResolve(s, now);
  s.lower = b0 < b1 ? 0 : 1; s.phase = 'match'; s.deadline = now + 60000;
}
function bbwResolve(s, now) {
  const t0 = s.plan[0].order[s.idx], t1 = s.plan[1].order[s.idx], pot = s.plan[0].bets[s.idx] + s.plan[1].bets[s.idx];
  const w = t0 > t1 ? 0 : t1 > t0 ? 1 : null;
  if (w === null) { s.chips[0] += s.plan[0].bets[s.idx]; s.chips[1] += s.plan[1].bets[s.idx]; } else s.chips[w] += pot;
  s.hist.push({ i: s.idx, tiles: [t0, t1], winner: w, pot }); log(s, `Pair ${s.idx + 1}: ${t0} vs ${t1} — ${w === null ? 'tie' : s.names[w] + ' takes ' + pot}.`);
  s.idx++; s.phase = 'match'; bbwNext(s, now);
}

/* ---------- Winning Streak (S1) ---------- */
const BEATS = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
const winningStreak = {
  id: 'winning-streak', name: 'Winning Streak', ...GM(1, 'Death match', 1), min: 1, max: 6,
  options: [{ key: 'tries', label: 'Attempts each', default: 2, choices: [1, 2, 3].map(v => ({ value: v, label: String(v) })) }],
  active: s => s.phase === 'play' ? [s.order[s.turn]] : [],
  setup({ n, names, options }) { return { n, names, tries: Number(options.tries) || 2, order: shuffle(range(n)), turn: 0, attempt: Array(n).fill(0), cur: Array(n).fill(0), best: Array(n).fill(0), phase: 'play', last: null, over: false, result: '', log: ['Beat the machine at rock-paper-scissors as many times in a row as you can.'] }; },
  action(s, seat, a) {
    assert(s.order[s.turn] === seat, 'Not your turn'); assert(BEATS[a.hand], 'Rock, paper or scissors');
    const m = pick(Object.keys(BEATS)); const res = BEATS[a.hand] === m ? 'win' : BEATS[m] === a.hand ? 'lose' : 'draw';
    s.last = { seat, hand: a.hand, machine: m, res };
    if (res === 'win') { s.cur[seat]++; s.best[seat] = Math.max(s.best[seat], s.cur[seat]); }
    if (res === 'lose') { log(s, `${s.names[seat]}'s streak ends at ${s.cur[seat]}.`); s.cur[seat] = 0; s.attempt[seat]++; if (s.attempt[seat] >= s.tries) { s.turn++; if (s.turn >= s.n) { const top = Math.max(...s.best); const w = range(s.n).filter(i => s.best[i] === top); end(s, `${w.map(i => s.names[i]).join(' & ')} win${w.length > 1 ? '' : 's'} with a streak of ${top}.`); } } }
  },
  view(s) { return { order: s.order, turn: s.turn, cur: s.cur, best: s.best, attempt: s.attempt, tries: s.tries, last: s.last, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};

/* ---------- Betting Rock-Paper-Scissors (S3/S4) ---------- */
const REWARD = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4];
const bettingRps = {
  id: 'betting-rps', name: 'Betting Rock-Paper-Scissors', ...GM(3, 'Death match', 2), min: 2, max: 2, secret: true,
  options: [],
  active: s => s.phase === 'choose' ? [s.leader] : s.phase === 'play' ? [0, 1].filter(i => s.sub[i] === null) : [],
  setup({ names, now }) { const s = { names, n: 2, chips: [10, 10], round: 0, leader: rint(0, 1), hist: [], over: false, result: '', log: [] }; brRound(s, now); return s; },
  action(s, seat, a, now) {
    if (s.phase === 'choose') { assert(seat === s.leader, 'The leader chooses'); s.duelist = a.role === 'bet' ? 1 - seat : seat; s.phase = 'play'; s.sub = [null, null]; log(s, `${s.names[s.duelist]} will duel; ${s.names[1 - s.duelist]} bets.`); return; }
    assert(s.phase === 'play' && s.sub[seat] === null, 'Locked');
    if (seat === s.duelist) { assert(BEATS[a.hand], 'Pick a hand'); s.sub[seat] = { hand: a.hand }; }
    else { const st = Number(a.stake); assert(['win', 'lose', 'draw'].includes(a.call) && Number.isInteger(st) && st >= 0 && st <= s.chips[seat], 'Call win/lose/draw and stake chips'); s.sub[seat] = { call: a.call, stake: st }; }
    if (s.sub.every(Boolean)) {
      const d = s.duelist, b = 1 - d, crowd = pick(Object.keys(BEATS)), hand = s.sub[d].hand;
      const res = BEATS[hand] === crowd ? 'win' : BEATS[crowd] === hand ? 'lose' : 'draw', rew = REWARD[s.round - 1];
      if (res === 'win') s.chips[d] += rew; if (res === 'lose') s.chips[d] = Math.max(0, s.chips[d] - rew);
      const bet = s.sub[b]; let gain = -bet.stake; if (bet.call === res) gain = bet.stake * (res === 'draw' ? 2 : 1); s.chips[b] = Math.max(0, s.chips[b] + gain);
      s.hist.push({ round: s.round, d, hand, crowd, res, call: bet.call, stake: bet.stake, gain, rew });
      log(s, `Round ${s.round}: ${s.names[d]} ${hand} vs the crowd's ${crowd} — ${res}. ${s.names[b]} called ${bet.call} (${gain >= 0 ? '+' : ''}${gain}).`);
      s.leader = s.chips[0] === s.chips[1] ? 1 - s.leader : (s.chips[0] < s.chips[1] ? 0 : 1);
      brRound(s, now);
    }
  },
  view(s, seat) { return { phase: s.phase, round: s.round, chips: s.chips, leader: s.leader, duelist: s.duelist, reward: REWARD[Math.max(0, s.round - 1)], subDone: s.sub ? s.sub.map(Boolean) : [], hist: s.hist, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function brRound(s, now) { if (s.round >= 11) return end(s, s.chips[0] === s.chips[1] ? 'Level on chips — a draw.' : `${s.names[s.chips[0] > s.chips[1] ? 0 : 1]} wins with ${Math.max(...s.chips)} chips.`); s.round++; s.phase = 'choose'; s.sub = null; }

/* ---------- Sun, Moon, Star (S2, adapted) ---------- */
const SYMS = ['sun', 'moon', 'star'];
const sunMoonStar = {
  id: 'sun-moon-star', name: 'Sun, Moon, Star', ...GM(2, 'Death match', 2), min: 2, max: 2, secret: true,
  options: [],
  active: s => s.phase === 'bet' ? [0, 1].filter(i => s.sub[i] === null) : [],
  setup({ names, now }) { const s = { names, n: 2, chips: [4, 4], round: 0, hist: [], over: false, result: '', log: ['Ten hidden players each hide a symbol. Guess the most common one.'] }; smsRound(s, now); return s; },
  action(s, seat, a, now) {
    assert(s.phase === 'bet' && s.sub[seat] === null, 'Locked');
    const st = Number(a.stake), max = Math.max(1, Math.floor(s.chips[1 - seat] / 2));
    assert(SYMS.includes(a.sym) && Number.isInteger(st) && st >= 1 && st <= Math.min(max, s.chips[seat]), `Pick a symbol and stake 1–${Math.min(max, s.chips[seat])}`);
    s.sub[seat] = { sym: a.sym, stake: st };
    if (s.sub.every(Boolean)) {
      const tally = { sun: 0, moon: 0, star: 0 }; s.cups.forEach(c => tally[c]++);
      const top = Math.max(...Object.values(tally)); const winners = SYMS.filter(k => tally[k] === top);
      [0, 1].forEach(i => { const ok = winners.includes(s.sub[i].sym); const d = ok ? s.sub[i].stake * 2 : -s.sub[i].stake; s.chips[i] = Math.max(0, s.chips[i] + d); s.chips[1 - i] = Math.max(0, s.chips[1 - i] - (ok ? s.sub[i].stake : 0)); });
      s.hist.push({ round: s.round, tally, picks: s.sub.map(x => x.sym), stakes: s.sub.map(x => x.stake) });
      log(s, `Round ${s.round}: ☀ ${tally.sun} · ☾ ${tally.moon} · ★ ${tally.star}.`);
      if (s.chips.some(c => c <= 0) || s.round >= 10) return end(s, s.chips[0] === s.chips[1] ? 'A draw.' : `${s.names[s.chips[0] > s.chips[1] ? 0 : 1]} wins with ${Math.max(...s.chips)} chips.`);
      smsRound(s, now);
    }
  },
  view(s, seat) { return { phase: s.phase, round: s.round, chips: s.chips, hint: s.hint, subDone: s.sub.map(Boolean), hist: s.hist, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function smsRound(s) { s.round++; s.sub = [null, null]; const bias = pick(SYMS); s.cups = range(10).map(() => Math.random() < .45 ? bias : pick(SYMS)); const peek = shuffle(range(10)).slice(0, 3); s.hint = peek.map(i => s.cups[i]); s.phase = 'bet'; }
sunMoonStar.adapted = true;

module.exports = [indianPoker, indianHoldem, doubleSided, blackAndWhite, blackAndWhite2, bettingBW, winningStreak, bettingRps, sunMoonStar];
module.exports._ihEval = ihEval;
