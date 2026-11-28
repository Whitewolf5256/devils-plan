const { assert, log, shuffle } = require('../util');

const N = 10, COLORS = 14, LETTERS = 'ABCDEFGHIJKLMN';
const adj = (a, b) => { const ra = Math.floor(a / N), ca = a % N, rb = Math.floor(b / N), cb = b % N; return Math.abs(ra - rb) + Math.abs(ca - cb) === 1; };

function checkProof(board, paths) {
  const used = new Set();
  for (let col = 0; col < COLORS; col++) {
    const pieces = board.map((x, i) => x === col ? i : -1).filter(i => i >= 0);
    if (!pieces.length) continue;
    const p = (paths && paths[col]) || [];
    const L = LETTERS[col];
    if (!Array.isArray(p) || p.length < 6) return `Path ${L} must cover at least 6 squares`;
    const cells = p.map(Number);
    if (cells.some(i => !(i >= 0 && i < N * N))) return `Path ${L} leaves the board`;
    if (new Set(cells).size !== cells.length) return `Path ${L} crosses itself`;
    for (let k = 1; k < cells.length; k++) if (!adj(cells[k - 1], cells[k])) return `Path ${L} has a gap`;
    const a = cells[0], z = cells[cells.length - 1];
    if (pieces.length === 2) {
      if (!((a === pieces[0] && z === pieces[1]) || (a === pieces[1] && z === pieces[0]))) return `Path ${L} must join both ${L} pieces`;
    } else {
      if (a !== pieces[0] && z !== pieces[0]) return `Path ${L} must start at the ${L} piece`;
      const free = a === pieces[0] ? z : a;
      if (board[free] !== null) return `Path ${L} must end on an empty square where its partner could go`;
    }
    for (let k = 1; k < cells.length - 1; k++) if (board[cells[k]] !== null) return `Path ${L} passes through a piece`;
    for (const c of cells) { if (used.has(c)) return `Path ${L} shares a square with another path`; used.add(c); }
  }
  return null;
}

