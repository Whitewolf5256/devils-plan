const { shuffle, range, rint, pick } = require('../../util');
const { makeRace } = require('../race');
const P = require('../poly');
const S3 = (type, day) => ({ season: 3, meta: { type, day } });

/* ---------- Count the Cubes ---------- */
function genCubes() {
    const N = rint(4, 5), c = (N - 1) / 2;
    const h = range(N).map(() => Array(N).fill(0));
    const cells = []; for (let r = 0; r < N; r++) for (let q = 0; q < N; q++) cells.push([r, q]);
    cells.sort((a, b) => (Math.abs(a[0] - c) + Math.abs(a[1] - c)) - (Math.abs(b[0] - c) + Math.abs(b[1] - c)));
    for (const [r, q] of cells) {
      const d = Math.abs(r - c) + Math.abs(q - c);
      const inner = [[r + Math.sign(c - r), q], [r, q + Math.sign(c - q)]].filter(([a, b]) => (a !== r || b !== q) && Math.abs(a - c) + Math.abs(b - c) < d);
      if (!inner.length) { h[r][q] = rint(4, 6); continue; }
      const cap = Math.min(...inner.map(([a, b]) => h[a][b]));
      h[r][q] = Math.max(0, cap - rint(0, 2));
    }
    return { pub: { heights: h }, secret: h.flat().reduce((t, x) => t + x, 0) };
}
const countCubes = makeRace({
  id: 'count-the-cubes', name: 'Count the Cubes', ...S3('Mini-game', 1), lockout: true, penalty: 20, limit: 180,
  generate: genCubes,
  check: (pz, ans) => Number(ans) === pz.secret ? { ok: true } : { ok: false, msg: 'Wrong count — locked out for 20 seconds' },
});

/* ---------- Count the Rectangles ---------- */
function rectCount(g, target) {
  const R = g.length, C = g[0].length; let n = 0;
  for (let r0 = 0; r0 < R; r0++) for (let r1 = r0; r1 < R; r1++) for (let c0 = 0; c0 < C; c0++) for (let c1 = c0; c1 < C; c1++) {
    let s = 0; for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) s += g[r][c]; if (s === target) n++;
  }
  return n;
}
function genRects() {
    for (let t = 0; t < 400; t++) {
      const g = range(5).map(() => range(5).map(() => Math.random() < .55 ? rint(1, 6) : 0));
      const target = rint(6, 14); const n = rectCount(g, target);
      if (n >= 5 && n <= 18) return { pub: { grid: g, target }, secret: n };
    }
    const g = [[1, 2, 0, 3, 1], [0, 4, 2, 0, 2], [3, 0, 1, 5, 0], [2, 1, 0, 2, 3], [0, 3, 2, 1, 0]];
    return { pub: { grid: g, target: 6 }, secret: rectCount(g, 6) };
}
const countRectangles = makeRace({
  id: 'count-the-rectangles', name: 'Count the Rectangles', ...S3('Mini-game', 1), lockout: true, penalty: 20, limit: 300,
  generate: genRects,
  check: (pz, ans) => Number(ans) === pz.secret ? { ok: true } : { ok: false, msg: 'Wrong — locked out for 20 seconds' },
});

