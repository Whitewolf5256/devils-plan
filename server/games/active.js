/* For local pass-and-play: which seats currently need to act, and whether the game hides information
   (in which case the device shows a "pass to <player>" curtain between seats). */
const range = n => Array.from({ length: n }, (_, i) => i);
const nSeats = s => s.n || (s.names ? s.names.length : 2);
const buzz = s => s.phase === 'memo' ? range(s.n).filter(i => !s.ready[i]) : s.phase === 'play' ? (s.buzz ? [s.buzz.seat] : range(s.n).filter(i => !s.done[i])) : [];

module.exports = {
  'nine-mens-morris': { active: s => [s.seatOf[s.turn]] },
  'hexagon': { active: buzz },
  'equation-pyramid': { active: buzz },
  'blind-gomoku': { secret: true, active: s => [s.vsBot ? 0 : s.order[s.turn]] },
  'secret-number': { secret: true, active: s => s.phase === 'contact' ? range(s.n).filter(i => !s.done[i]) : range(s.n).filter(i => !s.submitted[i]) },
  'wall-go': { active: s => [s.phase === 'place' ? s.placeQueue[0] : s.order[s.turnIdx]] },
  'wall-go-2': { active: s => [s.phase === 'place' ? s.placeQueue[0] : s.order[s.turnIdx]] },
  'bagh-chal': { active: s => [s.turn === 'T' ? s.tiger : s.goat] },
  'big-or-small': { secret: true, active: s => s.phase === 'duel' ? [s.duelist] : s.phase === 'bet' ? [s.bettor] : [] },
  'question-and-truth': { secret: true, active: s => s.phase === 'setup' ? [0, 1].filter(i => !s.rows[i]) : s.phase === 'bid' ? [0, 1].filter(i => s.bids[i] === null) : s.phase === 'act' ? [s.winner] : [] },
  'sniper-holdem': { secret: true, active: s => (s.phase === 'bet' || s.phase === 'snipe') && s.hand ? [s.hand.toAct] : s.phase === 'between' ? range(s.n).filter(i => s.status[i] === 'in' && s.chips[i] > 0 && !s.ready[i]) : [] },
  'remove-one': { secret: true, active: s => s.phase === 'place' ? s.active.filter(i => !s.placed[i]) : s.phase === 'choose' ? s.active.filter(i => s.kept[i] === null) : [] },
  'triple-dice': { secret: true, active: s => s.phase === 'predict' ? range(s.n).filter(i => !s.pred[i]) : s.phase === 'commit' ? [s.order[s.turn]] : [] },
  'point-omok': { secret: true, active: s => s.phase === 'select' ? [s.selector] : s.phase === 'bid' ? [0, 1].filter(i => !s.bids[i]) : [] },
  'card-janggi': { secret: true, active: s => s.phase === 'arrange' ? s.arranging : s.phase === 'play' ? [s.turn] : [] },
  'color-link': { active: s => s.phase === 'place' ? [s.turn] : s.phase === 'prove' ? [s.prover] : s.phase === 'chooseFirst' ? [s.chooser] : [] },
  'memory-poker': { secret: true, active: s => s.phase === 'memo' ? range(s.n).filter(i => !s.ready[i]) : s.phase === 'pick' ? range(s.n).filter(i => !s.picks[i]) : [] },
};
module.exports._nSeats = nSeats;