module.exports = {
  id: 'color-link', name: 'Color Link', season: 3, min: 2, max: 2,
  options: [
    { key: 'target', label: 'Points to win', default: 3, choices: [1, 2, 3].map(v => ({ value: v, label: String(v) })) },
    { key: 'timer', label: 'Placement timer', default: 90, choices: [{ value: 0, label: 'None' }, { value: 60, label: '60s' }, { value: 90, label: '90s' }, { value: 180, label: '180s' }] },
  ],
  setup({ names, options, now }) {
    const s = {
      names, wins: [0, 0], target: Number(options.target) || 3, timer: Number(options.timer) || 0, round: 0,
      over: false, result: '', log: [], lastProof: null,
    };
    startRound(s, shuffle([0, 1])[0], now);
    return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'chooseFirst') {
      assert(seat === s.chooser, 'The loser of the last round chooses');
      assert(a.type === 'chooseFirst', 'Choose who places first');
      startRound(s, Number(a.first) === 1 - seat ? 1 - seat : seat, now);
      return;
    }
    if (s.phase === 'place') {
      assert(seat === s.turn, 'Not your turn');
      if (a.type === 'impossible') {
        assert(!s.opening, 'Nothing to call yet');
        log(s, `${s.names[seat]} calls IMPOSSIBLE! ${s.names[s.lastPlacer]} must prove every link.`);
        return startProof(s, s.lastPlacer, seat, now);
      }
      assert(a.type === 'place', 'Place pieces');
      const items = (a.items || []).map(x => ({ i: Number(x.i), c: Number(x.c) }));
      const colorsLeft = s.remaining.filter(x => x > 0).length;
      const need = s.opening ? 1 : (colorsLeft >= 2 ? 2 : 1);
      assert(items.length === need, `Place ${need} piece${need > 1 ? 's' : ''}`);
      if (need === 2) assert(items[0].c !== items[1].c, 'The two pieces must be different colours');
      assert(new Set(items.map(x => x.i)).size === items.length, 'Use different squares');
      for (const { i, c } of items) {
        assert(i >= 0 && i < N * N && s.board[i] === null, 'Square is not empty');
        assert(c >= 0 && c < COLORS && s.remaining[c] > 0, `No ${LETTERS[c] || '?'} pieces left`);
      }
      items.forEach(({ i, c }) => { s.board[i] = c; s.remaining[c]--; });
      s.lastPlaced = items.map(x => x.i);
      s.lastPlacer = seat; s.opening = false;
      log(s, `${s.names[seat]} places ${items.map(x => LETTERS[x.c]).join(' & ')}.`);
      if (s.remaining.every(x => x === 0)) {
        log(s, `All pieces placed — ${s.names[seat]} must prove the board can be linked.`);
        return startProof(s, seat, null, now);
      }
      s.turn = 1 - seat;
      s.deadline = s.timer ? now + s.timer * 1000 : null;
      return;
    }
    if (s.phase === 'prove') {
      assert(seat === s.prover, 'Waiting for the proof');
      if (a.type === 'giveUp') return endProof(s, 'gave up', now);
      assert(a.type === 'proof', 'Submit paths');
      const err = checkProof(s.board, a.paths);
      s.lastProof = { paths: a.paths, err };
      if (err) return endProof(s, err, now);
      return endProof(s, null, now);
    }
    throw new Error('Not now');
  },
  tick(s, now) {
    if (!s.deadline || now < s.deadline || s.over) return false;
    if (s.phase === 'place') { log(s, `${s.names[s.turn]} failed to place in time.`); winRound(s, 1 - s.turn, now); return true; }
    if (s.phase === 'prove') { endProof(s, 'ran out of time', now); return true; }
    if (s.phase === 'chooseFirst') { startRound(s, s.chooser, now); return true; }
    if (s.phase === 'roundOver') { s.phase = 'chooseFirst'; s.deadline = now + 30000; return true; }
    return false;
  },
  view(s, seat) {
    return {
      n: N, letters: LETTERS, board: s.board, remaining: s.remaining, phase: s.phase, turn: s.turn, opening: s.opening,
      prover: s.prover, caller: s.caller, chooser: s.chooser, wins: s.wins, target: s.target, round: s.round,
      lastPlaced: s.lastPlaced, lastPlacer: s.lastPlacer, lastProof: s.lastProof, deadline: s.deadline,
      over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};

function startRound(s, first, now) {
  s.round++;
  s.board = Array(N * N).fill(null); s.remaining = Array(COLORS).fill(2);
  s.turn = first; s.opening = true; s.lastPlacer = null; s.lastPlaced = [];
  s.phase = 'place'; s.prover = null; s.caller = null; s.lastProof = null;
  s.deadline = s.timer ? now + s.timer * 1000 : null;
  log(s, `Round ${s.round}: ${s.names[first]} opens with one piece.`);
}
function startProof(s, prover, caller, now) {
  s.phase = 'prove'; s.prover = prover; s.caller = caller;
  s.deadline = now + 5 * 60000;
}
function endProof(s, err, now) {
  if (!err) { log(s, `${s.names[s.prover]}'s proof is sound!`); winRound(s, s.prover, now); }
  else { log(s, `Proof fails: ${err}.`); winRound(s, 1 - s.prover, now); }
}
function winRound(s, w, now) {
  s.wins[w]++;
  log(s, `${s.names[w]} wins round ${s.round} (${s.wins[0]}–${s.wins[1]}).`);
  if (s.wins[w] >= s.target) {
    s.over = true; s.phase = 'over'; s.deadline = null;
    s.result = `${s.names[w]} wins Color Link ${s.wins[w]}–${s.wins[1 - w]}!`;
    log(s, s.result);
    return;
  }
  s.chooser = 1 - w;
  s.phase = 'roundOver'; s.deadline = now + 7000;
}
