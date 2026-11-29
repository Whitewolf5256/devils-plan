const { assert, log, shuffle, range, rint, pick, cmpArr } = require('../../util');
const { startBetting, betAction, splitPot, seatsFrom } = require('../betting');
const S1 = (type, day) => ({ season: 1, meta: { type, day } });
const T = (s, now, sec) => s.timer ? now + sec * 1000 : null;
const timerOpt = (def = 60) => ({ key: 'timer', label: 'Decision timer', default: def, choices: [{ value: 0, label: 'None' }, { value: 45, label: '45s' }, { value: 60, label: '60s' }, { value: 120, label: '120s' }] });

/* =============== Zoo (S1 Day 4 main) =============== */
const ANIMALS = ['snake', 'parrot', 'elephant', 'lion', 'monkey'];
const CONDITIONS = []; ANIMALS.forEach(a => ANIMALS.forEach(b => { if (a !== b) CONDITIONS.push([a, b]); }));
const zoo = {
  id: 'zoo', name: 'Zoo', ...S1('Main match', 4), min: 3, max: 9, secret: true,
  options: [timerOpt(60)],
  active: s => s.phase === 'arrange' ? range(s.n).filter(i => !s.lineSet[i]) : s.phase === 'bid' ? range(s.n).filter(i => !s.bids[i] && s.credits[i] > 0) : [],
  setup({ n, names, options, now }) {
    const deck = shuffle(ANIMALS.flatMap(a => Array(6).fill(a)));
    const conds = shuffle([...CONDITIONS]).slice(0, n);
    const s = { n, names, order: shuffle(range(n)), hand: range(n).map(() => [deck.pop(), deck.pop(), deck.pop()]), cond: conds, line: Array(n).fill(null), shown: Array(n).fill(null), lineSet: Array(n).fill(false),
      credits: Array(n).fill(30), pen: range(5).map(() => []), pools: { A: shuffle(ANIMALS.flatMap(a => Array(4).fill(a))), B: shuffle(ANIMALS.flatMap(a => Array(4).fill(a))) }, round: 0, timer: Number(options.timer) || 0, history: [], phase: 'arrange', over: false, result: '', log: [] };
    s.deadline = now + 60000;
    log(s, 'Arrange your three animals and show the table one of them.');
    return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'arrange') {
      assert(!s.lineSet[seat], 'Locked');
      const line = (a.line || []).map(String), show = Number(a.show);
      assert(line.length === 3 && [...line].sort().join() === [...s.hand[seat]].sort().join(), 'Use your three animal cards');
      assert(show >= 0 && show < 3, 'Choose one animal to show');
      s.line[seat] = line; s.shown[seat] = show; s.lineSet[seat] = true;
      if (s.lineSet.every(Boolean)) zooRound(s, now); return;
    }
    assert(s.phase === 'bid', 'Not now'); assert(!s.bids[seat], 'Bid locked');
    if (s.credits[seat] <= 0) throw new Error('You have no credits — you pass');
    const g = a.group, amt = Number(a.amount), cols = (a.cols || []).map(Number);
    assert(g === 'A' || g === 'B', 'Choose group A or B'); assert(Number.isInteger(amt) && amt >= 1 && amt <= s.credits[seat], 'Bid at least 1 credit');
    assert(cols.length === 4 && cols.every(c => c >= 0 && c < 5), 'Choose a column for each of the 4 tiles');
    s.bids[seat] = { g, amt, cols };
    if (range(s.n).every(i => s.bids[i] || s.credits[i] <= 0)) zooResolve(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'arrange') { range(s.n).forEach(i => { if (!s.lineSet[i]) { s.line[i] = s.hand[i]; s.shown[i] = rint(0, 2); s.lineSet[i] = true; } }); zooRound(s, now); return true; }
    if (s.phase === 'bid') { range(s.n).forEach(i => { if (!s.bids[i] && s.credits[i] > 0) s.bids[i] = { g: pick(['A', 'B']), amt: 1, cols: [0, 1, 2, 3].map(() => rint(0, 4)) }; }); zooResolve(s, now); return true; }
    if (s.phase === 'result') { zooRound(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return {
      n: s.n, phase: s.phase, round: s.round, attempt: s.attempt, groups: s.groups, pen: s.pen, history: s.history, deadline: s.deadline,
      shown: range(s.n).map(i => s.lineSet[i] && s.line[i] ? s.line[i][s.shown[i]] : null), myHand: seat >= 0 ? s.hand[seat] : null, myLine: seat >= 0 ? s.line[seat] : null,
      myCond: seat >= 0 ? s.cond[seat] : null, myCredits: seat >= 0 ? s.credits[seat] : null, lineSet: s.lineSet, bidDone: s.bids ? s.bids.map((b, i) => !!b || s.credits[i] <= 0) : [],
      lines: s.over ? s.line : null, conds: s.over ? s.cond : null, final: s.final || null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function zooRound(s, now) {
  if (s.round >= 5) return zooEnd(s);
  s.round++; s.attempt = 1;
  s.groups = { A: s.pools.A.splice(0, 4), B: s.pools.B.splice(0, 4) };
  s.bids = Array(s.n).fill(null); s.phase = 'bid'; s.deadline = T(s, now, 60);
  log(s, `Round ${s.round}: group A ${s.groups.A.join(', ')} · group B ${s.groups.B.join(', ')}.`);
  zooCheckPossible(s, now);
}
function zooCheckPossible(s, now) {
  const rich = range(s.n).filter(i => s.credits[i] > 0);
  if (rich.length < 2 || (rich.length === 2 && rich.every(i => s.credits[i] === 1))) { log(s, 'No auction is possible — both groups leave.'); s.history.push({ round: s.round, note: 'no auction' }); s.phase = 'result'; s.deadline = now + 4000; }
}
function zooResolve(s, now) {
  const tot = { A: 0, B: 0 }; range(s.n).forEach(i => { if (s.bids[i]) tot[s.bids[i].g] += s.bids[i].amt; });
  const void_ = why => {
    log(s, `Auction void (${why}). Bids refunded.`);
    if (s.attempt >= 3) { s.history.push({ round: s.round, tot, note: 'void ×3 — nothing placed' }); s.phase = 'result'; s.deadline = now + 4000; return; }
    s.attempt++; s.bids = Array(s.n).fill(null); s.deadline = T(s, now, 60);
  };
  if (!tot.A || !tot.B) return void_('everyone bid on the same group');
  if (tot.A === tot.B) return void_('equal totals');
  const win = tot.A < tot.B ? 'A' : 'B';
  const inWin = range(s.n).filter(i => s.bids[i] && s.bids[i].g === win);
  const top = Math.max(...inWin.map(i => s.bids[i].amt)); const tops = inWin.filter(i => s.bids[i].amt === top);
  if (tops.length > 1) return void_('the top bid in the winning group is tied');
  range(s.n).forEach(i => { if (s.bids[i]) s.credits[i] -= s.bids[i].amt; });
  const w = tops[0];
  s.groups[win].forEach((an, k) => { let col = s.bids[w].cols[k]; if (s.pen[col].length >= 5) col = range(5).find(c => s.pen[c].length < 5); if (col !== undefined) s.pen[col].push(an); });
  s.history.push({ round: s.round, tot, win });
  log(s, `Group ${win} wins (totals A ${tot.A} · B ${tot.B}). Its tiles drop into the pen.`);
  s.phase = 'result'; s.deadline = now + 5000;
}
function zooScore(s, i) {
  const grid = range(5).map(r => range(5).map(c => s.pen[c][r] || null)); // grid[row-from-bottom][col]
  const pat = s.line[i]; const rev = [...pat].reverse(); let pts = 0; const seen = new Set();
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) for (const [dr, dc] of dirs) {
    const cells = [0, 1, 2].map(k => [r + dr * k, c + dc * k]); if (cells.some(([a, b]) => a < 0 || a > 4 || b < 0 || b > 4)) continue;
    const vals = cells.map(([a, b]) => grid[a][b]);
    if (vals.join() === pat.join() || vals.join() === rev.join()) { const key = cells.map(x => x.join()).sort().join('|'); if (!seen.has(key)) { seen.add(key); pts++; } }
  }
  const [x, y] = s.cond[i]; const cnt = a => s.pen.flat().filter(t => t === a).length;
  const met = cnt(x) > cnt(y);
  return { pts: met ? pts * 2 : pts, met };
}
function zooEnd(s) {
  const sc = range(s.n).map(i => zooScore(s, i));
  const pieces = sc.map(x => x.pts >= 2 ? 1 : x.pts === 1 ? 0 : -1);
  const best = Math.max(...sc.map(x => x.pts)); const tops = range(s.n).filter(i => sc[i].pts === best); if (tops.length === 1) pieces[tops[0]] += 3;
  s.final = { sc, pieces };
  const rank = range(s.n).sort((a, b) => sc[b].pts - sc[a].pts);
  s.over = true; s.phase = 'over'; s.deadline = null; s.result = `${s.names[rank[0]]} wins Zoo with ${sc[rank[0]].pts} points.`; log(s, s.result);
}

/* =============== Equation High-Low (S1 Day 6 main) =============== */
const SUITS4 = ['gold', 'silver', 'bronze', 'black'];
function ehlDeck() { const d = []; SUITS4.forEach((su, k) => { for (let v = 0; v <= 10; v++) d.push({ v, su, rank: 3 - k }); d.push({ sym: '√' }); d.push({ sym: '×' }); }); return shuffle(d); }
function ehlEval(nums, ops, roots) {
  const vals = nums.map((c, i) => roots.includes(i) ? Math.sqrt(c.v) : c.v);
  let v = [...vals], o = [...ops];
  for (let i = 0; i < o.length;) { if (o[i] === '×' || o[i] === '÷') { if (o[i] === '÷' && v[i + 1] === 0) return null; v.splice(i, 2, o[i] === '×' ? v[i] * v[i + 1] : v[i] / v[i + 1]); o.splice(i, 1); } else i++; }
  let r = v[0]; for (let i = 0; i < o.length; i++) r = o[i] === '+' ? r + v[i + 1] : r - v[i + 1];
  return r;
}
const equationHighLow = {
  id: 'equation-high-low', name: 'Equation High-Low', ...S1('Main match', 6), min: 3, max: 7, secret: true,
  options: [timerOpt(60)],
  active: s => ['bet1', 'bet2', 'declare'].includes(s.phase) && s.hand ? [s.hand.toAct] : s.phase === 'swap' ? s.hand.swapNeed.slice(0, 1) : s.phase === 'formula' ? s.hand.live.filter(i => !s.hand.formula[i]) : [],
  setup({ n, names, options, now }) {
    const s = { n, names, chips: Array(n).fill(25), out: Array(n).fill(false), handNo: 0, dealer: rint(0, n - 1) - 1, timer: Number(options.timer) || 0, last: null, phase: 'between', deadline: now + 2000, over: false, result: '', log: ['Build a formula from your cards: closest to 20 (High) or to 1 (Low).'] };
    return s;
  },
  action(s, seat, a, now) {
    const h = s.hand; assert(h, 'Wait for the next hand');
    if (s.phase === 'swap') {
      assert(h.swapNeed[0] === seat, 'Waiting for another player'); const g = a.give; const ops = h.ops[seat];
      assert(['+', '-', '×'].includes(g) && ops.includes(g), 'Give up +, − or a ×'); ops.splice(ops.indexOf(g), 1); ops.push('×'); h.swapNeed.shift();
      log(s, `${s.names[seat]} gives up ${g} for ×.`); return ehlAfterSwaps(s, now);
    }
    if (s.phase === 'formula') {
      assert(h.live.includes(seat) && !h.formula[seat], 'Formula locked');
      const f = ehlCheckFormula(h, seat, a); s_assert(f); h.formula[seat] = f;
      if (h.live.every(i => h.formula[i])) ehlBet2(s, now); return;
    }
    if (s.phase === 'declare') {
      assert(h.toAct === seat, 'Not your turn'); assert(['high', 'low', 'swing'].includes(a.side), 'Declare High, Low or Swing');
      h.decl[seat] = a.side;
      if (a.side === 'swing' && a.alt) { const f2 = ehlCheckFormula(h, seat, a.alt); if (!f2.err) h.alt[seat] = f2; }
      if (s.handNo <= 24) log(s, `${s.names[seat]} declares ${a.side.toUpperCase()}.`);
      h.declQ.shift(); h.toAct = h.declQ[0];
      if (!h.declQ.length) ehlShowdown(s, now); else s.deadline = T(s, now, 45); return;
    }
    assert(s.phase === 'bet1' || s.phase === 'bet2', 'Not now'); assert(h.toAct === seat, 'Not your turn');
    const r = betAction(s, s.chips, h, seat, a, s.names); ehlAfterBet(s, r, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'between') { ehlDeal(s, now); return true; }
    const h = s.hand;
    if (s.phase === 'swap') { const seat = h.swapNeed[0]; const ops = h.ops[seat]; const g = ops.includes('+') ? '+' : ops.includes('-') ? '-' : '×'; equationHighLow.action(s, seat, { give: g }, now); return true; }
    if (s.phase === 'formula') { h.live.forEach(i => { if (!h.formula[i]) { h.formula[i] = { auto: true, value: null }; h.folded[i] = true; log(s, `${s.names[i]} missed the formula deadline and loses the hand.`); } }); h.live = h.live.filter(i => !h.folded[i]); if (h.live.length <= 1) return ehlAward(s, h.live, now, 'everyone else missed the deadline'), true; ehlBet2(s, now); return true; }
    if (s.phase === 'declare') { const seat = h.toAct, f = h.formula[seat]; equationHighLow.action(s, seat, { side: Math.abs(f.value - 20) <= Math.abs(f.value - 1) ? 'high' : 'low' }, now); return true; }
    if (s.phase === 'bet1' || s.phase === 'bet2') { const r = betAction(s, s.chips, h, h.toAct, { type: h.committed[h.toAct] === h.bet ? 'check' : 'fold' }, s.names); ehlAfterBet(s, r, now); return true; }
    return false;
  },
  view(s, seat) {
    const h = s.hand;
    return {
      n: s.n, chips: s.chips, out: s.out, handNo: s.handNo, phase: s.phase, deadline: s.deadline, last: s.last,
      hand: h ? { pot: h.pot, bet: h.bet, cap: h.cap, committed: h.committed, folded: h.folded, dealt: h.dealt, toAct: h.toAct, up: h.up, ops: h.ops, roots: h.rootCount, decl: s.handNo <= 24 || s.phase === 'between' ? h.decl : h.decl.map(x => x ? '?' : null), formulaDone: h.formula.map(Boolean), swapNeed: h.swapNeed } : null,
      myDown: h && seat >= 0 ? h.down[seat] : null, myFormula: h && seat >= 0 ? h.formula[seat] : null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function s_assert(f) { if (f.err) throw new Error(f.err); }
function ehlDraw(h) { let c; do { c = h.deck.pop(); if (!c) { h.deck = ehlDeck(); c = h.deck.pop(); } } while (c.sym); return c; }
function ehlDealUp(h, i) {
  for (;;) {
    const c = h.deck.pop() || (h.deck = ehlDeck()).pop();
    if (!c.sym) { h.up[i].push(c); return; }
    if (c.sym === '√') h.rootCount[i]++;
    if (c.sym === '×') h.swapNeed.push(i);
  }
}
function ehlDeal(s, now) {
  const alive = range(s.n).filter(i => !s.out[i]);
  if (alive.length <= 3 && s.handNo > 0 || alive.length < 2) return ehlEnd(s);
  s.handNo++;
  for (let k = 1; k <= s.n; k++) { const c = (s.dealer + k + s.n) % s.n; if (!s.out[c]) { s.dealer = c; break; } }
  const h = { deck: ehlDeck(), pot: 0, committed: Array(s.n).fill(0), folded: Array(s.n).fill(true), dealt: Array(s.n).fill(false), down: Array(s.n).fill(null), up: range(s.n).map(() => []), rootCount: Array(s.n).fill(0),
    ops: range(s.n).map(() => ['+', '-', '÷']), swapNeed: [], formula: Array(s.n).fill(null), decl: Array(s.n).fill(null), alt: {}, first: s.dealer };
  alive.forEach(i => { const pay = Math.min(1, s.chips[i]); s.chips[i] -= pay; h.committed[i] = pay; h.pot += pay; h.dealt[i] = true; h.folded[i] = false; h.down[i] = ehlDraw(h); ehlDealUp(h, i); ehlDealUp(h, i); });
  h.cap = Math.min(...alive.map(i => s.chips[i] + h.committed[i])); h.bet = 1;
  s.hand = h; log(s, `Hand ${s.handNo}: ante 1, cards dealt.`);
  if (h.swapNeed.length) { s.phase = 'swap'; s.afterSwap = 'bet1'; s.deadline = T(s, now, 30); return; }
  s.phase = 'bet1'; startBetting(s.n, h); s.deadline = T(s, now, 45);
}
function ehlAfterSwaps(s, now) {
  const h = s.hand; if (h.swapNeed.length) { s.deadline = T(s, now, 30); return; }
  if (s.afterSwap === 'bet1') { s.phase = 'bet1'; startBetting(s.n, h); s.deadline = T(s, now, 45); }
  else ehlFormulaPhase(s, now);
}
function ehlAfterBet(s, r, now) {
  const h = s.hand;
  if (r.alive.length <= 1) return ehlAward(s, r.alive, now, 'everyone else folded');
  if (!r.done) { s.deadline = T(s, now, 45); return; }
  if (s.phase === 'bet1') {
    h.live = r.alive; h.live.forEach(i => ehlDealUp(h, i));
    log(s, 'A fourth number card is dealt face up.');
    if (h.swapNeed.length) { s.phase = 'swap'; s.afterSwap = 'formula'; s.deadline = T(s, now, 30); return; }
    return ehlFormulaPhase(s, now);
  }
  h.declQ = seatsFrom(s.n, h.first, i => h.dealt[i] && !h.folded[i]); h.toAct = h.declQ[0];
  s.phase = 'declare'; s.deadline = T(s, now, 45);
}
function ehlFormulaPhase(s, now) { const h = s.hand; h.live = range(s.n).filter(i => h.dealt[i] && !h.folded[i]); s.phase = 'formula'; s.deadline = now + 120000; }
function ehlBet2(s, now) { s.phase = 'bet2'; startBetting(s.n, s.hand); s.deadline = T(s, now, 45); }
function ehlCheckFormula(h, seat, a) {
  const cards = [h.down[seat], ...h.up[seat]];
  const order = (a.order || []).map(Number), ops = (a.ops || []).map(String), roots = (a.roots || []).map(Number);
  if (order.length !== cards.length || new Set(order).size !== cards.length || order.some(k => !(k >= 0 && k < cards.length))) return { err: 'Use each number card once' };
  const have = [...h.ops[seat]].sort().join();
  if (ops.length !== 3 || [...ops].sort().join() !== have) return { err: 'Use each of your three operators once' };
  if (roots.length > h.rootCount[seat] || new Set(roots).size !== roots.length || roots.some(k => !(k >= 0 && k < 4))) return { err: 'Too many √' };
  const nums = order.map(k => cards[k]); const value = ehlEval(nums, ops, roots);
  if (value === null) return { err: 'Division by zero is invalid' };
  return { order, ops, roots, value, nums, text: nums.map((c, i) => (roots.includes(i) ? '√' : '') + c.v + (i < 3 ? ` ${ops[i]} ` : '')).join('') };
}
function ehlShowdown(s, now) {
  const h = s.hand; const live = range(s.n).filter(i => h.dealt[i] && !h.folded[i]);
  const val = (i, side) => side === 'high' || !h.alt[i] ? h.formula[i].value : h.alt[i].value;
  const tiebreak = (i, side) => { const cards = [h.down[i], ...h.up[i]]; const best = side === 'high' ? [...cards].sort((a, b) => b.v - a.v || b.rank - a.rank)[0] : [...cards].sort((a, b) => a.v - b.v || a.rank - b.rank)[0]; return side === 'high' ? [best.v, best.rank] : [-best.v, -best.rank]; };
  const better = (i, j, side) => { const ti = Math.abs(val(i, side) - (side === 'high' ? 20 : 1)), tj = Math.abs(val(j, side) - (side === 'high' ? 20 : 1)); if (Math.abs(ti - tj) > 1e-9) return ti < tj; return cmpArr(tiebreak(i, side), tiebreak(j, side)) > 0; };
  const bestOf = (cands, side) => cands.reduce((b, i) => b === null || better(i, b, side) ? i : b, null);
  const hiC = live.filter(i => h.decl[i] === 'high' || h.decl[i] === 'swing'), loC = live.filter(i => h.decl[i] === 'low' || h.decl[i] === 'swing');
  let hiW = bestOf(hiC, 'high'), loW = bestOf(loC, 'low');
  const swingers = live.filter(i => h.decl[i] === 'swing');
  swingers.forEach(i => { if (hiW !== i || loW !== i) { if (hiW === i) hiW = bestOf(hiC.filter(x => x !== i), 'high'); if (loW === i) loW = bestOf(loC.filter(x => x !== i), 'low'); } });
  let winners = [];
  if (hiW !== null && hiW === loW) winners = [hiW, hiW];
  else winners = [hiW, loW].filter(x => x !== null);
  s.last = { hands: live.map(i => ({ seat: i, down: h.down[i], formula: h.formula[i].text, value: h.formula[i].value, alt: h.alt[i] ? h.alt[i].text : null, decl: h.decl[i] })), hiW, loW, pot: h.pot };
  const pot = h.pot; const got = {};
  if (!winners.length) { log(s, 'No winner — the pot is discarded.'); }
  else if (winners.length === 1 || winners[0] === winners[1]) { s.chips[winners[0]] += pot; got[winners[0]] = pot; }
  else { const half = Math.floor(pot / 2); winners.forEach(i => { s.chips[i] += half; got[i] = (got[i] || 0) + half; }); }
  log(s, `Showdown: High ${hiW !== null ? s.names[hiW] : '—'}, Low ${loW !== null ? s.names[loW] : '—'}.`);
  ehlFinishHand(s, now);
}
function ehlAward(s, winners, now, why) { const h = s.hand; if (winners.length) s.chips[winners[0]] += h.pot; s.last = { hands: [], note: why, winner: winners[0], pot: h.pot }; log(s, `${winners.length ? s.names[winners[0]] : 'Nobody'} takes the pot (${why}).`); ehlFinishHand(s, now); }
function ehlFinishHand(s, now) {
  range(s.n).forEach(i => { if (!s.out[i] && s.chips[i] <= 0) { s.out[i] = true; log(s, `${s.names[i]} is eliminated.`); } });
  s.hand = null; s.phase = 'between'; s.deadline = now + 9000;
  const alive = range(s.n).filter(i => !s.out[i]);
  if (alive.length <= 3 && (s.n > 3 || alive.length < 3) || alive.length < 2) ehlEnd(s);
}
function ehlEnd(s) {
  const rank = range(s.n).sort((a, b) => s.chips[b] - s.chips[a]);
  s.over = true; s.phase = 'over'; s.deadline = null; s.result = `${s.names[rank[0]]} finishes with the most chips (${s.chips[rank[0]]}) — ${Math.max(1, Math.floor(s.chips[rank[0]] / 5))} pieces.`; log(s, s.result);
}

/* =============== Four Player Three in a Row (S1 Day 6 prize) =============== */
const FCOL = ['red', 'yellow', 'green', 'blue'];
const fourWay = {
  id: 'four-player-three', name: 'Four Player Three in a Row', ...S1('Prize match', 6), min: 4, max: 4, secret: true,
  options: [timerOpt(60)],
  winners: s => s.roundWins.some(r => r.owners.includes(s.guest)) ? [s.guest] : s.names.map((_, i) => i).filter(i => i !== s.guest),
  active: s => s.phase === 'play' ? [s.colorOwner[s.turn]] : [],
  setup({ names, options, now }) {
    const s = { n: 4, names, guest: rint(0, 3), round: 0, perm: shuffle([0, 1, 2, 3]), timer: Number(options.timer) || 0, roundWins: [], passes: 0, over: false, result: '', log: ['One of you is secretly the guest. The guest must not win a round.'] };
    fwRound(s, now); return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'play' && s.colorOwner[s.turn] === seat, 'Not your turn');
    const col = s.turn;
    if (a.type === 'place') {
      const k = Number(a.count), cell = Number(a.cell); assert([1, 2, 3].includes(k) && k <= s.supply[col], 'Place 1–3 from your supply');
      assert(cell >= 0 && cell < 16 && s.board[cell].length + k <= 3, 'Stacks are at most 3 high');
      for (let i = 0; i < k; i++) s.board[cell].push(col); s.supply[col] -= k;
      log(s, `${FCOL[col]} places ${k} on ${fwName(cell)}.`);
    } else if (a.type === 'move') {
      const from = Number(a.from), to = Number(a.to);
      assert(s.board[from] && s.board[from][s.board[from].length - 1] === col, 'Move one of your top pieces');
      const fr = Math.floor(from / 4), fc = from % 4, tr = Math.floor(to / 4), tc = to % 4;
      assert(Math.max(Math.abs(fr - tr), Math.abs(fc - tc)) === 1 && s.board[to].length < 3, 'Move to an adjacent square with room');
      s.board[to].push(s.board[from].pop());
      log(s, `${FCOL[col]} moves ${fwName(from)} → ${fwName(to)}.`);
    } else throw new Error('Place or move');
    s.passes = 0; fwAfter(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'play') { log(s, `${FCOL[s.turn]} passes.`); s.passes++; fwNext(s, now); return true; }
    if (s.phase === 'result') { fwRound(s, now); return true; }
    return false;
  },
  view(s, seat) {
    const myCol = s.colorOwner ? s.colorOwner.indexOf(seat) : -1;
    return { phase: s.phase, round: s.round, board: s.board, supply: s.supply, turn: s.turn, myColor: myCol, colors: FCOL, roundWins: s.roundWins.map(r => ({ round: r.round, colors: r.colors })), deadline: s.deadline,
      amGuest: seat === s.guest, reveal: s.over ? { guest: s.guest, owners: s.history, wins: s.roundWins } : null, over: s.over, result: s.result, log: s.log.slice(-30) };
  },
};
function fwName(i) { return 'ABCD'[i % 4] + (Math.floor(i / 4) + 1); }
function fwRound(s, now) {
  if (s.round >= 4) return fwEnd(s);
  s.colorOwner = [0, 1, 2, 3].map(c => s.perm[(c + s.round) % 4]);
  (s.history = s.history || []).push([...s.colorOwner]);
  s.round++; s.board = range(16).map(() => []); s.supply = [5, 5, 5, 5]; s.turn = 0; s.passes = 0;
  s.phase = 'play'; s.deadline = T(s, now, 60); log(s, `Round ${s.round}: colours reassigned. Red moves first.`);
}
function fwLines(s) {
  const top = s.board.map(st => st.length ? st[st.length - 1] : -1); const win = new Set();
  const L = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const cells = [0, 1, 2].map(k => [r + dr * k, c + dc * k]); if (cells.every(([a, b]) => a >= 0 && a < 4 && b >= 0 && b < 4)) L.push(cells.map(([a, b]) => a * 4 + b)); }
  L.forEach(l => { const t = top[l[0]]; if (t >= 0 && l.every(i => top[i] === t)) win.add(t); });
  return [...win];
}
function fwCanAct(s, col) {
  if (s.supply[col] > 0 && s.board.some(st => st.length < 3)) return true;
  return s.board.some((st, i) => st.length && st[st.length - 1] === col && s.board.some((t, j) => t.length < 3 && j !== i && Math.max(Math.abs(Math.floor(i / 4) - Math.floor(j / 4)), Math.abs(i % 4 - j % 4)) === 1));
}
function fwAfter(s, now) {
  const w = fwLines(s);
  if (w.length) { s.roundWins.push({ round: s.round, colors: w, owners: w.map(c => s.colorOwner[c]) }); log(s, `${w.map(c => FCOL[c].toUpperCase()).join(' & ')} complete${w.length > 1 ? '' : 's'} three in a row!`); s.phase = 'result'; s.deadline = now + 6000; return; }
  fwNext(s, now);
}
function fwNext(s, now) {
  if (s.passes >= 4) { log(s, 'Four passes in a row — no winner this round.'); s.phase = 'result'; s.deadline = now + 5000; return; }
  s.turn = (s.turn + 1) % 4;
  if (!fwCanAct(s, s.turn)) { log(s, `${FCOL[s.turn]} cannot act and passes.`); s.passes++; return fwNext(s, now); }
  s.deadline = T(s, now, 60);
}
function fwEnd(s) {
  const guestWon = s.roundWins.some(r => r.owners.includes(s.guest));
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = `The guest was ${s.names[s.guest]}. ${guestWon ? 'The guest won a round — the guest wins!' : 'The guest never won a round — the contestants win together!'}`;
  log(s, s.result);
}

/* =============== The Virus Game (S1 Day 1 main, scaled) =============== */
const ROLE_FILL = ['saboteur', 'civilian', 'researcher', 'civilian', 'reporter', 'researcher', 'saboteur', 'civilian', 'marshal', 'martyr', 'civilian', 'civilian'];
const virusGame = {
  id: 'virus-game', name: 'The Virus Game', ...S1('Main match', 1), min: 5, max: 12, secret: true,
  options: [{ key: 'round', label: 'Round length', default: 180, choices: [{ value: 120, label: '2 min' }, { value: 180, label: '3 min' }, { value: 300, label: '5 min' }] }],
  active: s => s.phase === 'night' ? range(s.n).filter(i => s.alive[i] && !s.ready[i]) : [],
  setup({ n, names, options, now }) {
    const roles = shuffle(ROLE_FILL.slice(0, n));
    const civs = range(n).filter(i => roles[i] === 'civilian');
    const nums = shuffle(range(n).map(i => i + 1));
    const s = { n, names, roles, immune: pick(civs), nums, alive: Array(n).fill(true), infected: Array(n).fill(null), bullets: {}, antidote: {}, tested: Array(n).fill(false), notes: range(n).map(() => []),
      outbreak: null, fronts: null, cure: 0, round: 0, roundMs: (Number(options.round) || 180) * 1000, deaths: [], pend: {}, ann: [], over: false, result: '', log: [] };
    range(n).forEach(i => { if (roles[i] === 'saboteur') { s.bullets[i] = 1; s.antidote[i] = 1; } });
    log(s, `Roles are dealt. Numbers 1–${n} form a ring; you only know your own.`);
    vgRound(s, now); return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'night' && s.alive[seat], 'You cannot act now');
    const role = s.roles[seat], tgt = Number(a.target), P = s.pend;
    const living = t => t >= 0 && t < s.n && s.alive[t];
    switch (a.type) {
      case 'ready': s.ready[seat] = !s.ready[seat]; break;
      case 'test': assert(!s.tested[seat], 'You already tested'); s.tested[seat] = true; s.notes[seat].push(`Round ${s.round}: you are ${s.infected[seat] !== null ? 'INFECTED' : 'not infected'}.`); break;
      case 'infect': assert(role === 'saboteur' && !s.outbreak, 'Not available'); assert(living(tgt), 'Pick a living player'); (P.infect = P.infect || {})[seat] = tgt; s.notes[seat].push(`You chose ${s.names[tgt]} to start the outbreak.`); break;
      case 'shoot': assert((role === 'saboteur' && s.bullets[seat] > 0) || role === 'marshal', 'No bullet'); assert(living(tgt) && tgt !== seat, 'Pick another living player');
        if (role === 'saboteur') s.bullets[seat]--; (P.shots = P.shots || []).push(tgt); s.notes[seat].push(`You fire at ${s.names[tgt]}.`); break;
      case 'antidote': assert(role === 'saboteur' && s.antidote[seat] > 0, 'No antidote'); assert(living(tgt), 'Pick a living player'); s.antidote[seat]--; (P.anti = P.anti || []).push(tgt); s.notes[seat].push(`You give ${s.names[tgt]} the antidote.`); break;
      case 'research': assert(role === 'researcher' && !P.research, 'Your team already made an attempt this round'); assert(living(tgt) && s.roles[tgt] !== 'researcher', 'Pick a non-researcher'); P.research = tgt; range(s.n).filter(i => s.roles[i] === 'researcher').forEach(i => s.notes[i].push(`Research attempt on ${s.names[tgt]}.`)); break;
      case 'report': assert(role === 'reporter' && !P.reported, 'One report per round'); assert(living(tgt), 'Pick a living player'); P.reported = true; s.notes[seat].push(`${s.names[tgt]} is a ${s.roles[tgt] === 'civilian' ? 'civilian' : s.roles[tgt]}.`); break;
      default: throw new Error('Unknown action');
    }
    if (range(s.n).every(i => !s.alive[i] || s.ready[i])) vgResolve(s, now);
  },
  tick(s, now) { if (s.over || !s.deadline || now < s.deadline) return false; if (s.phase === 'night') vgResolve(s, now); return true; },
  view(s, seat) {
    const role = seat >= 0 ? s.roles[seat] : null;
    return {
      n: s.n, phase: s.phase, round: s.round, deadline: s.deadline, alive: s.alive, deaths: s.deaths, ann: s.ann.slice(-12), cure: s.cure,
      myRole: role, myNum: seat >= 0 ? s.nums[seat] : null, notes: seat >= 0 ? s.notes[seat] : [], ready: s.ready,
      partners: role === 'saboteur' || role === 'researcher' ? range(s.n).filter(i => i !== seat && s.roles[i] === role) : [],
      bullets: role === 'saboteur' ? s.bullets[seat] : role === 'marshal' ? 1 : 0, antidote: role === 'saboteur' ? s.antidote[seat] : 0, tested: seat >= 0 ? s.tested[seat] : true, outbreak: !!s.outbreak,
      roles: s.over ? s.roles : null, immune: s.over ? s.immune : null, nums: s.over ? s.nums : null, final: s.final || null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function vgRound(s, now) { s.round++; s.pend = {}; s.ready = Array(s.n).fill(false); s.phase = 'night'; s.deadline = now + s.roundMs; }
function vgSeatOfNum(s, num) { return s.nums.indexOf(num); }
function vgNextLiving(s, num, dir) { for (let k = 1; k <= s.n; k++) { const m = ((num - 1 + dir * k) % s.n + s.n) % s.n + 1; const i = vgSeatOfNum(s, m); if (s.alive[i]) return m; } return null; }
function vgKill(s, i, why) { if (!s.alive[i]) return; s.alive[i] = false; s.deaths.push({ seat: i, round: s.round, role: s.roles[i], why }); s.ann.push(`${s.names[i]} has died (${s.roles[i]}).`); }
function vgResolve(s, now) {
  const P = s.pend, anti = new Set(P.anti || []);
  (P.shots || []).forEach(t => vgKill(s, t, 'shot'));
  anti.forEach(t => { if (s.infected[t] !== null) { s.infected[t] = null; } });
  if (!s.outbreak && P.infect) {
    const sabs = range(s.n).filter(i => s.roles[i] === 'saboteur' && s.alive[i]); const picks = sabs.map(i => P.infect[i]).filter(x => x !== undefined);
    if (picks.length === sabs.length && new Set(picks).size === 1) { const t = picks[0]; if (s.alive[t]) { s.outbreak = s.nums[t]; s.infected[t] = s.round; s.fronts = [s.nums[t], s.nums[t]]; s.ann.push('The outbreak has begun.'); } }
  }
  if (P.research !== undefined) { if (P.research === s.immune) { s.cure++; s.ann.push(s.cure >= 2 ? 'The cure is complete!' : 'A cure is in preparation.'); } }
  // start of next round
  const nr = s.round + 1;
  if (s.fronts) {
    s.fronts = s.fronts.map((f, d) => {
      if (f === null) return null;
      const nx = vgNextLiving(s, f, d ? 1 : -1); if (nx === null) return null;
      const t = vgSeatOfNum(s, nx);
      if (anti.has(t)) return f;
      if (s.infected[t] === null && !(s.deaths.some(x => x.seat === t))) s.infected[t] = nr;
      return nx;
    });
    if (s.fronts[0] !== null && s.fronts[0] === s.fronts[1]) s.fronts = [s.fronts[0], null];
  }
  range(s.n).forEach(i => {
    if (s.infected[i] === null || !s.alive[i]) return;
    if (i === s.immune && nr > s.infected[i]) { s.infected[i] = null; return; }
    if (nr >= s.infected[i] + 2) vgKill(s, i, 'virus');
  });
  const sabsAlive = range(s.n).filter(i => s.roles[i] === 'saboteur' && s.alive[i]).length;
  const others = range(s.n).filter(i => i !== s.immune && s.roles[i] !== 'saboteur' && s.alive[i]).length;
  const infectedN = range(s.n).filter(i => s.alive[i] && s.infected[i] !== null).length;
  s.ann.push(`Round ${nr}: cure ${s.cure}/2 · ${infectedN} living player${infectedN === 1 ? ' is' : 's are'} infected.`);
  if (s.cure >= 2 || sabsAlive === 0) return vgEnd(s, 'citizens', s.cure >= 2 ? 'The cure is complete.' : 'Both saboteurs are dead.');
  if (others === 0) return vgEnd(s, 'saboteurs', 'Only the saboteurs and the immune remain.');
  if (s.outbreak && infectedN === 0 && (!s.fronts || s.fronts.every(f => f === null)) && nr > 8) return vgEnd(s, null, 'The virus has burned out.');
  if (nr > 10) return vgEnd(s, null, 'Ten rounds have passed.');
  vgRound(s, now);
}
function vgEnd(s, side, why) {
  const pieces = Array(s.n).fill(0); const R = s.round;
  const civAlive = range(s.n).filter(i => s.roles[i] === 'civilian' && s.alive[i]).length;
  range(s.n).forEach(i => {
    const r = s.roles[i];
    if (side === 'saboteurs' && r === 'saboteur') pieces[i] = 4;
    if (side === 'citizens' && ['civilian', 'researcher', 'reporter'].includes(r)) pieces[i] = 1 + civAlive + (s.cure >= 2 && r === 'researcher' ? 1 : 0) + (r === 'reporter' && s.alive[i] ? 1 : 0);
    if (r === 'marshal' && range(s.n).filter(j => s.roles[j] === 'saboteur').every(j => !s.alive[j])) { const d = Math.max(...s.deaths.filter(x => s.roles[x.seat] === 'saboteur').map(x => x.round)); pieces[i] = d <= 2 ? 4 : Math.max(0, 6 - d); }
    if (r === 'martyr' && !s.alive[i]) { const d = s.deaths.find(x => x.seat === i).round; pieces[i] = d <= 1 ? 3 : d <= 3 ? 2 : d <= 4 ? 1 : 0; }
  });
  s.final = { pieces, side };
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = `${why} ${side === 'citizens' ? 'The citizens win.' : side === 'saboteurs' ? 'The saboteurs win.' : 'No side wins.'}`; log(s, s.result);
}

/* =============== Rules Race (S1 Day 2 main, adapted) =============== */
const TRIGGERS = [
  { id: 'prison', text: 'someone rolls PRISON' }, { id: 'office', text: 'someone lands on an office' }, { id: 'three', text: 'someone rolls a 3' },
  { id: 'half', text: 'someone passes square 15' }, { id: 'escape', text: 'someone rolls ESCAPE' }, { id: 'overtake', text: 'someone is overtaken' },
];
const EFFECTS = [{ id: 'adv2', text: 'I move forward 2' }, { id: 'card', text: 'I get an escape-prison card' }, { id: 'back2', text: 'that player moves back 2' }, { id: 'adv1', text: 'I move forward 1' }];
const FACES = [1, 2, 2, 3, 'prison', 'escape'];
const OFFICES = [5, 11, 17, 23];
const rulesRace = {
  id: 'rules-race', name: 'Rules Race', ...S1('Main match', 2), min: 3, max: 12,
  options: [timerOpt(45)],
  active: s => s.phase === 'rules' ? range(s.n).filter(i => !s.rule[i]) : s.phase === 'roll' ? [s.order[s.turn]] : s.phase === 'office' ? [s.officeSeat] : [],
  setup({ n, names, options, now }) {
    const s = { n, names, rule: Array(n).fill(null), pos: Array(n).fill(0), jail: Array(n).fill(false), cards: Array(n).fill(0), finished: [], timer: Number(options.timer) || 0, feed: [], phase: 'rules', deadline: now + 90000, over: false, result: '', log: ['Write your personal rule: when something happens, you benefit.'] };
    return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'rules') {
      assert(!s.rule[seat], 'Rule locked'); const t = TRIGGERS.find(x => x.id === a.trigger), e = EFFECTS.find(x => x.id === a.effect); assert(t && e, 'Choose a trigger and an effect');
      s.rule[seat] = { t: t.id, e: e.id, text: `When ${t.text}, ${e.text}.` };
      if (s.rule.every(Boolean)) rrStart(s, now); return;
    }
    if (s.phase === 'office') {
      assert(seat === s.officeSeat, 'Not your choice');
      if (a.choice === 'card') { s.cards[seat]++; rrFeed(s, `${s.names[seat]} takes an escape card at the office.`); rrNext(s, now); }
      else { rrFeed(s, `${s.names[seat]} rolls again from the office.`); s.phase = 'roll'; s.again = true; s.deadline = T(s, now, 45); }
      return;
    }
    assert(s.phase === 'roll' && s.order[s.turn] === seat, 'Not your turn');
    if (a.type === 'usecard') { assert(s.jail[seat] && s.cards[seat] > 0, 'No card to use'); s.cards[seat]--; s.jail[seat] = false; rrFeed(s, `${s.names[seat]} uses an escape card.`); return; }
    rrRoll(s, seat, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'rules') { range(s.n).forEach(i => { if (!s.rule[i]) { const t = pick(TRIGGERS), e = pick(EFFECTS); s.rule[i] = { t: t.id, e: e.id, text: `When ${t.text}, ${e.text}.` }; } }); rrStart(s, now); return true; }
    if (s.phase === 'roll') { rrRoll(s, s.order[s.turn], now); return true; }
    if (s.phase === 'office') { rulesRace.action(s, s.officeSeat, { choice: 'card' }, now); return true; }
    return false;
  },
  view(s, seat) { return { n: s.n, phase: s.phase, rules: s.phase === 'rules' ? s.rule.map(Boolean) : s.rule, myRule: seat >= 0 ? s.rule[seat] : null, triggers: TRIGGERS, effects: EFFECTS, pos: s.pos, jail: s.jail, cards: s.cards, order: s.order, turn: s.turn, finished: s.finished, feed: s.feed.slice(-16), lastRoll: s.lastRoll, offices: OFFICES, officeSeat: s.officeSeat, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function rrFeed(s, t) { s.feed.push(t); }
function rrStart(s, now) {
  s.order = range(s.n).sort((a, b) => s.rule[a].text.length - s.rule[b].text.length || a - b); s.turn = 0;
  s.phase = 'roll'; s.deadline = T(s, now, 45); log(s, `Turn order by rule length: ${s.order.map(i => s.names[i]).join(' → ')}.`);
}
function rrTrigger(s, trig, actor) {
  range(s.n).forEach(o => {
    if (!s.rule[o] || s.rule[o].t !== trig || s.finished.includes(o)) return;
    const e = s.rule[o].e;
    if (e === 'adv2' || e === 'adv1') { s.pos[o] = Math.min(30, s.pos[o] + (e === 'adv2' ? 2 : 1)); }
    if (e === 'card') s.cards[o]++;
    if (e === 'back2' && actor !== undefined && actor !== o) s.pos[actor] = Math.max(0, s.pos[actor] - 2);
    rrFeed(s, `⚡ ${s.names[o]}'s rule fires: ${s.rule[o].text}`);
    if (s.pos[o] >= 30 && !s.finished.includes(o)) { s.finished.push(o); rrFeed(s, `${s.names[o]} crosses the finish line (#${s.finished.length})!`); }
  });
}
function rrRoll(s, seat, now) {
  const f = pick(FACES); s.lastRoll = { seat, f };
  rrFeed(s, `${s.names[seat]} rolls ${typeof f === 'number' ? f : f.toUpperCase()}.`);
  if (f === 'prison') { s.jail[seat] = true; rrTrigger(s, 'prison', seat); return rrNext(s, now); }
  if (f === 'escape') { s.jail[seat] = false; rrTrigger(s, 'escape', seat); return rrNext(s, now); }
  if (s.jail[seat]) { rrFeed(s, `${s.names[seat]} is in prison and cannot move.`); return rrNext(s, now); }
  const before = s.pos[seat]; s.pos[seat] = Math.min(30, before + f);
  if (f === 3) rrTrigger(s, 'three', seat);
  if (before < 15 && s.pos[seat] >= 15) rrTrigger(s, 'half', seat);
  range(s.n).forEach(o => { if (o !== seat && s.pos[o] > before && s.pos[o] < s.pos[seat]) rrTrigger(s, 'overtake', o); });
  if (s.pos[seat] >= 30) { if (!s.finished.includes(seat)) { s.finished.push(seat); rrFeed(s, `${s.names[seat]} crosses the finish line (#${s.finished.length})!`); } return rrNext(s, now); }
  if (OFFICES.includes(s.pos[seat]) && !s.again) { rrTrigger(s, 'office', seat); s.phase = 'office'; s.officeSeat = seat; s.deadline = T(s, now, 30); return; }
  rrNext(s, now);
}
function rrNext(s, now) {
  s.again = false; s.phase = 'roll';
  if (s.finished.length >= Math.min(3, s.n - 1) || s.feed.length > 600) return rrEnd(s);
  for (let k = 1; k <= s.n; k++) { const t = (s.turn + k) % s.n; if (!s.finished.includes(s.order[t])) { s.turn = t; break; } }
  s.deadline = T(s, now, 45);
}
function rrEnd(s) {
  const rest = range(s.n).filter(i => !s.finished.includes(i)).sort((a, b) => s.pos[b] - s.pos[a]);
  s.ranking = [...s.finished, ...rest];
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = `Finish order: ${s.ranking.slice(0, 3).map((i, k) => `${k + 1}. ${s.names[i]}`).join(', ')}. Last: ${s.names[s.ranking[s.ranking.length - 1]]}.`; log(s, s.result);
}

module.exports = [virusGame, rulesRace, zoo, equationHighLow, fourWay];
