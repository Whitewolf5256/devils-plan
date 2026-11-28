const { assert, log, shuffle, range, rint, pick } = require('../../util');
const { startBetting, betAction, splitPot, seatsFrom } = require('../betting');

/* =============== Equation Traffic Light (S3 final) =============== */
const ETL_SYMS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+', '-', '×', '÷', '=', '^'];
const isDigit = c => c >= '0' && c <= '9';
function tokenize(str) {
  const t = []; let num = '';
  for (const c of str) { if (isDigit(c)) num += c; else { if (num) t.push(num); num = ''; t.push(c); } }
  if (num) t.push(num);
  return t;
}
function evalExpr(tokens) {
  // tokens alternate number, op, number...
  let nums = [], ops = [];
  for (let i = 0; i < tokens.length; i++) (i % 2 ? ops : nums).push(i % 2 ? tokens[i] : Number(tokens[i]));
  const reduce = set => {
    for (let i = 0; i < ops.length;) {
      if (set.includes(ops[i])) {
        const a = nums[i], b = nums[i + 1], o = ops[i];
        if (o === '÷' && b === 0) throw new Error('div0');
        const v = o === '^' ? Math.pow(a, b) : o === '×' ? a * b : o === '÷' ? a / b : o === '+' ? a + b : a - b;
        nums.splice(i, 2, v); ops.splice(i, 1);
      } else i++;
    }
  };
  reduce(['^']); reduce(['×', '÷']); reduce(['+', '-']);
  return nums[0];
}
function validFormula(f) {
  if (typeof f !== 'string' || [...f].length !== 9) return 'The formula must fill exactly 9 cells';
  const cs = [...f];
  if (cs.some(c => !ETL_SYMS.includes(c))) return 'Unknown symbol';
  if (cs.filter(c => c === '=').length !== 1) return 'Use exactly one equals sign';
  if (!isDigit(cs[0]) || !isDigit(cs[8])) return 'The formula must start and end with a digit';
  for (let i = 1; i < 9; i++) if (!isDigit(cs[i]) && !isDigit(cs[i - 1])) return 'Two symbols cannot be next to each other';
  const t = tokenize(f);
  if (t.some(x => isDigit(x[0]) && x.length > 1 && x[0] === '0')) return 'A number cannot start with 0';
  const eq = t.indexOf('=');
  try {
    const L = evalExpr(t.slice(0, eq)), R = evalExpr(t.slice(eq + 1));
    if (!isFinite(L) || !isFinite(R) || Math.abs(L - R) > 1e-9) return 'The formula is not true';
  } catch { return 'Division by zero'; }
  return null;
}
function randomFormula() {
  const ops = ['+', '-', '×', '÷', '^', '+', '-', '×'];
  for (let t = 0; t < 20000; t++) {
    const parts = []; let len = 0;
    const terms = rint(2, 3);
    for (let k = 0; k < terms; k++) { const nd = Math.random() < .7 ? 1 : 2; const n = nd === 1 ? rint(0, 9) : rint(10, 99); parts.push(String(n)); if (k < terms - 1) parts.push(pick(ops)); }
    const left = parts.join('');
    const rLen = 9 - [...left].length - 1;
    if (rLen < 1 || rLen > 3) continue;
    let v; try { v = evalExpr(tokenize(left)); } catch { continue; }
    if (!Number.isInteger(v) || v < 0 || String(v).length !== rLen) continue;
    const f = left + '=' + v;
    if (!validFormula(f)) return f;
  }
  return '12+3×4=24';
}
function lights(guess, secret) {
  const g = [...guess], s = [...secret], res = Array(9).fill('r');
  const left = {};
  s.forEach((c, i) => { if (g[i] === c) res[i] = 'g'; else left[c] = (left[c] || 0) + 1; });
  g.forEach((c, i) => { if (res[i] !== 'g' && left[c] > 0) { res[i] = 'y'; left[c]--; } });
  return res.join('');
}
const equationTrafficLight = {
  id: 'equation-traffic-light', name: 'Equation Traffic Light', season: 3, meta: { day: 7, type: 'Final' }, min: 2, max: 2, secret: true,
  options: [{ key: 'timer', label: 'Guess timer', default: 120, choices: [{ value: 0, label: 'None' }, { value: 60, label: '60s' }, { value: 120, label: '120s' }, { value: 180, label: '180s' }] }],
  active: s => s.phase === 'write' ? [0, 1].filter(i => !s.secret[i]) : s.phase === 'guess' ? [0, 1].filter(i => !s.guess[i]) : [],
  setup({ names, options, now }) {
    const timer = Number(options.timer) || 0;
    return { names, secret: [null, null], guess: [null, null], history: [], idle: 0, turn: 0, phase: 'write', timer, deadline: timer ? now + 240000 : null, over: false, result: '', log: ['Write a true 9-cell formula in secret.'] };
  },
  action(s, seat, a, now) {
    const f = String(a.formula || '').replace(/\*/g, '×').replace(/\//g, '÷');
    if (s.phase === 'write') {
      assert(a.type === 'write' && !s.secret[seat], 'Formula locked');
      const err = validFormula(f); assert(!err, err);
      s.secret[seat] = f;
      if (s.secret[0] && s.secret[1]) etlNext(s, now);
      return;
    }
    assert(s.phase === 'guess' && a.type === 'guess', 'Not now');
    assert(!s.guess[seat], 'Guess locked');
    assert([...f].length === 9 && [...f].every(c => ETL_SYMS.includes(c)), 'Fill all 9 cells');
    s.guess[seat] = f;
    if (s.guess[0] && s.guess[1]) etlResolve(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'write') { [0, 1].forEach(i => { if (!s.secret[i]) { s.secret[i] = randomFormula(); log(s, `${s.names[i]} was given a random formula.`); } }); etlNext(s, now); return true; }
    if (s.phase === 'guess') { etlResolve(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return {
      phase: s.phase, turn: s.turn, mySecret: seat >= 0 ? s.secret[seat] : null, written: s.secret.map(Boolean), guessed: s.guess.map(Boolean),
      history: s.history, deadline: s.deadline, syms: ETL_SYMS, secrets: s.over ? s.secret : null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
equationTrafficLight.action = ((orig) => (s, seat, a, now) => {
  if (a.type === 'random') { assert(s.phase === 'write' && !s.secret[seat], 'Not now'); s.secret[seat] = randomFormula(); log(s, `${s.names[seat]} took a random formula.`); if (s.secret[0] && s.secret[1]) etlNext(s, now); return; }
  return orig(s, seat, a, now);
})(equationTrafficLight.action);
function etlNext(s, now) { s.phase = 'guess'; s.turn++; s.guess = [null, null]; s.deadline = s.timer ? now + s.timer * 1000 : null; }
function etlResolve(s, now) {
  const row = { turn: s.turn, guesses: [0, 1].map(i => s.guess[i] ? { f: s.guess[i], l: lights(s.guess[i], s.secret[1 - i]) } : null) };
  s.history.push(row);
  const won = [0, 1].filter(i => s.guess[i] === s.secret[1 - i]);
  if (won.length) {
    s.over = true; s.phase = 'over'; s.deadline = null;
    s.result = won.length === 2 ? 'Both cracked the formula on the same turn — shared win!' : `${s.names[won[0]]} cracks ${s.names[1 - won[0]]}'s formula and wins!`;
    log(s, s.result); return;
  }
  s.idle = s.guess.some(Boolean) ? 0 : s.idle + 1;
  if (s.idle >= 3) { s.over = true; s.phase = 'over'; s.deadline = null; s.result = 'Three turns without guesses — no winner.'; log(s, s.result); return; }
  log(s, `Turn ${s.turn} lights revealed.`);
  etlNext(s, now);
}

/* =============== Gradation (S3 prison) =============== */
const SHADES = ['black', 'silver', 'grey', 'white', 'grey', 'silver', 'black'];
const DEFAULT_ROW = [0, 0, 1, 1, 2, 2, 3];
function validRow(r) {
  if (!Array.isArray(r) || r.length !== 7 || r.some(x => !Number.isInteger(x) || x < 0 || x > 9)) return 'Place a cube 0–9 in all seven boxes';
  for (let i = 1; i < 7; i++) if (r[i] < r[i - 1]) return 'Cubes may never decrease from left to right';
  if (r.reduce((t, x) => t + x, 0) > 30) return 'The seven cubes may total 30 at most';
  const c = {}; for (const x of r) { c[x] = (c[x] || 0) + 1; if (c[x] > 2) return 'You only have two cubes of each number'; }
  return null;
}
const gradation = {
  id: 'gradation', name: 'Gradation', season: 3, meta: { day: 6, type: 'Prison match' }, min: 2, max: 3, secret: true,
  options: [{ key: 'timer', label: 'Decision timer', default: 60, choices: [{ value: 0, label: 'None' }, { value: 30, label: '30s' }, { value: 60, label: '60s' }] }],
  active: s => s.phase === 'rows' ? s.duel.filter(i => !s.rows[i]) : s.phase === 'lead' ? [s.leader] : s.phase === 'answer' ? [s.duel.find(i => i !== s.leader)] : [],
  setup({ n, names, options, now }) {
    const seats = shuffle(range(n));
    const s = { n, names, timer: Number(options.timer) || 0, duelWins: Array(n).fill(0), streak: Array(n).fill(0), levels: 0, lastWinner: null, duelNo: 0, over: false, result: '', log: [] };
    s.duel = seats.slice(0, 2); s.waiting = n === 3 ? seats[2] : null;
    s.leader = pick(s.duel);
    if (s.waiting !== null) log(s, `${names[s.waiting]} waits for the first duel.`);
    startDuel(s, now);
    return s;
  },
  action(s, seat, a, now) {
    assert(s.duel.includes(seat), 'You are waiting for the next duel');
    if (s.phase === 'rows') {
      assert(!s.rows[seat], 'Row locked');
      const r = (a.row || []).map(Number); const err = validRow(r); assert(!err, err);
      s.rows[seat] = r;
      if (s.duel.every(i => s.rows[i])) gradBegin(s, now);
      return;
    }
    if (s.phase === 'lead') {
      assert(seat === s.leader, 'Waiting for the leader');
      const b = Number(a.box); assert(!s.played[seat][b] && b >= 0 && b < 7, 'Play an unplayed box');
      s.lead = b; s.played[seat][b] = true; s.phase = 'answer'; s.deadline = s.timer ? now + s.timer * 1000 : null; return;
    }
    if (s.phase === 'answer') {
      assert(seat !== s.leader, 'Waiting for your rival');
      const b = Number(a.box); assert(!s.played[seat][b] && b >= 0 && b < 7, 'Answer with an unplayed box');
      s.played[seat][b] = true; gradResolve(s, b, now); return;
    }
    throw new Error('Not now');
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'rows') { s.duel.forEach(i => { if (!s.rows[i]) s.rows[i] = [...DEFAULT_ROW]; }); gradBegin(s, now); return true; }
    const left = i => s.played[i].findIndex(x => !x);
    if (s.phase === 'lead') { const b = left(s.leader); s.lead = b; s.played[s.leader][b] = true; s.phase = 'answer'; s.deadline = s.timer ? now + s.timer * 1000 : null; return true; }
    if (s.phase === 'answer') { const o = s.duel.find(i => i !== s.leader); const b = left(o); s.played[o][b] = true; gradResolve(s, b, now); return true; }
    if (s.phase === 'duelOver') { startDuel(s, now); return true; }
    return false;
  },
  view(s, seat) {
    const inDuel = s.duel.includes(seat);
    const reveal = s.phase === 'duelOver' || s.over;
    // Only shades are public: nobody learns which of the two same-shade boxes was played, or any number, until the duel ends.
    const shadeLeft = {};
    s.duel.forEach(i => { const c = {}; SHADES.forEach((sh, k) => { if (!(s.played[i] || [])[k]) c[sh] = (c[sh] || 0) + 1; }); shadeLeft[i] = c; });
    const history = s.history.map(h => {
      const O = s.duel.find(i => i !== h.leader);
      const out = { round: h.round, leader: h.leader, lshade: SHADES[h.lbox], ashade: SHADES[h.abox], w: h.w };
      if (reveal) Object.assign(out, { lbox: h.lbox, abox: h.abox, lv: h.lv, av: h.av });
      else if (seat === h.leader) Object.assign(out, { lbox: h.lbox, lv: h.lv });
      else if (seat === O) Object.assign(out, { abox: h.abox, av: h.av });
      return out;
    });
    return {
      n: s.n, duel: s.duel, waiting: s.waiting, phase: s.phase, leader: s.leader, shades: SHADES, duelNo: s.duelNo, round: s.roundNo,
      myRow: inDuel ? s.rows[seat] : null, rowDone: s.duel.map(i => !!s.rows[i]), myPlayed: inDuel ? s.played[seat] || Array(7).fill(false) : null, shadeLeft, points: s.points,
      leadShade: s.phase === 'answer' ? SHADES[s.lead] : null, myLead: s.phase === 'answer' && seat === s.leader ? s.lead : null,
      history, duelWins: s.duelWins, rows: reveal ? s.lastRows : null, deadline: s.deadline,
      over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function startDuel(s, now) {
  s.duelNo++; s.rows = {}; s.played = {}; s.points = {}; s.history = []; s.roundNo = 1;
  s.duel.forEach(i => { s.rows[i] = null; s.played[i] = Array(7).fill(false); s.points[i] = 0; });
  s.phase = 'rows'; s.deadline = s.timer ? now + s.timer * 3000 : null;
  log(s, `Duel ${s.duelNo}: ${s.names[s.duel[0]]} vs ${s.names[s.duel[1]]}. Place your seven cubes.`);
}
function gradBegin(s, now) { s.phase = 'lead'; s.deadline = s.timer ? now + s.timer * 1000 : null; }
function gradResolve(s, ans, now) {
  const L = s.leader, O = s.duel.find(i => i !== L);
  const a = s.rows[L][s.lead], b = s.rows[O][ans];
  const w = a > b ? L : b > a ? O : null;
  if (w !== null) s.points[w]++;
  s.history.push({ round: s.roundNo, leader: L, lbox: s.lead, abox: ans, lv: a, av: b, w });
  log(s, `Round ${s.roundNo}: ${s.names[L]} ${SHADES[s.lead]} vs ${s.names[O]} ${SHADES[ans]}${w === null ? ' — equal' : ` — ${s.names[w]} scores`}.`);
  if (w !== null) s.leader = w;
  if (s.roundNo < 7) { s.roundNo++; s.phase = 'lead'; s.deadline = s.timer ? now + s.timer * 1000 : null; return; }
  s.lastRows = Object.assign({}, s.rows);
  const [p, q] = s.duel;
  if (s.points[p] === s.points[q]) {
    s.levels++;
    log(s, 'The duel is level — it will be replayed.');
    if (s.levels >= 3) {
      const rank = range(s.n).sort((x, y) => s.duelWins[y] - s.duelWins[x]);
      return gradEnd(s, rank[0] !== undefined && s.duelWins[rank[0]] > (s.duelWins[rank[1]] ?? -1) ? `${s.names[rank[0]]} wins on duels after three level duels.` : 'Three level duels in a row — the game ends level.');
    }
    s.phase = 'duelOver'; s.deadline = now + 6000; return;
  }
  s.levels = 0;
  const win = s.points[p] > s.points[q] ? p : q, lose = win === p ? q : p;
  s.duelWins[win]++; s.streak[win] = s.lastWinner === win ? s.streak[win] + 1 : 1; s.lastWinner = win;
  log(s, `${s.names[win]} wins duel ${s.duelNo} (${s.points[win]}–${s.points[lose]}).`);
  if (s.n === 2) return gradEnd(s, `${s.names[win]} wins Gradation!`);
  if (s.streak[win] >= 2) return gradEnd(s, `${s.names[win]} wins two duels in a row and takes Gradation!`);
  s.duel = [win, s.waiting]; s.waiting = lose; s.leader = win;
  s.phase = 'duelOver'; s.deadline = now + 6000;
}
function gradEnd(s, msg) { s.over = true; s.phase = 'over'; s.deadline = null; s.result = msg; log(s, msg); }

/* =============== Hit, Stay (S3 main) =============== */
const HS_DECK = [...Array(7).fill(1), ...Array(6).fill(2), ...Array(5).fill(3), ...Array(4).fill(4), ...Array(3).fill(5), ...Array(2).fill(6), 7, ...Array(7).fill(-1)];
const hitStay = {
  id: 'hit-stay', name: 'Hit, Stay', season: 3, meta: { day: 6, type: 'Main match' }, min: 2, max: 6, secret: true,
  options: [
    { key: 'timer', label: 'Action timer', default: 45, choices: [{ value: 0, label: 'None' }, { value: 30, label: '30s' }, { value: 45, label: '45s' }] },
    { key: 'limit', label: 'Round limit', default: 30, choices: [{ value: 15, label: '15 rounds (then most chips)' }, { value: 30, label: '30 rounds' }, { value: 999, label: 'Until one player has everything' }] },
  ],
  active: s => s.hand && ['bet1', 'draw', 'bet2'].includes(s.phase) ? [s.hand.toAct] : [],
  setup({ n, names, options, now }) {
    const s = { n, names, chips: Array(n).fill(30), out: Array(n).fill(false), first: rint(0, n - 1) - 1, round: 0, maxRounds: Number(options.limit) || 30, timer: Number(options.timer) || 0, hand: null, last: null, phase: 'between', deadline: now + 2500, over: false, result: '', elim: [], log: ['Everyone starts with 30 chips.'] };
    return s;
  },
  action(s, seat, a, now) {
    const h = s.hand;
    assert(h && h.toAct === seat, 'Not your turn');
    if (s.phase === 'draw') {
      if (a.type === 'hit') { assert(h.deck.length, 'The deck is empty'); h.up[seat].push(h.deck.pop()); log(s, `${s.names[seat]} hits.`); }
      else { assert(a.type === 'stay', 'Hit or stay'); h.stayed[seat] = true; log(s, `${s.names[seat]} stays.`); }
      return hsNextDraw(s, seat, now);
    }
    assert(s.phase === 'bet1' || s.phase === 'bet2', 'Not now');
    const r = betAction(s, s.chips, h, seat, a, s.names);
    hsAfterBet(s, r, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'between') { hsDeal(s, now); return true; }
    const h = s.hand;
    if (s.phase === 'draw') { h.stayed[h.toAct] = true; hsNextDraw(s, h.toAct, now); return true; }
    const r = betAction(s, s.chips, h, h.toAct, { type: h.committed[h.toAct] === h.bet ? 'check' : 'fold' }, s.names);
    hsAfterBet(s, r, now); return true;
  },
  view(s, seat) {
    const h = s.hand;
    return {
      n: s.n, chips: s.chips, out: s.out, round: s.round, maxRounds: s.maxRounds, phase: s.phase, deadline: s.deadline, last: s.last,
      hand: h ? { limit: h.limit, pot: h.pot, bet: h.bet, cap: h.cap, committed: h.committed, folded: h.folded, dealt: h.dealt, toAct: h.toAct, stayed: h.stayed, up: h.up, deckLeft: h.deck.length, ante: h.ante } : null,
      myDown: h && seat >= 0 && h.dealt[seat] ? h.down[seat] : null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function hsDeal(s, now) {
  const alive = range(s.n).filter(i => !s.out[i]);
  if (alive.length <= 1 || s.round >= s.maxRounds) return hsEnd(s);
  s.round++;
  const ante = 1 + Math.floor((s.round - 1) / 10);
  for (let k = 1; k <= s.n; k++) { const c = (s.first + k + s.n) % s.n; if (!s.out[c]) { s.first = c; break; } }
  const deck = shuffle([...HS_DECK]);
  const h = { deck, limit: rint(5, 12), pot: 0, committed: Array(s.n).fill(0), folded: Array(s.n).fill(true), dealt: Array(s.n).fill(false), down: Array(s.n).fill(null), up: range(s.n).map(() => []), stayed: Array(s.n).fill(false), first: s.first, ante };
  alive.forEach(i => { const pay = Math.min(ante, s.chips[i]); s.chips[i] -= pay; h.committed[i] = pay; h.pot += pay; h.dealt[i] = true; h.folded[i] = false; h.down[i] = [deck.pop(), deck.pop()]; h.up[i] = [deck.pop()]; });
  h.cap = Math.min(...alive.map(i => s.chips[i] + h.committed[i]));
  h.bet = Math.min(...alive.map(i => h.committed[i]));
  alive.forEach(i => { if (h.committed[i] > h.bet) { const back = h.committed[i] - h.bet; s.chips[i] += back; h.pot -= back; h.committed[i] = h.bet; } });
  s.hand = h; s.phase = 'bet1';
  log(s, `Round ${s.round}: the limit die shows ${h.limit}. Ante ${ante}.`);
  startBetting(s.n, h); s.deadline = s.timer ? now + s.timer * 1000 : null;
}
function hsAfterBet(s, r, now) {
  const h = s.hand;
  if (r.alive.length <= 1) return hsAward(s, r.alive, 'everyone else folded', now);
  if (!r.done) { s.deadline = s.timer ? now + s.timer * 1000 : null; return; }
  if (s.phase === 'bet1') {
    s.phase = 'draw';
    h.drawOrder = seatsFrom(s.n, h.first, i => h.dealt[i] && !h.folded[i]);
    h.toAct = h.drawOrder[0]; s.deadline = s.timer ? now + s.timer * 1000 : null; return;
  }
  hsShowdown(s, now);
}
function hsNextDraw(s, seat, now) {
  const h = s.hand;
  const live = h.drawOrder.filter(i => !h.stayed[i]);
  if (!live.length || !h.deck.length) { s.phase = 'bet2'; startBetting(s.n, h); s.deadline = s.timer ? now + s.timer * 1000 : null; return; }
  const idx = h.drawOrder.indexOf(seat);
  for (let k = 1; k <= h.drawOrder.length; k++) { const c = h.drawOrder[(idx + k) % h.drawOrder.length]; if (!h.stayed[c]) { h.toAct = c; break; } }
  s.deadline = s.timer ? now + s.timer * 1000 : null;
}
function hsShowdown(s, now) {
  const h = s.hand;
  const alive = range(s.n).filter(i => h.dealt[i] && !h.folded[i]);
  const tot = i => [...h.down[i], ...h.up[i]].reduce((t, x) => t + x, 0);
  const cards = i => h.down[i].length + h.up[i].length;
  const ok = alive.filter(i => tot(i) <= h.limit);
  let winners;
  if (!ok.length) winners = alive;
  else {
    ok.sort((a, b) => tot(b) - tot(a) || cards(b) - cards(a));
    winners = ok.filter(i => tot(i) === tot(ok[0]) && cards(i) === cards(ok[0]));
  }
  s.last = { limit: h.limit, hands: alive.map(i => ({ seat: i, cards: [...h.down[i], ...h.up[i]], total: tot(i), bust: tot(i) > h.limit })) };
  hsAward(s, winners, 'showdown', now);
}
function hsAward(s, winners, why, now) {
  const h = s.hand;
  const got = splitPot(s.chips, h, winners, s.n);
  if (!s.last || why !== 'showdown') s.last = { limit: h.limit, hands: [] };
  s.last.winners = winners; s.last.pot = h.pot;
  log(s, `${winners.map(i => `${s.names[i]} +${got[i]}`).join(', ')} (${why}).`);
  range(s.n).forEach(i => { if (!s.out[i] && s.chips[i] <= 0) { s.out[i] = true; s.elim.push(i); log(s, `${s.names[i]} is out of chips.`); } });
  s.hand = null; s.phase = 'between'; s.deadline = now + 9000;
  if (range(s.n).filter(i => !s.out[i]).length <= 1) hsEnd(s);
}
function hsEnd(s) {
  const rank = range(s.n).sort((a, b) => s.chips[b] - s.chips[a] || s.elim.indexOf(b) - s.elim.indexOf(a));
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = `${s.names[rank[0]]} wins with ${s.chips[rank[0]]} chips!`; log(s, s.result);
}

/* =============== Tower of Equations (S3 prison) =============== */
const TOE_OPS = ['+', '-', '×'];
function towerValue(blocks) { // blocks top-down: [{n, op, m, up}] up=true shows bare number
  const toks = [];
  blocks.forEach((b, i) => { if (i === 0) toks.push(String(b.n)); else { toks.push(b.op); toks.push(String(b.m)); } });
  return evalExpr(toks);
}
function toeSolved(s) {
  return s.towers.some(t => {
    if (t.length !== s.floors) return false;
    const top = t.map(id => s.blocks[id]).reverse(); // tower arrays are bottom-up
    if (!top[0].up || top.slice(1).some(b => b.up)) return false;
    return towerValue(top) === s.target;
  });
}
const towerOfEquations = {
  id: 'tower-of-equations', name: 'Tower of Equations', season: 3, meta: { day: 5, type: 'Prison match' }, min: 2, max: 4,
  options: [{ key: 'goal', label: 'Points to win', default: 7, choices: [3, 5, 7].map(v => ({ value: v, label: String(v) })) }],
  active: s => s.phase === 'declare' ? range(s.n).filter(i => s.decl[i] === undefined) : s.phase === 'attempt' ? [s.attempter] : [],
  setup({ n, names, options, now }) {
    const blocks = range(6).map(() => ({ n: rint(1, 9), op: pick(TOE_OPS), m: rint(1, 9), up: Math.random() < .5 }));
    const ids = shuffle(range(6));
    const s = { n, names, blocks, towers: [ids.slice(0, 2), ids.slice(2, 4), ids.slice(4, 6)], scores: Array(n).fill(0), goal: Number(options.goal) || 7, skips: 0, roundNo: 0, over: false, result: '', log: [] };
    toeRound(s, now);
    return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'declare') {
      if (a.type === 'pass') { assert(s.first !== null, 'Nobody has declared yet'); s.decl[seat] = null; return toeCheckDecl(s, now); }
      assert(a.type === 'declare', 'Declare a number of moves');
      assert(s.decl[seat] === undefined, 'You already declared this round');
      const m = Number(a.moves); assert(Number.isInteger(m) && m >= 1 && m <= 20, 'Declare 1–20 moves');
      if (s.first !== null) assert(m < s.best.moves, `Declare fewer than ${s.best.moves}`);
      s.decl[seat] = m;
      if (s.first === null) { s.first = seat; s.deadline = now + 15000; }
      s.best = { seat, moves: m };
      log(s, `${s.names[seat]} declares ${m} move${m > 1 ? 's' : ''}.`);
      return toeCheckDecl(s, now);
    }
    assert(s.phase === 'attempt' && seat === s.attempter, 'Not your attempt');
    if (a.type === 'giveup') return toeFinishAttempt(s, false, now);
    if (a.type === 'flip') {
      const t = s.towers[a.tower]; assert(t && t[a.idx] !== undefined, 'Pick a block');
      s.blocks[t[a.idx]].up = !s.blocks[t[a.idx]].up;
    } else if (a.type === 'move') {
      const from = s.towers[a.from], to = s.towers[a.to]; const k = Number(a.count);
      assert(from && to && a.from !== a.to, 'Pick two different towers');
      assert(Number.isInteger(k) && k >= 1 && k <= from.length, 'Lift at least one block');
      const lifted = from.splice(from.length - k, k);
      const flips = new Set((a.flips || []).map(Number));
      lifted.forEach(id => { if (flips.has(id)) s.blocks[id].up = !s.blocks[id].up; });
      to.push(...lifted);
    } else throw new Error('Move or flip');
    s.used++;
    if (s.used >= s.best.moves) toeFinishAttempt(s, toeSolved(s), now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'declare') {
      if (s.first === null) { s.skips++; log(s, 'Nobody declared — new target.'); if (s.skips >= 3) toeEnd(s, 'Three rounds without a declaration.'); else toeRound(s, now); return true; }
      toeStartAttempt(s, now); return true;
    }
    if (s.phase === 'attempt') { toeFinishAttempt(s, false, now); return true; }
    if (s.phase === 'result') { toeRound(s, now); return true; }
    return false;
  },
  view(s) {
    return {
      n: s.n, blocks: s.blocks, towers: s.towers, target: s.target, floors: s.floors, phase: s.phase, scores: s.scores, goal: s.goal,
      decl: s.decl, best: s.best, first: s.first, attempter: s.attempter, used: s.used, deadline: s.deadline, roundNo: s.roundNo,
      over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function toeRound(s, now) {
  s.roundNo++;
  // build a reachable target from a random arrangement of distinct blocks
  for (let t = 0; t < 200; t++) {
    const f = rint(2, 4), ids = shuffle(range(6)).slice(0, f);
    const arr = ids.map((id, i) => Object.assign({}, s.blocks[id], { up: i === 0 }));
    const v = towerValue(arr);
    if (Number.isInteger(v) && v > 0 && v <= 99) { s.floors = f; s.target = v; break; }
  }
  s.decl = {}; s.first = null; s.best = null; s.attempter = null; s.used = 0;
  s.phase = 'declare'; s.deadline = now + 90000;
  log(s, `Round ${s.roundNo}: build ${s.target} with a tower of exactly ${s.floors} blocks.`);
}
function toeCheckDecl(s, now) { if (s.first !== null && range(s.n).every(i => s.decl[i] !== undefined)) toeStartAttempt(s, now); }
function toeStartAttempt(s, now) {
  s.skips = 0; s.attempter = s.best.seat; s.used = 0; s.phase = 'attempt'; s.deadline = now + 60000 + s.best.moves * 15000;
  s.snapshot = { towers: s.towers.map(t => [...t]), ups: s.blocks.map(b => b.up) };
  log(s, `${s.names[s.attempter]} must solve it in exactly ${s.best.moves} move${s.best.moves > 1 ? 's' : ''}.`);
  if (toeSolved(s) && s.best.moves === 0) toeFinishAttempt(s, true, now);
}
function toeFinishAttempt(s, ok, now) {
  const big = s.attempter !== s.first;
  const pts = (big ? 2 : 1) * (ok ? 1 : -1);
  s.scores[s.attempter] += pts;
  log(s, `${s.names[s.attempter]} ${ok ? 'succeeds' : 'fails'} (${pts > 0 ? '+' : ''}${pts}).`);
  if (s.scores[s.attempter] >= s.goal) return toeEnd(s, `${s.names[s.attempter]} reaches ${s.goal} points and wins!`);
  s.phase = 'result'; s.deadline = now + 5000;
}
function toeEnd(s, why) {
  const best = Math.max(...s.scores); const top = range(s.n).filter(i => s.scores[i] === best);
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = why.includes('wins') ? why : `${why} ${top.map(i => s.names[i]).join(' & ')} win${top.length > 1 ? '' : 's'} with ${best}.`;
  log(s, s.result);
}

module.exports = [equationTrafficLight, gradation, hitStay, towerOfEquations];
module.exports._internals = { validFormula, randomFormula, lights, evalExpr, validRow };
