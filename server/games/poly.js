/* Polyomino helpers. Cells are [r, c]. */
const { shuffle, rint, pick } = require('../util');
const key = ([r, c]) => r + ',' + c;
function normalize(cells) {
  const mr = Math.min(...cells.map(x => x[0])), mc = Math.min(...cells.map(x => x[1]));
  return cells.map(([r, c]) => [r - mr, c - mc]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
}
const sig = cells => normalize(cells).map(key).join(';');
function variants(cells, flip) {
  const out = new Map();
  let cur = cells;
  for (let f = 0; f < (flip ? 2 : 1); f++) {
    for (let r = 0; r < 4; r++) { cur = cur.map(([a, b]) => [b, -a]); out.set(sig(cur), normalize(cur)); }
    cur = cur.map(([a, b]) => [a, -b]);
  }
  return [...out.values()];
}
function connected(cells) {
  if (!cells.length) return false;
  const set = new Set(cells.map(key)), seen = new Set([key(cells[0])]), q = [cells[0]];
  while (q.length) { const [r, c] = q.pop(); for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key([r + dr, c + dc]); if (set.has(k) && !seen.has(k)) { seen.add(k); q.push([r + dr, c + dc]); } } }
  return seen.size === set.size;
}
/* random connected shape of `area` cells inside an h x w box */
function growShape(area, h = 8, w = 8) {
  const start = [Math.floor(h / 2), Math.floor(w / 2)];
  const set = new Set([key(start)]), cells = [start];
  while (cells.length < area) {
    const [r, c] = pick(cells), [dr, dc] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    const n = [r + dr, c + dc];
    if (n[0] < 0 || n[1] < 0 || n[0] >= h || n[1] >= w || set.has(key(n))) continue;
    set.add(key(n)); cells.push(n);
  }
  return normalize(cells);
}
/* split a shape into connected pieces with sizes in [lo, hi] */
function partition(shape, lo = 3, hi = 5) {
  for (let t = 0; t < 400; t++) {
    const left = new Set(shape.map(key)); const pieces = [];
    let ok = true;
    while (left.size) {
      const seed = [...left][Math.floor(Math.random() * left.size)].split(',').map(Number);
      const target = rint(lo, hi);
      const piece = [seed]; left.delete(key(seed));
      while (piece.length < target) {
        const cand = [];
        piece.forEach(([r, c]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => { const k = key([r + dr, c + dc]); if (left.has(k)) cand.push([r + dr, c + dc]); }));
        if (!cand.length) break;
        const nx = pick(cand); piece.push(nx); left.delete(key(nx));
      }
      if (piece.length < lo - 1 || piece.length < 2) { ok = false; break; }
      pieces.push(piece);
    }
    if (ok) return pieces;
  }
  return null;
}
/* validate placements against pieces: answer = [{p: pieceIndex, cells: [[r,c]...]}] */
function checkPlacements(pieces, answer, flip) {
  if (!Array.isArray(answer) || answer.length !== pieces.length) return { err: 'Place every piece' };
  const used = new Set(), all = [];
  for (const pl of answer) {
    const p = Number(pl && pl.p); if (!(p >= 0 && p < pieces.length) || used.has(p)) return { err: 'Each piece exactly once' };
    used.add(p);
    const cells = (pl.cells || []).map(x => [Number(x[0]), Number(x[1])]);
    if (cells.length !== pieces[p].length) return { err: 'Bad piece' };
    const s = sig(cells);
    if (!variants(pieces[p], flip).some(v => sig(v) === s)) return { err: flip ? 'A piece was changed' : 'Pieces may be rotated but not flipped' };
    all.push(...cells);
  }
  if (new Set(all.map(key)).size !== all.length) return { err: 'Pieces overlap' };
  return { cells: all };
}
function symmetric(cells) {
  const set = new Set(cells.map(key));
  const r0 = Math.min(...cells.map(x => x[0])), r1 = Math.max(...cells.map(x => x[0]));
  const c0 = Math.min(...cells.map(x => x[1])), c1 = Math.max(...cells.map(x => x[1]));
  const test = f => cells.every(x => set.has(key(f(x))));
  if (test(([r, c]) => [r, c0 + c1 - c])) return 'vertical';
  if (test(([r, c]) => [r0 + r1 - r, c])) return 'horizontal';
  if (r1 - r0 === c1 - c0) {
    if (test(([r, c]) => [c - c0 + r0, r - r0 + c0])) return 'diagonal';
    if (test(([r, c]) => [r0 + (c1 - c), c0 + (r1 - r)])) return 'diagonal';
  }
  return null;
}
function randomOrient(piece, flip) { return pick(variants(piece, flip)); }
module.exports = { key, normalize, sig, variants, connected, growShape, partition, checkPlacements, symmetric, randomOrient };
