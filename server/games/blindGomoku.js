const { assert, log, shuffle } = require('../util');

const N = 13;
const COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'white'];
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

function lineLen(board, i, owner) {
  const r0 = Math.floor(i / N), c0 = i % N;
  let best = 0;
  for (const [dr, dc] of DIRS) {
    let len = 1;
    for (const sg of [1, -1]) {
      let r = r0 + dr * sg, c = c0 + dc * sg;
      while (r >= 0 && r < N && c >= 0 && c < N && board[r * N + c] && board[r * N + c].o === owner) { len++; r += dr * sg; c += dc * sg; }
    }
    best = Math.max(best, len);
  }
  return best;
}
function winningLine(board, i, owner) {
  const r0 = Math.floor(i / N), c0 = i % N;
  for (const [dr, dc] of DIRS) {
    const cells = [i];
    for (const sg of [1, -1]) {
      let r = r0 + dr * sg, c = c0 + dc * sg;
      while (r >= 0 && r < N && c >= 0 && c < N && board[r * N + c] && board[r * N + c].o === owner) { cells.push(r * N + c); r += dr * sg; c += dc * sg; }
    }
    if (cells.length >= 5) return cells;
  }
  return null;
}

/* Simple heuristic bot: scores each empty point by the lines it would make (attack) or block (defence). */
function patternScore(board, i, owner) {
  const r0 = Math.floor(i / N), c0 = i % N;
  let total = 0;
  for (const [dr, dc] of DIRS) {
    let len = 1, open = 0;
    for (const sg of [1, -1]) {
      let r = r0 + dr * sg, c = c0 + dc * sg;
      while (r >= 0 && r < N && c >= 0 && c < N && board[r * N + c] && board[r * N + c].o === owner) { len++; r += dr * sg; c += dc * sg; }
      if (r >= 0 && r < N && c >= 0 && c < N && !board[r * N + c]) open++;
    }
    if (len >= 5) total += 1e6;
    else if (len === 4) total += open === 2 ? 5e4 : open === 1 ? 6e3 : 0;
    else if (len === 3) total += open === 2 ? 3e3 : open === 1 ? 300 : 0;
    else if (len === 2) total += open === 2 ? 120 : open === 1 ? 20 : 0;
    else total += open * 2;
  }
  return total;
}
function botMove(board, bot, human) {
  let best = -1, bestScore = -1;
  for (let i = 0; i < N * N; i++) {
    if (board[i]) continue;
    const r = Math.floor(i / N), c = i % N;
    const center = 12 - Math.abs(r - 6) - Math.abs(c - 6);
    const sc = patternScore(board, i, bot) * 1.1 + patternScore(board, i, human) + center + Math.random() * 3;
    if (sc > bestScore) { bestScore = sc; best = i; }
  }
  return best;
}

function place(s, owner, i, color) {
  s.board[i] = { o: owner, c: color };
  s.moves[owner]++;
  s.last = i;
  const line = winningLine(s.board, i, owner);
  if (line) {
    s.over = true; s.winLine = line; s.winner = owner;
    s.result = `${s.labels[owner]} completes five in a row with ${s.moves[owner]} stones!`;
    log(s, s.result);
    return true;
  }
  if (s.board.every(Boolean)) { s.over = true; s.result = 'The board is full — no line, no score.'; log(s, s.result); return true; }
  return false;
}

module.exports = {
  id: 'blind-gomoku', name: 'Blind Gomoku', season: 1, min: 1, max: 2,
  options: [
    { key: 'showOwn', label: 'See your own stones', default: 'no', choices: [{ value: 'no', label: 'No (true blind)' }, { value: 'yes', label: 'Yes (easier)' }] },
  ],
  setup({ n, names, options }) {
    const vsBot = n === 1;
    const order = vsBot ? [0, 1] : shuffle([0, 1]);
    const labels = vsBot ? [names[0], 'The Dealer (bot)'] : [names[0], names[1]];
    return {
      vsBot, order, labels, board: Array(N * N).fill(null), turn: 0, moves: [0, 0], last: null,
      showOwn: options.showOwn === 'yes', over: false, result: '', winner: null, winLine: null, lastColor: 'red',
      log: [vsBot ? 'You move first against the Dealer bot. It answers in the colour you choose.' : `${labels[order[0]]} moves first.`],
    };
  },
  action(s, seat, a) {
    assert(a.type === 'place', 'Unknown action');
    const owner = seat;
    assert(s.order[s.turn] === owner, 'Not your turn');
    const i = Number(a.i);
    assert(i >= 0 && i < N * N, 'Bad point');
    assert(!s.board[i], 'That point is taken');
    const color = COLORS.includes(a.color) ? a.color : 'white';
    s.lastColor = color;
    if (place(s, owner, i, color)) return;
    if (s.vsBot) {
      const b = botMove(s.board, 1, 0);
      place(s, 1, b, color);
      return;
    }
    s.turn = 1 - s.turn;
  },
  view(s, seat) {
    const reveal = s.over;
    return {
      n: N, colors: COLORS, vsBot: s.vsBot, labels: s.labels, turnSeat: s.order[s.turn], myTurn: s.order[s.turn] === seat,
      board: s.board.map(x => x ? { c: x.c, mine: (reveal || (s.showOwn && x.o === seat)) ? x.o === seat : null, o: reveal ? x.o : null } : null),
      last: s.last, moves: s.moves, over: s.over, result: s.result, winLine: s.winLine, log: s.log.slice(-20), lastColor: s.lastColor,
    };
  },
};
