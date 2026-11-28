/* The Genius — puzzle and deduction duels */
const { assert, log, shuffle, range, rint, pick } = require('../../util');
const GM = (season, type, day) => ({ season, meta: { show: 'genius', type, day } });
const end = (s, msg) => { s.over = true; s.phase = 'over'; s.deadline = null; s.result = msg; log(s, msg); };

/* ---------- Gyul! Hap! (S1 final) ---------- */
const isHap = (cs, a, b, c) => [0, 1, 2].every(k => { const v = [cs[a][k], cs[b][k], cs[c][k]]; return (v[0] === v[1] && v[1] === v[2]) || new Set(v).size === 3; });
function allHaps(cs) { const out = []; for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) for (let c = b + 1; c < 9; c++) if (isHap(cs, a, b, c)) out.push([a, b, c].join(',')); return out; }
const gyulHap = {
  id: 'gyul-hap', name: 'Gyul! Hap!', ...GM(1, 'Final', 12), min: 1, max: 6,
  options: [{ key: 'rounds', label: 'Rounds', default: 5, choices: [3, 5, 10].map(v => ({ value: v, label: String(v) })) }],
  active: s => s.phase === 'play' ? [s.turn] : [],
  setup({ n, names, options, now }) { const s = { n, names, rounds: Number(options.rounds) || 5, round: 0, pts: Array(n).fill(0), turn: rint(0, n - 1), over: false, result: '', log: [] }; ghRound(s, now); return s; },
  action(s, seat, a, now) {
    assert(s.phase === 'play' && seat === s.turn, 'Not your turn');
    if (a.type === 'pass') { s.passes++; log(s, `${s.names[seat]} passes.`); if (s.passes >= 5) { log(s, 'Five passes in a row — the round ends.'); return ghRound(s, now); } return ghNext(s, now); }
    if (a.type === 'gyul') {
      const left = s.haps.filter(h => !s.found.includes(h));
      if (!left.length) { s.pts[seat] += 3; log(s, `${s.names[seat]}: GYUL! Correct (+3).`); return ghRound(s, now); }
      s.pts[seat]--; log(s, `${s.names[seat]}: GYUL! Wrong (−1).`); s.passes = 0; return ghNext(s, now);
    }
    assert(a.type === 'hap', 'Hap, Gyul or pass');
    const p = (a.picks || []).map(Number).sort((x, y) => x - y); const key = p.join(',');
    assert(p.length === 3 && new Set(p).size === 3 && p.every(x => x >= 0 && x < 9), 'Pick three cards');
    s.passes = 0;
    if (s.haps.includes(key) && !s.found.includes(key)) { s.found.push(key); s.pts[seat]++; log(s, `${s.names[seat]}: HAP! ${p.map(x => x + 1).join('-')} (+1).`); }
    else { s.pts[seat]--; log(s, `${s.names[seat]}: HAP ${p.map(x => x + 1).join('-')} — ${s.found.includes(key) ? 'already found' : 'not a Hap'} (−1).`); }
    ghNext(s, now);
  },
  tick(s, now) { if (s.over || s.phase !== 'play' || now < s.deadline) return false; this.action(s, s.turn, { type: 'pass' }, now); return true; },
  view(s) { return { cards: s.cards, found: s.found, pts: s.pts, turn: s.turn, round: s.round, rounds: s.rounds, phase: s.phase, deadline: s.deadline, passes: s.passes, remaining: s.over ? s.haps.filter(h => !s.found.includes(h)) : null, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function ghRound(s, now) {
  if (s.round >= s.rounds) { const best = Math.max(...s.pts); const w = range(s.n).filter(i => s.pts[i] === best); return end(s, `${w.map(i => s.names[i]).join(' & ')} win${w.length > 1 ? '' : 's'} with ${best}.`); }
  s.round++;
  let deck; do { deck = shuffle(range(27).map(i => [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9)])).slice(0, 9); } while (allHaps(deck).length < 1);
  s.cards = deck; s.haps = allHaps(deck); s.found = []; s.passes = 0; s.phase = 'play'; s.deadline = now + 15000;
  log(s, `Round ${s.round}: nine new cards.`);
}
function ghNext(s, now) { s.turn = (s.turn + 1) % s.n; s.deadline = now + 15000; }

/* ---------- Same Picture Hunt (S1) ---------- */
const PICS = ['🍎', '🚗', '🐱', '⚽', '🎸', '🌵', '🍩', '🚀', '🐙', '🎩', '🌙', '🔑', '🦋', '🍉', '⛵', '🎲'];
const samePicture = {
  id: 'same-picture-hunt', name: 'Same Picture Hunt', ...GM(1, 'Death match', 11), min: 2, max: 2,
  options: [{ key: 'start', label: 'Starting card', default: 10, choices: [8, 10, 12].map(v => ({ value: v, label: 'Card ' + v })) }],
  active: s => s.phase === 'play' ? [s.turn] : [],
  setup({ names, options, now }) {
    const st = Number(options.start) || 10;
    return { names, n: 2, panels: shuffle(range(16)), belts: [0, 1].map(() => range(20).map(() => rint(0, 15))), pos: [st, st], turn: rint(0, 1), open: null, phase: 'play', deadline: now + 20000, over: false, result: '', log: ['Open the panel that matches your next card.'] };
  },
  action(s, seat, a, now) {
    assert(s.phase === 'play' && seat === s.turn, 'Not your turn');
    const k = Number(a.panel); assert(k >= 0 && k < 16, 'Open a panel');
    const pic = s.panels[k], target = s.belts[seat][s.pos[seat]];
    s.open = { k, pic, seat, at: now }; (s.history = s.history || []).push({ k, pic });
    if (pic === target) { s.pos[seat]++; log(s, `${s.names[seat]} finds ${PICS[pic]}!`); if (s.pos[seat] >= 20) return end(s, `${s.names[seat]} reaches the end of the belt and wins!`); s.deadline = now + 20000; return; }
    s.pos[seat]--; log(s, `${s.names[seat]} opens ${PICS[pic]} — wrong, the belt rolls back.`);
    if (s.pos[seat] < 0) return end(s, `${s.names[seat]} rolls off the belt — ${s.names[1 - seat]} wins!`);
    s.belts[seat].push(rint(0, 15)); s.turn = 1 - seat; s.deadline = now + 20000;
  },
  tick(s, now) { if (s.over || now < s.deadline) return false; s.turn = 1 - s.turn; s.deadline = now + 20000; return true; },
  view(s, seat, now) { return { pics: PICS, open: s.open && now - s.open.at < 2500 ? s.open : null, pos: s.pos, targets: [0, 1].map(i => s.belts[i].slice(Math.max(0, s.pos[i]), s.pos[i] + 4)), turn: s.turn, phase: s.phase, deadline: s.deadline, panels: s.over ? s.panels : null, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};

/* ---------- Same Number Hunt (S3 final) ---------- */
const sameNumber = {
  id: 'same-number-hunt', name: 'Same Number Hunt', ...GM(3, 'Final', 12), min: 2, max: 2,
  options: [{ key: 'goal', label: 'Points to win', default: 5, choices: [3, 5, 10].map(v => ({ value: v, label: String(v) })) }],
  active: s => s.phase === 'memo' ? [] : s.phase === 'play' ? (s.floor !== null ? [s.floor] : [0, 1]) : [],
  setup({ names, options, now }) {
    const panels = shuffle([...range(12).map(i => String(i + 1)), '+', '-', '×', '÷']);
    const s = { names, n: 2, panels, goal: Number(options.goal) || 5, pts: [0, 0], used: [], revealed: [], phase: 'memo', deadline: now + 8000, floor: null, over: false, result: '', log: ['Memorise the 16 panels!'] };
    return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'play', 'Not now');
    if (a.type === 'buzz') { assert(s.floor === null && !s.lockout.includes(seat), 'You cannot buzz now'); s.floor = seat; s.deadline = now + 8000; return; }
    assert(a.type === 'answer' && s.floor === seat, 'Buzz first');
    const p = (a.picks || []).map(Number);
    const val = snEval(s.panels, p);
    p.forEach(k => { if (k >= 0 && k < 16 && !s.revealed.includes(k)) s.revealed.push(k); });
    if (val === s.target) { s.pts[seat]++; log(s, `${s.names[seat]}: ${p.map(k => s.panels[k]).join(' ')} = ${s.target} ✓`); if (s.pts[seat] >= s.goal) return end(s, `${s.names[seat]} wins Same Number Hunt!`); return snRound(s, now); }
    log(s, `${s.names[seat]} is wrong — the chance passes.`); s.lockout.push(seat); s.floor = s.lockout.length >= 2 ? null : 1 - seat;
    if (s.lockout.length >= 2) { s.lockout = []; s.floor = null; } s.deadline = now + 8000;
  },
  tick(s, now) {
    if (s.over || now < s.deadline) return false;
    if (s.phase === 'memo') { s.revealed = []; snRound(s, now); return true; }
    if (s.floor !== null) { log(s, `${s.names[s.floor]} ran out of time.`); s.lockout.push(s.floor); s.floor = s.lockout.length >= 2 ? null : 1 - s.floor; if (s.lockout.length >= 2) s.lockout = []; s.deadline = now + 8000; return true; }
    s.deadline = now + 30000; return false;
  },
  view(s) { return { phase: s.phase, panels: s.phase === 'memo' || s.over ? s.panels : s.panels.map((p, k) => s.revealed.includes(k) ? p : null), target: s.target, pts: s.pts, goal: s.goal, floor: s.floor, lockout: s.lockout || [], deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function snEval(panels, p) {
  if (p.length !== 3 || new Set(p).size !== 3 || p.some(k => !(k >= 0 && k < 16))) return null;
  const [a, o, b] = p.map(k => panels[k]); if (!/^\d+$/.test(a) || !/^\d+$/.test(b) || /^\d+$/.test(o)) return null;
  const x = +a, y = +b; return o === '+' ? x + y : o === '-' ? x - y : o === '×' ? x * y : y && x % y === 0 ? x / y : null;
}
function snRound(s, now) {
  const vals = new Set(); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) for (let k = 0; k < 16; k++) { const v = snEval(s.panels, [i, j, k]); if (v !== null && v > 0 && Number.isInteger(v)) vals.add(v); }
  const fresh = [...vals].filter(v => !s.used.includes(v)); s.target = pick(fresh.length ? fresh : [...vals]); s.used.push(s.target);
  s.phase = 'play'; s.floor = null; s.lockout = []; s.deadline = now + 60000; log(s, `Target: ${s.target}`);
}

/* ---------- Quattro (S2, Grand Final version) ---------- */
const QC = ['red', 'yellow', 'green', 'blue'];
const quattro = {
  id: 'quattro', name: 'Quattro', ...GM(2, 'Death match', 1), min: 2, max: 2, secret: true,
  options: [],
  active: s => s.phase === 'open' ? [0, 1].filter(i => s.opened[i] === null) : s.phase === 'trade' ? [s.seq[s.step]] : [],
  setup({ names, now }) {
    const deck = shuffle([...QC.flatMap(c => range(6).map(v => ({ v: v + 1, c }))), { v: 0, c: 'black' }, { v: 0, c: 'black' }]);
    const s = { names, n: 2, hands: [deck.splice(0, 4), deck.splice(0, 4)], virt: range(6).map(() => deck.splice(0, 3)), opened: [null, null], traded: [[], []], seq: [], step: 0, phase: 'open', over: false, result: '', log: ['Build a Quattro: four cards of different values AND different colours.'] };
    for (let k = 0; k < 8; k++) s.seq.push(...(k % 2 ? [1, 0] : [0, 1]));
    return s;
  },
  action(s, seat, a) {
    if (s.phase === 'open') { const i = Number(a.card); assert(s.opened[seat] === null && i >= 0 && i < 4, 'Open one of your cards'); s.opened[seat] = i; if (s.opened.every(x => x !== null)) { s.phase = 'trade'; qNext(s); } return; }
    assert(s.phase === 'trade' && s.seq[s.step] === seat, 'Not your turn');
    if (a.type === 'trade') {
      const card = Number(a.card), vp = Number(a.virtual);
      assert(card !== s.opened[seat] && card >= 0 && card < 4, 'Trade a hidden card'); assert(vp >= 0 && vp < 6 && !s.traded[seat].includes(vp), 'Trade with a virtual player you have not traded with');
      const take = rint(0, s.virt[vp].length - 1), got = s.virt[vp][take];
      s.virt[vp][take] = s.hands[seat][card]; s.hands[seat][card] = got; s.traded[seat].push(vp);
      log(s, `${s.names[seat]} trades with player ${vp + 1}.`);
    } else { assert(s.traded[seat].length >= 6 - s.seq.slice(s.step + 1).filter(x => x === seat).length || true, ''); log(s, `${s.names[seat]} passes.`); }
    s.step++; qNext(s);
  },
  view(s, seat) { return { phase: s.phase, myHand: seat >= 0 ? s.hands[seat] : null, opened: s.opened, openCards: [0, 1].map(i => s.opened[i] !== null ? s.hands[i][s.opened[i]] : null), traded: s.traded, turn: s.seq[s.step], step: s.step, hands: s.over ? s.hands : null, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function qScore(h) { const quat = !h.some(c => c.c === 'black') && new Set(h.map(c => c.v)).size === 4 && new Set(h.map(c => c.c)).size === 4; return [quat ? 1 : 0, h.reduce((t, c) => t + c.v, 0)]; }
function qNext(s) {
  while (s.step < s.seq.length && s.traded[s.seq[s.step]].length >= 6) s.step++;
  if (s.step >= s.seq.length || s.traded.every(t => t.length >= 6)) {
    const [a, b] = s.hands.map(qScore);
    const w = a[0] !== b[0] ? (a[0] > b[0] ? 0 : 1) : a[1] !== b[1] ? (a[1] > b[1] ? 0 : 1) : null;
    end(s, w === null ? 'A dead heat.' : `${s.names[w]} wins${(w ? b : a)[0] ? ' with a Quattro' : ''} (${(w ? b : a)[1]} total).`);
  }
}

/* ---------- Truth Detector (S2 final) ---------- */
const TD_Q = {
  digit: (code, k) => ({ q: `What is digit ${k + 1}?`, truth: code[k], opts: range(10).map(String) }),
  sum: code => ({ q: 'What is the sum of the digits?', truth: String([...code].reduce((t, d) => t + +d, 0)), opts: range(37).map(String) }),
  evens: code => ({ q: 'How many digits are even?', truth: String([...code].filter(d => +d % 2 === 0).length), opts: ['0', '1', '2', '3', '4'] }),
  max: code => ({ q: 'Which position holds the largest digit?', truth: String([...code].indexOf(String(Math.max(...[...code].map(Number)))) + 1), opts: ['1', '2', '3', '4'] }),
  has: (code, k) => ({ q: `Is ${k} in your code?`, truth: code.includes(String(k)) ? 'yes' : 'no', opts: ['yes', 'no'] }),
};
const truthDetector = {
  id: 'truth-detector', name: 'Truth Detector', ...GM(2, 'Final', 12), min: 2, max: 2, secret: true,
  options: [],
  active: s => s.phase === 'write' ? [0, 1].filter(i => !s.code[i]) : s.phase === 'ask' ? [s.turn] : s.phase === 'answer' ? [1 - s.turn] : [],
  setup({ names }) { return { names, n: 2, code: [null, null], turn: rint(0, 1), qa: [], phase: 'write', over: false, result: '', log: ['Write a secret 4-digit code (all digits different). Every answer you give must be a LIE.'] }; },
  action(s, seat, a) {
    if (s.phase === 'write') { const c = String(a.code || ''); assert(/^\d{4}$/.test(c) && new Set(c).size === 4, '4 different digits'); assert(!s.code[seat], 'Locked'); s.code[seat] = c; if (s.code.every(Boolean)) s.phase = 'ask'; return; }
    if (s.phase === 'ask') {
      assert(seat === s.turn, 'Not your turn');
      if (a.type === 'guess') { const g = String(a.code || ''); if (g === s.code[1 - seat]) return end(s, `${s.names[seat]} cracks the code ${g} and wins!`); s.qa.push({ by: seat, q: `Is it ${g}?`, a: 'NO (true)' }); log(s, `${s.names[seat]} guesses ${g} — wrong.`); s.turn = 1 - seat; return; }
      const fn = TD_Q[a.kind]; assert(fn, 'Pick a question'); const k = Math.max(0, Math.min(9, Number(a.k) || 0));
      s.pending = { ...fn(s.code[1 - seat], a.kind === 'digit' ? Math.min(3, k) : k), by: seat }; s.phase = 'answer'; return;
    }
    assert(s.phase === 'answer' && seat !== s.turn, 'Not your turn');
    const ans = String(a.answer); assert(s.pending.opts.includes(ans), 'Pick an answer');
    assert(ans !== s.pending.truth, 'That would be the truth — you must lie!');
    s.qa.push({ by: s.turn, q: s.pending.q, a: ans }); log(s, `${s.names[s.turn]} asks: ${s.pending.q} — ${s.names[seat]} says "${ans}".`);
    s.pending = null; s.phase = 'ask'; s.turn = 1 - s.turn;
  },
  view(s, seat) { return { phase: s.phase, turn: s.turn, myCode: seat >= 0 ? s.code[seat] : null, written: s.code.map(Boolean), pending: s.phase === 'answer' && seat !== s.turn ? { q: s.pending.q, opts: s.pending.opts } : null, qa: s.qa, codes: s.over ? s.code : null, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};

/* ---------- Mystery Sign (S4 final) ---------- */
const RULES_MS = [
  ['A + B', (a, b) => a + b], ['A × B', (a, b) => a * b], ['A − B', (a, b) => a - b], ['A + 2B', (a, b) => a + 2 * b], ['2A + B', (a, b) => 2 * a + b],
  ['(A + B) × 2', (a, b) => (a + b) * 2], ['A × B + A', (a, b) => a * b + a], ['larger of A, B', (a, b) => Math.max(a, b)], ['smaller of A, B', (a, b) => Math.min(a, b)],
  ['|A − B|', (a, b) => Math.abs(a - b)], ['A² + B', (a, b) => a * a + b], ['A × B − B', (a, b) => a * b - b], ['A + B + 10', (a, b) => a + b + 10],
  ['digits of A then B', (a, b) => Number(`${Math.abs(a)}${Math.abs(b)}`)], ['A × 10 − B', (a, b) => a * 10 - b], ['(A + B)²', (a, b) => (a + b) ** 2], ['A² − B²', (a, b) => a * a - b * b], ['A + B − 1', (a, b) => a + b - 1],
];
const mysterySign = {
  id: 'mystery-sign', name: 'Mystery Sign', ...GM(4, 'Final', 12), min: 2, max: 2,
  options: [{ key: 'rounds', label: 'Rounds', default: 5, choices: [3, 5, 11].map(v => ({ value: v, label: String(v) })) }],
  active: s => s.phase === 'hint' ? [0, 1].filter(i => s.hintIn[i] === null) : s.phase === 'buzz' ? [0, 1].filter(i => !s.out.includes(i)) : [],
  setup({ names, options, now }) { const s = { names, n: 2, rounds: Number(options.rounds) || 5, round: 0, pts: [0, 0], order: shuffle(range(RULES_MS.length)), over: false, result: '', log: [] }; msRound(s, now); return s; },
  action(s, seat, a, now) {
    if (s.phase === 'hint') {
      const x = Number(a.num); assert(Number.isInteger(x) && x !== 0 && Math.abs(x) <= 20, 'Name a non-zero whole number (−20 to 20)');
      assert(s.hintIn[seat] === null, 'Locked'); s.hintIn[seat] = x;
      if (s.hintIn.every(v => v !== null)) { const [A, B] = s.aFirst ? s.hintIn : [s.hintIn[1], s.hintIn[0]]; const r = RULES_MS[s.rule][1](A, B); s.hints.push({ A, B, r }); log(s, `A = ${A}, B = ${B} → ${r}`); s.phase = 'buzz'; s.out = []; s.deadline = now + 45000; }
      return;
    }
    assert(s.phase === 'buzz' && !s.out.includes(seat), 'Not now');
    const tests = s.tests, ans = (a.answers || []).map(Number);
    if (tests.every((t, i) => ans[i] === RULES_MS[s.rule][1](t[0], t[1]))) { s.pts[seat]++; log(s, `${s.names[seat]} solves it: ${RULES_MS[s.rule][0]} (+1).`); return msRound(s, now); }
    s.pts[seat]--; s.out.push(seat); log(s, `${s.names[seat]} is wrong (−1).`);
    if (s.out.length >= 2) msHint(s);
  },
  tick(s, now) { if (s.over || s.phase !== 'buzz' || now < s.deadline) return false; msHint(s); return true; },
  view(s) { return { phase: s.phase, round: s.round, rounds: s.rounds, pts: s.pts, hints: s.hints, tests: s.tests, aFirst: s.aFirst, hintDone: s.hintIn ? s.hintIn.map(x => x !== null) : [], out: s.out || [], deadline: s.phase === 'buzz' ? s.deadline : null, answer: s.lastRule || null, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function msRound(s, now) {
  if (s.rule !== undefined) s.lastRule = RULES_MS[s.rule][0];
  if (s.round >= s.rounds) return end(s, s.pts[0] === s.pts[1] ? 'A draw.' : `${s.names[s.pts[0] > s.pts[1] ? 0 : 1]} wins Mystery Sign ${Math.max(...s.pts)}–${Math.min(...s.pts)}.`);
  s.round++; s.rule = s.order[(s.round - 1) % s.order.length]; s.hints = []; s.tests = range(3).map(() => [rint(2, 9), rint(2, 9)]); s.aFirst = s.round % 2 === 1;
  log(s, `Round ${s.round}: a new mystery sign.`); msHint(s);
}
function msHint(s) { if (s.hints && s.hints.length >= 8) { log(s, `Nobody solved it. It was ${RULES_MS[s.rule][0]}.`); return msRound(s, Date.now()); } s.phase = 'hint'; s.hintIn = [null, null]; s.out = []; }

module.exports = [gyulHap, samePicture, sameNumber, quattro, truthDetector, mysterySign];
module.exports._x = { allHaps, snEval, RULES_MS, TD_Q };
