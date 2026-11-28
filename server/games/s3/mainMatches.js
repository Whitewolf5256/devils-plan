const { assert, log, shuffle, range, rint, pick } = require('../../util');
const T = (s, now, sec) => s.timer ? now + sec * 1000 : null;
const timerOpt = (def = 45) => ({ key: 'timer', label: 'Decision timer', default: def, choices: [{ value: 0, label: 'None' }, { value: 30, label: '30s' }, { value: 45, label: '45s' }, { value: 90, label: '90s' }] });

/* =============== Heavy 13 (S3 prison) =============== */
const CHIPS = ['r', 'r', 'g', 'g', 'b', 'b', 'w'];
const heavy13 = {
  id: 'heavy-13', name: 'Heavy 13', season: 3, meta: { day: 1, type: 'Prison match' }, min: 3, max: 7, secret: true,
  options: [timerOpt(45)],
  active: s => s.phase === 'submit' ? range(s.n).filter(i => !s.sub[i]) : s.phase === 'place' ? [s.queue[0]] : [],
  setup({ n, names, options, now }) {
    const s = { n, names, timer: Number(options.timer) || 0, round: 0, marker: rint(0, n - 1), stands: { r: [], g: [], b: [] }, pen: Array(n).fill(0), lastPen: Array(n).fill(0), over: false, result: '', log: [], reveal: null };
    h13Refill(s); h13Round(s, now);
    return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'submit') {
      assert(!s.sub[seat], 'Already submitted');
      const c = Number(a.card), ch = a.chip;
      assert(s.cards[seat].includes(c), 'Pick one of your cards'); assert(s.chips[seat].includes(ch), 'Pick one of your chips');
      s.sub[seat] = { card: c, chip: ch };
      if (s.sub.every(Boolean)) h13Reveal(s, now);
      return;
    }
    assert(s.phase === 'place' && s.queue[0] === seat, 'Not your turn to place');
    if (a.type === 'pass') {
      assert(!s.passed[seat], 'You already passed this round');
      s.passed[seat] = true; s.queue.shift(); s.passQ.unshift(seat);
      log(s, `${s.names[seat]} passes.`);
    } else {
      const sub = s.sub[seat];
      const stand = sub.chip === 'w' ? a.stand : sub.chip;
      assert(['r', 'g', 'b'].includes(stand), 'Choose a stand');
      h13Place(s, seat, stand, sub.card); s.queue.shift();
    }
    h13Next(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'submit') {
      range(s.n).forEach(i => { if (!s.sub[i]) s.sub[i] = { card: Math.min(...s.cards[i]), chip: ['r', 'g', 'b', 'w'].find(c => s.chips[i].includes(c)) }; });
      h13Reveal(s, now); return true;
    }
    if (s.phase === 'place') {
      const seat = s.queue[0], sub = s.sub[seat];
      let stand = sub.chip;
      if (stand === 'w') { const ok = ['r', 'g', 'b'].filter(k => sum(s.stands[k]) + sub.card < 13).sort((x, y) => sum(s.stands[x]) - sum(s.stands[y])); stand = ok[0] || ['r', 'g', 'b'].sort((x, y) => s.stands[x].length - s.stands[y].length)[0]; }
      h13Place(s, seat, stand, sub.card); s.queue.shift(); h13Next(s, now); return true;
    }
    if (s.phase === 'result') { h13Round(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return {
      n: s.n, round: s.round, phase: s.phase, stands: s.stands, pen: s.pen, marker: s.marker, deadline: s.deadline,
      myCards: seat >= 0 ? s.cards[seat] : null, myChips: seat >= 0 ? s.chips[seat] : null, mySub: seat >= 0 ? s.sub[seat] : null,
      subDone: s.sub.map(Boolean), reveal: s.reveal, queue: s.queue, passed: s.passed, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
const sum = a => a.reduce((t, x) => t + x, 0);
function h13Refill(s) { s.cards = range(s.n).map(() => [0, 1, 2, 3, 4, 5, 6]); s.chips = range(s.n).map(() => [...CHIPS]); }
function h13Round(s, now) {
  if (s.round >= 14) return h13End(s);
  if (s.round === 7) { h13Refill(s); log(s, 'Half-time: fresh cards and chips for everyone.'); }
  s.round++; s.sub = Array(s.n).fill(null); s.passed = Array(s.n).fill(false); s.passQ = []; s.queue = []; s.reveal = null;
  s.phase = 'submit'; s.deadline = T(s, now, 45);
}
function h13Reveal(s, now) {
  s.sub.forEach((x, i) => { s.cards[i].splice(s.cards[i].indexOf(x.card), 1); s.chips[i].splice(s.chips[i].indexOf(x.chip), 1); });
  const cw = i => (i - s.marker + s.n) % s.n;
  const order = range(s.n).sort((a, b) => (s.sub[a].chip === 'w' ? 0 : 1) - (s.sub[b].chip === 'w' ? 0 : 1) || s.sub[b].card - s.sub[a].card || cw(a) - cw(b));
  s.queue = order; s.reveal = s.sub.map(x => ({ ...x }));
  log(s, `Round ${s.round} revealed: ${order.map(i => `${s.names[i]} ${s.sub[i].card}${s.sub[i].chip === 'w' ? '🌈' : ''}`).join(', ')}`);
  s.phase = 'place'; s.deadline = T(s, now, 30);
}
function h13Place(s, seat, stand, w) {
  const st = s.stands[stand];
  if (sum(st) + w >= 13) {
    const took = st.length;
    s.pen[seat] += took; s.lastPen[seat] = s.round * 100 + s.n - s.queue.length; s.marker = seat;
    log(s, `${s.names[seat]} tips the ${stand.toUpperCase()} stand to ${sum(st) + w} and takes ${took} cube${took === 1 ? '' : 's'}!`);
    s.stands[stand] = [w];
  } else { st.push(w); log(s, `${s.names[seat]} places ${w} on ${stand.toUpperCase()} (${sum(st)}).`); }
}
function h13Next(s, now) {
  if (!s.queue.length && s.passQ.length) { s.queue = s.passQ.splice(0); s.passed = s.passed.map(() => true); }
  if (!s.queue.length) { s.phase = 'result'; s.deadline = now + 4000; return; }
  s.deadline = T(s, now, 30);
}
function h13End(s) {
  const rank = range(s.n).sort((a, b) => s.pen[a] - s.pen[b] || s.lastPen[a] - s.lastPen[b]);
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = `${s.names[rank[0]]} wins with ${s.pen[rank[0]]} penalty point${s.pen[rank[0]] === 1 ? '' : 's'}. Out: ${rank.slice(-2).map(i => s.names[i]).join(' & ')}.`;
  log(s, s.result);
}

/* =============== Russian Roulette (S3 prison) =============== */
const russianRoulette = {
  id: 'russian-roulette', name: 'Russian Roulette', season: 3, meta: { day: 2, type: 'Prison match' }, min: 3, max: 6, secret: true,
  options: [timerOpt(45)],
  active: s => s.phase === 'act' ? [s.order[s.turn]] : [],
  setup({ n, names, options, now }) {
    const marked = Array(n).fill(false); shuffle(range(n)).slice(0, n >= 4 ? 2 : 1).forEach(i => marked[i] = true);
    const s = { n, names, marked, credits: Array(n).fill(16), inst: Array(n).fill(0), opener: 0, round: 0, timer: Number(options.timer) || 0, priv: range(n).map(() => []), pub: [], over: false, result: '', log: [] };
    rrRound(s, now);
    return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'act' && s.order[s.turn] === seat, 'Not your turn');
    const n = s.n, pair = Number(a.slot), p2 = (pair + 1) % n, L = i => String.fromCharCode(65 + i);
    const pay = c => { assert(s.credits[seat] >= c, `You need ${c} credit${c > 1 ? 's' : ''}`); s.credits[seat] -= c; };
    if (a.type === 'public') {
      assert(pair >= 0 && pair < n, 'Pick a pair'); pay(1);
      const msg = `${L(pair)} ${s.marked[pair] ? 'MARKED' : 'clear'}, ${L(p2)} ${s.marked[p2] ? 'MARKED' : 'clear'}`;
      s.pub.push({ round: s.round, by: seat, text: msg }); log(s, `${s.names[seat]} looks publicly: ${msg}.`);
    } else if (a.type === 'private') {
      assert(pair >= 0 && pair < n, 'Pick a pair'); pay(2);
      s.priv[seat].push({ round: s.round, text: `${L(pair)} ${s.marked[pair] ? 'MARKED' : 'clear'}, ${L(p2)} ${s.marked[p2] ? 'MARKED' : 'clear'}` });
      log(s, `${s.names[seat]} takes a private action.`);
    } else if (a.type === 'rotate') {
      const k = Number(a.steps); assert(k === 1 || k === 2, 'Rotate 1 or 2'); pay(k + 2);
      s.marked = range(n).map(i => s.marked[(i - k + n) % n]);
      log(s, `${s.names[seat]} rotates the wheel ${k} place${k > 1 ? 's' : ''} clockwise.`); s.pub.push({ round: s.round, by: seat, text: `rotated ${k}` });
    } else if (a.type === 'pay') {
      const c = Number(a.amount); assert(c >= 1 && c <= 3, 'Pay 1–3'); pay(c);
      s.inst[seat] += c;
      if (s.inst[seat] >= 6) {
        assert(pair >= 0 && pair < n, 'Choose the two adjacent slots to swap');
        [s.marked[pair], s.marked[p2]] = [s.marked[p2], s.marked[pair]];
        s.inst[seat] = 0; s.priv[seat].push({ round: s.round, text: `You swapped ${L(pair)} and ${L(p2)}` });
      }
      log(s, `${s.names[seat]} takes a private action.`);
    } else throw new Error('Unknown action');
    rrNext(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    const seat = s.order[s.turn]; s.credits[seat] = Math.max(0, s.credits[seat] - 1); log(s, `${s.names[seat]} ran out of time (−1).`);
    rrNext(s, now); return true;
  },
  view(s, seat) {
    return {
      n: s.n, round: s.round, phase: s.phase, order: s.order, turn: s.turn, myCredits: seat >= 0 ? s.credits[seat] : null, broke: s.credits.map(c => c === 0),
      myInst: seat >= 0 ? s.inst[seat] : 0, priv: seat >= 0 ? s.priv[seat] : [], pub: s.pub.slice(-20), deadline: s.deadline,
      marked: s.over ? s.marked : null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function rrRound(s, now) {
  s.round++; s.order = range(s.n).map(k => (s.opener + k) % s.n); s.turn = 0; s.opener = (s.opener - 1 + s.n) % s.n;
  s.phase = 'act'; rrSkip(s, now);
}
function rrSkip(s, now) {
  while (s.turn < s.n && s.credits[s.order[s.turn]] === 0) s.turn++;
  if (s.turn >= s.n) return rrRound(s, now);
  s.deadline = T(s, now, 45);
}
function rrNext(s, now) {
  const broke = s.credits.filter(c => c === 0).length;
  if (broke >= Math.max(1, s.n - 3) || s.round > 40) return rrEnd(s);
  s.turn++; rrSkip(s, now);
}
function rrEnd(s) {
  s.over = true; s.phase = 'over'; s.deadline = null;
  const dead = range(s.n).filter(i => s.marked[i]);
  s.result = `The wheel opens… ${dead.map(i => s.names[i]).join(' & ')} face${dead.length > 1 ? '' : 's'} the marked token${dead.length > 1 ? 's' : ''} and ${dead.length > 1 ? 'are' : 'is'} eliminated.`;
  log(s, s.result);
}

/* =============== Gem Black Market (S3 main) =============== */
const GEMS = [['D', 5], ['D', 6], ['G', 4], ['G', 5], ['S', 2], ['S', 3], ['S', 4], ['B', 1], ['B', 1], ['B', 2], ['B', 2]];
const gemBlackMarket = {
  id: 'gem-black-market', name: 'Gem Black Market', season: 3, meta: { day: 3, type: 'Main match' }, min: 3, max: 9, secret: true,
  options: [timerOpt(45)],
  active: s => s.phase === 'swap' ? [s.seq[s.step]] : [],
  setup({ n, names, options, now }) {
    const order = shuffle(range(n));
    const cyc = shuffle(range(n)); const link = Array(n);
    cyc.forEach((p, k) => link[p] = cyc[(k + 1) % n]);
    const gems = GEMS.slice(0, n + 2).map(([k, v]) => ({ k, v }));
    const s = { n, names, order, link, deckBase: [...gems, { k: 'X', v: -6 }, { k: 'X', v: -4 }], first: order[0], round: 0, pts: Array(n).fill(0), peekUsed: Array(n).fill(false), timer: Number(options.timer) || 0, over: false, result: '', log: [`Seat order: ${order.map(i => names[i]).join(' → ')}`] };
    gbmRound(s, now);
    return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'swap' && s.seq[s.step] === seat, 'Not your turn');
    if (a.type === 'peek') {
      assert(!s.peekUsed[seat], 'You already used your peek'); s.peekUsed[seat] = true;
      const c = a.target === 'bin' ? s.bin : s.buyer[Number(a.idx)]; assert(c, 'Pick a buyer card or the bin');
      s.peeks[seat].push({ what: a.target === 'bin' ? 'Bin' : `Buyer card ${Number(a.idx) + 1}`, card: c }); return;
    }
    assert(a.type === 'swap', 'Swap a card');
    gbmSwap(s, seat, a.target, Number(a.idx), now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'swap') { const seat = s.seq[s.step]; if (s.hand[seat].k === 'X') gbmSwap(s, seat, 'player', s.order[(s.order.indexOf(seat) + 1) % s.n], now); else gbmSwap(s, seat, 'bin', 0, now); return true; }
    if (s.phase === 'result') { if (s.round >= 3) gbmEnd(s); else gbmRound(s, now); return true; }
    return false;
  },
  view(s, seat) {
    const reveal = s.phase === 'result' || s.over;
    return {
      n: s.n, order: s.order, round: s.round, phase: s.phase, seq: s.seq, step: s.step, deadline: s.deadline,
      known: seat >= 0 ? s.known[seat] : null, myLink: seat >= 0 ? s.link[seat] : null, peekUsed: seat >= 0 ? s.peekUsed[seat] : true, peeks: seat >= 0 ? s.peeks[seat] : [],
      swaps: s.swaps.slice(-20), pts: s.pts, roundPts: s.roundPts, hands: reveal ? s.hand : null, buyer: reveal ? s.buyer : null, bin: reveal ? s.bin : null,
      links: s.over ? s.link : null, finals: s.finals || null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function gbmRound(s, now) {
  s.round++;
  const d = shuffle(s.deckBase.map(c => ({ ...c })));
  s.hand = range(s.n).map(() => d.pop()); s.buyer = [d.pop(), d.pop(), d.pop()]; s.bin = d.pop();
  s.known = s.hand.map(c => ({ ...c })); s.bombBonus = Array(s.n).fill(0); s.peeks = range(s.n).map(() => []); s.swaps = []; s.roundPts = null;
  const k = s.order.indexOf(s.first); const fw = range(s.n).map(j => s.order[(k + j) % s.n]);
  s.seq = [...fw, ...[...fw].reverse()]; s.step = 0; s.phase = 'swap'; s.deadline = T(s, now, 45);
  log(s, `Round ${s.round}: ${s.names[s.first]} swaps first.`);
}
function gbmSwap(s, seat, target, idx, now) {
  const mine = s.hand[seat];
  if (mine.k === 'X') assert(target === 'player', 'A bomb can only be swapped with another player');
  if (target === 'player') {
    assert(idx >= 0 && idx < s.n && idx !== seat, 'Pick another player');
    const theirs = s.hand[idx];
    if (mine.k === 'X') { /* giving away a bomb earns nothing */ }
    if (theirs.k === 'X') s.bombBonus[idx] += 3;
    s.hand[seat] = theirs; s.hand[idx] = mine;
    s.known[seat] = { ...theirs }; s.known[idx] = null;
    s.swaps.push(`${s.names[seat]} ↔ ${s.names[idx]}`);
  } else if (target === 'buyer') {
    assert(idx >= 0 && idx < 3, 'Pick a buyer card');
    const c = s.buyer[idx]; s.buyer[idx] = mine; s.hand[seat] = c; s.known[seat] = { ...c };
    s.swaps.push(`${s.names[seat]} ↔ buyer card ${idx + 1}`);
  } else {
    const c = s.bin; s.bin = mine; s.hand[seat] = c; s.known[seat] = { ...c };
    s.swaps.push(`${s.names[seat]} ↔ bin`);
  }
  s.step++;
  if (s.step < s.seq.length) {
    const nx = s.seq[s.step];
    if (s.known[nx] === null) s.known[nx] = { ...s.hand[nx] };
    s.deadline = T(s, now, 45); return;
  }
  // score
  const buyerKinds = {}; s.buyer.forEach(c => { if (c.k !== 'X') buyerKinds[c.k] = (buyerKinds[c.k] || 0) + 1; });
  s.roundPts = range(s.n).map(i => { const c = s.hand[i]; return (c.k === 'X' ? c.v : c.v * (buyerKinds[c.k] || 0)) + s.bombBonus[i]; });
  s.roundPts.forEach((p, i) => s.pts[i] += p);
  const b6 = s.hand.findIndex(c => c.k === 'X' && c.v === -6), b4 = s.hand.findIndex(c => c.k === 'X' && c.v === -4);
  if (b6 >= 0) s.first = b6; else if (b4 >= 0) s.first = b4;
  log(s, `Round ${s.round} scored: ${range(s.n).map(i => `${s.names[i]} ${s.roundPts[i] >= 0 ? '+' : ''}${s.roundPts[i]}`).join(', ')}.`);
  s.phase = 'result'; s.deadline = now + 10000;
}
function gbmEnd(s) {
  s.finals = range(s.n).map(i => s.pts[i] * s.pts[s.link[i]]);
  const best = Math.max(...s.finals); const top = range(s.n).filter(i => s.finals[i] === best);
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = `${top.map(i => s.names[i]).join(' & ')} win${top.length > 1 ? '' : 's'} with a final score of ${best}.`;
  log(s, s.result);
}

/* =============== Piggy Bank (S3 prison) =============== */
const piggyBank = {
  id: 'piggy-bank', name: 'Piggy Bank', season: 3, meta: { day: 3, type: 'Prison match' }, min: 3, max: 6, secret: false,
  options: [],
  active: s => s.phase === 'drop' ? [s.cur] : s.phase === 'answer' ? [s.recv] : s.phase === 'doubt' ? range(s.n).filter(i => i !== s.recv) : s.phase === 'declare' ? range(s.n).filter(i => !s.reset.includes(i) && s.decl[i] === undefined) : [],
  setup({ n, names, now }) {
    const s = { n, names, jars: [], hold: range(n).map(() => []), pts: Array(n).fill(0), color: 'black', reset: [], over: false, result: '', log: [], nextId: 1, history: [] };
    range(n).forEach(i => s.hold[i].push(pbNew(s)));
    s.cur = rint(0, n - 1); s.hold[s.cur].push(pbNew(s));
    pbDrop(s, now);
    return s;
  },
  action(s, seat, a, now) {
    if (a.type === 'reset') {
      assert(!s.reset.includes(seat), 'You already pressed reset'); assert(['drop', 'answer', 'doubt'].includes(s.phase), 'Not now');
      s.reset.push(seat); log(s, `${s.names[seat]} presses RESET (${s.reset.length}/${pbResetNeed(s)}).`);
      if (s.reset.length >= pbResetNeed(s)) { s.phase = 'declare'; s.decl = {}; s.deadline = now + 60000; if (!range(s.n).some(i => !s.reset.includes(i))) pbResetAll(s, now); }
      return;
    }
    if (s.phase === 'declare') {
      assert(!s.reset.includes(seat) && s.decl[seat] === undefined, 'Not now');
      if (a.type === 'skip') s.decl[seat] = null;
      else {
        const counts = a.counts || {};
        const ok = s.jars.every(j => Number(counts[j.id]?.b) === j.b && Number(counts[j.id]?.w) === j.w);
        s.decl[seat] = ok; s.pts[seat] += ok ? 3 : -2; log(s, `${s.names[seat]} names every jar… ${ok ? 'all correct (+3)' : 'wrong (−2)'}.`);
      }
      if (range(s.n).every(i => s.reset.includes(i) || s.decl[i] !== undefined)) pbResetAll(s, now);
      return;
    }
    if (s.phase === 'drop') {
      assert(seat === s.cur, 'Not your turn');
      const b = Number(a.b) || 0, w = Number(a.w) || 0, to = Number(a.to), jar = Number(a.jar);
      assert(b >= 0 && w >= 0 && b + w >= 1 && b + w <= 5, 'Drop 1 to 5 coins');
      assert(to >= 0 && to < s.n && to !== seat, 'Pass to another player');
      assert(s.hold[seat].includes(jar), 'Choose one of your jars');
      const J = s.jars.find(j => j.id === jar); J.b += b; J.w += w;
      s.hold[seat] = s.hold[seat].filter(x => x !== jar); s.hold[to].push(jar);
      s.jarInPlay = jar; s.recv = to; s.lastDrop = { by: seat, b, w, jar, to }; s.drops = (s.drops || 0) + 1;
      s.history.push(`${s.names[seat]} drops ${b}● ${w}○ into jar #${jar} and passes it to ${s.names[to]}`);
      log(s, s.history[s.history.length - 1] + '.');
      s.phase = 'answer'; s.deadline = now + 30000; return;
    }
    if (s.phase === 'answer') {
      assert(seat === s.recv, 'Waiting for the answer');
      const c = Number(a.count); assert(Number.isInteger(c) && c >= 0, 'Say a number');
      s.claim = c; s.phase = 'doubt'; s.deadline = now + 10000;
      log(s, `${s.names[seat]}: "Jar #${s.jarInPlay} holds ${c} ${s.color} coin${c === 1 ? '' : 's'}."`); return;
    }
    if (s.phase === 'doubt') {
      assert(seat !== s.recv, 'You cannot doubt yourself');
      assert(a.type === 'doubt', 'Doubt or wait');
      const J = s.jars.find(j => j.id === s.jarInPlay);
      const truth = s.color === 'black' ? J.b : J.w;
      let loser;
      if (truth !== s.claim) { s.pts[seat]++; s.pts[s.recv]--; loser = s.recv; log(s, `${s.names[seat]} doubts — the jar holds ${J.b}● ${J.w}○. Wrong answer! ${s.names[seat]} +1, ${s.names[s.recv]} −1.`); }
      else { s.pts[seat]--; loser = seat; log(s, `${s.names[seat]} doubts — the jar holds ${J.b}● ${J.w}○. The answer was right! ${s.names[seat]} −1.`); }
      pbOpen(s, J.id); s.hold[loser].push(pbNew(s));
      if (pbCheckEnd(s)) return;
      s.cur = loser; pbFlip(s); pbDrop(s, now); return;
    }
    throw new Error('Not now');
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'drop') {
      const to = (s.cur + 1) % s.n, jar = s.hold[s.cur][0];
      piggyBank.action(s, s.cur, { b: 1, w: 0, to, jar }, now); return true;
    }
    if (s.phase === 'answer') {
      s.pts[s.recv]--; log(s, `${s.names[s.recv]} failed to answer (−1).`);
      pbOpen(s, s.jarInPlay); s.hold[s.recv].push(pbNew(s));
      if (pbCheckEnd(s)) return true;
      s.cur = s.recv; pbFlip(s); pbDrop(s, now); return true;
    }
    if (s.phase === 'doubt') { log(s, 'Nobody doubts.'); s.cur = s.recv; pbFlip(s); pbDrop(s, now); return true; }
    if (s.phase === 'declare') { pbResetAll(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return {
      n: s.n, phase: s.phase, cur: s.cur, recv: s.recv, color: s.color, claim: s.claim, jarInPlay: s.jarInPlay, hold: s.hold, pts: s.pts,
      jarIds: s.jars.map(j => j.id), reset: s.reset, need: pbResetNeed(s), history: s.history.slice(-14), deadline: s.deadline,
      openings: s.openings || [], over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function pbNew(s) { const j = { id: s.nextId++, b: 1, w: 1 }; s.jars.push(j); return j.id; }
function pbOpen(s, id) { const J = s.jars.find(j => j.id === id); (s.openings = s.openings || []).push(`Jar #${id}: ${J.b}● ${J.w}○`); s.jars = s.jars.filter(j => j.id !== id); s.hold = s.hold.map(h => h.filter(x => x !== id)); }
function pbFlip(s) { s.color = s.color === 'black' ? 'white' : 'black'; }
function pbResetNeed(s) { return Math.min(3, s.n - 1); }
function pbDrop(s, now) { if ((s.drops || 0) >= 40 && pbCheckEnd(s)) return; s.phase = 'drop'; s.claim = null; s.recv = null; s.deadline = now + 45000; }
function pbResetAll(s, now) {
  log(s, `RESET — every jar is opened: ${s.jars.map(j => `#${j.id} ${j.b}●${j.w}○`).join(', ')}.`);
  s.jars.slice().forEach(j => pbOpen(s, j.id));
  s.hold = range(s.n).map(() => []); range(s.n).forEach(i => s.hold[i].push(pbNew(s))); s.hold[s.cur].push(pbNew(s));
  s.reset = [];
  if (pbCheckEnd(s)) return;
  pbDrop(s, now);
}
function pbCheckEnd(s) {
  if (Math.max(...s.pts) < 5 && (s.drops || 0) < 40) return false;
  const best = Math.max(...s.pts); const top = range(s.n).filter(i => s.pts[i] === best);
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = `${top.map(i => s.names[i]).join(' & ')} win${top.length > 1 ? '' : 's'} with ${best} point${best === 1 ? '' : 's'}!`;
  log(s, s.result); return true;
}

/* =============== Auction Bingo (S3 main) =============== */
const SHAPES = ['star', 'circle', 'triangle'];
const COINS = [1, 1, 1, 2, 2, 2, 3, 3, 5, 10];
const LINES9 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
function combos(arr, k) { if (k === 0) return [[]]; if (arr.length < k) return []; const [h, ...t] = arr; return [...combos(t, k - 1).map(c => [h, ...c]), ...combos(t, k)]; }
function bestLines(board, won) {
  const opts = SHAPES.map(sh => { const cells = board.map((x, i) => x === sh ? i : -1).filter(i => i >= 0); return combos(cells, Math.min(3, won[sh] || 0)); });
  let best = { lines: 0, filled: [] };
  for (const a of opts[0]) for (const b of opts[1]) for (const c of opts[2]) {
    const f = new Set([...a, ...b, ...c]); const lines = LINES9.filter(l => l.every(i => f.has(i))).length;
    if (lines > best.lines || !best.filled.length) best = { lines, filled: [...f] };
  }
  return best;
}
const auctionBingo = {
  id: 'auction-bingo', name: 'Auction Bingo', season: 3, meta: { day: 4, type: 'Main match' }, min: 3, max: 8, secret: true,
  options: [timerOpt(45)],
  active: s => s.phase === 'name' ? s.alive.filter(i => !s.named[i]) : s.phase === 'bid' ? s.alive.filter(i => !s.bids[i]) : [],
  setup({ n, names, options, now }) {
    const s = { n, names, boards: range(n).map(() => shuffle([...SHAPES, ...SHAPES, ...SHAPES])), coins: range(n).map(() => [...COINS]), won: range(n).map(() => ({ star: 0, circle: 0, triangle: 0 })),
      alive: range(n), outAt: Array(n).fill(null), round: 0, timer: Number(options.timer) || 0, results: [], over: false, result: '', log: [] };
    abRound(s, now); return s;
  },
  action(s, seat, a, now) {
    assert(s.alive.includes(seat), 'You are out');
    if (s.phase === 'name') {
      assert(!s.named[seat] && SHAPES.includes(a.shape), 'Name a shape');
      s.named[seat] = a.shape;
      if (s.alive.every(i => s.named[i])) abToBid(s, now); return;
    }
    assert(s.phase === 'bid' && !s.bids[seat], 'Not now');
    const idx = (a.coins || []).map(Number);
    assert(idx.length >= 1 && new Set(idx).size === idx.length && idx.every(k => k >= 0 && k < s.coins[seat].length), 'Choose one or more of your coins');
    s.bids[seat] = idx;
    if (s.alive.every(i => s.bids[i])) abResolve(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'name') {
      s.alive.forEach(i => { if (!s.named[i]) { const cnt = sh => s.alive.filter(j => s.named[j] === sh).length; s.named[i] = [...SHAPES].sort((x, y) => cnt(x) - cnt(y))[0]; } });
      abToBid(s, now); return true;
    }
    if (s.phase === 'bid') { s.alive.forEach(i => { if (!s.bids[i]) { const c = s.coins[i]; s.bids[i] = [c.indexOf(Math.min(...c))]; } }); abResolve(s, now); return true; }
    if (s.phase === 'result') { abRound(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return {
      n: s.n, round: s.round, phase: s.phase, alive: s.alive, deadline: s.deadline, named: s.phase === 'name' ? s.named.map(x => !!x) : s.named,
      bidDone: s.bids ? s.bids.map(Boolean) : [], myBoard: seat >= 0 ? s.boards[seat] : null, myCoins: seat >= 0 ? s.coins[seat] : null,
      myWon: seat >= 0 ? s.won[seat] : null, myBid: seat >= 0 && s.bids ? s.bids[seat] : null, results: s.results,
      boards: s.over ? s.boards : null, wonAll: s.over ? s.won : null, final: s.final || null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function abRound(s, now) {
  s.alive.slice().forEach(i => { if (!s.coins[i].length) { s.alive = s.alive.filter(x => x !== i); s.outAt[i] = s.round; log(s, `${s.names[i]} has no coins and is out.`); } });
  if (s.round >= 7 || s.alive.length === 0) return abEnd(s);
  s.round++; s.named = Array(s.n).fill(null); s.bids = Array(s.n).fill(null); s.phase = 'name'; s.deadline = T(s, now, 45);
}
function abToBid(s, now) { s.phase = 'bid'; s.deadline = T(s, now, 45); log(s, `Round ${s.round} shapes: ${SHAPES.map(sh => `${sh} ×${s.alive.filter(i => s.named[i] === sh).length}`).join(', ')}.`); }
function abResolve(s, now) {
  const total = i => s.bids[i].reduce((t, k) => t + s.coins[i][k], 0);
  const row = { round: s.round, shapes: {} };
  for (const sh of SHAPES) {
    const namers = s.alive.filter(i => s.named[i] === sh).length;
    const bidders = s.alive.filter(i => s.named[i] === sh);
    if (!bidders.length) continue;
    const best = Math.max(...bidders.map(total)); const top = bidders.filter(i => total(i) === best);
    const each = Math.floor(namers / top.length);
    top.forEach(i => s.won[i][sh] += each);
    row.shapes[sh] = best;
  }
  s.alive.forEach(i => { const idx = new Set(s.bids[i]); s.coins[i] = s.coins[i].filter((_, k) => !idx.has(k)); });
  s.results.push(row);
  log(s, `Round ${s.round} winning bids: ${Object.entries(row.shapes).map(([k, v]) => `${k} ${v}`).join(', ')}.`);
  s.phase = 'result'; s.deadline = now + 5000;
}
function abEnd(s) {
  s.final = range(s.n).map(i => { const b = bestLines(s.boards[i], s.won[i]); return { lines: b.lines, filled: b.filled, coins: s.coins[i].reduce((t, x) => t + x, 0) }; });
  const survived = i => s.outAt[i] === null ? 99 : s.outAt[i];
  const rank = range(s.n).sort((a, b) => survived(b) - survived(a) || s.final[b].lines - s.final[a].lines || s.final[b].filled.length - s.final[a].filled.length || s.final[b].coins - s.final[a].coins);
  s.ranking = rank;
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = `${s.names[rank[0]]} wins Auction Bingo with ${s.final[rank[0]].lines} line${s.final[rank[0]].lines === 1 ? '' : 's'}!`;
  log(s, s.result);
}

module.exports = [heavy13, russianRoulette, gemBlackMarket, piggyBank, auctionBingo];
