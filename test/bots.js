/* All-bot simulation: every game played start to finish by bots of mixed levels, with a simulated clock. */
const GAMES = require('../server/games');
const BOTS = require('../server/bots');
const range = n => Array.from({ length: n }, (_, i) => i);
const only = process.argv[2] ? process.argv[2].split(',') : null;
let crashes = 0, finished = 0, total = 0;
for (const g of Object.values(GAMES)) {
  if (only && !only.includes(g.id)) continue;
  const n = Math.max(g.min, Math.min(g.max, g.id === 'four-player-three' ? 4 : 3));
  const res = [];
  for (const lvl of [1, 2, 3]) {
    total++;
    let now = Date.now();
    const opts = {}; (g.options || []).forEach(o => opts[o.key] = o.default);
    const players = range(n).map(i => ({ bot: true, level: i === 0 ? lvl : 1 + (i % 3), name: 'B' + i }));
    const bots = {}; players.forEach((p, i) => bots[i] = p.level);
    try {
      const s = g.setup({ n, names: players.map(p => p.name), options: opts, now, bots }); s.__bots = bots;
      const room = { game: g, state: s, players, botNext: {} };
      let steps = 0;
      for (; steps < 40000 && !s.over; steps++) { now += 400; if (g.tick) g.tick(s, now); if (!s.over) BOTS.run(room, now); }
      res.push(s.over ? `L${lvl}✓` : `L${lvl}…`); if (s.over) finished++;
    } catch (e) { crashes++; res.push(`L${lvl}✗`); console.error(g.id, e.stack.split('\n').slice(0, 4).join('\n')); }
  }
  console.log(`${g.id.padEnd(26)} ${res.join(' ')}`);
}
console.log(`\n${finished}/${total} all-bot games finished. ${crashes ? crashes + ' CRASH(ES)' : 'No crashes.'}`);
if (crashes) process.exit(1);