/* ---------- Loop Fence (slitherlink) ---------- */
function genLoop(R, C) {
  for (let t = 0; t < 500; t++) {
    const inR = range(R).map(() => Array(C).fill(false));
    const start = [rint(1, R - 2), rint(1, C - 2)]; inR[start[0]][start[1]] = true;
    const target = Math.floor(R * C * (0.38 + Math.random() * .2)); let count = 1;
    for (let k = 0; k < 4000 && count < target; k++) {
      const r = rint(0, R - 1), c = rint(0, C - 1);
      if (inR[r][c]) continue;
      if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => inR[r + a] && inR[r + a][c + b])) continue;
      inR[r][c] = true;
      if (!outsideConnected(inR, R, C)) { inR[r][c] = false; continue; }
      count++;
    }
    if (count >= target * .8) return inR;
  }
  return null;
}
function outsideConnected(inR, R, C) {
  const seen = range(R + 2).map(() => Array(C + 2).fill(false)); const q = [[0, 0]]; seen[0][0] = true; let out = 0;
  const isIn = (r, c) => r >= 1 && r <= R && c >= 1 && c <= C && inR[r - 1][c - 1];
  while (q.length) { const [r, c] = q.pop(); out++; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nr = r + a, nc = c + b; if (nr < 0 || nc < 0 || nr > R + 1 || nc > C + 1 || seen[nr][nc] || isIn(nr, nc)) continue; seen[nr][nc] = true; q.push([nr, nc]); } }
  const inside = inR.flat().filter(Boolean).length;
  return out === (R + 2) * (C + 2) - inside;
}
function loopEdges(inR, R, C) {
  const e = new Set(); const at = (r, c) => r >= 0 && r < R && c >= 0 && c < C && inR[r][c];
  for (let r = 0; r <= R; r++) for (let c = 0; c < C; c++) if (at(r - 1, c) !== at(r, c)) e.add(`h,${r},${c}`);
  for (let r = 0; r < R; r++) for (let c = 0; c <= C; c++) if (at(r, c - 1) !== at(r, c)) e.add(`v,${r},${c}`);
  return e;
}
const cellEdges = (r, c) => [`h,${r},${c}`, `h,${r + 1},${c}`, `v,${r},${c}`, `v,${r},${c + 1}`];
const loopFence = makeRace({
  id: 'loop-fence', name: 'Loop Fence', ...S3('Exile match', 4), penalty: 10, limit: 600,
  options: [{ key: 'size', label: 'Grid', default: 6, choices: [{ value: 5, label: '5 × 5' }, { value: 6, label: '6 × 6' }, { value: 7, label: '7 × 7' }] }],
  generate(s) {
    const N = Number(s.options.size) || 6;
    const inR = genLoop(N, N); const E = loopEdges(inR, N, N);
    const clues = range(N).map(r => range(N).map(c => Math.random() < .7 ? cellEdges(r, c).filter(k => E.has(k)).length : null));
    return { pub: { R: N, C: N, clues }, secret: [...E] };
  },
  check(pz, ans) {
    const E = new Set((Array.isArray(ans) ? ans : []).map(String)); const { R, C, clues } = pz.pub;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (clues[r][c] !== null && cellEdges(r, c).filter(k => E.has(k)).length !== clues[r][c]) return { ok: false, msg: 'A number does not match its sides' };
    const deg = {}; const adj = {};
    const ends = k => { const [t, r, c] = k.split(','); const R0 = +r, C0 = +c; return t === 'h' ? [`${R0},${C0}`, `${R0},${C0 + 1}`] : [`${R0},${C0}`, `${R0 + 1},${C0}`]; };
    for (const k of E) { const [a, b] = ends(k); deg[a] = (deg[a] || 0) + 1; deg[b] = (deg[b] || 0) + 1; (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); }
    if (!E.size || Object.values(deg).some(d => d !== 2)) return { ok: false, msg: 'The fence must be one closed loop with no branches' };
    const start = Object.keys(adj)[0], seen = new Set([start]), q = [start];
    while (q.length) for (const nb of adj[q.pop()]) if (!seen.has(nb)) { seen.add(nb); q.push(nb); }
    if (seen.size !== Object.keys(adj).length) return { ok: false, msg: 'Use a single loop' };
    return { ok: true };
  },
});

