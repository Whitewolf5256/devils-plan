const { rint, pick } = require('../util');
const { makeBuzzGame } = require('./buzzGame');

const OPS = ['+', '-', '×', '÷'];
const LETTERS = 'ABCDEFGHIJ';

function apply(a, op, b) {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '×') return a * b;
  return a / b;
}
function evaluate(tiles, [i, j, k]) {
  const a = tiles[i].n, b = tiles[j].n, c = tiles[k].n, o2 = tiles[j].op, o3 = tiles[k].op;
  const hi = o => o === '×' || o === '÷';
  if (hi(o3) && !hi(o2)) return apply(a, o2, apply(b, o3, c));
  return apply(apply(a, o2, b), o3, c);
}
const near = (x, y) => Math.abs(x - y) < 1e-9;
function allTriples() {
  const t = [];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) for (let k = 0; k < 10; k++) if (i !== j && j !== k && i !== k) t.push([i, j, k]);
  return t;
}
const TRIPLES = allTriples();

function generate() {
  for (let tries = 0; tries < 400; tries++) {
    const tiles = Array.from({ length: 10 }, () => ({ op: pick(OPS), n: rint(1, 10) }));
    const values = TRIPLES.map(t => evaluate(tiles, t));
    const cand = values.filter(v => Number.isInteger(v) && v >= 1 && v <= 40);
    if (!cand.length) continue;
    const target = pick(cand);
    const sols = TRIPLES.filter((t, i) => near(values[i], target)).map(t => t.join(','));
    if (sols.length >= 3 && sols.length <= 12) return { tiles, target, solutions: sols };
  }
  const tiles = Array.from({ length: 10 }, (_, i) => ({ op: OPS[i % 4], n: (i % 9) + 1 }));
  const target = evaluate(tiles, [0, 1, 2]);
  return { tiles, target, solutions: TRIPLES.filter(t => near(evaluate(tiles, t), target)).map(t => t.join(',')) };
}

module.exports = makeBuzzGame({
  id: 'equation-pyramid', name: 'Equation Pyramid', season: 2, memo: false, idleReset: false, answerMs: 15000,
  options: [
    { key: 'rounds', label: 'Rounds', default: 5, choices: [3, 5, 10].map(v => ({ value: v, label: String(v) })) },
    { key: 'roundTime', label: 'Round time', default: 180, choices: [90, 180, 300].map(v => ({ value: v, label: (v / 60) + ' min' })) },
  ],
  generate,
  check(board, picks) {
    const label = picks.map(i => LETTERS[i] || '?').join(' ');
    if (picks.length !== 3 || new Set(picks).size !== 3 || picks.some(i => !(i >= 0 && i < 10))) return { ok: false, label, reason: 'pick three different tiles' };
    const t = board.tiles;
    const expr = `${t[picks[0]].n} ${t[picks[1]].op} ${t[picks[1]].n} ${t[picks[2]].op} ${t[picks[2]].n}`;
    const v = evaluate(t, picks);
    const shown = Number.isInteger(v) ? v : Math.round(v * 1000) / 1000;
    if (!near(v, board.target)) return { ok: false, label: `${label}: ${expr} = ${shown}`, reason: 'wrong' };
    return { ok: true, key: picks.join(','), label: `${label}: ${expr} = ${board.target}` };
  },
  view(board, phase) {
    return {
      tiles: board.tiles, letters: LETTERS.split(''), target: board.target,
      solutions: phase === 'reveal' || phase === 'over' ? board.solutions : null,
    };
  },
});
