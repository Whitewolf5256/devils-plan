/* Random-play fuzz test: drives every game engine with random (mostly legal) actions
   and advancing clocks, failing on any non-validation exception. */
const GAMES = require('../server/games');

const R = n => Math.floor(Math.random() * n);
const pick = a => a[R(a.length)];
const range = n => Array.from({ length: n }, (_, i) => i);

const gen = {
  'nine-mens-morris': v => {
    const mine = v.board.map((x, i) => x === v.myColor ? i : -1).filter(i => i >= 0);
    const theirs = v.board.map((x, i) => x === 1 - v.myColor ? i : -1).filter(i => i >= 0);
    const empty = v.board.map((x, i) => x === -1 ? i : -1).filter(i => i >= 0);
    return [{ type: 'place', p: pick(empty) }, { type: 'move', from: pick(mine.length ? mine : [0]), to: pick(empty) }, { type: 'remove', p: pick(theirs.length ? theirs : [0]) }];
  },
  'hexagon': v => [{ type: 'ready' }, { type: 'buzz' }, { type: 'answer', picks: v.board.lines && Math.random() < .5 ? pick(v.board.lines) : [R(19), R(19), R(19)] }, { type: Math.random() < .05 ? 'done' : 'buzz' }],
  'equation-pyramid': v => [{ type: 'buzz' }, { type: 'answer', picks: [R(10), R(10), R(10)] }, { type: Math.random() < .05 ? 'done' : 'buzz' }],
  'blind-gomoku': v => [{ type: 'place', i: R(169), color: 'red' }],
  'secret-number': (v, seat, n) => [{ type: 'request', to: R(n), ticket: pick(['plus', 'mul', 'div', 'zero']) },
    ...(v.incoming || []).map(r => ({ type: 'respond', id: r.id, accept: Math.random() < .8 })),
    { type: 'buy' }, { type: Math.random() < .2 ? 'done' : 'buy' }, { type: 'guess', guesses: range(n).map(() => R(101)), final: Math.random() < .5 }],
  'wall-go': v => v.phase === 'place' ? [{ type: 'place', r: R(7), c: R(7) }] : v.sub === 'wall' ? [{ type: 'wall', key: pick(v.wallSides.length ? v.wallSides : ['h0,0']) }] : v.moves.length ? [{ type: 'move', ...pick(v.moves) }] : [{ type: 'noop' }],
  'bagh-chal': v => v.moves.length ? [{ type: 'move', ...pick(v.moves) }] : [{ type: 'move', to: 0 }],
  'big-or-small': v => [{ type: 'card', card: R(11) }, { type: 'bet', call: pick(['big', 'small']), stake: 1 + R(3) }],
  'question-and-truth': v => [{ type: 'random' }, { type: 'bid', amount: R(4) },
    { type: 'ask', q: { kind: pick(['sum3', 'sumSuit', 'sumLetter', 'sumNumber', 'countLetter', 'countNumber', 'countRank', 'posSuit', 'posPair', 'posNeighbor', 'posHigh', 'posLow']), pos: [1, 2, 3], suit: R(4), rank: 1 + R(13) } },
    { type: 'declare', ranks: range(8).map(() => 1 + R(13)) }],
  'sniper-holdem': v => [{ type: pick(['check', 'call', 'fold', 'call', 'check']) }, { type: 'raise', to: (v.hand ? v.hand.bet : 1) + 1 + R(5) }, { type: 'snipe', cat: R(7), num: 1 + R(10) }, { type: 'pass' }, { type: 'ready' }, { type: 'escape' }],
  'remove-one': v => [{ type: 'place', left: pick(v.avail.length ? v.avail : [1]), right: pick(v.avail.length ? v.avail : [2]) }, { type: 'keep', card: 1 + R(8) }],
  'triple-dice': (v, seat) => [{ type: 'predict', pred: pick(['zero', 'min', 'more', 'max']) }, { type: 'commit', dice: v.dice[seat].filter(d => !d.used).sort(() => Math.random() - .5).slice(0, 3).map(d => d.id) }],
  'point-omok': v => {
    const r = R(15), c = R(13);
    return [{ type: 'select', spots: [r * 15 + c, r * 15 + c + 1, r * 15 + c + 2] }, { type: 'bid', bids: [1 + R(5), 1 + R(3), 1 + R(2)] }];
  },
  'card-janggi': v => [{ type: 'arrange', order: ['mouse', 'monkey', 'giraffe', 'elephant', 'horse'].sort(() => Math.random() - .5).slice(0, v.needCount) }, ...(v.moves.length ? [{ type: 'move', ...pick(v.moves) }] : [])],
  'color-link': (v, seat) => {
    const empties = v.board.map((x, i) => x === null ? i : -1).filter(i => i >= 0);
    const cols = v.remaining.map((x, c) => x > 0 ? c : -1).filter(c => c >= 0);
    const a = pick(cols), b = pick(cols.filter(c => c !== a).length ? cols.filter(c => c !== a) : [a]);
    return [{ type: 'place', items: v.opening ? [{ i: pick(empties), c: a }] : [{ i: pick(empties), c: a }, { i: pick(empties), c: b }] },
      { type: Math.random() < .05 ? 'impossible' : 'place', items: [] }, { type: 'proof', paths: {} }, { type: 'chooseFirst', first: R(2) }];
  },
  'memory-poker': v => [{ type: 'ready' }, { type: 'pick', picks: [R(16), R(16)] }],
};
gen['wall-go-2'] = gen['wall-go'];

let failures = 0;
for (const g of Object.values(GAMES)) {
  if (!gen[g.id]) continue; // newer games are covered by test/fuzz-new.js
  const counts = [...new Set([g.min, Math.min(g.max, Math.max(g.min, 2)), Math.min(g.max, 3), g.max])];
  for (const n of counts) {
    for (let trial = 0; trial < 6; trial++) {
      let now = Date.now();
      const opts = {};
      (g.options || []).forEach(o => opts[o.key] = o.default);
      let s;
      try {
        s = g.setup({ n, names: range(n).map(i => 'P' + i), options: opts, now });
        let steps = 0;
        while (!s.over && steps < 6000) {
          steps++;
          const seat = R(n);
          const v = g.view(s, seat, now);
          g.view(s, -1, now);
          const acts = gen[g.id](v, seat, n);
          try { g.action(s, seat, pick(acts), now); }
          catch (e) { if (!(e instanceof Error) || e instanceof TypeError || e instanceof ReferenceError || e instanceof RangeError) throw e; }
          if (g.tick && Math.random() < 0.3) { now += 4000 + R(30000); g.tick(s, now); }
        }
        if (!s.over) console.log(`  · ${g.id} n=${n} did not finish in ${steps} steps (ok for long games)`);
      } catch (e) {
        failures++;
        console.error(`✗ ${g.id} n=${n}:`, e.stack);
        break;
      }
    }
  }
  console.log(`✓ ${g.id}`);
}
if (failures) { console.error(`\n${failures} failure(s)`); process.exit(1); }
console.log('\nAll games survived random play.');