/* ---------- Secret Code ---------- */
const VOWEL = new Set([1, 5, 9, 15, 21]);
const L = v => String.fromCharCode(64 + v);
function codeClues(code) {
  const all = []; for (let a = 1; a <= 26; a++) for (let b = 1; b <= 26; b++) if (b !== a) for (let c = 1; c <= 26; c++) if (c !== a && c !== b) for (let d = 1; d <= 26; d++) if (d !== a && d !== b && d !== c) all.push([a, b, c, d]);
  let cand = all; const clues = [];
  const gens = [
    () => { const s = code.reduce((t, x) => t + x, 0); return { text: `The four values add up to ${s}`, f: x => x[0] + x[1] + x[2] + x[3] === s }; },
    () => { const i = rint(0, 3); const v = VOWEL.has(code[i]); return { text: `Letter ${i + 1} is a ${v ? 'vowel' : 'consonant'}`, f: x => VOWEL.has(x[i]) === v }; },
    () => { const i = rint(0, 3); const e = code[i] % 2 === 0; return { text: `Letter ${i + 1} has an ${e ? 'even' : 'odd'} value`, f: x => (x[i] % 2 === 0) === e }; },
    () => { const [i, j] = shuffle([0, 1, 2, 3]).slice(0, 2); const lt = code[i] < code[j]; return { text: `Letter ${i + 1} comes ${lt ? 'before' : 'after'} letter ${j + 1} in the alphabet`, f: x => (x[i] < x[j]) === lt }; },
    () => { const [i, j] = shuffle([0, 1, 2, 3]).slice(0, 2).sort(); const g = Math.abs(code[i] - code[j]); return { text: `Letters ${i + 1} and ${j + 1} are ${g} apart`, f: x => Math.abs(x[i] - x[j]) === g }; },
    () => { const [i, j] = shuffle([0, 1, 2, 3]).slice(0, 2).sort(); const p = code[i] + code[j]; return { text: `Letters ${i + 1} + ${j + 1} = ${p}`, f: x => x[i] + x[j] === p }; },
    () => { const i = rint(0, 3); const lo = Math.max(1, code[i] - rint(0, 4)), hi = Math.min(26, lo + rint(3, 7)); return { text: `Letter ${i + 1} is between ${L(lo)}${lo} and ${L(hi)}${hi}`, f: x => x[i] >= lo && x[i] <= hi }; },
    () => { const inn = pick(code); const outs = shuffle(range(26).map(v => v + 1).filter(v => !code.includes(v))).slice(0, 2); const set = shuffle([inn, ...outs]); return { text: `Exactly one of ${set.map(v => L(v) + v).join(', ')} is in the code`, f: x => set.filter(v => x.includes(v)).length === 1 }; },
    () => { const [i, j] = shuffle([0, 1, 2, 3]).slice(0, 2).sort(); const p = code[i] * code[j]; return { text: `Letters ${i + 1} × ${j + 1} = ${p}`, f: x => x[i] * x[j] === p }; },
  ];
  for (let k = 0; k < 40 && cand.length > 1; k++) {
    const cl = pick(gens)(); const next = cand.filter(cl.f);
    if (next.length < cand.length) { clues.push(cl.text); cand = next; }
  }
  return clues;
}
const secretCode = makeRace({
  id: 'secret-code', name: 'Secret Code', ...S3('Exile match', 3), penalty: 15, limit: 480,
  generate() {
    const code = shuffle(range(26).map(v => v + 1)).slice(0, 4);
    return { pub: { clues: codeClues(code) }, secret: code.map(L).join('') };
  },
  check: (pz, ans) => String(ans || '').toUpperCase().replace(/[^A-Z]/g, '') === pz.secret ? { ok: true } : { ok: false, msg: 'That code breaks a clue (+15s)' },
});

/* ---------- Piece Puzzle & Symmetrical Puzzle ---------- */
function piecesFor(area, lo, hi) {
  for (let t = 0; t < 50; t++) { const shape = P.growShape(area, 7, 7); const parts = P.partition(shape, lo, hi); if (parts) return { shape, parts }; }
  return null;
}
const piecePuzzle = makeRace({
  id: 'piece-puzzle', name: 'Piece Puzzle', ...S3('Exile match', 1), penalty: 10, limit: 300,
  generate() {
    const { shape, parts } = piecesFor(rint(16, 22), 3, 5);
    return { pub: { outline: shape, pieces: parts.map(p => P.randomOrient(P.normalize(p), false)), flip: false }, secret: null };
  },
  check(pz, ans) {
    const r = P.checkPlacements(pz.pub.pieces, ans, false); if (r.err) return { ok: false, msg: r.err, free: true };
    const out = new Set(pz.pub.outline.map(P.key));
    return r.cells.length === out.size && r.cells.every(c => out.has(P.key(c))) ? { ok: true } : { ok: false, msg: 'The outline is not filled exactly (+10s)' };
  },
});
function symmetricShape(area) {
  for (let t = 0; t < 400; t++) {
    const half = P.growShape(Math.ceil(area / 2), 7, 4).map(([r, c]) => [r, c]);
    const w = Math.max(...half.map(x => x[1]));
    const full = []; const seen = new Set();
    half.forEach(([r, c]) => { [[r, c], [r, 2 * w + 1 - c]].forEach(x => { if (!seen.has(P.key(x))) { seen.add(P.key(x)); full.push(x); } }); });
    if (P.connected(full)) return P.normalize(full);
  }
  return null;
}
const symmetricalPuzzle = makeRace({
  id: 'symmetrical-puzzle', name: 'Symmetrical Puzzle', ...S3('Exile match', 5), penalty: 10, limit: 300,
  options: [{ key: 'level', label: 'Pieces', default: 4, choices: [{ value: 3, label: '3 (easy)' }, { value: 4, label: '4 (show)' }, { value: 5, label: '5 + flipping (hard)' }] }],
  generate(s) {
    const k = Number(s.options.level) || 4; const flip = k === 5;
    for (let t = 0; t < 200; t++) {
      const shape = symmetricShape(k * 4 + rint(-1, 2)); if (!shape) continue;
      const parts = P.partition(shape, 3, 5); if (!parts || parts.length !== k) continue;
      return { pub: { pieces: parts.map(p => P.randomOrient(P.normalize(p), flip)), flip }, secret: shape };
    }
    const shape = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3], [2, 1], [2, 2], [3, 1], [3, 2]];
    return { pub: { pieces: [[[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 0], [1, 1]]], flip: false }, secret: shape };
  },
  check(pz, ans) {
    const r = P.checkPlacements(pz.pub.pieces, ans, pz.pub.flip); if (r.err) return { ok: false, msg: r.err, free: true };
    if (!P.connected(r.cells)) return { ok: false, msg: 'All pieces must join into one shape (+10s)' };
    const sym = P.symmetric(r.cells);
    return sym ? { ok: true, msg: `Symmetric (${sym})!` } : { ok: false, msg: 'The shape has no matching halves (+10s)' };
  },
});

