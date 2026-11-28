const { assert, log, shuffle } = require('../util');

const ADJ = [[1, 9], [0, 2, 4], [1, 14], [4, 10], [1, 3, 5, 7], [4, 13], [7, 11], [4, 6, 8], [7, 12], [0, 10, 21], [3, 9, 11, 18], [6, 10, 15], [8, 13, 17], [5, 12, 14, 20], [2, 13, 23], [11, 16], [15, 17, 19], [12, 16], [10, 19], [16, 18, 20, 22], [13, 19], [9, 22], [19, 21, 23], [14, 22]];
const MILLS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20], [21, 22, 23],
  [0, 9, 21], [3, 10, 18], [6, 11, 15], [1, 4, 7], [16, 19, 22], [8, 12, 17], [5, 13, 20], [2, 14, 23]];

const inMill = (b, p) => b[p] >= 0 && MILLS.some(m => m.includes(p) && m.every(q => b[q] === b[p]));
const count = (b, pl) => b.filter(x => x === pl).length;

function canMove(s, pl) {
  if (s.hand[pl] > 0) return s.board.includes(-1);
  const flying = count(s.board, pl) === 3;
  for (let p = 0; p < 24; p++) {
    if (s.board[p] !== pl) continue;
    if (flying && s.board.includes(-1)) return true;
    if (ADJ[p].some(q => s.board[q] === -1)) return true;
  }
  return false;
}

function finish(s, winner, why) {
  s.over = true; s.winner = winner;
  s.result = winner === null ? `Draw — ${why}` : `${s.names[s.seatOf[winner]]} wins — ${why}`;
  log(s, s.result);
}

function endTurn(s) {
  s.turn = 1 - s.turn;
  s.plies++;
  if (s.sinceMill >= 100) return finish(s, null, '100 moves without a mill');
  if (!canMove(s, s.turn)) finish(s, 1 - s.turn, `${s.names[s.seatOf[s.turn]]} has no legal move`);
}

module.exports = {
  id: 'nine-mens-morris', name: "Nine Men's Morris", season: 1, min: 2, max: 2,
  options: [],
  setup({ names }) {
    // colour 0 (red) moves first; seats are randomised
    const order = shuffle([0, 1]);
    return {
      names, seatOf: order, // seatOf[colour] = seat
      board: Array(24).fill(-1), hand: [9, 9], turn: 0, removing: false,
      sinceMill: 0, plies: 0, last: null, over: false, result: '', winner: null,
      log: [`${names[order[0]]} plays Red and moves first.`],
    };
  },
  action(s, seat, a) {
    const me = s.seatOf.indexOf(seat);
    assert(me === s.turn, 'Not your turn');
    const b = s.board, opp = 1 - me;
    const nm = s.names[seat];
    if (s.removing) {
      assert(a.type === 'remove', 'You formed a mill — remove an opponent piece');
      const p = a.p;
      assert(b[p] === opp, 'Pick an opponent piece');
      const removable = b.map((x, i) => i).filter(i => b[i] === opp && !inMill(b, i));
      assert(!inMill(b, p) || removable.length === 0, 'That piece is protected by a mill');
      b[p] = -1; s.removing = false; s.sinceMill = 0;
      s.last = { remove: p };
      log(s, `${nm} removes a piece.`);
      if (count(b, opp) + s.hand[opp] < 3) return finish(s, me, 'opponent reduced to two pieces');
      return endTurn(s);
    }
    let landed;
    if (a.type === 'place') {
      assert(s.hand[me] > 0, 'All your pieces are placed — move instead');
      assert(b[a.p] === -1, 'Point is occupied');
      b[a.p] = me; s.hand[me]--; landed = a.p; s.last = { to: a.p };
    } else if (a.type === 'move') {
      assert(s.hand[me] === 0, 'Place all nine pieces first');
      assert(b[a.from] === me, 'Select one of your pieces');
      assert(b[a.to] === -1, 'Destination is occupied');
      const flying = count(b, me) === 3;
      assert(flying || ADJ[a.from].includes(a.to), 'Move along a line to an adjacent point');
      b[a.from] = -1; b[a.to] = me; landed = a.to; s.last = { from: a.from, to: a.to };
    } else throw new Error('Unknown action');
    s.sinceMill++;
    if (inMill(b, landed) && MILLS.some(m => m.includes(landed) && m.every(q => b[q] === me))) {
      s.removing = true;
      log(s, `${nm} forms a mill!`);
      return;
    }
    endTurn(s);
  },
  view(s, seat) {
    const me = s.seatOf.indexOf(seat);
    return {
      board: s.board, hand: s.hand, turn: s.turn, turnSeat: s.seatOf[s.turn], removing: s.removing,
      seatOf: s.seatOf, myColor: me, flying: [0, 1].map(c => s.hand[c] === 0 && count(s.board, c) === 3),
      onBoard: [0, 1].map(c => count(s.board, c)), last: s.last, over: s.over, result: s.result, log: s.log.slice(-30),
      protected: s.board.map((x, i) => inMill(s.board, i)),
    };
  },
};
