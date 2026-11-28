const { assert, log, shuffle } = require('../util');

/* 5x5 points; diagonals exist on points where (r+c) is even */
const ADJ = [];
for (let i = 0; i < 25; i++) {
  const r = Math.floor(i / 5), c = i % 5, out = [];
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  if ((r + c) % 2 === 0) dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
  for (const [dr, dc] of dirs) {
    const r2 = r + dr, c2 = c + dc;
    if (r2 >= 0 && r2 < 5 && c2 >= 0 && c2 < 5) out.push({ to: r2 * 5 + c2, dr, dc });
  }
  ADJ.push(out);
}
function tigerMoves(b) {
  const m = [];
  for (let i = 0; i < 25; i++) {
    if (b[i] !== 'T') continue;
    for (const { to, dr, dc } of ADJ[i]) {
      if (!b[to]) m.push({ from: i, to });
      else if (b[to] === 'G') {
        const r = Math.floor(to / 5) + dr, c = (to % 5) + dc;
        if (r >= 0 && r < 5 && c >= 0 && c < 5 && !b[r * 5 + c]) m.push({ from: i, to: r * 5 + c, cap: to });
      }
    }
  }
  return m;
}
function goatMoves(b, toPlace) {
  const m = [];
  if (toPlace > 0) { for (let i = 0; i < 25; i++) if (!b[i]) m.push({ to: i }); return m; }
  for (let i = 0; i < 25; i++) if (b[i] === 'G') for (const { to } of ADJ[i]) if (!b[to]) m.push({ from: i, to });
  return m;
}

module.exports = {
  id: 'bagh-chal', name: 'Bagh-Chal', season: 2, min: 2, max: 2,
  options: [
    { key: 'tiger', label: 'Tigers', default: 'random', choices: [{ value: 'random', label: 'Random' }, { value: '0', label: 'Seat 1 plays tigers' }, { value: '1', label: 'Seat 2 plays tigers' }] },
  ],
  setup({ names, options }) {
    const tiger = options.tiger === 'random' ? shuffle([0, 1])[0] : Number(options.tiger);
    const b = Array(25).fill(null);
    [0, 4, 20, 24].forEach(i => b[i] = 'T');
    return {
      names, tiger, goat: 1 - tiger, board: b, toPlace: 20, captured: 0, turn: 'G', plies: 0, last: null,
      over: false, result: '', log: [`${names[tiger]} commands the tigers; ${names[1 - tiger]} herds the goats. Goats move first.`],
    };
  },
  action(s, seat, a) {
    const side = seat === s.tiger ? 'T' : 'G';
    assert(side === s.turn, 'Not your turn');
    const b = s.board;
    if (side === 'G') {
      const mv = goatMoves(b, s.toPlace).find(m => m.to === Number(a.to) && (s.toPlace > 0 || m.from === Number(a.from)));
      assert(mv, s.toPlace > 0 ? 'Place a goat on an empty point' : 'Move a goat along a line to an adjacent empty point');
      if (s.toPlace > 0) { b[mv.to] = 'G'; s.toPlace--; } else { b[mv.from] = null; b[mv.to] = 'G'; }
      s.last = mv;
    } else {
      const mv = tigerMoves(b).find(m => m.from === Number(a.from) && m.to === Number(a.to));
      assert(mv, 'Illegal tiger move');
      b[mv.from] = null; b[mv.to] = 'T';
      if (mv.cap !== undefined) { b[mv.cap] = null; s.captured++; log(s, `A tiger captures a goat! (${s.captured}/5)`); }
      s.last = mv;
    }
    s.plies++;
    const end = (w, why) => { s.over = true; s.result = `${s.names[w]} wins — ${why}`; log(s, s.result); };
    if (s.captured >= 5) return end(s.tiger, 'five goats captured');
    s.turn = s.turn === 'G' ? 'T' : 'G';
    if (s.turn === 'T' && !tigerMoves(b).length) return end(s.goat, 'all tigers are trapped');
    if (s.turn === 'G' && !goatMoves(b, s.toPlace).length) return end(s.tiger, 'goats cannot move');
    if (s.plies >= 300) { s.over = true; s.result = 'Draw — 300 moves played'; log(s, s.result); }
  },
  view(s, seat) {
    const side = seat === s.tiger ? 'T' : seat === s.goat ? 'G' : null;
    return {
      board: s.board, toPlace: s.toPlace, captured: s.captured, turn: s.turn, mySide: side, tiger: s.tiger, goat: s.goat,
      moves: side === s.turn && !s.over ? (side === 'T' ? tigerMoves(s.board) : goatMoves(s.board, s.toPlace)) : [],
      last: s.last, over: s.over, result: s.result, log: s.log.slice(-20),
    };
  },
};