/* ---------- Flags Around the World ---------- */
const FL = (name, kind, colors, extra) => ({ name, kind, colors, ...(extra || {}) });
const FLAGS = [
  FL('France', 'v', ['#0055a4', '#fff', '#ef4135']), FL('Italy', 'v', ['#009246', '#fff', '#ce2b37']), FL('Ireland', 'v', ['#169b62', '#fff', '#ff883e']),
  FL('Belgium', 'v', ['#000', '#fdda24', '#ef3340']), FL('Romania', 'v', ['#002b7f', '#fcd116', '#ce1126']), FL('Chad', 'v', ['#002664', '#fecb00', '#c60c30']),
  FL('Mali', 'v', ['#14b53a', '#fcd116', '#ce1126']), FL('Guinea', 'v', ['#ce1126', '#fcd116', '#009460']), FL('Nigeria', 'v', ['#008751', '#fff', '#008751']),
  FL('Peru', 'v', ['#d91023', '#fff', '#d91023']), FL("Côte d'Ivoire", 'v', ['#f77f00', '#fff', '#009e60']), FL('Germany', 'h', ['#000', '#dd0000', '#ffce00']),
  FL('Netherlands', 'h', ['#ae1c28', '#fff', '#21468b']), FL('Luxembourg', 'h', ['#ed2939', '#fff', '#00a1de']), FL('Russia', 'h', ['#fff', '#0039a6', '#d52b1e']),
  FL('Hungary', 'h', ['#cd2a3e', '#fff', '#436f4d']), FL('Bulgaria', 'h', ['#fff', '#00966e', '#d62612']), FL('Austria', 'h', ['#ed2939', '#fff', '#ed2939']),
  FL('Estonia', 'h', ['#0072ce', '#000', '#fff']), FL('Lithuania', 'h', ['#fdb913', '#006a44', '#c1272d']), FL('Armenia', 'h', ['#d90012', '#0033a0', '#f2a800']),
  FL('Gabon', 'h', ['#009e60', '#fcd116', '#3a75c4']), FL('Sierra Leone', 'h', ['#1eb53a', '#fff', '#0072c6']), FL('Yemen', 'h', ['#ce1126', '#fff', '#000']),
  FL('Bolivia', 'h', ['#d52b1e', '#f9e300', '#007934']), FL('Colombia', 'h3', ['#fcd116', '#003893', '#ce1126']), FL('Ukraine', 'h', ['#0057b7', '#ffd700']),
  FL('Poland', 'h', ['#fff', '#dc143c']), FL('Indonesia', 'h', ['#ff0000', '#fff']), FL('Monaco', 'h', ['#ce1126', '#fff']),
  FL('Japan', 'disc', ['#fff', '#bc002d']), FL('Bangladesh', 'disc', ['#006a4e', '#f42a41']), FL('Palau', 'disc', ['#4aadd6', '#ffde00']),
  FL('Laos', 'h3disc', ['#ce1126', '#002868', '#ce1126', '#fff']), FL('Sweden', 'cross', ['#006aa7', '#fecc00']), FL('Finland', 'cross', ['#fff', '#002f6c']),
  FL('Denmark', 'cross', ['#c8102e', '#fff']), FL('Norway', 'cross2', ['#ba0c2f', '#fff', '#00205b']), FL('Iceland', 'cross2', ['#02529c', '#fff', '#dc1e35']),
  FL('Switzerland', 'swiss', ['#da291c', '#fff']), FL('Thailand', 'thai', ['#a51931', '#f4f5f8', '#2d2a4a']), FL('Latvia', 'latvia', ['#9e3039', '#fff']),
];
const flags = makeRace({
  id: 'flags-around-the-world', name: 'Flags Around the World', ...S3('Exile match', 6), penalty: 15, limit: 120,
  options: [{ key: 'level', label: 'Level', default: 'normal', choices: [{ value: 'easy', label: 'Easy: 6 flags, 2s each' }, { value: 'normal', label: 'Normal: 10 flags, 1s each' }] }],
  generate(s) {
    const easy = s.options.level === 'easy'; const k = easy ? 6 : 10, total = easy ? 15 : 25;
    const pool = shuffle(range(FLAGS.length)).slice(0, total);
    const shown = shuffle([...pool]).slice(0, k);
    s.memoMs = (easy ? 2 : 1) * k * 1000 + 1500;
    return { memo: { seq: shown.map(i => FLAGS[i]), ms: easy ? 2000 : 1000 }, pub: { choices: pool.map(i => FLAGS[i]), pick: k }, secret: pool.map((x, i) => shown.includes(x) ? i : -1).filter(i => i >= 0) };
  },
  check(pz, ans) {
    const a = new Set((ans || []).map(Number)); const want = new Set(pz.secret);
    if (a.size !== want.size || [...a].some(x => !want.has(x))) return { ok: false, msg: `Not quite — ${[...a].filter(x => want.has(x)).length}/${want.size} right (+15s)` };
    return { ok: true };
  },
  reveal: pz => pz.secret,
});

