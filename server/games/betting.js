/* Shared no-side-pot betting round (check / bet / call / raise / fold).
   Nobody may commit more than the shortest stack among players in the hand (h.cap). */
const { assert, log } = require('../util');

function seatsFrom(n, first, pred) {
  const out = [];
  for (let k = 0; k < n; k++) { const i = (first + k) % n; if (pred(i)) out.push(i); }
  return out;
}
/* h: { committed[], folded[], dealt[], pot, bet, cap, first, need[], toAct } ; chips[] is mutated */
function startBetting(n, h) {
  h.need = seatsFrom(n, h.first, i => h.dealt[i] && !h.folded[i] && h.capOk !== false);
  h.toAct = h.need[0];
}
function betAction(s, chips, h, seat, a, names) {
  const pay = target => { const d = target - h.committed[seat]; chips[seat] -= d; h.committed[seat] = target; h.pot += d; };
  const nm = names[seat];
  if (a.type === 'fold') { h.folded[seat] = true; log(s, `${nm} folds.`); }
  else if (a.type === 'check') { assert(h.committed[seat] === h.bet, 'You must call, raise or fold'); log(s, `${nm} checks.`); }
  else if (a.type === 'call') { assert(h.committed[seat] < h.bet, 'Nothing to call — check'); pay(h.bet); log(s, `${nm} calls.`); }
  else if (a.type === 'raise') {
    const to = Number(a.to);
    assert(h.bet < h.cap, 'Betting is capped by the shortest stack');
    assert(Number.isInteger(to) && to > h.bet && to <= h.cap, `Raise to between ${h.bet + 1} and ${h.cap} total`);
    pay(to); h.bet = to;
    h.need = seatsFrom(chips.length, seat, i => h.dealt[i] && !h.folded[i] && i !== seat);
    log(s, `${nm} raises to ${to}.`);
  } else throw new Error('Unknown action');
  h.need = h.need.filter(i => i !== seat && !h.folded[i]);
  h.toAct = h.need[0];
  const alive = h.dealt.map((d, i) => d && !h.folded[i] ? i : -1).filter(i => i >= 0);
  return { done: !h.need.length || alive.length <= 1, alive };
}
function splitPot(chips, h, winners, n) {
  const ordered = seatsFrom(n, h.first, i => winners.includes(i));
  const each = Math.floor(h.pot / ordered.length);
  let rem = h.pot - each * ordered.length;
  const got = {};
  ordered.forEach(i => { const x = each + (rem-- > 0 ? 1 : 0); chips[i] += x; got[i] = x; });
  return got;
}
module.exports = { seatsFrom, startBetting, betAction, splitPot };
