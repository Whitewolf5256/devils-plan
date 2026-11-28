const { assert, log, shuffle, range, rint, pick } = require('../../util');
const { makeRace } = require('../race');
const S2 = (type, day) => ({ season: 2, meta: { type, day } });
const T = (s, now, sec) => s.timer ? now + sec * 1000 : null;
const timerOpt = (def = 60) => ({ key: 'timer', label: 'Decision timer', default: def, choices: [{ value: 0, label: 'None' }, { value: 45, label: '45s' }, { value: 60, label: '60s' }, { value: 120, label: '120s' }] });

/* =============== Time Auction (S2 prison) =============== */
const timeAuction = {
  id: 'time-auction', name: 'Time Auction', ...S2('Prison match', 2), min: 2, max: 8, secret: false,
  options: [
    { key: 'bank', label: 'Time bank', default: 300, choices: [{ value: 120, label: '2 minutes' }, { value: 300, label: '5 minutes' }, { value: 600, label: '10 minutes (show)' }] },
    { key: 'auctions', label: 'Auctions', default: 10, choices: [5, 10, 19].map(v => ({ value: v, label: String(v) })) },
  ],
  active: s => s.phase === 'gather' ? range(s.n).filter(i => !s.hold[i] && s.bank[i] > 0) : [],
  setup({ n, names, options, now }) {
    const s = { n, names, bank: Array(n).fill((Number(options.bank) || 300) * 1000), tokens: Array(n).fill(0), total: Number(options.auctions) || 10, k: 0, results: [], over: false, result: '', log: [] };
    taNext(s, now); return s;
  },
  action(s, seat, a, now) {
    if (a.type === 'press') {
      assert(s.bank[seat] > 0, 'Your bank is empty');
      if (s.phase === 'gather') { s.hold[seat] = true; if (range(s.n).every(i => s.hold[i] || s.bank[i] <= 0)) taCountdown(s, now); }
      return;
    }
    assert(a.type === 'release', 'Press or release');
    if (s.phase === 'gather') { s.hold[seat] = false; return; }
    if (s.phase === 'countdown') { if (s.hold[seat]) { s.hold[seat] = false; s.out[seat] = true; } return; }
    if (s.phase === 'bid' && s.hold[seat] && s.rel[seat] === null) { taRelease(s, seat, now); taCheck(s, now); }
  },
  tick(s, now) {
    if (s.over) return false;
    if (s.phase === 'gather' && now >= s.deadline) { if (s.hold.some(Boolean)) taCountdown(s, now); else { s.results.push({ k: s.k, winner: null, time: 0 }); log(s, `Auction ${s.k}: nobody held — no token.`); taPause(s, now); } return true; }
    if (s.phase === 'countdown' && now >= s.deadline) {
      s.bidders = range(s.n).filter(i => s.hold[i]); s.start = now; s.phase = 'bid'; s.deadline = null;
      if (!s.bidders.length) { s.results.push({ k: s.k, winner: null, time: 0 }); log(s, `Auction ${s.k}: everyone let go — no token.`); taPause(s, now); }
      return true;
    }
    if (s.phase === 'bid') {
      let ch = false;
      s.bidders.forEach(i => { if (s.rel[i] === null && now - s.start >= s.bank[i]) { s.rel[i] = s.bank[i]; ch = true; } });
      if (ch) taCheck(s, now);
      return ch;
    }
    if (s.phase === 'result' && now >= s.deadline) { taNext(s, now); return true; }
    return false;
  },
  view(s, seat, now) {
    return {
      n: s.n, k: s.k, total: s.total, phase: s.phase, deadline: s.deadline, start: s.start, tokens: s.tokens, results: s.results,
      holdingCount: s.phase === 'gather' ? s.hold.filter(Boolean).length : null, myHold: seat >= 0 ? !!s.hold[seat] && s.rel[seat] === null : false, myOut: seat >= 0 ? !!s.out[seat] : false,
      myBank: s.over ? s.bank[seat] : null, banks: s.over ? s.bank : null, myEmpty: seat >= 0 ? s.bank[seat] <= 0 : false,
      over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function taNext(s, now) {
  if (s.k >= s.total) return taEnd(s);
  s.k++; s.hold = Array(s.n).fill(false); s.out = Array(s.n).fill(false); s.rel = Array(s.n).fill(null); s.bidders = []; s.start = null;
  s.phase = 'gather'; s.deadline = now + 20000;
}
function taCountdown(s, now) { s.phase = 'countdown'; s.deadline = now + 5000; }
function taRelease(s, i, now) { s.rel[i] = Math.min(s.bank[i], Math.max(100, Math.round((now - s.start) / 100) * 100)); s.hold[i] = false; }
function taCheck(s, now) {
  if (s.bidders.some(i => s.rel[i] === null)) return;
  s.bidders.forEach(i => s.bank[i] = Math.max(0, s.bank[i] - s.rel[i]));
  const best = Math.max(...s.bidders.map(i => s.rel[i])); const top = s.bidders.filter(i => Math.abs(s.rel[i] - best) < 50);
  if (top.length === 1) { s.tokens[top[0]]++; s.results.push({ k: s.k, winner: top[0], time: best }); log(s, `Auction ${s.k}: ${s.names[top[0]]} wins at ${(best / 1000).toFixed(1)}s.`); }
  else { s.results.push({ k: s.k, winner: null, time: best }); log(s, `Auction ${s.k}: a tie at ${(best / 1000).toFixed(1)}s — void.`); }
  taPause(s, now);
}
function taPause(s, now) { s.phase = 'result'; s.deadline = now + 4000; }
function taEnd(s) {
  const rank = range(s.n).sort((a, b) => s.tokens[b] - s.tokens[a] || s.bank[b] - s.bank[a]);
  s.over = true; s.phase = 'over'; s.deadline = null; s.ranking = rank;
  const last = rank[rank.length - 1];
  s.result = `${s.names[rank[0]]} wins with ${s.tokens[rank[0]]} tokens. ${s.names[last]} is eliminated.`;
  log(s, s.result);
}

/* =============== Balance Mancala (S2 main) =============== */
const SPACE_COLOR = ['devil', 'r', 'b', 'g', 'r', 'b', 'g', 'angel', 'r', 'b', 'g', 'r', 'b', 'g'];
const balanceMancala = {
  id: 'balance-mancala', name: 'Balance Mancala', ...S2('Main match', 5), min: 2, max: 7,
  options: [timerOpt(60)],
  active: s => s.phase === 'setup' || s.phase === 'play' ? [s.order[s.turn % s.n]] : [],
  setup({ n, names, options, now }) {
    const s = { n, names, order: shuffle(range(n)), ring: Array(14).fill(0).map(() => []), score: range(n).map(() => ({ r: 0, b: 0, g: 0 })), placed: 0, turn: 0, timer: Number(options.timer) || 0, phase: 'setup', last: null, over: false, result: '', log: [] };
    log(s, `Turn order: ${s.order.map(i => names[i]).join(' → ')}. Place your 4 pieces.`);
    s.deadline = T(s, now, 30); return s;
  },
  action(s, seat, a, now) {
    const cur = s.order[s.turn % s.n]; assert(seat === cur, 'Not your turn');
    if (s.phase === 'setup') {
      const sp = Number(a.space); assert(sp >= 0 && sp < 14 && s.ring[sp].length < 2, 'Pick a space with room (max 2 during setup)');
      s.ring[sp].push(seat); s.placed++; s.turn++;
      if (s.placed >= s.n * 4) { s.phase = 'play'; s.turn = 0; log(s, 'All pieces placed. Sow!'); }
      s.deadline = T(s, now, s.phase === 'setup' ? 30 : 60); return;
    }
    assert(s.phase === 'play', 'Not now');
    const sp = Number(a.space); assert(s.ring[sp] && s.ring[sp].includes(seat), 'Lift a space holding one of your pieces');
    const lifted = s.ring[sp];
    let order = Array.isArray(a.order) ? a.order.map(Number) : lifted;
    const sortStr = x => [...x].sort().join();
    if (sortStr(order) !== sortStr(lifted)) order = lifted;
    bmSow(s, seat, sp, order, a.tie, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    const cur = s.order[s.turn % s.n];
    if (s.phase === 'setup') { const sp = range(14).find(i => s.ring[i].length < 2); balanceMancala.action(s, cur, { space: sp }, now); return true; }
    const sp = range(14).find(i => s.ring[i].includes(cur)); bmSow(s, cur, sp, s.ring[sp], null, now); return true;
  },
  view(s) {
    return { n: s.n, order: s.order, cur: s.order[s.turn % s.n], ring: s.ring, colors: SPACE_COLOR, score: s.score, phase: s.phase, last: s.last, deadline: s.deadline, final: s.final || null, over: s.over, result: s.result, log: s.log.slice(-30) };
  },
};
function bmSow(s, seat, sp, order, tie, now) {
  s.ring[sp] = [];
  let pos = sp;
  order.forEach(o => { pos = (pos + 1) % 14; s.ring[pos].push(o); });
  const owner = order[order.length - 1], gain = s.ring[pos].length, sc = s.score[owner];
  let col = SPACE_COLOR[pos];
  if (col === 'devil' || col === 'angel') {
    const vals = ['r', 'b', 'g'].map(k => sc[k]); const target = col === 'devil' ? Math.max(...vals) : Math.min(...vals);
    const cand = ['r', 'b', 'g'].filter(k => sc[k] === target);
    col = cand.includes(tie) ? tie : cand[0];
  }
  sc[col] += gain;
  s.last = { by: seat, from: sp, to: pos, owner, gain, col };
  log(s, `${s.names[seat]} sows ${order.length} from space ${sp}; ${s.names[owner]} scores ${gain} ${({ r: 'red', b: 'blue', g: 'green' })[col]}.`);
  if (['r', 'b', 'g'].some(k => sc[k] >= 30)) return bmEnd(s);
  s.turn++; s.deadline = T(s, now, 60);
}
function bmEnd(s) {
  const fin = s.score.map(c => { const v = [c.r, c.b, c.g]; return 2 * Math.min(...v) - Math.max(...v); });
  const pieces = Array(s.n).fill(10).map((p, i) => fin[i] < 15 ? Math.ceil(p / 2) : p);
  const hi = Math.max(...fin), lo = Math.min(...fin); const H = range(s.n).filter(i => fin[i] === hi), Lo = range(s.n).filter(i => fin[i] === lo);
  if (H.length === 1 && Lo.length === 1 && H[0] !== Lo[0]) { const t = Math.min(5, pieces[Lo[0]]); pieces[Lo[0]] -= t; pieces[H[0]] += t; }
  s.final = { fin, pieces };
  s.over = true; s.phase = 'over'; s.deadline = null;
  const best = range(s.n).sort((a, b) => pieces[b] - pieces[a] || fin[b] - fin[a])[0];
  s.result = `${s.names[best]} finishes on top (score ${fin[best]}, ${pieces[best]} pieces).`; log(s, s.result);
}

/* =============== Doubt and Bet (S2 main) =============== */
const DB_COLORS = ['red', 'yellow', 'green', 'blue', 'purple'];
const doubtAndBet = {
  id: 'doubt-and-bet', name: 'Doubt and Bet', ...S2('Main match', 6), min: 3, max: 8, secret: true,
  options: [timerOpt(60)],
  active: s => s.phase === 'buy' ? s.alive.filter(i => s.bought[i] === null) : s.phase === 'bid' ? [s.cur] : s.phase === 'respond' ? [s.resp] : s.phase === 'duel' ? [s.duelTurn] : [],
  setup({ n, names, options, now }) {
    const s = { n, names, chips: Array(n).fill(10), tok: Array(n).fill(4), alive: range(n), bought: Array(n).fill(null), seats: shuffle(range(n)), round: 0, timer: Number(options.timer) || 0, elimOrder: [], last: null, over: false, result: '', log: ['Secretly buy up to 3 extra card slots (1 chip each).'] };
    s.phase = 'buy'; s.deadline = now + 45000; s.starter = pick(range(n)); return s;
  },
  action(s, seat, a, now) {
    assert(s.alive.includes(seat), 'You are out');
    if (s.phase === 'buy') { const k = Number(a.slots); assert(s.bought[seat] === null && k >= 0 && k <= 3, 'Buy 0–3 slots'); s.bought[seat] = k; if (s.alive.every(i => s.bought[i] !== null)) dbStartGame(s, now); return; }
    const stakeOf = st => { const c = Number(st && st.c) || 0, t = Number(st && st.t) || 0; assert(c >= 0 && t >= 0 && c <= s.chips[seat] && t <= s.tok[seat], 'You cannot stake more than you have'); return { c, t }; };
    if (s.phase === 'bid') {
      assert(seat === s.cur, 'Not your turn');
      const col = a.color, cnt = Number(a.count); const st = stakeOf(a.stake);
      assert(DB_COLORS.includes(col), 'Pick a colour'); assert(cnt >= 1 && cnt <= 20, 'Count 1–20');
      if (s.bid) assert(cnt > s.bid.count, `Bid more than ${s.bid.count}`);
      assert(st.c + st.t >= 1, 'Stake at least 1');
      s.bid = { by: seat, color: col, count: cnt, stake: st }; s.chips[seat] -= st.c; s.tok[seat] -= st.t;
      log(s, `${s.names[seat]} bids ${cnt} ${col} (stake ${st.c + st.t}).`);
      s.resp = dbNextSeat(s, seat); s.phase = 'respond'; s.deadline = T(s, now, 60); return;
    }
    if (s.phase === 'respond') {
      assert(seat === s.resp, 'Not your turn');
      if (a.type === 'accept') {
        assert(s.bid.count < 20, 'A bid of 20 must be doubted');
        s.chips[s.bid.by] += s.bid.stake.c; s.tok[s.bid.by] += s.bid.stake.t;
        log(s, `${s.names[seat]} accepts and must raise the bid.`);
        s.cur = seat; s.phase = 'bid'; s.deadline = T(s, now, 60); return;
      }
      assert(a.type === 'doubt', 'Accept or doubt');
      log(s, `${s.names[seat]} DOUBTS ${s.names[s.bid.by]}!`);
      s.duel = { b: s.bid.by, d: seat, stake: { [s.bid.by]: { ...s.bid.stake }, [seat]: { c: 0, t: 0 } } };
      s.duelTurn = seat; s.phase = 'duel'; s.deadline = T(s, now, 60); return;
    }
    if (s.phase === 'duel') {
      assert(seat === s.duelTurn, 'Not your turn');
      const D = s.duel, other = seat === D.b ? D.d : D.b, val = x => D.stake[x].c + D.stake[x].t;
      if (a.type === 'fold') { log(s, `${s.names[seat]} folds.`); return dbSettle(s, other, seat, false, now); }
      const add = stakeOf(a.add);
      const newVal = val(seat) + add.c + add.t, need = val(other);
      const allIn = add.c === s.chips[seat] && add.t === s.tok[seat];
      if (a.type === 'call') assert(newVal === need || (allIn && newVal < need), `Add exactly ${need - val(seat)} to call`);
      else { assert(a.type === 'raise', 'Call, raise or fold'); assert(newVal > need, 'A raise must exceed the other stake'); }
      s.chips[seat] -= add.c; s.tok[seat] -= add.t; D.stake[seat].c += add.c; D.stake[seat].t += add.t;
      log(s, `${s.names[seat]} ${a.type}s (stake ${newVal}).`);
      if (a.type === 'call') return dbSettle(s, null, null, true, now);
      s.duelTurn = other; s.deadline = T(s, now, 60);
      if (s.chips[other] + s.tok[other] === 0) dbSettle(s, null, null, true, now);
      return;
    }
    throw new Error('Not now');
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'buy') { s.alive.forEach(i => { if (s.bought[i] === null) s.bought[i] = 0; }); dbStartGame(s, now); return true; }
    const st1 = i => s.chips[i] > 0 ? { c: 1, t: 0 } : { c: 0, t: 1 };
    if (s.phase === 'bid') { const cnt = s.bid ? s.bid.count + 1 : 1; doubtAndBet.action(s, s.cur, { color: s.bid ? s.bid.color : 'red', count: Math.min(20, cnt), stake: st1(s.cur) }, now); return true; }
    if (s.phase === 'respond') { if (s.bid.count >= 20) doubtAndBet.action(s, s.resp, { type: 'doubt' }, now); else { doubtAndBet.action(s, s.resp, { type: 'accept' }, now); doubtAndBet.action(s, s.cur, { color: s.bid.color, count: s.bid.count + 1, stake: st1(s.cur) }, now); } return true; }
    if (s.phase === 'duel') { doubtAndBet.action(s, s.duelTurn, { type: 'fold' }, now); return true; }
    if (s.phase === 'result') { dbRound(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return {
      n: s.n, phase: s.phase, round: s.round, alive: s.alive, seats: s.seats, cur: s.cur, resp: s.resp, bid: s.bid, duel: s.duel, duelTurn: s.duelTurn, deadline: s.deadline,
      chips: s.chips, tok: s.tok, slots: s.tok.map(t => t + 1), myCards: seat >= 0 && s.hands ? s.hands[seat] : null, last: s.last, colors: DB_COLORS,
      bought: s.phase === 'buy' ? s.bought.map(x => x !== null) : null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function dbNextSeat(s, from) { const i = s.seats.indexOf(from); for (let k = 1; k <= s.n; k++) { const c = s.seats[(i + k) % s.n]; if (s.alive.includes(c)) return c; } return from; }
function dbStartGame(s, now) { s.alive.forEach(i => { s.chips[i] -= s.bought[i]; s.tok[i] += s.bought[i]; }); dbRound(s, now); }
function dbRound(s, now) {
  s.round++;
  if (s.round > 1 && (s.round - 1) % 10 === 0) { s.seats = shuffle([...s.seats]); log(s, 'Seats are reassigned.'); }
  const deck = shuffle([...DB_COLORS.flatMap(c => Array(10).fill(c)), ...Array(10).fill('rainbow')]);
  s.hands = range(s.n).map(i => s.alive.includes(i) ? range(s.tok[i] + 1).map(() => deck.pop()).filter(Boolean) : []);
  s.bid = null; s.duel = null; s.cur = s.alive.includes(s.starter) ? s.starter : dbNextSeat(s, s.starter);
  s.phase = 'bid'; s.deadline = T(s, now, 60);
  log(s, `Round ${s.round}: ${s.names[s.cur]} opens the bidding.`);
}
function dbSettle(s, winner, loser, show, now) {
  const D = s.duel;
  if (show) {
    const count = s.hands.flat().filter(c => c === s.bid.color || c === 'rainbow').length;
    winner = count >= s.bid.count ? D.b : D.d; loser = winner === D.b ? D.d : D.b;
    s.last = { count, bid: s.bid, hands: s.hands.map((h, i) => s.alive.includes(i) ? h : null), winner };
    log(s, `Cards revealed: ${count} ${s.bid.color} (with rainbows). ${s.names[winner]} wins the duel.`);
  } else s.last = { bid: s.bid, winner, folded: loser };
  const ws = D.stake[winner], ls = D.stake[loser];
  s.chips[winner] += ws.c + ls.c + ls.t; s.tok[winner] += ws.t;
  if (ls.t) log(s, `${s.names[loser]} loses ${ls.t} slot${ls.t > 1 ? 's' : ''}.`);
  s.starter = loser;
  if (s.round >= 15 && s.round % 5 === 0) s.alive.forEach(i => { if (s.chips[i] > 0) s.chips[i]--; else { s.chips[i] = -1; } });
  s.alive.slice().forEach(i => { if (s.chips[i] < 0 || (s.chips[i] === 0 && s.tok[i] === 0)) { s.chips[i] = Math.max(0, s.chips[i]); s.alive = s.alive.filter(x => x !== i); s.elimOrder.push(i); log(s, `${s.names[i]} is out.`); } });
  if (s.alive.length <= 3) {
    const score = i => s.chips[i] + s.tok[i] + 1;
    const rank = [...s.alive.sort((a, b) => score(b) - score(a)), ...[...s.elimOrder].reverse()];
    s.over = true; s.phase = 'over'; s.deadline = null; s.ranking = rank;
    s.result = `${s.names[rank[0]]} wins with ${score(rank[0])} (chips + slots).`; log(s, s.result); return;
  }
  s.phase = 'result'; s.deadline = now + 8000;
}

/* =============== Knight's Tour (S2 hidden stage) =============== */
const knightsTour = makeRace({
  id: 'knights-tour', name: "Knight's Tour", ...S2('Hidden stage', 3), rounds: 3, roundChoices: [1, 2, 3], limit: 600, penalty: 0, roundName: 'Board',
  generate(s, round) { const N = 5 + round; return { pub: { N, start: [rint(0, N - 1), rint(0, N - 1)] }, secret: null }; },
  check(pz, ans) {
    const { N, start } = pz.pub; const p = Array.isArray(ans) ? ans.map(x => [Number(x[0]), Number(x[1])]) : [];
    if (p.length !== N * N) return { ok: false, free: true, msg: 'Visit every square' };
    if (p[0][0] !== start[0] || p[0][1] !== start[1]) return { ok: false, free: true, msg: 'Start on the marked square' };
    const seen = new Set();
    for (let i = 0; i < p.length; i++) {
      const [r, c] = p[i]; if (r < 0 || c < 0 || r >= N || c >= N || seen.has(r + ',' + c)) return { ok: false, free: true, msg: 'Invalid tour' }; seen.add(r + ',' + c);
      if (i) { const dr = Math.abs(r - p[i - 1][0]), dc = Math.abs(c - p[i - 1][1]); if (!((dr === 1 && dc === 2) || (dr === 2 && dc === 1))) return { ok: false, free: true, msg: 'Knight moves only' }; }
    }
    return { ok: true, msg: 'Board cleared!' };
  },
});

/* =============== Find the Key (S2 prison hidden stage, adapted puzzles) =============== */
const KEY_PUZZLES = [
  { phrase: 'Only what flies while the sun is up', yes: ['🦅 eagle', '🐝 bee', '✈️ plane', '🦋 butterfly', '🕊️ dove'], no: ['🦉 owl', '🦇 bat', '🐧 penguin', '🐟 fish', '🚗 car', '🐌 snail', '🌙 moon'] },
  { phrase: 'Red when ripe', yes: ['🍓 strawberry', '🍒 cherry', '🍅 tomato', '🍎 apple'], no: ['🍌 banana', '🍋 lemon', '🥝 kiwi', '🍇 grapes', '🫐 blueberry', '🥥 coconut', '🍐 pear', '🥕 carrot'] },
  { phrase: 'Everything that rolls on wheels', yes: ['🚗 car', '🚲 bicycle', '🛴 scooter', '🚂 train', '🛒 cart'], no: ['⛵ boat', '✈️ plane', '🚀 rocket', '🛶 canoe', '🐎 horse', '🛷 sled', '🚁 helicopter'] },
  { phrase: 'All that hatched from an egg', yes: ['🐔 chicken', '🐢 turtle', '🐍 snake', '🐊 crocodile', '🐧 penguin', '🦆 duck'], no: ['🐶 dog', '🐱 cat', '🐄 cow', '🐬 dolphin', '🐘 elephant', '🦇 bat'] },
  { phrase: 'What melts in the heat', yes: ['🧊 ice', '🍫 chocolate', '🕯️ candle', '🍦 ice cream', '⛄ snowman'], no: ['🪨 rock', '🔨 hammer', '🪵 wood', '🧱 brick', '🔑 key', '📘 book'] },
  { phrase: 'Keys without a single lock', yes: ['🎹 piano', '⌨️ keyboard', '💻 laptop', '🗺️ map'], no: ['🚪 door', '🔒 padlock', '🧳 suitcase', '🚗 car', '🏠 house', '📦 box', '🗄️ cabinet'] },
];
const findTheKey = makeRace({
  id: 'find-the-key', name: 'Find the Key', ...S2('Hidden stage', 3), rounds: 3, limit: 600, penalty: 0,
  generate() {
    const pz = pick(KEY_PUZZLES); const bricks = shuffle([...pz.yes, ...pz.no]).map(x => { const [e, ...n] = x.split(' '); return { e, n: n.join(' ') }; });
    return { pub: { phrase: pz.phrase, bricks }, secret: bricks.map((b, i) => pz.yes.includes(b.e + ' ' + b.n) ? i : -1).filter(i => i >= 0) };
  },
  check(pz, ans) { const a = new Set((ans || []).map(Number)); return a.size === pz.secret.length && pz.secret.every(i => a.has(i)) ? { ok: true, msg: 'The safe clicks open!' } : { ok: false, free: true, msg: '' }; },
});

/* =============== Crooked Cops (S2 main, scaled) =============== */
function genMap(R, C) {
  const st = []; const edges = new Set(); const id = (r, c) => r * C + c;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) st.push({ r, c, x: c * 90 + 50 + rint(-14, 14), y: r * 80 + 45 + rint(-12, 12) });
  const add = (a, b) => edges.add(Math.min(a, b) + '-' + Math.max(a, b));
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (c < C - 1 && Math.random() < .8) add(id(r, c), id(r, c + 1));
    if (r < R - 1 && Math.random() < .8) add(id(r, c), id(r + 1, c));
    if (r < R - 1 && c < C - 1 && Math.random() < .15) add(id(r, c), id(r + 1, c + 1));
  }
  const adj = st.map(() => []); edges.forEach(e => { const [a, b] = e.split('-').map(Number); adj[a].push(b); adj[b].push(a); });
  // connect components
  const comp = Array(st.length).fill(-1); let k = 0;
  for (let i = 0; i < st.length; i++) if (comp[i] < 0) { const q = [i]; comp[i] = k; while (q.length) { const x = q.pop(); adj[x].forEach(y => { if (comp[y] < 0) { comp[y] = k; q.push(y); } }); } k++; }
  for (let i = 0; i < st.length; i++) { const r = Math.floor(i / C), c = i % C; if (c < C - 1 && comp[i] !== comp[i + 1]) { add(i, i + 1); adj[i].push(i + 1); adj[i + 1].push(i); const o = comp[i + 1]; comp.forEach((v, j) => { if (v === o) comp[j] = comp[i]; }); } if (r < R - 1 && comp[i] !== comp[i + C]) { add(i, i + C); adj[i].push(i + C); adj[i + C].push(i); const o = comp[i + C]; comp.forEach((v, j) => { if (v === o) comp[j] = comp[i]; }); } }
  return { st, adj, edges: [...edges].map(e => e.split('-').map(Number)) };
}
const crookedCops = {
  id: 'crooked-cops', name: 'Crooked Cops', ...S2('Main match', 1), min: 4, max: 14, secret: true,
  options: [timerOpt(60)],
  active: s => s.phase === 'setup' ? range(s.n).filter(i => s.pos[i] === null) : s.phase === 'thief' ? s.thieves.filter(i => !s.caught[i] && !s.moved[i]) : s.phase === 'police' ? [s.officerTurn] : s.phase === 'vote' ? s.officers.filter(i => s.votes[i] === undefined) : [],
  setup({ n, names, options, now }) {
    const roles = shuffle(range(n));
    const nt = n >= 8 ? 2 : 1, thieves = roles.slice(0, nt), officers = roles.slice(nt);
    const nTeams = officers.length >= 6 ? 3 : officers.length >= 4 ? 2 : 1;
    const team = {}; officers.forEach((o, k) => team[o] = k % nTeams);
    const nc = officers.length >= 8 ? 2 : officers.length >= 3 ? 1 : 0;
    const corrupt = []; for (let t = 0; t < nTeams && corrupt.length < nc; t++) { const cands = officers.filter(o => team[o] === t); corrupt.push(pick(cands)); }
    const R = n <= 6 ? 5 : 6, C = n <= 6 ? 7 : 8; const map = genMap(R, C);
    const pieces = new Set(); const want = n <= 6 ? 8 : 12;
    for (let t = 0; t < 2000 && pieces.size < want; t++) { const p = rint(0, map.st.length - 1); if (![...pieces].some(q => Math.abs(map.st[q].r - map.st[p].r) + Math.abs(map.st[q].c - map.st[p].c) < 2)) pieces.add(p); }
    const s = { n, names, thieves, officers, team, nTeams, corrupt, map, pieces: [...pieces], goal: Math.ceil(want / 2), carried: {}, trail: {}, pos: Array(n).fill(null), caught: {}, round: 0, maxRounds: n <= 6 ? 10 : 15,
      timer: Number(options.timer) || 0, clues: {}, shared: [], actions: [], phase: 'setup', deadline: now + 90000, over: false, result: '', log: [] };
    thieves.forEach(t => { s.carried[t] = 0; s.trail[t] = new Set(); });
    officers.forEach(o => s.clues[o] = []);
    log(s, `${thieves.map(i => names[i]).join(' & ')} ${thieves.length > 1 ? 'are the thieves' : 'is the thief'}. Everyone else is police — but ${corrupt.length} officer${corrupt.length === 1 ? ' is' : 's are'} secretly corrupt.`);
    return s;
  },
  action(s, seat, a, now) {
    const isThief = s.thieves.includes(seat);
    if (a.type === 'share') {
      assert(s.officers.includes(seat), 'Only officers have clues');
      const c = s.clues[seat][Number(a.idx)]; assert(c && !c.shared, 'Pick an unshared clue');
      c.shared = true; s.shared.push({ by: seat, ...c }); log(s, `${s.names[seat]} shares: station ${c.st} ${c.hit ? 'WAS' : 'was NOT'} visited by a thief.`); return;
    }
    if (s.phase === 'setup') {
      assert(s.pos[seat] === null, 'Already placed'); const p = Number(a.station); assert(p >= 0 && p < s.map.st.length, 'Pick a station');
      if (isThief) assert(!s.pieces.includes(p), 'Thieves must start on a station without a Piece');
      s.pos[seat] = p; if (isThief) s.trail[seat].add(p);
      if (s.pos.every(x => x !== null)) ccRound(s, now); return;
    }
    if (s.phase === 'thief') {
      assert(isThief && !s.caught[seat] && !s.moved[seat], 'Not your move');
      const path = (a.path || []).map(Number); assert(path.length <= 2, 'Move at most 2 stations');
      let cur = s.pos[seat]; for (const p of path) { assert(s.map.adj[cur].includes(p), 'Follow the lines'); cur = p; }
      [s.pos[seat], ...path].forEach(p => { s.trail[seat].add(p); const k = s.pieces.indexOf(p); if (k >= 0) { s.pieces.splice(k, 1); s.carried[seat]++; } });
      s.pos[seat] = cur; s.moved[seat] = true;
      if (s.thieves.every(t => s.caught[t] || s.moved[t])) ccAfterThieves(s, now); return;
    }
    if (s.phase === 'police') {
      assert(seat === s.officerTurn, 'Not your turn');
      if (a.type === 'pass') return ccNextOfficer(s, now, true);
      let st = s.pos[seat];
      if (a.step !== undefined && a.step !== null && a.step !== '') { const p = Number(a.step); assert(s.map.adj[st].includes(p), 'Step to an adjacent station'); st = p; s.pos[seat] = p; }
      if (a.type === 'investigate') {
        const hit = s.thieves.some(t => s.trail[t].has(st));
        s.clues[seat].push({ round: s.round, st, hit, shared: false });
        s.actions.push(`${s.names[seat]} investigates station ${st}.`);
      } else if (a.type === 'arrest') {
        const got = s.corrupt.includes(seat) ? [] : s.thieves.filter(t => !s.caught[t] && s.pos[t] === st);
        got.forEach(t => { s.caught[t] = true; s.carried[t] = 0; });
        s.actions.push(`${s.names[seat]} arrests at station ${st} — ${got.length ? 'CAUGHT ' + got.map(t => s.names[t]).join(' & ') + '!' : 'nobody.'}`);
        log(s, s.actions[s.actions.length - 1]);
        if (s.thieves.every(t => s.caught[t])) return ccToVote(s, now, 'Every thief has been arrested.');
      } else throw new Error('Investigate or arrest');
      s.acts++;
      if (s.acts >= 2) ccNextOfficer(s, now); else s.deadline = T(s, now, 60);
      return;
    }
    if (s.phase === 'vote') {
      assert(s.officers.includes(seat) && s.votes[seat] === undefined, 'Not now');
      const v = a.vote === null || a.vote === '' ? null : Number(a.vote);
      if (v !== null) assert(s.officers.includes(v) && s.team[v] === s.team[seat] && v !== seat, 'Vote for a teammate');
      s.votes[seat] = v; if (s.officers.every(o => s.votes[o] !== undefined)) ccScore(s); return;
    }
    throw new Error('Not now');
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'setup') { range(s.n).forEach(i => { if (s.pos[i] === null) { let p; do p = rint(0, s.map.st.length - 1); while (s.thieves.includes(i) && s.pieces.includes(p)); s.pos[i] = p; if (s.thieves.includes(i)) s.trail[i].add(p); } }); ccRound(s, now); return true; }
    if (s.phase === 'thief') { s.thieves.forEach(t => s.moved[t] = true); ccAfterThieves(s, now); return true; }
    if (s.phase === 'police') { ccNextOfficer(s, now, true); return true; }
    if (s.phase === 'vote') { s.officers.forEach(o => { if (s.votes[o] === undefined) s.votes[o] = null; }); ccScore(s); return true; }
    return false;
  },
  view(s, seat) {
    const isThief = s.thieves.includes(seat), isCorrupt = s.corrupt.includes(seat), reveal = s.over;
    const visible = range(s.n).map(i => s.thieves.includes(i) ? ((isThief || reveal || s.caught[i] || (isCorrupt && s.phase !== 'thief')) ? s.pos[i] : null) : s.pos[i]);
    return {
      n: s.n, phase: s.phase, round: s.round, maxRounds: s.maxRounds, map: { st: s.map.st, edges: s.map.edges }, pos: visible, thieves: s.thieves, caught: s.caught,
      team: s.team, nTeams: s.nTeams, myRole: isThief ? 'thief' : isCorrupt ? 'corrupt' : seat >= 0 ? 'officer' : null,
      allies: isThief || isCorrupt ? s.corrupt : null, pieces: isThief || reveal ? s.pieces : null, carried: isThief || reveal ? s.carried : null,
      myClues: s.officers.includes(seat) ? s.clues[seat] : null, shared: s.shared, actions: s.actions.slice(-14), officerTurn: s.officerTurn, acts: s.acts, deadline: s.deadline,
      announce: s.announce || null, myTrail: isThief ? [...s.trail[seat]] : null, moved: s.moved || {}, votes: s.phase === 'vote' ? null : s.votes, myVote: s.votes ? s.votes[seat] : undefined,
      corrupt: reveal ? s.corrupt : null, final: s.final || null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function ccRound(s, now) {
  s.round++;
  if (s.round > s.maxRounds) return ccToVote(s, now, 'The hunt has run out of rounds.');
  s.moved = {}; s.phase = 'thief'; s.deadline = T(s, now, 60);
  log(s, `Round ${s.round}: the thieves move.`);
}
function ccAfterThieves(s, now) {
  const loot = s.thieves.filter(t => !s.caught[t]).reduce((x, t) => x + s.carried[t], 0);
  if (loot >= s.goal) return ccToVote(s, now, `The thieves hold ${loot} Pieces — they escape!`);
  if (s.round === Math.ceil(s.maxRounds / 3) || s.round === Math.ceil(s.maxRounds * 2 / 3)) { s.announce = `After round ${s.round} the free thieves hold ${loot} Pieces.`; log(s, s.announce); }
  const t0 = (s.round - 1) % s.nTeams;
  s.policeQueue = range(s.nTeams).flatMap(k => s.officers.filter(o => s.team[o] === (t0 + k) % s.nTeams));
  s.phase = 'police'; ccNextOfficer(s, now, false, true);
}
function ccNextOfficer(s, now, skip, first) {
  if (!first) s.policeQueue.shift();
  if (!s.policeQueue.length) return ccRound(s, now);
  s.officerTurn = s.policeQueue[0]; s.acts = 0; s.deadline = T(s, now, 60);
}
function ccToVote(s, now, why) { log(s, why); s.endWhy = why; s.phase = 'vote'; s.votes = {}; s.deadline = now + 90000; }
function ccScore(s) {
  const accused = new Set();
  for (let t = 0; t < s.nTeams; t++) {
    const members = s.officers.filter(o => s.team[o] === t); const tally = {};
    members.forEach(o => { const v = s.votes[o]; if (v !== null && v !== undefined) tally[v] = (tally[v] || 0) + 1; });
    const best = Math.max(0, ...Object.values(tally)); const top = Object.keys(tally).filter(k => tally[k] === best);
    if (best > 0 && top.length === 1) accused.add(Number(top[0]));
  }
  const pts = Array(s.n).fill(0); const arrested = s.thieves.filter(t => s.caught[t]).length;
  s.officers.forEach(o => { if (s.corrupt.includes(o)) return; if (!accused.has(o)) pts[o] += arrested; const tc = s.corrupt.find(c => s.team[c] === s.team[o]); if (tc !== undefined && accused.has(tc)) pts[o] += 1; });
  const loot = s.thieves.filter(t => !s.caught[t]).reduce((x, t) => x + s.carried[t], 0);
  const freeC = s.corrupt.filter(c => !accused.has(c)); const freeT = s.thieves.filter(t => !s.caught[t]);
  let kick = freeC.length ? Math.floor(loot / 2) : 0;
  freeC.forEach(c => pts[c] += kick / freeC.length);
  freeT.forEach(t => pts[t] += (loot - kick) / Math.max(1, freeT.length));
  s.final = { pts, accused: [...accused], loot };
  s.over = true; s.phase = 'over'; s.deadline = null;
  const best = range(s.n).sort((a, b) => pts[b] - pts[a])[0];
  s.result = `${s.endWhy} ${s.names[best]} finishes with the most Pieces (${+pts[best].toFixed(1)}).`; log(s, s.result);
}

/* =============== Unknown (S2 main, adapted with invented hidden rules) =============== */
const UNKNOWN_RULES = [
  { id: 'five', text: 'Landing on a multiple of 5 gives +3 coins' },
  { id: 'two', text: 'Moving exactly 2 gives +1 coin' },
  { id: 'crowd', text: 'Landing on an occupied space steals 1 coin from each player there' },
  { id: 'thirteen', text: 'Landing on space 13 loses half your coins' },
  { id: 'threes', text: 'Moving 3 twice in a row costs 2 coins' },
  { id: 'lap', text: 'Completing a lap gives +5 coins' },
  { id: 'even', text: 'Ending on an even space gives +1 coin' },
  { id: 'one', text: 'Moving 1 pushes you 2 extra spaces' },
  { id: 'leader', text: 'The coin leader moving 3 loses 1 coin' },
  { id: 'last', text: 'The last player to move each round gets +2' },
  { id: 'seven', text: 'Landing on space 7 or 17 sends you back 4 spaces' },
  { id: 'echo', text: 'Choosing the same move as the previous player gives you both +1' },
];
const unknownGame = {
  id: 'unknown', name: 'Unknown', ...S2('Main match', 2), min: 2, max: 12,
  options: [timerOpt(45)],
  active: s => s.phase === 'move' ? [s.order[s.turn]] : [],
  setup({ n, names, options, now }) {
    const s = { n, names, rules: shuffle([...UNKNOWN_RULES]).slice(0, 8), revealed: 0, pos: Array(n).fill(0), laps: Array(n).fill(0), coins: Array(n).fill(5), lastMove: Array(n).fill(0), round: 0, order: shuffle(range(n)), feed: [], prevMove: null, timer: Number(options.timer) || 0, over: false, result: '', log: ['Eight hidden rules govern this board. One is revealed after each round.'] };
    unRound(s, now); return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'move' && s.order[s.turn] === seat, 'Not your turn');
    const m = Number(a.move); assert([1, 2, 3].includes(m), 'Move 1, 2 or 3'); unMove(s, seat, m, now);
  },
  tick(s, now) { if (s.over || !s.deadline || now < s.deadline) return false; unMove(s, s.order[s.turn], 1, now); return true; },
  view(s) { return { n: s.n, pos: s.pos, coins: s.coins, laps: s.laps, round: s.round, order: s.order, turn: s.turn, phase: s.phase, rules: s.rules.slice(0, s.revealed).map(r => r.text), hidden: 8 - s.revealed, feed: s.feed.slice(-16), deadline: s.deadline, all: s.over ? s.rules.map(r => r.text) : null, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function unRound(s, now) {
  if (s.round >= 8) return unEnd(s);
  s.round++; s.turn = 0; s.phase = 'move'; s.deadline = T(s, now, 45);
}
function unMove(s, seat, m, now) {
  const has = id => s.rules.some(r => r.id === id);
  const ev = []; const before = s.pos[seat];
  let steps = m; if (has('one') && m === 1) steps += 2;
  let p = before + steps; if (p >= 24) { p -= 24; s.laps[seat]++; if (has('lap')) { s.coins[seat] += 5; ev.push('+5'); } }
  if (has('seven') && (p === 7 || p === 17)) { p = Math.max(0, p - 4); ev.push('pushed back'); }
  s.pos[seat] = p;
  if (has('five') && p % 5 === 0 && p > 0) { s.coins[seat] += 3; ev.push('+3'); }
  if (has('two') && m === 2) { s.coins[seat] += 1; ev.push('+1'); }
  if (has('even') && p % 2 === 0) { s.coins[seat] += 1; ev.push('+1'); }
  if (has('thirteen') && p === 13) { const l = Math.floor(s.coins[seat] / 2); s.coins[seat] -= l; ev.push(`−${l}`); }
  if (has('threes') && m === 3 && s.lastMove[seat] === 3) { s.coins[seat] -= 2; ev.push('−2'); }
  if (has('leader') && m === 3 && s.coins[seat] === Math.max(...s.coins)) { s.coins[seat] -= 1; ev.push('−1'); }
  if (has('crowd')) range(s.n).forEach(o => { if (o !== seat && s.pos[o] === p && s.coins[o] > 0) { s.coins[o]--; s.coins[seat]++; ev.push(`took 1 from ${s.names[o]}`); } });
  if (has('echo') && s.prevMove && s.prevMove.m === m && s.prevMove.seat !== seat) { s.coins[seat]++; s.coins[s.prevMove.seat]++; ev.push(`echo +1 (with ${s.names[s.prevMove.seat]})`); }
  s.lastMove[seat] = m; s.prevMove = { seat, m };
  s.turn++;
  if (s.turn >= s.n && has('last')) { s.coins[seat] += 2; ev.push('+2'); }
  s.feed.push(`R${s.round} ${s.names[seat]} moves ${m}: ${before} → ${p}${ev.length ? ' · ' + ev.join(', ') : ''}`);
  if (s.turn >= s.n) {
    if (s.revealed < 8) { log(s, `Rule revealed: ${s.rules[s.revealed].text}.`); s.revealed++; }
    s.order = [...s.order.slice(1), s.order[0]];
    return unRound(s, now);
  }
  s.deadline = T(s, now, 45);
}
function unEnd(s) { const rank = range(s.n).sort((a, b) => s.coins[b] - s.coins[a]); s.over = true; s.phase = 'over'; s.deadline = null; s.result = `${s.names[rank[0]]} wins with ${s.coins[rank[0]]} coins.`; log(s, s.result); }

/* =============== Halloween Monster (S2 main, adapted) =============== */
const halloweenMonster = {
  id: 'halloween-monster', name: 'Halloween Monster', ...S2('Main match', 3), min: 3, max: 11, secret: true,
  options: [timerOpt(60)],
  active: s => s.phase === 'attack' ? range(s.n).filter(i => !s.sub[i]) : [],
  setup({ n, names, options, now }) {
    const s = { n, names, hand: range(n).map(() => [1, 2, 3, 4, 5, 6]), pts: Array(n).fill(0), round: 0, timer: Number(options.timer) || 0, history: [], over: false, result: '', log: ['Team up (in chat!) with up to two others to bring monsters down.'] };
    hmRound(s, now); return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'attack' && !s.sub[seat], 'Not now');
    if (a.type === 'rest') { s.sub[seat] = { rest: true }; }
    else {
      const m = Number(a.monster), p = Number(a.power);
      assert(m >= 0 && m < s.monsters.length, 'Pick a monster'); assert(s.hand[seat].includes(p), 'Use one of your power cards');
      s.sub[seat] = { m, p };
    }
    if (s.sub.every(Boolean)) hmResolve(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'attack') { range(s.n).forEach(i => { if (!s.sub[i]) s.sub[i] = { rest: true }; }); hmResolve(s, now); return true; }
    if (s.phase === 'result') { hmRound(s, now); return true; }
    return false;
  },
  view(s, seat) { return { n: s.n, round: s.round, phase: s.phase, monsters: s.monsters, myHand: seat >= 0 ? s.hand[seat] : null, pts: s.pts, subDone: s.sub ? s.sub.map(Boolean) : [], history: s.history, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function hmRound(s, now) {
  if (s.round >= 6) { const rank = range(s.n).sort((a, b) => s.pts[b] - s.pts[a]); s.over = true; s.phase = 'over'; s.deadline = null; s.result = `${s.names[rank[0]]} wins with ${s.pts[rank[0]]} points.`; log(s, s.result); return; }
  s.round++; const base = Math.max(3, Math.round(s.n * 1.6));
  s.monsters = [
    { name: pick(['Jack-o\'-Lantern', 'Black Cat', 'Bat Swarm']), hp: rint(base - 2, base), reward: 4 },
    { name: pick(['Werewolf', 'Mummy', 'Witch']), hp: rint(base + 3, base + 6), reward: 8 },
    { name: pick(['Vampire Lord', 'Headless Horseman', 'Grim Reaper']), hp: rint(base + 8, base + 12), reward: 14 },
  ];
  s.sub = Array(s.n).fill(null); s.phase = 'attack'; s.deadline = T(s, now, 60);
  log(s, `Round ${s.round}: ${s.monsters.map(m => `${m.name} (HP ${m.hp}, reward ${m.reward})`).join(' · ')}`);
}
function hmResolve(s, now) {
  const row = { round: s.round, fights: [] };
  s.sub.forEach((x, i) => { if (!x.rest) s.hand[i] = s.hand[i].filter(p => p !== x.p); });
  s.monsters.forEach((m, k) => {
    let att = range(s.n).filter(i => !s.sub[i].rest && s.sub[i].m === k).sort((a, b) => s.sub[b].p - s.sub[a].p);
    if (!att.length) return;
    const overflow = att.slice(3); att = att.slice(0, 3);
    const power = att.reduce((t, i) => t + s.sub[i].p, 0);
    if (power >= m.hp) {
      const each = Math.floor(m.reward / att.length); att.forEach(i => s.pts[i] += each); s.pts[att[0]] += m.reward - each * att.length;
      row.fights.push(`${m.name} slain by ${att.map(i => s.names[i]).join(', ')} (${power}/${m.hp}) — +${each} each`);
    } else { att.forEach(i => s.pts[i] -= 1); row.fights.push(`${m.name} survives ${att.map(i => s.names[i]).join(', ')} (${power}/${m.hp}) — −1 each`); }
    overflow.forEach(i => { s.pts[i] -= 1; row.fights.push(`${s.names[i]} was crowded out of the ${m.name} fight (−1)`); });
  });
  if (!row.fights.length) row.fights.push('Nobody fought this round.');
  s.history.push(row); row.fights.forEach(f => log(s, f));
  s.hand = s.hand.map(h => h.length ? h : [1, 2, 3, 4, 5, 6]);
  s.phase = 'result'; s.deadline = now + 7000;
}

/* =============== Treasure Island (S2 main, adapted) =============== */
const treasureIsland = {
  id: 'treasure-island', name: 'Treasure Island', ...S2('Main match', 4), min: 2, max: 10, secret: true,
  options: [timerOpt(60)],
  active: s => s.phase === 'auction' ? range(s.n).filter(i => s.bids[i] === null) : s.phase === 'dig' ? range(s.n).filter(i => s.digs[i] === null) : [],
  setup({ n, names, options, now }) {
    const N = 9; const land = range(N).map(r => range(N).map(c => Math.hypot(r - 4, c - 4) < 4.6 + Math.random() * .6));
    let tr; do tr = [rint(1, 7), rint(1, 7)]; while (!land[tr[0]][tr[1]]);
    const s = { n, names, N, land, treasure: tr, chips: Array(n).fill(20), clues: range(n).map(() => []), dug: [], round: 0, timer: Number(options.timer) || 0, history: [], over: false, result: '', log: ['Nine rounds: five arrow auctions, four expeditions.'] };
    tiRound(s, now); return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'auction') { assert(s.bids[seat] === null, 'Bid locked'); const b = Number(a.bid); assert(Number.isInteger(b) && b >= 0 && b <= s.chips[seat], `Bid 0–${s.chips[seat]}`); s.bids[seat] = b; if (s.bids.every(x => x !== null)) tiResolveAuction(s, now); return; }
    if (s.phase === 'dig') { assert(s.digs[seat] === null, 'Dig locked'); const r = Number(a.r), c = Number(a.c); assert(s.land[r] && s.land[r][c], 'Dig on the island'); s.digs[seat] = [r, c]; if (s.digs.every(Boolean)) tiResolveDig(s, now); return; }
    throw new Error('Not now');
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'auction') { range(s.n).forEach(i => { if (s.bids[i] === null) s.bids[i] = 0; }); tiResolveAuction(s, now); return true; }
    if (s.phase === 'dig') { range(s.n).forEach(i => { if (!s.digs[i]) s.digs[i] = [4, 4]; }); tiResolveDig(s, now); return true; }
    if (s.phase === 'result') { tiRound(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return { n: s.n, N: s.N, land: s.land, round: s.round, phase: s.phase, arrowAt: s.arrowAt, myChips: seat >= 0 ? s.chips[seat] : null, myClues: seat >= 0 ? s.clues[seat] : [],
      dug: s.dug, history: s.history, done: s.phase === 'auction' ? s.bids.map(x => x !== null) : s.phase === 'dig' ? s.digs.map(Boolean) : [], deadline: s.deadline,
      treasure: s.over ? s.treasure : null, over: s.over, result: s.result, log: s.log.slice(-30) };
  },
};
function tiRound(s, now) {
  if (s.round >= 9) { const rank = range(s.n).sort((a, b) => s.chips[b] - s.chips[a]); s.over = true; s.phase = 'over'; s.deadline = null; s.result = `Nobody found the treasure. ${s.names[rank[0]]} keeps the most chips (${s.chips[rank[0]]}).`; log(s, s.result); return; }
  s.round++;
  if (s.round % 2 === 1) {
    const cells = []; s.land.forEach((row, r) => row.forEach((x, c) => { if (x && (r !== s.treasure[0] || c !== s.treasure[1])) cells.push([r, c]); }));
    s.arrowAt = pick(cells); s.bids = Array(s.n).fill(null); s.phase = 'auction'; s.deadline = T(s, now, 60);
    log(s, `Round ${s.round}: an arrow at (${s.arrowAt[0] + 1}, ${s.arrowAt[1] + 1}) is up for auction.`);
  } else { s.digs = Array(s.n).fill(null); s.phase = 'dig'; s.deadline = T(s, now, 60); log(s, `Round ${s.round}: expedition — everyone digs once.`); }
}
function tiResolveAuction(s, now) {
  const best = Math.max(...s.bids); const top = range(s.n).filter(i => s.bids[i] === best);
  range(s.n).forEach(i => s.chips[i] -= s.bids[i]);
  if (best > 0 && top.length === 1) {
    const [r, c] = s.arrowAt, [tr, tc] = s.treasure; const dir = (tr < r ? 'N' : tr > r ? 'S' : '') + (tc < c ? 'W' : tc > c ? 'E' : '');
    s.clues[top[0]].push({ round: s.round, at: s.arrowAt, dir });
    s.history.push(`R${s.round}: arrow won with a bid of ${best}`); log(s, `The arrow goes to ${s.names[top[0]]} (bid ${best}).`);
  } else { s.history.push(`R${s.round}: arrow unsold (tie or no bids)`); log(s, 'Tied bids — the arrow is lost.'); }
  s.phase = 'result'; s.deadline = now + 5000;
}
function tiResolveDig(s, now) {
  const found = range(s.n).filter(i => s.digs[i][0] === s.treasure[0] && s.digs[i][1] === s.treasure[1]);
  range(s.n).forEach(i => { const [r, c] = s.digs[i]; s.dug.push([r, c]); s.clues[i].push({ round: s.round, dig: [r, c], dist: Math.abs(r - s.treasure[0]) + Math.abs(c - s.treasure[1]) }); });
  if (found.length) { s.over = true; s.phase = 'over'; s.deadline = null; s.result = `${found.map(i => s.names[i]).join(' & ')} dig${found.length > 1 ? '' : 's'} up the treasure!`; log(s, s.result); return; }
  log(s, 'Nothing found. Each digger learns how far they were (privately).');
  s.phase = 'result'; s.deadline = now + 5000;
}

module.exports = [crookedCops, unknownGame, timeAuction, halloweenMonster, treasureIsland, balanceMancala, doubtAndBet, knightsTour, findTheKey];
