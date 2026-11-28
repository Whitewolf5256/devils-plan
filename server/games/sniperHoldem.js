const { assert, log, shuffle, range, cmpArr } = require('../util');

const CATS = ['High Card', 'Pair', 'Two Pair', 'Triple', 'Straight', 'Full House', 'Four of a Kind'];

function eval5(v) {
  const s = [...v].sort((a, b) => b - a);
  const cnt = {};
  s.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const g = Object.entries(cnt).map(([x, c]) => [c, +x]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const u = [...new Set(s)];
  const straight = u.length === 5 && u[0] - u[4] === 4;
  if (g[0][0] === 4) return { cat: 6, key: g[0][1], score: [6, g[0][1], g[1][1]] };
  if (g[0][0] === 3 && g[1][0] === 2) return { cat: 5, key: g[0][1], score: [5, g[0][1], g[1][1]] };
  if (straight) return { cat: 4, key: u[0], score: [4, u[0]] };
  if (g[0][0] === 3) return { cat: 3, key: g[0][1], score: [3, g[0][1], ...g.slice(1).map(x => x[1])] };
  if (g[0][0] === 2 && g[1][0] === 2) return { cat: 2, key: g[0][1], score: [2, g[0][1], g[1][1], g[2][1]] };
  if (g[0][0] === 2) return { cat: 1, key: g[0][1], score: [1, g[0][1], ...g.slice(1).map(x => x[1])] };
  return { cat: 0, key: s[0], score: [0, ...s] };
}
function best6(cards) {
  let best = null;
  for (let skip = 0; skip < 6; skip++) {
    const e = eval5(cards.filter((_, i) => i !== skip));
    if (!best || cmpArr(e.score, best.score) > 0) best = e;
  }
  return best;
}
const handName = (cat, key) => `${CATS[cat]} (${key})`;

module.exports = {
  id: 'sniper-holdem', name: "Sniper Hold'em", season: 2, min: 2, max: 8,
  options: [
    { key: 'timer', label: 'Action timer', default: 45, choices: [{ value: 0, label: 'None' }, { value: 30, label: '30s' }, { value: 45, label: '45s' }, { value: 90, label: '90s' }] },
    { key: 'chips', label: 'Starting chips', default: 60, choices: [{ value: 30, label: '30 (fast)' }, { value: 60, label: '60 (show)' }] },
  ],
  setup({ n, names, options, now }) {
    const start = Number(options.chips) || 60;
    const s = {
      n, names, chips: Array(n).fill(start), status: Array(n).fill('in'), escapeCost: 75,
      dealer: shuffle(range(n))[0] - 1, timer: Number(options.timer) || 0, handNo: 0, phase: 'between',
      hand: null, lastShow: null, ready: Array(n).fill(false), deadline: now + 3000, over: false, result: '', loser: null,
      log: [`Everyone starts with ${start} chips. Pay 75 between hands to escape.`],
    };
    return s;
  },
  action(s, seat, a, now) {
    if (a.type === 'escape') {
      assert(s.phase === 'between', 'You can only escape between hands');
      assert(s.status[seat] === 'in', 'You already escaped');
      assert(s.chips[seat] >= s.escapeCost, `You need ${s.escapeCost} chips to escape`);
      doEscape(s, seat, a.dist);
      checkEnd(s, now);
      return;
    }
    if (a.type === 'ready') { assert(s.phase === 'between', 'Not now'); s.ready[seat] = true; return; }
    const h = s.hand;
    assert(h && (s.phase === 'bet' || s.phase === 'snipe'), 'Wait for the next hand');
    assert(h.toAct === seat, 'Not your turn');
    if (s.phase === 'bet') betAction(s, seat, a, now);
    else snipeAction(s, seat, a, now);
  },
  tick(s, now) {
    if (s.over) return false;
    if (s.phase === 'between') {
      const waiting = range(s.n).filter(i => s.status[i] === 'in' && s.chips[i] > 0);
      if (now >= s.deadline || (waiting.length && waiting.every(i => s.ready[i]))) { nextHand(s, now); return true; }
      return false;
    }
    if (!s.deadline || now < s.deadline) return false;
    const h = s.hand;
    if (s.phase === 'bet') betAction(s, h.toAct, h.committed[h.toAct] === h.bet ? { type: 'check' } : { type: 'fold' }, now);
    else if (s.phase === 'snipe') snipeAction(s, h.toAct, { type: 'pass' }, now);
    return true;
  },
  view(s, seat) {
    const h = s.hand;
    const showAll = (s.phase === 'between' || s.over) && s.lastShow;
    let me = null;
    if (h && seat >= 0 && h.priv[seat]) me = { cards: h.priv[seat], best: h.board.length === 4 ? best6([...h.priv[seat], ...h.board]) : null };
    return {
      n: s.n, chips: s.chips, status: s.status, phase: s.phase, handNo: s.handNo, deadline: s.deadline, escapeCost: s.escapeCost,
      ready: s.ready, cats: CATS, me,
      hand: h ? {
        board: h.board, pot: h.pot, bet: h.bet, cap: h.cap, committed: h.committed, folded: h.folded, dealt: h.dealt,
        toAct: h.toAct, street: h.street, snipes: h.snipes, first: h.first,
      } : null,
      lastShow: showAll ? s.lastShow : null, over: s.over, result: s.result, loser: s.loser, log: s.log.slice(-30),
    };
  },
};

function active(s) { return range(s.n).filter(i => s.status[i] === 'in'); }

function doEscape(s, seat, dist) {
  s.chips[seat] -= s.escapeCost;
  const spare = s.chips[seat];
  s.chips[seat] = 0;
  s.status[seat] = 'escaped';
  const others = active(s);
  let given = Array(s.n).fill(0);
  let valid = false;
  if (dist && typeof dist === 'object' && others.length) {
    const g = Array(s.n).fill(0);
    let total = 0, ok = true;
    for (const i of others) { const x = Number(dist[i] || 0); if (!Number.isInteger(x) || x < 0) ok = false; g[i] = x; total += x; }
    const zeros = others.filter(i => s.chips[i] === 0);
    if (spare >= zeros.length && zeros.some(i => g[i] < 1)) ok = false;
    if (ok && total === spare) { given = g; valid = true; }
  }
  if (!valid && others.length) {
    const each = Math.floor(spare / others.length);
    others.forEach((i, k) => given[i] = each + (k < spare % others.length ? 1 : 0));
  }
  others.forEach(i => s.chips[i] += given[i]);
  log(s, `${s.names[seat]} ESCAPES! Spare chips handed out: ${others.filter(i => given[i]).map(i => `${s.names[i]} +${given[i]}`).join(', ') || 'none'}.`);
}

function checkEnd(s, now) {
  let act = active(s);
  if (act.length <= 1) {
    s.over = true; s.phase = 'over'; s.deadline = null;
    s.loser = act[0] ?? null;
    s.result = s.loser !== null ? `${s.names[s.loser]} is the last player at the table and loses. Everyone else escaped.` : 'Everyone escaped!';
    log(s, s.result);
    return true;
  }
  const withChips = act.filter(i => s.chips[i] > 0);
  if (withChips.length === 1) {
    const w = withChips[0];
    log(s, `${s.names[w]} is the only player with chips and must escape.`);
    s.chips[w] = Math.max(s.chips[w], s.escapeCost);
    doEscape(s, w, null);
    return checkEnd(s, now);
  }
  return false;
}

function nextHand(s, now) {
  if (checkEnd(s, now)) return;
  const act = active(s).filter(i => s.chips[i] > 0);
  s.handNo++;
  // rotate first player clockwise among players with chips
  let first = s.dealer;
  for (let k = 1; k <= s.n; k++) { const c = (s.dealer + k + s.n) % s.n; if (act.includes(c)) { first = c; break; } }
  s.dealer = first;
  const deck = [];
  for (let v = 1; v <= 10; v++) for (let k = 0; k < 4; k++) deck.push(v);
  shuffle(deck);
  const h = {
    deck, priv: Array(s.n).fill(null), board: [], pot: 0, committed: Array(s.n).fill(0), folded: Array(s.n).fill(true),
    dealt: Array(s.n).fill(false), start: [...s.chips], first, street: 1, snipes: [], bet: 0, toAct: null, need: [],
  };
  for (const i of act) {
    h.dealt[i] = true; h.folded[i] = false;
    h.priv[i] = [deck.pop(), deck.pop()];
    s.chips[i] -= 1; h.committed[i] = 1; h.pot += 1;
  }
  h.cap = Math.min(...act.map(i => h.start[i]));
  h.bet = 1;
  h.board.push(deck.pop(), deck.pop());
  s.hand = h; s.lastShow = null; s.ready = Array(s.n).fill(false);
  log(s, `Hand ${s.handNo}: ${act.length} players ante 1. Two shared cards revealed.`);
  startBetting(s, now);
}

function seatsFrom(s, first, pred) {
  const out = [];
  for (let k = 0; k < s.n; k++) { const i = (first + k) % s.n; if (pred(i)) out.push(i); }
  return out;
}
function startBetting(s, now) {
  const h = s.hand;
  s.phase = 'bet';
  h.need = seatsFrom(s, h.first, i => !h.folded[i]);
  h.toAct = h.need[0];
  s.deadline = s.timer ? now + s.timer * 1000 : null;
}
function betAction(s, seat, a, now) {
  const h = s.hand;
  const pay = target => { const d = target - h.committed[seat]; s.chips[seat] -= d; h.committed[seat] = target; h.pot += d; };
  const nm = s.names[seat];
  if (a.type === 'fold') { h.folded[seat] = true; log(s, `${nm} folds.`); }
  else if (a.type === 'check') { assert(h.committed[seat] === h.bet, 'You must call, raise or fold'); log(s, `${nm} checks.`); }
  else if (a.type === 'call') { assert(h.committed[seat] < h.bet, 'Nothing to call — check'); pay(h.bet); log(s, `${nm} calls.`); }
  else if (a.type === 'raise') {
    const to = Number(a.to);
    assert(h.bet < h.cap, 'Betting is capped by the shortest stack');
    assert(Number.isInteger(to) && to > h.bet && to <= h.cap, `Raise to between ${h.bet + 1} and ${h.cap} total`);
    pay(to); h.bet = to;
    h.need = seatsFrom(s, seat, i => !h.folded[i] && i !== seat);
    log(s, `${nm} raises to ${to}.`);
  } else throw new Error('Unknown action');
  h.need = h.need.filter(i => i !== seat && !h.folded[i]);
  const alive = range(s.n).filter(i => h.dealt[i] && !h.folded[i]);
  if (alive.length === 1) return award(s, [alive[0]], now, 'everyone else folded', false);
  if (h.need.length) { h.toAct = h.need[0]; s.deadline = s.timer ? now + s.timer * 1000 : null; return; }
  if (h.street === 1) {
    h.street = 2; h.board.push(h.deck.pop(), h.deck.pop());
    log(s, 'Two more shared cards revealed.');
    return startBetting(s, now);
  }
  s.phase = 'snipe';
  h.need = seatsFrom(s, h.first, i => !h.folded[i]);
  h.toAct = h.need[0];
  s.deadline = s.timer ? now + s.timer * 1000 : null;
  log(s, 'Sniping begins. Name a hand to shoot down, or pass.');
}
function snipeAction(s, seat, a, now) {
  const h = s.hand;
  if (a.type === 'snipe') {
    const cat = Number(a.cat), num = Number(a.num);
    assert(cat >= 0 && cat <= 6 && num >= 1 && num <= 10, 'Choose a hand type and number');
    h.snipes.push({ seat, cat, num });
    log(s, `${s.names[seat]} snipes ${handName(cat, num)}!`);
  } else { assert(a.type === 'pass', 'Snipe or pass'); log(s, `${s.names[seat]} passes.`); }
  h.need = h.need.filter(i => i !== seat);
  if (h.need.length) { h.toAct = h.need[0]; s.deadline = s.timer ? now + s.timer * 1000 : null; return; }
  showdown(s, now);
}
function showdown(s, now) {
  const h = s.hand;
  const alive = range(s.n).filter(i => h.dealt[i] && !h.folded[i]);
  const res = alive.map(i => {
    const e = best6([...h.priv[i], ...h.board]);
    const sniped = h.snipes.some(x => x.cat === e.cat && x.num === e.key);
    return { seat: i, ...e, sniped, full: [...e.score, Math.max(...h.priv[i])] };
  });
  const live = res.filter(r => !r.sniped);
  let winners;
  if (!live.length) winners = alive;
  else {
    live.sort((a, b) => cmpArr(b.full, a.full));
    winners = live.filter(r => cmpArr(r.full, live[0].full) === 0).map(r => r.seat);
  }
  s.lastShow = { hands: res.map(r => ({ seat: r.seat, cards: h.priv[r.seat], name: handName(r.cat, r.key), sniped: r.sniped })), board: h.board, snipes: h.snipes };
  award(s, winners, now, live.length ? 'showdown' : 'every hand was sniped', true);
}
function award(s, winners, now, why, shown) {
  const h = s.hand;
  const ordered = seatsFrom(s, h.first, i => winners.includes(i));
  const each = Math.floor(h.pot / ordered.length);
  let rem = h.pot - each * ordered.length;
  const got = {};
  ordered.forEach(i => { const x = each + (rem-- > 0 ? 1 : 0); s.chips[i] += x; got[i] = x; });
  log(s, `${ordered.map(i => `${s.names[i]} wins ${got[i]}`).join(', ')} (${why}).`);
  if (!shown) s.lastShow = { hands: [], board: h.board, snipes: h.snipes, note: why };
  s.lastShow.winners = ordered; s.lastShow.pot = h.pot;
  s.hand = null;
  s.phase = 'between';
  s.deadline = now + 12000;
  s.ready = Array(s.n).fill(false);
  checkEnd(s, now);
}
