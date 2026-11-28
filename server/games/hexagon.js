const { rint, pick } = require('../util');
const { makeBuzzGame } = require('./buzzGame');

/* 19 cells in a hexagon of radius 2 (rows of 3,4,5,4,3) using axial coordinates */
const CELLS = [];
for (let r = -2; r <= 2; r++) for (let q = -2; q <= 2; q++) if (Math.abs(q + r) <= 2) CELLS.push([q, r]);
const IDX = new Map(CELLS.map((c, i) => [c.join(), i]));
const LINES = [];
for (const [q, r] of CELLS) {
  for (const [dq, dr] of [[1, 0], [0, 1], [1, -1]]) {
    const a = IDX.get([q, r].join()), b = IDX.get([q + dq, r + dr].join()), c = IDX.get([q + 2 * dq, r + 2 * dr].join());
    if (b !== undefined && c !== undefined) LINES.push([a, b, c]);
  }
}
const LINE_KEYS = new Set(LINES.map(l => [...l].sort((x, y) => x - y).join(',')));
const LETTERS = 'ABCDEFGHIJKLMNOPQRS';

function generate() {
  for (let tries = 0; tries < 500; tries++) {
    const nums = CELLS.map(() => rint(1, 15));
    const target = (() => { const l = pick(LINES); return nums[l[0]] + nums[l[1]] + nums[l[2]]; })();
    const sols = LINES.filter(l => nums[l[0]] + nums[l[1]] + nums[l[2]] === target).map(l => [...l].sort((x, y) => x - y).join(','));
    if (sols.length >= 3 && sols.length <= 7) return { nums, target, solutions: sols };
  }
  const nums = CELLS.map(() => rint(1, 15));
  const l = LINES[0]; const target = nums[l[0]] + nums[l[1]] + nums[l[2]];
  return { nums, target, solutions: LINES.filter(k => nums[k[0]] + nums[k[1]] + nums[k[2]] === target).map(k => [...k].sort((x, y) => x - y).join(',')) };
}

module.exports = makeBuzzGame({
  id: 'hexagon', name: 'Hexagon', season: 1, memo: true, idleReset: true, answerMs: 12000,
  options: [
    { key: 'rounds', label: 'Rounds', default: 5, choices: [3, 5, 10].map(v => ({ value: v, label: String(v) })) },
    { key: 'memo', label: 'Memorise time', default: 30, choices: [15, 30, 60, 90].map(v => ({ value: v, label: v + 's' })) },
  ],
  generate,
  check(board, picks) {
    const label = picks.map(i => LETTERS[i] || '?').join('-');
    if (picks.length !== 3 || new Set(picks).size !== 3 || picks.some(i => !(i >= 0 && i < 19))) return { ok: false, label, reason: 'pick three different cells' };
    const key = [...picks].sort((x, y) => x - y).join(',');
    if (!LINE_KEYS.has(key)) return { ok: false, label, reason: 'not a straight line' };
    const sum = picks.reduce((t, i) => t + board.nums[i], 0);
    if (sum !== board.target) return { ok: false, label: `${label} (${picks.map(i => board.nums[i]).join('+')}=${sum})`, reason: 'wrong sum' };
    return { ok: true, key, label: `${label} (${picks.map(i => board.nums[i]).join('+')})` };
  },
  view(board, phase) {
    const show = phase === 'memo' || phase === 'reveal' || phase === 'over';
    return {
      cells: CELLS, letters: LETTERS.split(''), nums: show ? board.nums : null,
      target: phase === 'memo' ? null : board.target, lines: LINES,
      solutions: phase === 'reveal' || phase === 'over' ? board.solutions : null,
    };
  },
});
