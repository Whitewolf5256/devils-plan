const crypto = require('crypto');

function rint(a, b) { return a + crypto.randomInt(b - a + 1); }
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function pick(arr) { return arr[crypto.randomInt(arr.length)]; }
function assert(cond, msg) { if (!cond) throw new Error(msg); }
function range(n) { return Array.from({ length: n }, (_, i) => i); }
function log(s, text) {
  s.log.push(text);
  if (s.log.length > 200) s.log.splice(0, s.log.length - 200);
}
function int(v, msg) {
  const n = Number(v);
  assert(Number.isInteger(n), msg || 'Expected a whole number');
  return n;
}

/* Standard 52-card deck: card = {r: 2..14, s: 0..3} encoded as string like "AS" */
const SUITS = ['S', 'H', 'D', 'C'];
const RANKS = [null, null, '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
function deck52() {
  const d = [];
  for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) d.push({ r, s });
  return d;
}

/* Standard poker 5-card evaluation. Returns comparable array (higher = better). */
function evalPoker5(cards) {
  const rs = cards.map(c => c.r).sort((a, b) => b - a);
  const flush = cards.every(c => c.s === cards[0].s);
  const counts = {};
  rs.forEach(r => counts[r] = (counts[r] || 0) + 1);
  const groups = Object.entries(counts).map(([r, c]) => [c, +r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const uniq = [...new Set(rs)];
  let straightTop = 0;
  if (uniq.length === 5) {
    if (uniq[0] - uniq[4] === 4) straightTop = uniq[0];
    else if (uniq.join() === '14,5,4,3,2') straightTop = 5;
  }
  if (straightTop && flush) return [8, straightTop];
  if (groups[0][0] === 4) return [7, groups[0][1], groups[1][1]];
  if (groups[0][0] === 3 && groups[1][0] === 2) return [6, groups[0][1], groups[1][1]];
  if (flush) return [5, ...rs];
  if (straightTop) return [4, straightTop];
  if (groups[0][0] === 3) return [3, groups[0][1], ...groups.slice(1).map(g => g[1])];
  if (groups[0][0] === 2 && groups[1][0] === 2) return [2, groups[0][1], groups[1][1], groups[2][1]];
  if (groups[0][0] === 2) return [1, groups[0][1], ...groups.slice(1).map(g => g[1])];
  return [0, ...rs];
}
const POKER_NAMES = ['High Card', 'Pair', 'Two Pair', 'Three of a Kind', 'Straight', 'Flush', 'Full House', 'Four of a Kind', 'Straight Flush'];
function cmpArr(a, b) {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = a[i] ?? -1, y = b[i] ?? -1;
    if (x !== y) return x - y;
  }
  return 0;
}

module.exports = { rint, shuffle, pick, assert, range, log, int, deck52, SUITS, RANKS, evalPoker5, POKER_NAMES, cmpArr };