/* ---------- Spot the Difference ---------- */
const PALETTE = ['#e5484d', '#f2c14e', '#46d39a', '#4ea8de', '#9b6dff', '#ff8c42', '#f1ede4', '#ef6fa8'];
const spotDifference = makeRace({
  id: 'spot-the-difference', name: 'Spot the Difference', ...S3('Exile match', 2), penalty: 5, limit: 240,
  generate() {
    const items = [];
    for (let t = 0; items.length < 28 && t < 2000; t++) {
      const it = { k: pick(['c', 'r', 't', 's', 'd']), x: rint(24, 376), y: rint(24, 276), z: rint(12, 24), col: pick(PALETTE), rot: rint(0, 3) * 30 };
      if (items.every(o => Math.hypot(o.x - it.x, o.y - it.y) > o.z + it.z + 6)) items.push(it);
    }
    const right = items.map(o => ({ ...o }));
    const diffs = shuffle(range(items.length)).slice(0, 6).map(i => {
      const kind = pick(['color', 'gone', 'size', 'shape']);
      if (kind === 'color') right[i].col = pick(PALETTE.filter(c => c !== items[i].col));
      if (kind === 'gone') right[i].gone = true;
      if (kind === 'size') right[i].z = items[i].z > 17 ? items[i].z - 7 : items[i].z + 7;
      if (kind === 'shape') right[i].k = pick(['c', 'r', 't', 's', 'd'].filter(k => k !== items[i].k));
      return { x: items[i].x, y: items[i].y, r: Math.max(items[i].z, 16) + 8 };
    });
    return { pub: { left: items, right, total: diffs.length }, secret: diffs };
  },
  check(pz, ans, s, seat) {
    s.found = s.found || {}; const f = s.found[seat] = s.found[seat] && s.found[seat].round === s.round ? s.found[seat] : { round: s.round, list: [] };
    const x = Number(ans && ans.x), y = Number(ans && ans.y);
    const hit = pz.secret.findIndex((d, i) => !f.list.includes(i) && Math.hypot(d.x - x, d.y - y) <= d.r);
    if (hit < 0) return { ok: false, msg: 'Nothing different there (+5s)' };
    f.list.push(hit);
    if (f.list.length >= pz.secret.length) return { ok: true, msg: 'All differences found!' };
    return { ok: false, free: true, msg: `Found ${f.list.length}/${pz.secret.length}` };
  },
  mine: (pz, s, seat) => (s.found && s.found[seat] && s.found[seat].round === s.round ? s.found[seat].list : []).map(i => pz.secret[i]),
});

