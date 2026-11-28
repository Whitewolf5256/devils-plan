const { assert, log, shuffle } = require('../util');

const N = 15;
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

/* Count lines of EXACTLY five for a colour that pass through any of the given cells */
function fives(board, color, cells) {
  const found = new Set();
  for (const i of cells) {
    const r0 = Math.floor(i / N), c0 = i % N;
    if (board[i] !== color) continue;
    for (const [dr, dc] of DIRS) {
      let r = r0, c = c0;
      while (r - dr >= 0 && r - dr < N && c - dc >= 0 && c - dc < N && board[(r - dr) * N + (c - dc)] === color) { r -= dr; c -= dc; }
      const line = [];
      while (r >= 0 && r < N && c >= 0 && c < N && board[r * N + c] === color) { line.push(r * N + c); r += dr; c += dc; }
      if (line.length === 5) found.add(line.join(','));
    }
  }
  return [...found].map(k => k.split(',').map(Number));
}

module.exports = {
  id: 'point-omok', name: 'Point Omok', season: 3, min: 2, max: 2,
  options: [
    { key: 'timer', label: 'Decision timer', default: 90, choices: [{ value: 0, label: 'None' }, { value: 60, label: '60s' }, { value: 90, label: '90s (show)' }] },
  ],
  setup({ names, options, now }) {
    const black = shuffle([0, 1])[0];
    const s = {
      names, color: { [black]: 'B', [1 - black]: 'W' }, board: Array(N * N).fill(null), round: 0, selector: black,
      bank: [0, 0], spots: null, bids: [null, null], phase: 'select', timer: Number(options.timer) || 0, deadline: null,
      lastRound: null, winLines: null, over: false, result: '', log: [`${names[black]} plays Black and selects first.`],
    };
    startRound(s, now, true);
    return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'select') {
      assert(seat === s.selector, 'The selector is choosing spots');
      const spots = (a.spots || []).map(Number);
      const err = validSpots(s.board, spots);
      assert(!err, err);
      s.spots = spots.sort((x, y) => x - y);
      s.phase = 'bid';
      s.deadline = s.timer ? now + s.timer * 1000 : null;
      log(s, `${s.names[seat]} marks three spots.`);
      return;
    }
    if (s.phase === 'bid') {
      assert(s.bids[seat] === null, 'Your bids are locked');
      const b = (a.bids || []).map(Number);
      assert(b.length === 3 && b.every(x => Number.isInteger(x) && x >= 1), 'Bid at least 1 whole point on each spot');
      const total = b.reduce((t, x) => t + x, 0);
      assert(total <= s.bank[seat], `You only have ${s.bank[seat]} points`);
      s.bids[seat] = b;
      if (s.bids[0] && s.bids[1]) resolve(s, now);
      return;
    }
    throw new Error('Not now');
  },
  tick(s, now) {
    if (!s.deadline || now < s.deadline || s.over) return false;
    if (s.phase === 'select') {
      // random valid spots
      for (let t = 0; t < 2000; t++) {
        const i = Math.floor(Math.random() * N * N), [dr, dc] = DIRS[Math.floor(Math.random() * 4)];
        const r = Math.floor(i / N), c = i % N, sp = [0, 1, 2].map(k => (r + dr * k) * N + (c + dc * k));
        if (!validSpots(s.board, sp, true)) { s.spots = sp.sort((x, y) => x - y); break; }
      }
      log(s, `${s.names[s.selector]} ran out of time — spots chosen at random.`);
      s.phase = 'bid'; s.deadline = s.timer ? now + s.timer * 1000 : null;
      return true;
    }
    if (s.phase === 'bid') {
      [0, 1].forEach(i => { if (!s.bids[i]) { s.bids[i] = s.bank[i] >= 3 ? [1, 1, 1] : [0, 0, 0]; log(s, `${s.names[i]} ran out of time — 1 point on each spot.`); } });
      resolve(s, now); return true;
    }
    if (s.phase === 'result') { startRound(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return {
      n: N, board: s.board, color: s.color, round: s.round, selector: s.selector, spots: s.spots, phase: s.phase,
      myBank: seat >= 0 ? s.bank[seat] : null, myBids: seat >= 0 ? s.bids[seat] : null, bidDone: s.bids.map(Boolean),
      lastRound: s.lastRound ? {
        round: s.lastRound.round, spots: s.lastRound.spots, owner: s.lastRound.owner,
        bids: [0, 1].map(i => (i === seat || s.over) ? s.lastRound.bids[i] : null),
        carried: [0, 1].map(i => (i === seat || s.over) ? s.lastRound.carried[i] : null),
      } : null, deadline: s.deadline, winLines: s.winLines, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};

function validSpots(board, spots, silent) {
  if (spots.length !== 3 || new Set(spots).size !== 3 || spots.some(i => !(i >= 0 && i < N * N))) return 'Mark three different points';
  if (spots.some(i => board[i])) return 'All three points must be empty';
  const pts = [...spots].sort((a, b) => a - b).map(i => [Math.floor(i / N), i % N]);
  const dr = pts[1][0] - pts[0][0], dc = pts[1][1] - pts[0][1];
  const ok = Math.max(Math.abs(dr), Math.abs(dc)) === 1 && pts[2][0] - pts[1][0] === dr && pts[2][1] - pts[1][1] === dc;
  return ok ? null : 'The three points must be consecutive in one line (row, column or diagonal)';
}
function startRound(s, now, first) {
  s.round++;
  if (!first) s.selector = 1 - s.selector;
  s.bank = s.bank.map(b => b + 10);
  s.spots = null; s.bids = [null, null];
  s.phase = 'select';
  s.deadline = s.timer ? now + s.timer * 1000 : null;
  if (!s.board.some(x => !x) || s.round > 75) { s.over = true; s.phase = 'over'; s.result = 'Draw — the board is exhausted.'; }
}
function resolve(s, now) {
  const owner = s.spots.map((sp, k) => {
    const a = s.bids[0][k], b = s.bids[1][k];
    if (a === b) return 1 - s.selector;
    return a > b ? 0 : 1;
  });
  s.spots.forEach((sp, k) => s.board[sp] = s.color[owner[k]]);
  const spent = [0, 1].map(i => s.bids[i].reduce((t, x) => t + x, 0));
  const before = [...s.bank];
  s.bank = s.bank.map((b, i) => Math.floor((b - spent[i]) / 2));
  s.lastRound = { round: s.round, spots: s.spots, bids: s.bids, owner, carried: [...s.bank], before };
  log(s, `Round ${s.round}: stones placed ${owner.map(o => s.color[o] === 'B' ? '●' : '○').join(' ')}.`);
  const lines = [0, 1].map(i => fives(s.board, s.color[i], s.spots));
  if (lines[0].length || lines[1].length) {
    if (lines[0].length !== lines[1].length) {
      const w = lines[0].length > lines[1].length ? 0 : 1;
      s.winLines = lines[w];
      s.over = true; s.phase = 'over'; s.deadline = null;
      s.result = `${s.names[w]} completes five in a row and wins!`;
      log(s, s.result);
      return;
    }
    log(s, 'Both players completed the same number of lines — play continues.');
  }
  s.phase = 'result';
  s.deadline = now + 5000;
}
