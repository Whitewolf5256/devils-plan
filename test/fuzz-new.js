/* Random-play fuzz for the games added after the original 17. Fails on any non-validation exception. */
const GAMES = require('../server/games');
const R = n => Math.floor(Math.random() * n);
const pick = a => a[R(a.length)];
const range = n => Array.from({ length: n }, (_, i) => i);
const sh = a => [...a].sort(() => Math.random() - .5);

const gen = {
  'equation-traffic-light': v => [{ type: 'random' }, { type: 'write', formula: '12+3×4=24' }, { type: 'guess', formula: pick(['12+3×4=24', '9+18=27+0'.slice(0, 9), '111111111']) }],
  'gradation': v => [{ type: 'row', row: [0, 0, 1, 1, 2, 2, 3] }, { type: 'row', row: [1, 2, 3, 4, 5, 6, 7] }, { type: 'box', box: R(7) }],
  'hit-stay': v => [{ type: pick(['check', 'call', 'fold', 'hit', 'stay', 'stay']) }, { type: 'raise', to: (v.hand ? v.hand.bet : 1) + 1 + R(3) }],
  'tower-of-equations': v => [{ type: 'declare', moves: 1 + R(6) }, { type: 'pass' }, { type: 'move', from: R(3), to: R(3), count: 1 + R(2), flips: [R(6)] }, { type: 'flip', tower: R(3), idx: R(2) }, { type: 'giveup' }],
  'heavy-13': v => [{ type: 'submit', card: v.myCards ? pick(v.myCards.length ? v.myCards : [0]) : 0, chip: v.myChips ? pick(v.myChips.length ? v.myChips : ['r']) : 'r' }, { type: 'place', stand: pick(['r', 'g', 'b']) }, { type: 'pass' }],
  'russian-roulette': (v, s, n) => [{ type: pick(['public', 'private']), slot: R(n) }, { type: 'rotate', steps: 1 + R(2) }, { type: 'pay', amount: 1 + R(3), slot: R(n) }],
  'gem-black-market': (v, s, n) => [{ type: 'swap', target: 'player', idx: R(n) }, { type: 'swap', target: 'buyer', idx: R(3) }, { type: 'swap', target: 'bin', idx: 0 }, { type: 'peek', target: 'bin', idx: 0 }],
  'piggy-bank': (v, s, n) => [{ type: 'drop', b: R(3), w: R(3), to: R(n), jar: v.hold && v.hold[s] ? pick(v.hold[s].length ? v.hold[s] : [0]) : 0 }, { type: 'answer', count: R(6) }, { type: 'doubt' }, { type: 'reset' }, { type: 'skip' }, { type: 'declare', counts: {} }],
  'auction-bingo': v => [{ type: 'name', shape: pick(['star', 'circle', 'triangle']) }, { type: 'bid', coins: v.myCoins && v.myCoins.length ? [R(v.myCoins.length)] : [0] }],
  'count-the-cubes': v => [{ type: 'answer', answer: R(80) }, { type: 'giveup' }, { type: 'ready' }],
  'count-the-rectangles': v => [{ type: 'answer', answer: R(20) }, { type: 'giveup' }],
  'loop-fence': v => [{ type: 'answer', answer: v.solution || ['h,0,0'] }, { type: 'giveup' }],
  'secret-code': v => [{ type: 'answer', answer: 'ABCD' }, { type: 'giveup' }],
  'piece-puzzle': v => [{ type: 'answer', answer: v.pub && v.pub.pieces ? v.pub.pieces.map((p, i) => ({ p: i, cells: p })) : [] }, { type: 'giveup' }],
  'symmetrical-puzzle': v => [{ type: 'answer', answer: v.pub && v.pub.pieces ? v.pub.pieces.map((p, i) => ({ p: i, cells: p.map(([r, c]) => [r + i * 4, c]) })) : [] }, { type: 'giveup' }],
  'flags-around-the-world': v => [{ type: 'ready' }, { type: 'answer', answer: [R(25), R(25)] }, { type: 'giveup' }],
  'spot-the-difference': v => [{ type: 'answer', answer: { x: R(400), y: R(300) } }, { type: 'giveup' }],
  'divine-test': v => [{ type: 'answer', answer: range(7).map(r => range(7).map(c => r * 7 + c + 1)) }, { type: 'giveup' }],
  'secret-vault': v => [{ type: 'answer', answer: sh([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5).join('') }, { type: 'giveup' }],
  'hidden-word': v => [{ type: 'choose', word: v.env ? pick(v.env) : 'x' }, { type: 'clue', clue: 'something' }, { type: 'guess', guess: pick(['apple', 'robot', 'tiger']) }, { type: 'guess', pass: true }],
  'mystery-stock-market': v => [{ type: 'order', stock: R(7), qty: R(2) ? 1 + R(3) : -(1 + R(2)) }, { type: 'done' }],
  'either-or': v => [{ type: 'choose', choice: v.opts ? pick(v.opts) : 'x' }, { type: 'answer', answer: R(60) }],
  'lay-the-grass': v => [{ type: 'pick', size: 3 + R(7) }, { type: 'stance', stance: pick(['attack', 'defence']) }, { type: 'lay', cells: [[R(8), R(9)], [R(8), R(9)], [R(8), R(9)]] }, { type: 'giveup' }],
  'crooked-cops': (v, s, n) => { const st = v.map.st.length; const p = v.pos[s]; return [{ type: 'place', station: R(st) }, { type: 'move', path: [] }, { type: 'move', path: [R(st)] }, { type: pick(['investigate', 'arrest', 'pass']), step: null }, { type: 'share', idx: 0 }, { type: 'vote', vote: R(n) }]; },
  'unknown': v => [{ type: 'move', move: 1 + R(3) }],
  'time-auction': v => [{ type: 'press' }, { type: 'release' }, { type: 'press' }],
  'halloween-monster': v => [{ type: 'attack', monster: R(3), power: v.myHand ? pick(v.myHand) : 1 }, { type: 'rest' }],
  'treasure-island': v => [{ type: 'bid', bid: R(4) }, { type: 'dig', r: 2 + R(5), c: 2 + R(5) }],
  'balance-mancala': v => [{ type: 'place', space: R(14) }, { type: 'sow', space: R(14), tie: pick(['r', 'g', 'b']) }],
  'doubt-and-bet': v => [{ type: 'buy', slots: R(4) }, { type: 'bid', color: pick(v.colors || ['red']), count: (v.bid ? v.bid.count : 0) + 1 + R(2), stake: { c: 1, t: 0 } }, { type: pick(['accept', 'doubt', 'doubt']) }, { type: pick(['call', 'raise', 'fold', 'call']), add: { c: R(3), t: 0 } }],
  'knights-tour': v => [{ type: 'answer', answer: [v.pub.start] }, { type: 'giveup' }],
  'find-the-key': v => [{ type: 'answer', answer: v.solution || [R(10), R(10)] }, { type: 'giveup' }],
  'virus-game': (v, s, n) => [{ type: pick(['ready', 'ready', 'test', 'infect', 'shoot', 'antidote', 'research', 'report']), target: R(n) }],
  'rules-race': v => [{ type: 'rule', trigger: pick(['prison', 'office', 'three', 'half', 'escape', 'overtake']), effect: pick(['adv2', 'card', 'back2', 'adv1']) }, { type: 'roll' }, { type: 'office', choice: pick(['card', 'again']) }, { type: 'usecard' }],
  'zoo': v => [{ type: 'line', line: v.myHand || [], show: R(3) }, { type: 'bid', group: pick(['A', 'B']), amount: 1 + R(3), cols: [R(5), R(5), R(5), R(5)] }],
  'equation-high-low': v => [{ type: pick(['check', 'call', 'fold', 'check', 'call']) }, { type: 'raise', to: (v.hand ? v.hand.bet : 1) + 1 }, { type: 'give', give: pick(['+', '-', '×']) }, { type: 'formula', order: sh([0, 1, 2, 3]), ops: v.hand && v.hand.ops ? sh(v.hand.ops[0] || ['+', '-', '÷']) : ['+', '-', '÷'], roots: [] }, { type: 'declare', side: pick(['high', 'low', 'swing']) }],
  'four-player-three': v => [{ type: 'place', cell: R(16), count: 1 + R(3) }, { type: 'move', from: R(16), to: R(16) }],
  'cooperative-puzzle': v => v.pieces ? [{ type: 'place', p: R(v.pieces.length), cells: v.pieces[R(v.pieces.length)] }, { type: 'lift', p: R(4) }] : [{ type: 'lift', p: 0 }],
  'fragments-of-memory': v => [{ type: 'ready' }, { type: 'answer', answer: v.q ? pick(v.q.o) : 'x' }],
  'word-tower': v => [{ type: 'answer', answer: ['cat', 'dog', 'eel', 'owl', 'bat', 'ant', 'rat'] }, { type: 'giveup' }],
  'scale-game': v => [{ type: 'add', m: R(5), scale: pick(['main', 'test']), side: R(2) }, { type: 'end' }, { type: 'undo' }, { type: 'name', weights: [1, 2, 3, 4, 5] }, { type: R(30) ? 'add' : 'giveup', m: R(5), scale: 'main', side: R(2) }],
  'laying-grass': v => [{ type: 'base', r: R(v.N), c: R(v.N) }, { type: 'tile', cells: (v.next[0] || [[0, 0]]).map(([a, b]) => { const r = R(v.N), c = R(v.N); return [a + r, b + c]; }) }, { type: 'discard' }, { type: 'buy' }],
  'montage': v => [{ type: 'buzz' }],
};

// Games without a hand-written generator use the bots' random candidates
const CANDS = require('../server/bots/cands');
for (const id of Object.keys(GAMES)) if (!gen[id] && CANDS[id] && /^(minus-auction|abundance-famine|investment-donation|kongs-dilemma|garnet-thief|fruit-stand|fish-shop|king-game|catch-the-burglar|horror-race|big-deal)$/.test(id)) gen[id] = (v, seat, n) => CANDS[id](v, seat, n);

let failures = 0, finished = 0, total = 0;
const ids = process.argv[2] ? process.argv[2].split(',') : Object.keys(gen);
for (const id of ids) {
  const g = GAMES[id]; if (!g) continue;
  const counts = [...new Set([g.min, Math.min(g.max, Math.max(g.min, 4)), Math.min(g.max, 7)])];
  let done = 0, runs = 0;
  for (const n of counts) for (let trial = 0; trial < 4; trial++) {
    runs++; total++;
    let now = Date.now();
    const opts = {}; (g.options || []).forEach(o => opts[o.key] = o.default);
    try {
      const s = g.setup({ n, names: range(n).map(i => 'P' + i), options: opts, now });
      for (let step = 0; step < 4000 && !s.over; step++) {
        const act = g.active ? g.active(s, now) : null;
        const seat = act && act.length && R(4) ? pick(act) : R(n);
        const v = g.view(s, seat, now); g.view(s, -1, now);
        try { g.action(s, seat, pick(gen[id](v, seat, n)), now); }
        catch (e) { if (!(e instanceof Error) || e instanceof TypeError || e instanceof ReferenceError || e instanceof RangeError) throw e; }
        if (g.tick && Math.random() < .25) { now += 3000 + R(60000); g.tick(s, now); }
      }
      if (s.over) { done++; finished++; }
    } catch (e) { failures++; console.error(`✗ ${id} n=${n}:`, e.stack.split('\n').slice(0, 4).join('\n')); break; }
  }
  console.log(`${done ? '✓' : '·'} ${id.padEnd(24)} finished ${done}/${runs}`);
}
console.log(`\n${finished}/${total} random games reached an ending. ${failures ? failures + ' FAILURE(S)' : 'No crashes.'}`);
if (failures) process.exit(1);