/* ---------- Divine Test (7x7 magic square) ---------- */
function magic7() {
  const n = 7, m = range(n).map(() => Array(n).fill(0));
  let r = 0, c = 3;
  for (let k = 1; k <= 49; k++) { m[r][c] = k; const nr = (r - 1 + n) % n, nc = (c + 1) % n; if (m[nr][nc]) r = (r + 1) % n; else { r = nr; c = nc; } }
  let g = m;
  for (let t = rint(0, 3); t > 0; t--) g = g[0].map((_, i) => g.map(row => row[i]).reverse());
  if (Math.random() < .5) g = g.map(row => [...row].reverse());
  if (Math.random() < .5) g = g.map(row => row.map(x => 50 - x));
  return g;
}
const divineTest = makeRace({
  id: 'divine-test', name: 'Divine Test', ...S3('Hidden stage', 5), penalty: 15, limit: 900,
  options: [{ key: 'given', label: 'Numbers given', default: 25, choices: [{ value: 35, label: '35 (easier)' }, { value: 25, label: '25' }, { value: 18, label: '18 (hard)' }] }],
  generate(s) {
    const g = magic7(); const keep = new Set(shuffle(range(49)).slice(0, Number(s.options.given) || 25));
    return { pub: { grid: g.map((row, r) => row.map((x, c) => keep.has(r * 7 + c) ? x : null)) }, secret: g };
  },
  check(pz, ans) {
    const g = Array.isArray(ans) ? ans.map(row => (row || []).map(Number)) : [];
    if (g.length !== 7 || g.some(r => r.length !== 7)) return { ok: false, free: true, msg: 'Fill every cell' };
    const flat = g.flat(); if (new Set(flat).size !== 49 || flat.some(x => !(x >= 1 && x <= 49))) return { ok: false, msg: 'Use each number 1–49 exactly once (+15s)' };
    if (pz.pub.grid.some((row, r) => row.some((x, c) => x !== null && g[r][c] !== x))) return { ok: false, free: true, msg: 'Keep the given numbers' };
    const sums = [...g.map(r => r.reduce((t, x) => t + x, 0)), ...range(7).map(c => g.reduce((t, r) => t + r[c], 0)), range(7).reduce((t, i) => t + g[i][i], 0), range(7).reduce((t, i) => t + g[i][6 - i], 0)];
    return sums.every(x => x === 175) ? { ok: true } : { ok: false, msg: 'Every row, column and diagonal must total 175 (+15s)' };
  },
});

/* ---------- Secret Vault (adapted) ---------- */
const secretVault = makeRace({
  id: 'secret-vault', name: 'Secret Vault', ...S3('Hidden stage', 4), penalty: 0, limit: 420,
  generate: () => ({ pub: { len: 5 }, secret: shuffle(range(10)).slice(0, 5).join('') }),
  check(pz, ans, s, seat) {
    const g = String(ans || '').replace(/\D/g, '');
    if (g.length !== 5 || new Set(g).size !== 5) return { ok: false, free: true, msg: 'Enter 5 different digits' };
    s.vh = s.vh || {}; const h = s.vh[seat] = s.vh[seat] && s.vh[seat].round === s.round ? s.vh[seat] : { round: s.round, list: [] };
    const exact = [...g].filter((d, i) => pz.secret[i] === d).length, near = [...g].filter(d => pz.secret.includes(d)).length - exact;
    h.list.push({ g, exact, near });
    if (exact === 5) return { ok: true, msg: 'The vault opens!' };
    return { ok: false, free: true, msg: `${exact} in place, ${near} elsewhere` };
  },
  mine: (pz, s, seat) => (s.vh && s.vh[seat] && s.vh[seat].round === s.round ? s.vh[seat].list : []),
});

module.exports = [countCubes, countRectangles, loopFence, secretCode, piecePuzzle, symmetricalPuzzle, flags, spotDifference, divineTest, secretVault];
module.exports._FLAGS = FLAGS;
module.exports._gen = { genCubes, genRects };
