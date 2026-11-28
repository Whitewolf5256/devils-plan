const { assert, log, shuffle, pick } = require('../util');

const W = 5, H = 6;
const CARDS = ['mouse', 'monkey', 'giraffe', 'elephant', 'horse'];
const CARD_INFO = {
  mouse: 'One square orthogonally',
  monkey: 'One square in any direction',
  giraffe: 'Exactly two squares orthogonally (middle must be empty)',
  elephant: 'Any distance diagonally, stopping before the first piece',
  horse: 'L-shape like a knight — can jump',
};
const inB = (r, c) => r >= 0 && r < H && c >= 0 && c < W;

function pieceAt(s, r, c) { return s.pieces.find(p => p.alive && p.r === r && p.c === c); }
function targets(s, p, card) {
  const out = [];
  const tryAdd = (r, c) => { if (!inB(r, c)) return; const q = pieceAt(s, r, c); if (q && q.owner === p.owner) return; out.push([r, c]); };
  if (card === 'mouse') [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => tryAdd(p.r + dr, p.c + dc));
  if (card === 'monkey') for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) tryAdd(p.r + dr, p.c + dc);
  if (card === 'giraffe') [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => { if (inB(p.r + dr, p.c + dc) && !pieceAt(s, p.r + dr, p.c + dc)) tryAdd(p.r + 2 * dr, p.c + 2 * dc); });
  if (card === 'horse') [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(([dr, dc]) => tryAdd(p.r + dr, p.c + dc));
  if (card === 'elephant') [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dr, dc]) => {
    let r = p.r + dr, c = p.c + dc;
    while (inB(r, c) && !pieceAt(s, r, c)) { out.push([r, c]); r += dr; c += dc; }
  });
  return out;
}
function legal(s, owner) {
  const card = s.stack[owner][s.ptr[owner]];
  const m = [];
  s.pieces.forEach((p, i) => { if (p.alive && p.owner === owner) targets(s, p, card).forEach(([r, c]) => m.push({ pi: i, r, c })); });
  return m;
}

