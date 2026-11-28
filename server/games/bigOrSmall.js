const { assert, log, shuffle, range, pick } = require('../util');

const ROUNDS = 18;
module.exports = {
  id: 'big-or-small', name: 'Big or Small', season: 2, min: 2, max: 2,
  options: [
    { key: 'equal', label: 'EQUAL bets', default: 'off', choices: [{ value: 'off', label: 'Off' }, { value: 'on', label: 'On (pays 2×)' }] },
    { key: 'timer', label: 'Decision timer', default: 45, choices: [{ value: 0, label: 'None' }, { value: 30, label: '30s' }, { value: 45, label: '45s' }, { value: 90, label: '90s' }] },
  ],
  setup({ names, options, now }) {
    const first = shuffle([0, 1])[0];
    const s = {
      names, first, chips: [10, 10], hands: [range(11), range(11)], dealer: [shuffle(range(9).map(i => i + 1)), shuffle(range(9).map(i => i + 1))],
      round: 0, phase: 'duel', equal: options.equal === 'on', timer: Number(options.timer) || 0, history: [],
      over: false, result: '', log: [`${names[first]} duels first.`],
    };
    startRound(s, now);
    return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'duel') {
      assert(seat === s.duelist, 'Waiting for the duelist');
      const c = Number(a.card);
      assert(a.type === 'card' && s.hands[seat].includes(c), 'Play one of your remaining cards');
      playCard(s, c, now);
      return;
    }
    if (s.phase === 'bet') {
      assert(seat === s.bettor, 'Waiting for the bettor');
      assert(a.type === 'bet', 'Place a bet');
      const opts = s.equal ? ['big', 'small', 'equal'] : ['big', 'small'];
      assert(opts.includes(a.call), 'Choose BIG or SMALL' + (s.equal ? ' or EQUAL' : ''));
      const stake = Number(a.stake);
      assert(Number.isInteger(stake) && stake >= 1 && stake <= s.chips[seat], `Stake 1–${s.chips[seat]} chips`);
      resolve(s, a.call, stake, now);
      return;
    }
    throw new Error('Not now');
  },
  tick(s, now) {
    if (!s.deadline || now < s.deadline || s.over) return false;
    if (s.phase === 'duel') { playCard(s, pick(s.hands[s.duelist]), now, true); return true; }
    if (s.phase === 'bet') { resolve(s, null, 1, now); return true; }
    return false;
  },
  view(s, seat) {
    return {
      round: s.round, rounds: ROUNDS, phase: s.phase, duelist: s.duelist, bettor: s.bettor, dealerCard: s.dealerCard,
      chips: s.chips, myHand: seat >= 0 ? s.hands[seat] : null, handsLeft: s.hands.map(h => h.length),
      oppHand: seat >= 0 ? s.hands[1 - seat] : null, dealerLeft: s.dealer.map(d => [...d].sort((a, b) => a - b)),
      played: s.phase === 'bet' && seat === s.duelist ? s.hidden : null, equal: s.equal, deadline: s.deadline,
      history: s.history.slice(-18), over: s.over, result: s.result, log: s.log.slice(-30),
    };
  },
};

function startRound(s, now) {
  s.round++;
  s.duelist = (s.first + s.round - 1) % 2;
  s.bettor = 1 - s.duelist;
  s.dealerCard = s.dealer[s.duelist].shift();
  s.phase = 'duel'; s.hidden = null;
  s.deadline = s.timer ? now + s.timer * 1000 : null;
}
function playCard(s, c, now, timeout) {
  s.hands[s.duelist] = s.hands[s.duelist].filter(x => x !== c);
  s.hidden = c; s.phase = 'bet';
  if (timeout) log(s, `${s.names[s.duelist]} ran out of time — a random card was played.`);
  s.deadline = s.timer ? now + s.timer * 1000 : null;
}
function resolve(s, call, stake, now) {
  const d = s.dealerCard, h = s.hidden, b = s.bettor, du = s.duelist;
  const truth = h > d ? 'big' : h < d ? 'small' : 'equal';
  let betDelta = 0;
  if (call === null) { betDelta = -1; }
  else if (call === 'equal') betDelta = truth === 'equal' ? 2 * stake : -stake;
  else if (truth === 'equal') betDelta = 0;
  else betDelta = call === truth ? stake : -stake;
  const duelGain = h > d ? h - d : 0;
  s.chips[b] = Math.max(0, s.chips[b] + betDelta);
  s.chips[du] += duelGain;
  s.history.push({ round: s.round, duelist: du, dealer: d, card: h, call, stake, betDelta, duelGain });
  log(s, `Round ${s.round}: dealer ${d}, ${s.names[du]} played ${h}. ${s.names[b]} ${call ? `bet ${stake} on ${call.toUpperCase()}` : 'timed out (−1)'} → ${betDelta >= 0 ? '+' : ''}${betDelta}.${duelGain ? ` ${s.names[du]} gains ${duelGain}.` : ''}`);
  const zero = [0, 1].filter(i => s.chips[i] <= 0);
  if (zero.length) return finish(s, zero.length === 2 ? null : 1 - zero[0], 'chips ran out');
  if (s.round >= ROUNDS) {
    if (s.chips[0] === s.chips[1]) return finish(s, null, 'equal chips after 18 rounds');
    return finish(s, s.chips[0] > s.chips[1] ? 0 : 1, 'more chips after 18 rounds');
  }
  startRound(s, now);
}
function finish(s, w, why) {
  s.over = true; s.phase = 'over'; s.deadline = null;
  s.result = w === null ? `Draw — ${why}` : `${s.names[w]} wins — ${why} (${s.chips[0]} : ${s.chips[1]})`;
  log(s, s.result);
}
