const { assert, log, shuffle, range, rint, pick } = require('../../util');
const { makeRace } = require('../race');
const P = require('../poly');
const S1 = (type, day) => ({ season: 1, meta: { type, day } });

/* =============== Word Tower (S1 Day 3 prize) =============== */
const THEMES = {
  countries: 'chad cuba fiji iran iraq laos mali oman peru togo chile china egypt ghana haiti india italy japan kenya libya malta nepal niger qatar spain sudan syria wales yemen brazil canada france greece israel jordan kuwait latvia mexico monaco norway panama poland russia serbia sweden turkey uganda angola belgium croatia denmark ecuador finland germany hungary iceland ireland jamaica morocco nigeria vietnam portugal thailand cambodia colombia malaysia mongolia pakistan scotland zimbabwe argentina australia indonesia singapore'.split(' '),
  fruit: 'fig kiwi lime pear plum date apple grape guava lemon mango melon olive peach berry cherry banana orange papaya quince raisin lychee apricot avocado coconut currant tangerine kumquat pumpkin pineapple blueberry raspberry strawberry nectarine persimmon grapefruit cranberry watermelon'.split(' '),
  animals: 'ant ape bat bee cat cow dog eel elk fox owl pig rat yak bear boar crab crow deer duck frog goat hare lion lynx mole moth mule newt seal swan toad wolf camel eagle horse koala llama moose mouse otter panda shark sheep skunk snake tiger whale zebra badger beaver donkey ferret gerbil gopher jaguar lizard monkey parrot rabbit turtle walrus giraffe hamster leopard octopus penguin buffalo cheetah dolphin elephant flamingo hedgehog kangaroo squirrel'.split(' '),
  vegetables: 'pea yam bean beet corn kale leek okra chard chive onion radish garlic potato tomato turnip carrot celery endive fennel lentil parsnip pepper shallot spinach cabbage lettuce zucchini broccoli cucumber eggplant asparagus artichoke cauliflower'.split(' '),
  sports: 'golf judo polo sumo chess darts diving hockey karate rowing rugby skiing squash tennis archery boxing cycling cricket fencing hurdles netball sailing surfing bowling curling javelin running baseball handball lacrosse marathon softball swimming triathlon badminton biathlon football volleyball wrestling basketball gymnastics'.split(' '),
};
const wordTower = makeRace({
  id: 'word-tower', name: 'Word Tower', ...S1('Prize match', 3), rounds: 3, roundChoices: [1, 2, 3], limit: 600, penalty: 0,
  init(s) { s.themes = shuffle(Object.keys(THEMES)); },
  generate(s, round) {
    const theme = s.themes[(round - 1) % s.themes.length];
    const words = shuffle(THEMES[theme].filter(w => w.length >= 3 && w.length <= 8)).slice(0, 7);
    return { pub: { theme, tiles: shuffle(words.join('').split('')), count: 7 }, secret: words };
  },
  check(pz, ans) {
    const w = (Array.isArray(ans) ? ans : []).map(x => String(x || '').toLowerCase().replace(/[^a-z]/g, ''));
    if (w.length !== 7 || w.some(x => x.length < 3)) return { ok: false, free: true, msg: 'Build all seven towers (3+ letters each)' };
    if (new Set(w).size !== 7) return { ok: false, free: true, msg: 'Each tower must be a different word' };
    const bad = w.filter(x => !THEMES[pz.pub.theme].includes(x));
    if (bad.length) return { ok: false, free: true, msg: `Not on the ${pz.pub.theme} list: ${bad.join(', ')}` };
    if (w.join('').split('').sort().join('') !== [...pz.pub.tiles].sort().join('')) return { ok: false, free: true, msg: 'Use every tile exactly once' };
    return { ok: true, msg: 'All seven towers stand!' };
  },
});

