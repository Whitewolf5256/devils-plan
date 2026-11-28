/* Game registry. `meta` describes where each game appeared on the show. */
const ACTIVE = require('./active');
const list = [
  // ---- Season 1 ----
  ['nineMensMorris', { day: 7, type: 'Final' }],
  ['hexagon', { day: 7, type: 'Final' }],
  ['blindGomoku', { day: 5, type: 'Hidden stage' }],
  ['secretNumber', { day: 3, type: 'Main match' }],
  // ---- Season 2 ----
  ['wallGo', { day: 5, type: 'Prison match' }],
  ['baghChal', { day: 7, type: 'Final' }],
  ['bigOrSmall', { day: 7, type: 'Final' }],
  ['questionAndTruth', { day: 7, type: 'Final' }],
  ['sniperHoldem', { day: 3, type: 'Prison match' }],
  ['removeOne', { day: 1, type: 'Prison match' }],
  ['tripleDice', { day: 4, type: 'Prison match' }],
  ['equationPyramid', { day: 6, type: 'Prison match' }],
  // ---- Season 3 ----
  ['wallGo2', { day: 4, type: 'Prison match' }],
  ['pointOmok', { day: 7, type: 'Exile match' }],
  ['cardJanggi', { day: 7, type: 'Final' }],
  ['colorLink', { day: 7, type: 'Final' }],
  ['memoryPoker', { day: 1, type: 'Mini-game' }],
];
const EXTRA = (() => { try { return require('./extra'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; return []; } })();

const GAMES = {};
let order = 0;
for (const [file, meta] of list) add(require('./' + file), meta);
for (const g of EXTRA) add(g, g.meta || {});
function add(g, meta) {
  g.order = ++order;
  g.meta = Object.assign({}, g.meta, meta);
  const extra = ACTIVE[g.id];
  if (extra) { if (!g.active) g.active = extra.active; if (g.secret === undefined) g.secret = !!extra.secret; }
  GAMES[g.id] = g;
}
/* Removed from the collection on request: every adapted game (rules never fully published),
   the cooperative games, Season 3's stock market and Auction Bingo. */
const REMOVED = ['secret-vault', 'hidden-word', 'mystery-stock-market', 'either-or', 'lay-the-grass', 'crooked-cops', 'unknown', 'halloween-monster',
  'treasure-island', 'find-the-key', 'virus-game', 'rules-race', 'laying-grass', 'double-sided-poker', 'sun-moon-star', 'cooperative-puzzle', 'auction-bingo'];
REMOVED.forEach(id => delete GAMES[id]);
module.exports = GAMES;
