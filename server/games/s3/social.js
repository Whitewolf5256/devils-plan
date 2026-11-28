const { assert, log, shuffle, range, rint, pick } = require('../../util');
const { _gen } = require('./puzzles');
const P = require('../poly');
const T = (s, now, sec) => s.timer ? now + sec * 1000 : null;
const timerOpt = (def = 60) => ({ key: 'timer', label: 'Decision timer', default: def, choices: [{ value: 0, label: 'None' }, { value: 45, label: '45s' }, { value: 60, label: '60s' }, { value: 120, label: '120s' }] });

/* =============== Hidden Word (S3 main, adapted) =============== */
const WORDS = ('apple anchor angel arrow bakery balloon bamboo banana bandage beach bell bicycle blanket bottle bridge bubble button cactus camera candle canyon carpet castle cherry chimney circus cloud compass cookie crown crystal desert diamond dinosaur dolphin dragon drum eagle earth elephant engine envelope feather fireworks forest fountain garden ghost giraffe glacier glove guitar hammer harbor helmet honey island jacket jungle kettle kite ladder lantern lemon library lighthouse lion magnet marble mask meteor mirror monkey moon mountain mushroom needle ocean octopus orange orchestra palace pancake parrot passport pencil penguin piano pirate planet pocket pumpkin puzzle pyramid rabbit rainbow robot rocket saddle satellite scarf shadow shark shield ship skeleton snow spider sponge statue storm submarine sugar sunflower sword telescope tent thunder ticket tiger tomato tornado tower train treasure trumpet tunnel umbrella unicorn vampire violin volcano wallet waterfall whale whistle window wizard zebra').split(' ');
const hiddenWord = {
  id: 'hidden-word', name: 'Hidden Word', season: 3, meta: { day: 5, type: 'Main match' }, min: 3, max: 10, secret: true,
  options: [timerOpt(60), { key: 'clues', label: 'Clues per word', default: 3, choices: [2, 3, 4].map(v => ({ value: v, label: String(v) })) }],
  active: s => s.phase === 'choose' ? range(s.n).filter(i => s.word[i] === null) : s.phase === 'clue' ? [s.giver] : s.phase === 'guess' ? range(s.n).filter(i => i !== s.giver && !s.solved[s.giver].includes(i) && s.guess[i] === undefined) : [],
  setup({ n, names, options, now }) {
    const bank = shuffle([...WORDS]);
    const s = { n, names, env: range(n).map(i => bank.slice(i * 5, i * 5 + 5)), word: Array(n).fill(null), pts: Array(n).fill(0), order: shuffle(range(n)), oi: 0, maxClues: Number(options.clues) || 3,
      timer: Number(options.timer) || 0, solved: range(n).map(() => []), clues: range(n).map(() => []), board: [], phase: 'choose', deadline: options.timer ? now + 90000 : null, over: false, result: '', log: ['Each player opens an envelope of 5 words and secretly picks one.'] };
    return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'choose') {
      assert(s.word[seat] === null, 'Word locked'); assert(s.env[seat].includes(a.word), 'Pick a word from your envelope');
      s.word[seat] = a.word; if (s.word.every(Boolean)) hwNextGiver(s, now); return;
    }
    if (s.phase === 'clue') {
      assert(seat === s.giver, 'Waiting for the clue');
      const c = String(a.clue || '').trim().slice(0, 40); assert(c.length >= 1, 'Give a clue');
      const w = s.word[seat];
      const bare = c.toLowerCase().replace(/[^a-z]/g, '');
      assert(!bare.includes(w) && !(bare.length >= 4 && w.includes(bare)), 'Your clue cannot contain the word');
      s.clues[seat].push(c); s.guess = {};
      s.board.push({ giver: seat, clue: c, n: s.clues[seat].length, hits: [] });
      log(s, `${s.names[seat]}'s clue #${s.clues[seat].length}: "${c}"`);
      s.phase = 'guess'; s.deadline = T(s, now, 60); return;
    }
    if (s.phase === 'guess') {
      assert(seat !== s.giver, 'You gave the clue'); assert(!s.solved[s.giver].includes(seat), 'You already found this word');
      assert(s.guess[seat] === undefined, 'Guess locked');
      s.guess[seat] = a.pass ? null : String(a.guess || '').trim().toLowerCase().slice(0, 30);
      if (hwGuessers(s).every(i => s.guess[i] !== undefined)) hwResolve(s, now); return;
    }
    throw new Error('Not now');
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'choose') { range(s.n).forEach(i => { if (!s.word[i]) s.word[i] = s.env[i][0]; }); hwNextGiver(s, now); return true; }
    if (s.phase === 'clue') { s.clues[s.giver].push('(no clue)'); s.board.push({ giver: s.giver, clue: '(no clue)', n: s.clues[s.giver].length, hits: [] }); s.guess = {}; s.phase = 'guess'; s.deadline = T(s, now, 60); return true; }
    if (s.phase === 'guess') { hwResolve(s, now); return true; }
    if (s.phase === 'result') { hwNextGiver(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return {
      n: s.n, phase: s.phase, giver: s.giver, env: seat >= 0 ? s.env[seat] : null, myWord: seat >= 0 ? s.word[seat] : null, chosen: s.word.map(Boolean),
      pts: s.pts, board: s.board, guessed: s.guess ? range(s.n).map(i => s.guess[i] !== undefined) : [], maxClues: s.maxClues,
      solvedMine: s.phase === 'guess' && seat >= 0 && s.solved[s.giver].includes(seat), words: s.over ? s.word : s.revealed || {}, deadline: s.deadline,
      over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function hwGuessers(s) { return range(s.n).filter(i => i !== s.giver && !s.solved[s.giver].includes(i)); }
function hwNextGiver(s, now) {
  if (s.oi >= s.n) return hwEnd(s);
  s.giver = s.order[s.oi++]; s.phase = 'clue'; s.deadline = T(s, now, 60);
  log(s, `${s.names[s.giver]} gives clues for their hidden word.`);
}
function hwResolve(s, now) {
  const w = s.word[s.giver]; const row = s.board[s.board.length - 1];
  const hits = hwGuessers(s).filter(i => s.guess[i] && s.guess[i].replace(/[^a-z]/g, '') === w);
  const wrong = hwGuessers(s).filter(i => s.guess[i] && !hits.includes(i));
  row.hits = hits; row.misses = wrong.map(i => ({ seat: i, g: s.guess[i] }));
  hits.forEach(i => { s.pts[i]++; s.solved[s.giver].push(i); });
  if (hits.length) {
    log(s, `${hits.map(i => s.names[i]).join(', ')} found it (+1).`);
    if (hits.length < s.n - 1) { s.pts[s.giver]++; }
    s.revealed = Object.assign({}, s.revealed, { [s.giver]: w });
    log(s, `The word was "${w}".`);
    s.phase = 'result'; s.deadline = now + 6000; return;
  }
  if (s.clues[s.giver].length >= s.maxClues) {
    s.pts[s.giver] += 2; s.revealed = Object.assign({}, s.revealed, { [s.giver]: w });
    log(s, `Nobody found "${w}" — ${s.names[s.giver]} +2.`); s.phase = 'result'; s.deadline = now + 6000; return;
  }
  log(s, 'Nobody has it yet — another clue.');
  s.phase = 'clue'; s.deadline = T(s, now, 60);
}
function hwEnd(s) {
  const rank = range(s.n).sort((a, b) => s.pts[b] - s.pts[a]);
  s.over = true; s.phase = 'over'; s.deadline = null; s.ranking = rank;
  s.result = `${s.names[rank[0]]} wins with ${s.pts[rank[0]]} points. ${s.names[rank[rank.length - 1]]} finishes last.`;
  log(s, s.result);
}

/* =============== Mystery Stock Market (S3 main, adapted) =============== */
const RULES_POOL = [
  { id: 'crowd', text: 'Rises 8 for every share bought last round, falls 8 for every share sold' },
  { id: 'contra', text: 'Moves AGAINST the crowd: falls 8 per share bought, rises 8 per share sold' },
  { id: 'logo', text: 'Follows the logo: up 30, down 10, up 30, down 10…' },
  { id: 'lonely', text: 'Rises 25 in any round nobody trades it, otherwise falls 15' },
  { id: 'popular', text: 'Rises 20 when at least half the players hold it, otherwise falls 20' },
  { id: 'steady', text: 'Rises exactly 6 every round' },
  { id: 'chaos', text: 'Moves randomly between −40 and +40' },
];
const stockMarket = {
  id: 'mystery-stock-market', name: 'Mystery Stock Market', season: 3, meta: { day: 2, type: 'Main match' }, min: 2, max: 12, secret: true,
  options: [timerOpt(90), { key: 'rounds', label: 'Trading rounds', default: 8, choices: [6, 8, 10].map(v => ({ value: v, label: String(v) })) }],
  active: s => s.phase === 'trade' ? range(s.n).filter(i => !s.done[i]) : [],
  setup({ n, names, options, now }) {
    const tickers = shuffle(['ORBIT', 'NOVA', 'HELIX', 'ZENITH', 'CRUX', 'ONYX', 'PRISM']);
    const rules = shuffle([...RULES_POOL]);
    const s = { n, names, stocks: tickers.map((t, i) => ({ t, rule: rules[i].id, text: rules[i].text, price: rint(80, 140), hist: [], revealed: false })),
      cash: Array(n).fill(1000), hold: range(n).map(() => Array(7).fill(0)), round: 0, rounds: Number(options.rounds) || 8, timer: Number(options.timer) || 0,
      lastFlow: Array(7).fill(0), lastTraded: Array(7).fill(false), over: false, result: '', log: ['Seven companies, seven secret rules. Buy low, sell high.'] };
    s.stocks.forEach(st => st.hist.push(st.price));
    smRound(s, now); return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'trade' && !s.done[seat], 'Orders are locked');
    if (a.type === 'done') { s.done[seat] = true; if (s.done.every(Boolean)) smResolve(s, now); return; }
    assert(a.type === 'order', 'Place an order');
    const k = Number(a.stock), q = Number(a.qty);
    assert(k >= 0 && k < 7 && Number.isInteger(q) && q !== 0 && Math.abs(q) <= 50, 'Choose a stock and a quantity');
    const st = s.stocks[k];
    if (q > 0) { assert(s.cash[seat] >= q * st.price, 'Not enough cash'); s.cash[seat] -= q * st.price; }
    else { assert(s.hold[seat][k] >= -q, 'You do not hold that many'); s.cash[seat] += -q * st.price; }
    s.hold[seat][k] += q; s.flow[k] += q; s.traded[k] = true;
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'trade') { smResolve(s, now); return true; }
    return false;
  },
  view(s, seat) {
    const worth = i => s.cash[i] + s.hold[i].reduce((t, q, k) => t + q * s.stocks[k].price, 0);
    return {
      n: s.n, round: s.round, rounds: s.rounds, phase: s.phase, deadline: s.deadline, done: s.done,
      stocks: s.stocks.map(st => ({ t: st.t, price: st.price, hist: st.hist, text: st.revealed || s.over ? st.text : null })),
      myCash: seat >= 0 ? s.cash[seat] : null, myHold: seat >= 0 ? s.hold[seat] : null, myWorth: seat >= 0 ? worth(seat) : null,
      worths: s.over ? range(s.n).map(worth) : null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
function smRound(s, now) {
  s.round++; s.done = Array(s.n).fill(false); s.flow = Array(7).fill(0); s.traded = Array(7).fill(false);
  s.phase = 'trade'; s.deadline = T(s, now, 90);
}
function smResolve(s, now) {
  const holders = k => range(s.n).filter(i => s.hold[i][k] > 0).length;
  s.stocks.forEach((st, k) => {
    let d = 0; const f = s.flow[k];
    if (st.rule === 'crowd') d = 8 * f; else if (st.rule === 'contra') d = -8 * f;
    else if (st.rule === 'logo') d = s.round % 2 ? 30 : -10; else if (st.rule === 'lonely') d = s.traded[k] ? -15 : 25;
    else if (st.rule === 'popular') d = holders(k) * 2 >= s.n ? 20 : -20; else if (st.rule === 'steady') d = 6; else d = rint(-40, 40);
    st.price = Math.max(5, st.price + d); st.hist.push(st.price);
  });
  log(s, `Round ${s.round} closes: ${s.stocks.map(st => `${st.t} ${st.price}`).join(' · ')}`);
  if ([3, 5, 7].includes(s.round)) { const hid = s.stocks.filter(st => !st.revealed); if (hid.length) { const st = pick(hid); st.revealed = true; log(s, `Rule revealed — ${st.t}: ${st.text}`); } }
  if (s.round >= s.rounds) {
    const worth = i => s.cash[i] + s.hold[i].reduce((t, q, k) => t + q * s.stocks[k].price, 0);
    const rank = range(s.n).sort((a, b) => worth(b) - worth(a));
    s.over = true; s.phase = 'over'; s.deadline = null;
    s.result = `${s.names[rank[0]]} wins with total assets of ${worth(rank[0])}.`; log(s, s.result); return;
  }
  smRound(s, now);
}

/* =============== Either Or (S3 Day 1 main match, condensed) =============== */
const eitherOr = {
  id: 'either-or', name: 'Either Or', season: 3, meta: { day: 1, type: 'Main match' }, min: 2, max: 16, secret: true,
  options: [],
  active: s => s.phase.startsWith('sel') ? range(s.n).filter(i => s.choice[i] === null) : s.phase === 'cubes' || s.phase === 'rects' || s.phase === 'challenge' ? range(s.n).filter(i => s.inGame[i] && s.solvedAt[i] === null && !s.failed[i]) : [],
  setup({ n, names, now }) {
    const s = { n, names, pts: Array(n).fill(0), tie: Array(n).fill(99), bonus: Array(n).fill(null), stage: 0, over: false, result: '', log: ['Ten choices, four challenges. The top half reaches the living area.'] };
    eoNext(s, now); return s;
  },
  action(s, seat, a, now) {
    if (s.phase.startsWith('sel')) {
      assert(s.choice[seat] === null, 'Choice locked'); assert(s.opts.includes(a.choice), 'Choose an option');
      s.choice[seat] = a.choice; if (s.choice.every(x => x !== null)) eoResolveSel(s, now); return;
    }
    assert(['cubes', 'rects', 'challenge'].includes(s.phase), 'Not now');
    assert(s.inGame[seat] && s.solvedAt[seat] === null && !s.failed[seat], 'You are done here');
    assert(now >= s.lock[seat], 'Locked out');
    if (Number(a.answer) === s.puzzle.secret) {
      s.solvedAt[seat] = now; s.order.push(seat); log(s, `${s.names[seat]} answers correctly (#${s.order.length}).`);
      if (s.phase === 'challenge') return eoEndGame(s, now);
      if (s.order.length >= s.inGame.filter(Boolean).length) eoEndGame(s, now);
    } else {
      if (s.phase === 'cubes' || s.phase === 'challenge') s.lock[seat] = now + 20000;
      else { s.failed[seat] = true; s.pts[seat] -= 3; log(s, `${s.names[seat]} answers wrong (−3).`); if (range(s.n).every(i => !s.inGame[i] || s.solvedAt[i] !== null || s.failed[i])) eoEndGame(s, now); }
    }
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase.startsWith('sel')) { range(s.n).forEach(i => { if (s.choice[i] === null) s.choice[i] = s.opts[1]; }); eoResolveSel(s, now); return true; }
    if (['cubes', 'rects', 'challenge'].includes(s.phase)) { eoEndGame(s, now); return true; }
    if (s.phase === 'pause') { eoNext(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return {
      n: s.n, phase: s.phase, stage: s.stage, opts: s.opts, labels: s.labels, prompt: s.prompt, myChoice: seat >= 0 ? s.choice && s.choice[seat] : null,
      chosen: s.choice ? s.choice.map(x => x !== null) : [], choices: s.phase === 'pause' ? s.lastChoices : null, pts: s.pts, deadline: s.deadline,
      puzzle: s.puzzle ? s.puzzle.pub : null, kind: s.phase, inGame: s.inGame, solvedAt: s.solvedAt, failed: s.failed, lockUntil: seat >= 0 && s.lock ? s.lock[seat] : 0,
      ranking: s.ranking || null, answer: s.phase === 'pause' && s.lastAnswer !== undefined ? s.lastAnswer : null, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};
const EO_STAGES = [
  { sel: 1, prompt: 'Bonus or Insurance?', opts: ['bonus', 'insurance'], labels: { bonus: 'BONUS — +1 piece if you reach the living area', insurance: 'INSURANCE — +2 pieces if you end up in prison' } },
  { game: 'cubes' },
  { game: 'rects' },
  { sel: 3, prompt: 'Challenge or Safety?', opts: ['challenge', 'safety'], labels: { challenge: 'CHALLENGE — race one more puzzle: winner +3, the rest −3', safety: 'SAFETY — sit out and lose 1 point' } },
  { game: 'challenge' },
  { sel: 4, prompt: 'Greater Good or Personal Gain?', opts: ['good', 'gain'], labels: { good: 'GREATER GOOD — if 56%+ choose it, everyone gets +2', gain: 'PERSONAL GAIN — +5 points for you' } },
];
function eoNext(s, now) {
  if (s.stage >= EO_STAGES.length) return eoFinish(s);
  const st = EO_STAGES[s.stage++]; s.puzzle = null;
  if (st.sel) { s.phase = 'sel' + st.sel; s.prompt = st.prompt; s.opts = st.opts; s.labels = st.labels; s.choice = Array(s.n).fill(null); s.deadline = now + 45000; return; }
  if (st.game === 'challenge' && !s.challengers.length) return eoNext(s, now);
  s.phase = st.game; s.puzzle = st.game === 'rects' ? _gen.genRects() : _gen.genCubes();
  s.inGame = range(s.n).map(i => st.game !== 'challenge' || s.challengers.includes(i));
  s.solvedAt = Array(s.n).fill(null); s.failed = Array(s.n).fill(false); s.lock = Array(s.n).fill(0); s.order = [];
  s.deadline = now + (st.game === 'rects' ? 300000 : 180000);
  log(s, st.game === 'cubes' ? 'Mini-game: Count the Cubes. Wrong answers lock you out for 20 seconds.' : st.game === 'rects' ? 'Mini-game: Count the Rectangles. One wrong answer and you are out (−3); correct +7.' : 'Challenge: one more pile of cubes. First correct answer wins.');
}
function eoResolveSel(s, now) {
  s.lastChoices = [...s.choice];
  if (s.phase === 'sel1') s.bonus = [...s.choice];
  if (s.phase === 'sel3') { s.challengers = range(s.n).filter(i => s.choice[i] === 'challenge'); range(s.n).forEach(i => { if (s.choice[i] === 'safety') s.pts[i] -= 1; }); }
  if (s.phase === 'sel4') {
    const good = s.choice.filter(x => x === 'good').length;
    range(s.n).forEach(i => { if (s.choice[i] === 'gain') s.pts[i] += 5; });
    if (good / s.n >= 0.56) { s.pts = s.pts.map(p => p + 2); log(s, `${good} chose the greater good — everyone +2!`); } else log(s, `Only ${good} chose the greater good.`);
  }
  s.phase = 'pause'; s.lastAnswer = undefined; s.deadline = now + 5000;
}
function eoEndGame(s, now) {
  if (s.phase === 'cubes') { s.order.forEach((i, k) => { s.pts[i] += Math.max(1, 8 - k); s.tie[i] = k; }); }
  if (s.phase === 'rects') { s.order.forEach(i => s.pts[i] += 7); }
  if (s.phase === 'challenge') { const w = s.order[0]; s.challengers.forEach(i => s.pts[i] += i === w ? 3 : -3); if (w !== undefined) log(s, `${s.names[w]} wins the challenge (+3).`); }
  s.lastAnswer = s.puzzle.secret; s.lastChoices = null;
  log(s, `Answer: ${s.puzzle.secret}.`);
  s.phase = 'pause'; s.deadline = now + 6000;
}
function eoFinish(s) {
  const rank = range(s.n).sort((a, b) => s.pts[b] - s.pts[a] || s.tie[a] - s.tie[b]);
  const living = Math.ceil(s.n * 6 / 14);
  s.ranking = rank.map((i, k) => ({ seat: i, pts: s.pts[i], living: k < living, pieces: k < living ? (s.bonus[i] === 'bonus' ? 1 : 0) : (s.bonus[i] === 'insurance' ? 2 : 0) }));
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = `${s.names[rank[0]]} finishes first. Top ${living} reach the living area.`;
  log(s, s.result);
}

/* =============== Lay the Grass (S3 mini-game, condensed) =============== */
const TILES = { 3: [[0, 0], [0, 1], [1, 0]], 4: [[0, 0], [0, 1], [0, 2], [1, 1]], 5: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], 7: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], 8: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]], 9: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]] };
const layTheGrass = {
  id: 'lay-the-grass', name: 'Lay the Grass', season: 3, meta: { day: 1, type: 'Mini-game' }, min: 2, max: 16, secret: false,
  options: [],
  active: s => s.phase === 'pick' || s.phase === 'stance' ? range(s.n).filter(i => s[s.phase === 'pick' ? 'tile' : 'stance'][i] === null) : s.phase === 'lay' ? [s.queue[0]] : [],
  setup({ n, names, now }) {
    const W = n <= 4 ? 9 : n <= 8 ? 12 : 15, H = n <= 4 ? 8 : 10;
    const park = range(H).map(r => range(W).map(c => !((r === 0 || r === H - 1) && (c < 2 || c >= W - 2)) && Math.random() > .04));
    const s = { n, names, W, H, park, owner: range(H).map(() => Array(W).fill(-1)), pts: Array(n).fill(0), prio: shuffle(range(n)), round: 0, over: false, result: '', log: [] };
    lgRound(s, now); return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'pick') { assert(s.tile[seat] === null && TILES[a.size], 'Pick a tile 3–9'); s.tile[seat] = Number(a.size); if (s.tile.every(x => x !== null)) { s.phase = 'stance'; s.deadline = now + 45000; } return; }
    if (s.phase === 'stance') { assert(s.stance[seat] === null && ['attack', 'defence'].includes(a.stance), 'Choose attack or defence'); s.stance[seat] = a.stance; if (s.stance.every(x => x !== null)) lgLay(s, now); return; }
    assert(s.phase === 'lay' && s.queue[0] === seat, 'Not your turn');
    if (a.type === 'giveup') { lgScore(s, seat, false); return lgAfter(s, now); }
    const cells = (a.cells || []).map(x => [Number(x[0]), Number(x[1])]);
    const base = TILES[s.tile[seat]];
    const cut = s.stance[seat] === 'defence' ? base.length - cells.length : 0;
    assert(cut >= 0 && cut <= 2 && cells.length >= base.length - (s.stance[seat] === 'defence' ? 2 : 0), s.stance[seat] === 'defence' ? 'Defence may cut at most 2 cells' : 'Lay the whole tile');
    const ok = cut === 0 ? P.variants(base, false).some(v => P.sig(v) === P.sig(cells)) : P.variants(base, false).some(v => { const set = new Set(v.map(P.key)); const off = P.normalize(cells); return cellsFitInside(off, v); });
    assert(ok, 'That is not your tile (turning is allowed, mirroring is not)');
    assert(P.connected(cells), 'The tile must stay connected');
    assert(cells.every(([r, c]) => r >= 0 && r < s.H && c >= 0 && c < s.W && s.park[r][c] && s.owner[r][c] < 0), 'The tile must lie on free park cells');
    cells.forEach(([r, c]) => s.owner[r][c] = seat);
    lgScore(s, seat, true); lgAfter(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'pick') { range(s.n).forEach(i => { if (s.tile[i] === null) s.tile[i] = 3; }); s.phase = 'stance'; s.deadline = now + 45000; return true; }
    if (s.phase === 'stance') { range(s.n).forEach(i => { if (s.stance[i] === null) s.stance[i] = 'defence'; }); lgLay(s, now); return true; }
    if (s.phase === 'lay') { lgScore(s, s.queue[0], false); lgAfter(s, now); return true; }
    return false;
  },
  view(s) {
    return { n: s.n, W: s.W, H: s.H, park: s.park, owner: s.owner, pts: s.pts, round: s.round, phase: s.phase, tile: s.phase === 'pick' ? s.tile.map(x => x !== null) : s.tile, stance: s.phase === 'stance' ? s.stance.map(x => x !== null) : s.stance, queue: s.queue, tiles: TILES, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) };
  },
};
function cellsFitInside(off, v) { // off (normalized) must equal v minus up to 2 cells, after some shift
  const vs = new Set(v.map(P.key));
  for (let dr = 0; dr <= 2; dr++) for (let dc = 0; dc <= 2; dc++) if (off.every(([r, c]) => vs.has(P.key([r + dr, c + dc])))) return true;
  return false;
}
function lgRound(s, now) {
  if (s.round >= 3) return lgEnd(s);
  s.round++; s.tile = Array(s.n).fill(null); s.stance = Array(s.n).fill(null); s.queue = [];
  s.phase = 'pick'; s.deadline = now + 45000; log(s, `Round ${s.round}: pick a tile (3–9 cells; it scores its size).`);
}
function lgLay(s, now) {
  s.queue = range(s.n).sort((a, b) => s.pts[a] - s.pts[b] || s.prio.indexOf(a) - s.prio.indexOf(b));
  s.phase = 'lay'; s.deadline = now + 60000;
}
function lgScore(s, seat, ok) {
  const t = s.tile[seat], att = s.stance[seat] === 'attack';
  const d = ok ? (att ? 2 * t : t) : (att ? -4 : 0);
  s.pts[seat] += d; log(s, `${s.names[seat]} ${ok ? 'lays' : 'fails to lay'} a ${t}${att ? ' (attack)' : ''}: ${d >= 0 ? '+' : ''}${d}.`);
}
function lgAfter(s, now) { s.queue.shift(); if (s.queue.length) s.deadline = now + 60000; else lgRound(s, now); }
function lgEnd(s) {
  const rank = range(s.n).sort((a, b) => s.pts[b] - s.pts[a] || s.prio.indexOf(a) - s.prio.indexOf(b));
  s.over = true; s.phase = 'over'; s.deadline = null; s.result = `${s.names[rank[0]]} wins with ${s.pts[rank[0]]} points.`; log(s, s.result);
}

module.exports = [hiddenWord, stockMarket, eitherOr, layTheGrass];
module.exports._WORDS = WORDS;