module.exports = {
  id: 'card-janggi', name: 'Card Janggi', season: 3, min: 2, max: 2,
  options: [
    { key: 'timer', label: 'Decision timer', default: 60, choices: [{ value: 0, label: 'None' }, { value: 30, label: '30s' }, { value: 60, label: '60s' }, { value: 120, label: '120s' }] },
  ],
  setup({ names, options, now }) {
    const a = shuffle([0, 1])[0];
    const s = {
      names, firstMovers: [a, 1 - a, a], round: 0, wins: [0, 0], timer: Number(options.timer) || 0,
      over: false, result: '', log: [], roundResults: [], cardInfo: CARD_INFO,
    };
    startRound(s, now);
    return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'arrange') {
      assert(a.type === 'arrange', 'Arrange your cards');
      assert(s.arranging.includes(seat), 'Your order is locked');
      const order = (a.order || []).map(String);
      const need = s.firstArr[seat] && seat !== s.first ? 4 : 5;
      assert(order.length === need && new Set(order).size === need && order.every(c => CARDS.includes(c)), `Order ${need} different cards`);
      s.stack[seat] = order; s.ptr[seat] = 0; s.firstArr[seat] = false;
      s.arranging = s.arranging.filter(x => x !== seat);
      if (!s.arranging.length) { s.phase = 'play'; beginTurn(s, now); }
      return;
    }
    assert(s.phase === 'play', 'Not now');
    assert(seat === s.turn, 'Not your turn');
    assert(a.type === 'move', 'Move a piece');
    const mv = legal(s, seat).find(m => m.pi === Number(a.pi) && m.r === Number(a.r) && m.c === Number(a.c));
    assert(mv, 'That piece cannot move there with this card');
    doMove(s, seat, mv, now);
  },
  tick(s, now) {
    if (!s.deadline || now < s.deadline || s.over) return false;
    if (s.phase === 'arrange') {
      s.arranging.forEach(seat => {
        const need = s.firstArr[seat] && seat !== s.first ? 4 : 5;
        s.stack[seat] = shuffle([...CARDS]).slice(0, need); s.ptr[seat] = 0; s.firstArr[seat] = false;
        log(s, `${s.names[seat]}'s cards were arranged randomly.`);
      });
      s.arranging = []; s.phase = 'play'; beginTurn(s, now); return true;
    }
    if (s.phase === 'play') {
      const m = legal(s, s.turn);
      if (m.length) { log(s, `${s.names[s.turn]} ran out of time — random move.`); doMove(s, s.turn, pick(m), now); }
      return true;
    }
    if (s.phase === 'roundOver') { startRound(s, now); return true; }
    return false;
  },
  view(s, seat) {
    const opp = 1 - seat;
    return {
      W, H, round: s.round, wins: s.wins, phase: s.phase, first: s.first, turn: s.turn, pieces: s.pieces, cards: CARDS, cardInfo: CARD_INFO,
      myStack: seat >= 0 ? s.stack[seat] : null, myPtr: seat >= 0 ? s.ptr[seat] : null,
      revealed: [0, 1].map(i => s.phase === 'play' || s.phase === 'roundOver' ? s.stack[i][s.ptr[i]] || null : null),
      remaining: [0, 1].map(i => s.stack[i] ? s.stack[i].length - s.ptr[i] : 0),
      arranging: s.arranging, needCount: seat >= 0 ? (s.firstArr[seat] && seat !== s.first ? 4 : 5) : 5,
      moves: s.phase === 'play' && seat === s.turn ? legal(s, seat) : [], last: s.last, played: s.played,
      deadline: s.deadline, roundResults: s.roundResults, homes: s.homes, over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};

function startRound(s, now) {
  s.round++;
  s.first = s.firstMovers[s.round - 1];
  s.pieces = [];
  // player 0 at the bottom (row 5), player 1 at the top (row 0)
  for (const owner of [0, 1]) {
    const back = owner === 0 ? H - 1 : 0, front = owner === 0 ? H - 2 : 1;
    s.pieces.push({ owner, big: true, r: back, c: 2, alive: true });
    [1, 2, 3].forEach(c => s.pieces.push({ owner, big: false, r: front, c, alive: true }));
  }
  s.homes = [[H - 1, 2], [0, 2]];
  s.stack = [null, null]; s.ptr = [0, 0]; s.firstArr = [true, true];
  s.arranging = [0, 1]; s.phase = 'arrange'; s.turn = s.first; s.played = 0; s.last = null;
  s.deadline = s.timer ? now + s.timer * 1500 : null;
  log(s, `Round ${s.round}: ${s.names[s.first]} moves first. Arrange your cards in secret.`);
}
function beginTurn(s, now) {
  // skip turns where the revealed card has no legal move
  for (let guard = 0; guard < 4; guard++) {
    if (legal(s, s.turn).length) { s.deadline = s.timer ? now + s.timer * 1000 : null; return; }
    log(s, `${s.names[s.turn]} cannot use ${s.stack[s.turn][s.ptr[s.turn]]} — card skipped.`);
    if (advanceCard(s, s.turn, now)) { if (s.phase === 'arrange') s.turn = 1 - s.turn; return; }
    s.turn = 1 - s.turn;
  }
  s.deadline = s.timer ? now + s.timer * 1000 : null;
}
function advanceCard(s, seat, now) {
  s.ptr[seat]++; s.played++;
  if (s.played >= 60) { endRound(s, null, '60 cards played', now); return true; }
  if (s.ptr[seat] >= s.stack[seat].length) {
    s.arranging = [seat]; s.phase = 'arrange';
    s.deadline = s.timer ? now + s.timer * 1000 : null;
    s.pendingTurn = 1 - seat;
    log(s, `${s.names[seat]} has played every card and re-arranges all five.`);
    return true;
  }
  return false;
}
function doMove(s, seat, mv, now) {
  const p = s.pieces[mv.pi];
  const card = s.stack[seat][s.ptr[seat]];
  const victim = pieceAt(s, mv.r, mv.c);
  s.last = { from: [p.r, p.c], to: [mv.r, mv.c], card, seat };
  if (victim) victim.alive = false;
  p.r = mv.r; p.c = mv.c;
  log(s, `${s.names[seat]} plays ${card}${victim ? ` and captures a ${victim.big ? 'GREAT' : 'small'} piece` : ''}.`);
  const opp = 1 - seat;
  if (victim && victim.big) return endRound(s, seat, 'captured the great piece', now);
  if (p.big && mv.r === s.homes[opp][0] && mv.c === s.homes[opp][1]) return endRound(s, seat, "reached the enemy great piece's square", now);
  if (advanceCard(s, seat, now)) {
    if (s.phase === 'arrange') { s.turn = opp; }
    return;
  }
  s.turn = opp;
  beginTurn(s, now);
}
function endRound(s, w, why, now) {
  if (w !== null) s.wins[w]++;
  s.roundResults.push({ round: s.round, winner: w, why });
  log(s, w === null ? `Round ${s.round} is a draw (${why}).` : `${s.names[w]} wins round ${s.round} — ${why}!`);
  const decided = s.wins[0] >= 2 || s.wins[1] >= 2 || s.round >= 3;
  if (decided) {
    s.over = true; s.phase = 'over'; s.deadline = null;
    s.result = s.wins[0] === s.wins[1] ? `Match drawn ${s.wins[0]}–${s.wins[1]}` : `${s.names[s.wins[0] > s.wins[1] ? 0 : 1]} wins the match ${Math.max(...s.wins)}–${Math.min(...s.wins)}!`;
    log(s, s.result);
    return;
  }
  s.phase = 'roundOver'; s.deadline = now + 6000;
}