/* =============== Fragments of Memory (S1 Day 2 prize) =============== */
const FNAMES = ['Ada', 'Ben', 'Cleo', 'Dan', 'Eva', 'Finn', 'Gia', 'Hugo', 'Ivy', 'Jon', 'Kai', 'Lena'];
const GOWNS = ['red', 'blue', 'green', 'yellow', 'purple', 'white'];
const ITEMS = ['book', 'apple', 'teddy bear', 'phone', 'cup', 'flower', 'glasses', 'pillow'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
function genWard() {
  const names = shuffle([...FNAMES]).slice(0, 8);
  const beds = names.map((nm, i) => ({ bed: i + 1, name: nm, gown: pick(GOWNS), item: pick(ITEMS) }));
  const clock = `${rint(1, 12)}:${pick(['00', '15', '30', '45'])}`;
  const d = rint(3, 26), di = rint(0, 6);
  const notice = `Visiting day was ${DAYS[di]} the ${d}th. Today is ${rint(1, 3)} days later.`;
  const offset = Number(notice.match(/Today is (\d)/)[1]);
  const today = `${DAYS[(di + offset) % 7]} the ${d + offset}th`;
  return { beds, clock, notice, today };
}
function wardQuestions(w) {
  const qs = []; const B = w.beds; const by = n => B.find(b => b.name === n);
  const opt = (correct, pool) => shuffle([correct, ...shuffle(pool.filter(x => x !== correct)).slice(0, 3)]);
  const p1 = pick(B); qs.push({ q: `What colour was ${p1.name}'s gown?`, a: p1.gown, o: opt(p1.gown, GOWNS) });
  const p2 = pick(B); qs.push({ q: `Who was in bed ${p2.bed}?`, a: p2.name, o: opt(p2.name, B.map(b => b.name)) });
  const p3 = pick(B); qs.push({ q: `What was ${p3.name} holding?`, a: p3.item, o: opt(p3.item, ITEMS) });
  qs.push({ q: 'What time did the wall clock show?', a: w.clock, o: opt(w.clock, range(12).map(h => `${h + 1}:${pick(['00', '15', '30', '45'])}`)) });
  const g = pick(GOWNS); const cnt = String(B.filter(b => b.gown === g).length); qs.push({ q: `How many patients wore ${g}?`, a: cnt, o: opt(cnt, ['0', '1', '2', '3', '4']) });
  const it = pick(B).item; const who = B.filter(b => b.item === it).map(b => b.name); const w1 = who[0]; qs.push({ q: `Who was holding a ${it}?`, a: w1, o: opt(w1, B.filter(b => b.item !== it).map(b => b.name)) });
  const p4 = pick(B.filter(b => b.bed % 4 !== 0)); const right = B.find(b => b.bed === p4.bed + 1).name; qs.push({ q: `Who was in the bed to the right of ${p4.name}?`, a: right, o: opt(right, B.map(b => b.name).filter(n => n !== p4.name)) });
  const p5 = pick(B); qs.push({ q: `The patient in bed ${p5.bed} — what were they holding?`, a: p5.item, o: opt(p5.item, ITEMS) });
  const p6 = pick(B); qs.push({ q: `What bed number was the patient in the ${p6.gown} gown holding a ${p6.item}?`, a: String(p6.bed), o: opt(String(p6.bed), B.map(b => String(b.bed))) });
  qs.push({ q: 'What is today\'s date? (Work it out from the notice board.)', a: w.today, o: opt(w.today, [w.today.replace(/\d+/, m => +m + 1), w.today.replace(/\d+/, m => +m - 1), `${DAYS[(DAYS.indexOf(w.today.split(' ')[0]) + 1) % 7]} the ${w.today.match(/\d+/)[0]}th`, `${DAYS[(DAYS.indexOf(w.today.split(' ')[0]) + 6) % 7]} the ${w.today.match(/\d+/)[0]}th`]) });
  return qs.map(x => ({ ...x, o: [...new Set(x.o)].length === 4 ? x.o : shuffle([...new Set([x.a, ...x.o])]).slice(0, 4).sort() }));
}
const fragments = {
  id: 'fragments-of-memory', name: 'Fragments of Memory', ...S1('Prize match', 2), min: 1, max: 16, secret: true,
  options: [{ key: 'memo', label: 'Memorise time', default: 120, choices: [{ value: 60, label: '1 min' }, { value: 120, label: '2 min' }, { value: 300, label: '5 min' }, { value: 1200, label: '20 min (show)' }] }],
  active: s => s.phase === 'memo' ? range(s.n).filter(i => !s.ready[i]) : s.phase === 'quiz' ? range(s.n).filter(i => !s.doneAt[i]) : [],
  setup({ n, names, options, now }) {
    const ward = genWard();
    return { n, names, ward, qs: wardQuestions(ward), ready: Array(n).fill(false), idx: Array(n).fill(0), right: Array(n).fill(0), doneAt: Array(n).fill(null), failed: Array(n).fill(false), phase: 'memo', deadline: now + (Number(options.memo) || 120) * 1000, over: false, result: '', log: ['Memorise the ward. No notes!'] };
  },
  action(s, seat, a, now) {
    if (a.type === 'ready') { assert(s.phase === 'memo', 'Not now'); s.ready[seat] = true; if (s.ready.every(Boolean)) frStart(s, now); return; }
    assert(s.phase === 'quiz' && !s.doneAt[seat], 'Not now');
    const q = s.qs[s.idx[seat]];
    if (String(a.answer) === q.a) { s.right[seat]++; s.idx[seat]++; if (s.idx[seat] >= s.qs.length) { s.doneAt[seat] = now; log(s, `${s.names[seat]} answered all 10 correctly!`); } }
    else { s.failed[seat] = true; s.doneAt[seat] = now; log(s, `${s.names[seat]} is out after ${s.right[seat]} correct answer${s.right[seat] === 1 ? '' : 's'}.`); }
    if (s.doneAt.every(Boolean)) frEnd(s);
  },
  tick(s, now) { if (s.over || now < s.deadline) return false; if (s.phase === 'memo') { frStart(s, now); return true; } if (s.phase === 'quiz') { frEnd(s); return true; } return false; },
  view(s, seat) {
    return { phase: s.phase, deadline: s.deadline, ward: s.phase === 'memo' || s.over ? s.ward : null, q: s.phase === 'quiz' && seat >= 0 && !s.doneAt[seat] ? { n: s.idx[seat] + 1, q: s.qs[s.idx[seat]].q, o: s.qs[s.idx[seat]].o } : null,
      right: s.right, failed: s.failed, done: s.doneAt.map(Boolean), ready: s.ready, answers: s.over ? s.qs.map(q => ({ q: q.q, a: q.a })) : null, over: s.over, result: s.result, log: s.log.slice(-30) };
  },
};
function frStart(s, now) { s.phase = 'quiz'; s.start = now; s.deadline = now + 600000; }
function frEnd(s) {
  const rank = range(s.n).sort((a, b) => s.right[b] - s.right[a] || (s.doneAt[a] || Infinity) - (s.doneAt[b] || Infinity));
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = s.n === 1 ? `${s.right[0]}/10 correct${s.right[0] === 10 ? ' — perfect memory!' : ''}` : `${s.names[rank[0]]} wins with ${s.right[rank[0]]}/10 correct.`; log(s, s.result);
}

/* =============== Scale Game (S1 Day 4 prize) =============== */
const MINERALS = ['amber', 'jade', 'onyx', 'opal', 'ruby'];
const scaleGame = {
  id: 'scale-game', name: 'Scale Game', ...S1('Prize match', 4), min: 1, max: 16, secret: true,
  options: [],
  active: s => s.phase === 'play' ? range(s.n).filter(i => !s.p[i].done) : [],
  setup({ n, names, now }) {
    let w; do w = shuffle(range(20).map(i => i + 1)).slice(0, 5); while (new Set(w).size < 5);
    const sorted = [...w].sort((a, b) => a - b); const ci = rint(0, 4);
    const clue = { m: ci, w: w[ci], rank: sorted.indexOf(w[ci]) + 1 };
    const fresh = () => ({ seat: 0, stock: range(7).map(() => [2, 2, 2, 2, 2]), main: [[], []], test: [[], []], pending: [], cubes: 0, wrong: 0, done: false, solved: false, history: [] });
    return { n, names, weights: w, clue, p: range(n).map(fresh), phase: 'play', deadline: now + 1800000, over: false, result: '', log: ['Find all five weights. Fewer cubes is better.'] };
  },
  action(s, seat, a, now) {
    const P_ = s.p[seat]; assert(s.phase === 'play' && !P_.done, 'You are done');
    const tipOf = sc => { const L = sc[0].reduce((t, m) => t + s.weights[m], 0), R = sc[1].reduce((t, m) => t + s.weights[m], 0); return L > R ? 'left' : R > L ? 'right' : 'level'; };
    if (a.type === 'add') {
      const m = Number(a.m), sc = a.scale === 'test' ? 'test' : 'main', side = Number(a.side) ? 1 : 0;
      assert(P_.stock[P_.seat][m] > 0, 'This seat has no more of that mineral');
      P_.stock[P_.seat][m]--; P_[sc][side].push(m); P_.pending.push({ m, sc, side }); return;
    }
    if (a.type === 'undo') { const x = P_.pending.pop(); if (x) { P_[x.sc][x.side].splice(P_[x.sc][x.side].lastIndexOf(x.m), 1); P_.stock[P_.seat][x.m]++; } return; }
    if (a.type === 'end') {
      assert(P_.pending.length >= 2, 'Place at least two cubes first');
      P_.cubes += P_.pending.length; P_.pending = [];
      P_.history.push({ seat: P_.seat + 1, main: tipOf(P_.main), test: P_.test[0].length + P_.test[1].length ? tipOf(P_.test) : null });
      P_.mainTip = tipOf(P_.main); P_.testTip = P_.test[0].length + P_.test[1].length ? tipOf(P_.test) : null;
      for (let k = 1; k <= 7; k++) { const c = (P_.seat + k) % 7; if (P_.stock[c].reduce((t, x) => t + x, 0) >= 2) { P_.seat = c; return; } }
      P_.done = true; log(s, `${s.names[seat]} ran out of cubes.`); return scCheck(s);
    }
    if (a.type === 'name') {
      assert(P_.pending.length === 0 && P_.mainTip === 'level' && P_.main[0].length + P_.main[1].length > 0, 'You can only name the weights while the main scale is level');
      const g = (a.weights || []).map(Number);
      if (g.length === 5 && g.every((x, i) => x === s.weights[i])) { P_.solved = true; P_.done = true; log(s, `${s.names[seat]} names all five weights! Score ${P_.cubes + 3 * P_.wrong}.`); return scCheck(s); }
      P_.wrong++; P_.history.push({ seat: P_.seat + 1, wrong: true }); return;
    }
    if (a.type === 'giveup') { P_.done = true; return scCheck(s); }
    if (a.type === 'botsolve' && s.__bots && s.__bots[seat]) { P_.cubes = Number(a.cubes) || 20; P_.wrong = Number(a.wrong) || 0; P_.solved = true; P_.done = true; log(s, `${s.names[seat]} names all five weights! Score ${P_.cubes + 3 * P_.wrong}.`); return scCheck(s); }
    throw new Error('Unknown action');
  },
  tick(s, now) { if (s.over || now < s.deadline) return false; s.p.forEach(x => x.done = true); scCheck(s); return true; },
  view(s, seat) {
    const me = seat >= 0 ? s.p[seat] : null;
    return { phase: s.phase, minerals: MINERALS, clue: s.clue, me: me ? { seat: me.seat, stock: me.stock[me.seat], main: me.main, test: me.test, pending: me.pending.length, cubes: me.cubes, wrong: me.wrong, done: me.done, solved: me.solved, mainTip: me.mainTip, testTip: me.testTip, history: me.history } : null,
      board: s.p.map(x => ({ cubes: x.cubes, wrong: x.wrong, done: x.done, solved: x.solved })), weights: s.over ? s.weights : null, over: s.over, result: s.result, log: s.log.slice(-30), deadline: s.deadline };
  },
};
function scCheck(s) {
  if (!s.p.every(x => x.done)) return;
  const sc = i => s.p[i].solved ? s.p[i].cubes + 3 * s.p[i].wrong : Infinity;
  const rank = range(s.n).sort((a, b) => sc(a) - sc(b));
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = isFinite(sc(rank[0])) ? `${s.names[rank[0]]} wins with a score of ${sc(rank[0])} (fewer is better).` : 'Nobody found the weights.'; log(s, s.result);
}

/* =============== Montage (S1 Day 5 prize) =============== */
const FEAT = [4, 5, 4, 5, 4, 4, 4]; // face shape, hair, brows, eyes, nose, mouth, extra
function randFace() { return FEAT.map(k => rint(0, k - 1)); }
const diff = (a, b) => a.filter((x, i) => x !== b[i]).length;
function genStream() {
  const len = rint(10, 18), faces = [];
  while (faces.length < len) {
    let f;
    if (faces.length && Math.random() < .3) { f = [...pick(faces)]; const k = rint(1, 2); shuffle(range(7)).slice(0, k).forEach(i => f[i] = (f[i] + rint(1, FEAT[i] - 1)) % FEAT[i]); }
    else f = randFace();
    if (faces.every(g => diff(g, f) >= 1)) faces.push(f);
  }
  const at = rint(Math.max(4, Math.floor(len / 2)), len); const src = rint(0, at - 2);
  faces.splice(at, 0, [...faces[src]]);
  return { faces, repeat: at };
}
const montage = {
  id: 'montage', name: 'Montage', ...S1('Prize match', 5), min: 1, max: 16,
  options: [{ key: 'rounds', label: 'Rounds', default: 5, choices: [3, 5].map(v => ({ value: v, label: String(v) })) }],
  active: s => s.phase === 'stream' ? range(s.n) : [],
  setup({ n, names, options, now }) { const s = { n, names, rounds: Number(options.rounds) || 5, round: 0, wins: Array(n).fill(0), pen: Array(n).fill(0), over: false, result: '', log: [] }; mtRound(s, now); return s; },
  action(s, seat, a, now) {
    assert(s.phase === 'stream', 'Not now'); assert(a.type === 'buzz', 'Buzz');
    assert(!s.buzzed[seat].includes(s.idx), 'You already buzzed this face');
    s.buzzed[seat].push(s.idx);
    if (s.idx === s.stream.repeat) { s.wins[seat]++; log(s, `${s.names[seat]} spots the repeat!`); s.winner = seat; return mtEnd(s, now); }
    s.pen[seat]++; log(s, `${s.names[seat]} buzzed a new face (penalty ${s.pen[seat]}).`);
  },
  tick(s, now) {
    if (s.over) return false;
    if (s.phase === 'stream' && now >= s.next) { s.idx++; s.next = now + 3000; if (s.idx > s.stream.repeat) { log(s, 'The repeat slipped past — nobody wins this round.'); s.winner = null; mtEnd(s, now); } return true; }
    if (s.phase === 'result' && now >= s.deadline) { mtRound(s, now); return true; }
    return false;
  },
  view(s) { return { phase: s.phase, round: s.round, rounds: s.rounds, face: s.phase === 'stream' ? s.stream.faces[s.idx] : null, idx: s.idx, next: s.next, wins: s.wins, pen: s.pen, winner: s.winner, reveal: s.phase === 'result' || s.over ? { repeat: s.stream.faces[s.stream.repeat], at: s.stream.repeat } : null, deadline: s.phase === 'result' ? s.deadline : null, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function mtRound(s, now) {
  if (s.round >= s.rounds) { const rank = range(s.n).sort((a, b) => s.wins[b] - s.wins[a] || s.pen[a] - s.pen[b]); s.over = true; s.phase = 'over'; s.result = `${s.names[rank[0]]} wins with ${s.wins[rank[0]]} rounds (${s.pen[rank[0]]} penalties).`; log(s, s.result); return; }
  s.round++; s.stream = genStream(); s.idx = 0; s.next = now + 3500; s.buzzed = range(s.n).map(() => []); s.phase = 'stream'; s.deadline = null;
  log(s, `Round ${s.round}: faces incoming — buzz on the one you've seen before.`);
}
function mtEnd(s, now) { s.phase = 'result'; s.deadline = now + 5000; }

/* =============== Cooperative Puzzle (S1 Day 1 prize) =============== */
const coopPuzzle = {
  id: 'cooperative-puzzle', name: 'Cooperative Puzzle', ...S1('Prize match', 1), min: 1, max: 10,
  options: [{ key: 'puzzles', label: 'Puzzles', default: 5, choices: [3, 5, 10].map(v => ({ value: v, label: String(v) })) }],
  active: s => s.phase === 'play' ? [cpSeat(s, Date.now()).seat % s.n] : [],
  setup({ n, names, options, now }) { const s = { n, names, total: Number(options.puzzles) || 5, k: 0, timeLeft: 0, credit: Array(n).fill(0), over: false, result: '', log: [] }; cpNext(s, now); return s; },
  action(s, seat, a, now) {
    assert(s.phase === 'play', 'Not now');
    const st = cpSeat(s, now);
    assert(s.n === 1 || st.seat % s.n === seat, 'The table has not turned to you');
    assert(!st.locked, 'The table is locked for a moment');
    if (a.type === 'lift') { delete s.placed[Number(a.p)]; return; }
    const p = Number(a.p), cells = (a.cells || []).map(x => [Number(x[0]), Number(x[1])]);
    assert(p >= 0 && p < s.pz.pieces.length, 'Pick a piece');
    const out = new Set(s.pz.outline.map(P.key));
    assert(cells.every(c => out.has(P.key(c))), 'Pieces must stay inside the outline');
    const used = new Set(); Object.entries(s.placed).forEach(([i, cs]) => { if (+i !== p) cs.forEach(c => used.add(P.key(c))); });
    assert(cells.every(c => !used.has(P.key(c))), 'Pieces may not overlap');
    assert(P.variants(s.pz.pieces[p], true).some(v => P.sig(v) === P.sig(cells)), 'That is not the piece\'s shape');
    s.placed[p] = cells;
    if (Object.keys(s.placed).length === s.pz.pieces.length) {
      const left = Math.max(0, s.deadline - now); s.timeLeft += left; s.credit[st.seat % s.n]++;
      log(s, `Puzzle ${s.k} solved with ${(left / 1000).toFixed(1)}s left — credited to seat ${st.seat + 1} (${s.names[st.seat % s.n]}).`);
      s.phase = 'pause'; s.deadline = now + 3000;
    }
  },
  tick(s, now) {
    if (s.over) return false;
    if (s.phase === 'play') { const st = cpSeat(s, now); const ch = st.seat !== s.lastSeat || st.locked !== s.lastLock; s.lastSeat = st.seat; s.lastLock = st.locked; if (now >= s.deadline) { s.over = true; s.phase = 'over'; s.result = `Puzzle ${s.k} ran out of time — the table loses.`; log(s, s.result); return true; } return ch; }
    if (s.phase === 'pause' && now >= s.deadline) { cpNext(s, now); return true; }
    return false;
  },
  view(s, seat, now) { const st = s.phase === 'play' ? cpSeat(s, now) : null; return { n: s.n, phase: s.phase, k: s.k, total: s.total, outline: s.pz && s.pz.outline, pieces: s.pz && s.pz.pieces, placed: s.placed, active: st ? st.seat : null, locked: st ? st.locked : false, seatEnd: st ? st.end : null, deadline: s.deadline, timeLeft: s.timeLeft, credit: s.credit, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function cpSeat(s, now) { const t = now - s.start; const seat = Math.floor(t / 6000) % 10; const into = t % 6000; return { seat, locked: into >= 4500, end: now - into + 6000 }; }
function cpNext(s, now) {
  if (s.k >= s.total) { s.over = true; s.phase = 'over'; s.result = `All ${s.total} puzzles solved! ${(s.timeLeft / 1000).toFixed(1)}s left on the clock.`; log(s, s.result); return; }
  s.k++; let pz;
  for (let t = 0; t < 50 && !pz; t++) { const shape = P.growShape(rint(14, 22), 7, 7); const parts = P.partition(shape, 3, 5); if (parts) pz = { outline: shape, pieces: parts.map(p => P.randomOrient(P.normalize(p), true)), solution: parts }; }
  s.pz = pz; s.placed = {}; s.start = now; s.phase = 'play'; s.deadline = now + 180000; s.lastSeat = -1;
  log(s, `Puzzle ${s.k}: the table starts at seat 1.`);
}

/* =============== Laying Grass (S1 Day 5 main, scaled) =============== */
const TILE_SHAPES = [[[0, 0]], [[0, 0], [0, 1]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [0, 1], [1, 0]], [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 0]], [[0, 0], [0, 1], [1, 1], [1, 2]], [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2]], [[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0]]];
const layingGrass = {
  id: 'laying-grass', name: 'Laying Grass', ...S1('Main match', 5), min: 2, max: 9,
  options: [{ key: 'timer', label: 'Turn timer', default: 60, choices: [{ value: 0, label: 'None' }, { value: 45, label: '45s' }, { value: 60, label: '60s' }] }],
  active: s => s.phase === 'base' || s.phase === 'tile' ? [s.order[s.turn]] : [],
  setup({ n, names, options, now }) {
    const N = n <= 3 ? 14 : n <= 5 ? 18 : 22;
    const grid = range(N).map(() => Array(N).fill(-1));
    const special = {}; for (let k = 0; k < Math.round(N * N / 40); k++) special[rint(1, N - 2) + ',' + rint(1, N - 2)] = pick(['coupon', 'piece', 'stone']);
    const s = { n, names, N, grid, special, stones: new Set(), order: shuffle(range(n)), coupons: Array(n).fill(1), pieces: Array(n).fill(3), queue: shuffle(range(96).map(() => pick(TILE_SHAPES))), qi: 0, round: 0, turn: 0, timer: Number(options.timer) || 0, phase: 'base', claimed: {}, over: false, result: '', log: ['Place your 1×1 base.'] };
    s.deadline = s.timer ? now + 60000 : null; return s;
  },
  action(s, seat, a, now) {
    assert(s.order[s.turn] === seat, 'Not your turn');
    if (s.phase === 'base') {
      const r = Number(a.r), c = Number(a.c); assert(lgFree(s, r, c), 'Pick an empty cell');
      assert(![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => s.grid[r + dr] && s.grid[r + dr][c + dc] >= 0), 'Bases may not share an edge');
      s.grid[r][c] = seat; s.turn++;
      if (s.turn >= s.n) { s.turn = 0; s.round = 1; s.phase = 'tile'; log(s, 'Round 1. Grow your territory.'); }
      s.deadline = s.timer ? now + s.timer * 1000 : null; return;
    }
    assert(s.phase === 'tile', 'Not now');
    if (a.type === 'buy') { assert(s.pieces[seat] >= 1, 'No pieces'); s.pieces[seat]--; s.coupons[seat]++; return; }
    if (a.type === 'unstone') { assert(s.pieces[seat] >= 1, 'No pieces'); const k = Number(a.r) + ',' + Number(a.c); assert(s.stones.has(k), 'No stone there'); s.stones.delete(k); s.pieces[seat]--; return; }
    if (a.type === 'discard') { s.qi++; return lgNext(s, now); }
    let take = 0;
    if (a.coupon) { take = Number(a.coupon); assert(take >= 1 && take <= 5 && s.coupons[seat] >= 1, 'You need a coupon to pick a later tile'); }
    const base = s.queue[s.qi + take]; assert(base, 'No tile');
    const cells = (a.cells || []).map(x => [Number(x[0]), Number(x[1])]);
    assert(P.variants(base, true).some(v => P.sig(v) === P.sig(cells)), 'That is not the tile\'s shape');
    assert(cells.every(([r, c]) => lgFree(s, r, c)), 'Tiles go on empty cells inside the board');
    const nb = (r, c) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dr, dc]) => [r + dr, c + dc]).filter(([x, y]) => x >= 0 && y >= 0 && x < s.N && y < s.N);
    assert(cells.some(([r, c]) => nb(r, c).some(([x, y]) => s.grid[x][y] === seat)), 'The tile must touch your territory along an edge');
    assert(!cells.some(([r, c]) => nb(r, c).some(([x, y]) => s.grid[x][y] >= 0 && s.grid[x][y] !== seat)), 'The tile may not share an edge with another player');
    assert(!cells.some(([r, c]) => nb(r, c).some(([x, y]) => s.stones.has(x + ',' + y))), 'Tiles may not touch a stone');
    cells.forEach(([r, c]) => { s.grid[r][c] = seat; delete s.special[r + ',' + c]; });
    if (take) { s.coupons[seat]--; s.queue.splice(s.qi + take, 1); } else s.qi++;
    Object.entries(s.special).forEach(([k, kind]) => { const [r, c] = k.split(',').map(Number); if (nb(r, c).length === 4 && nb(r, c).every(([x, y]) => s.grid[x][y] === seat)) { delete s.special[k]; s.claimed[k] = seat; if (kind === 'coupon') s.coupons[seat]++; if (kind === 'piece') s.pieces[seat]++; if (kind === 'stone') s.stoneOwed = seat; log(s, `${s.names[seat]} claims a ${kind} cell.`); } });
    if (s.stoneOwed === seat && a.stone) { const [r, c] = a.stone.map(Number); if (lgFree(s, r, c)) { s.stones.add(r + ',' + c); } s.stoneOwed = null; }
    lgNext(s, now);
  },
  tick(s, now) { if (s.over || !s.deadline || now < s.deadline) return false; if (s.phase === 'base') { let r, c; do { r = rint(0, s.N - 1); c = rint(0, s.N - 1); } while (!lgFree(s, r, c) || [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => s.grid[r + dr] && s.grid[r + dr][c + dc] >= 0)); layingGrass.action(s, s.order[s.turn], { r, c }, now); } else { s.qi++; lgNext(s, now); } return true; },
  view(s) { return { n: s.n, N: s.N, grid: s.grid, special: s.special, stones: [...s.stones], order: s.order, turn: s.turn, cur: s.order[s.turn], phase: s.phase, round: s.round, next: s.queue.slice(s.qi, s.qi + 6), coupons: s.coupons, pieces: s.pieces, deadline: s.deadline, final: s.final || null, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function lgFree(s, r, c) { return r >= 0 && c >= 0 && r < s.N && c < s.N && s.grid[r][c] < 0 && !s.stones.has(r + ',' + c); }
function lgNext(s, now) {
  s.turn++;
  if (s.turn >= s.n) { s.turn = 0; s.round++; if (s.round > 9) return lgEnd(s); log(s, `Round ${s.round}.`); }
  s.deadline = s.timer ? now + s.timer * 1000 : null;
}
function lgSquare(s, seat) { const N = s.N, dp = range(N).map(() => Array(N).fill(0)); let best = 0; for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (s.grid[r][c] === seat) { dp[r][c] = r && c ? Math.min(dp[r - 1][c], dp[r][c - 1], dp[r - 1][c - 1]) + 1 : 1; best = Math.max(best, dp[r][c]); } return best; }
function lgEnd(s) {
  const sq = range(s.n).map(i => lgSquare(s, i));
  const delta = sq.map(x => x - 5);
  const best = Math.max(...sq); const tops = range(s.n).filter(i => sq[i] === best); if (tops.length === 1) delta[tops[0]] += 3; else if (3 % tops.length === 0) tops.forEach(i => delta[i] += 3 / tops.length);
  const pieces = s.pieces.map((p, i) => p + delta[i]);
  s.final = { sq, pieces };
  const rank = range(s.n).sort((a, b) => pieces[b] - pieces[a]);
  s.over = true; s.phase = 'over'; s.deadline = null; s.result = `${s.names[rank[0]]} wins with ${pieces[rank[0]]} pieces (largest square ${sq[rank[0]]}×${sq[rank[0]]}).`; log(s, s.result);
}

module.exports = [coopPuzzle, fragments, wordTower, scaleGame, layingGrass, montage];
