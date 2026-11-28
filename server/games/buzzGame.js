/* Shared engine for buzzer-race games (Hexagon, Equation Pyramid). */
const { assert, log, range } = require('../util');

function makeBuzzGame(cfg) {
  function startRound(s, now) {
    s.round++;
    s.board = cfg.generate(s);
    s.found = [];
    s.done = Array(s.n).fill(false);
    s.ready = Array(s.n).fill(false);
    s.buzz = null;
    if (cfg.memo) { s.phase = 'memo'; s.deadline = now + s.memoMs; }
    else { s.phase = 'play'; s.deadline = now + s.roundMs; }
    log(s, s.round > s.rounds ? `Tie-break board ${s.round - s.rounds}` : `Round ${s.round} of ${s.rounds}`);
  }
  function endRound(s, now, why) {
    s.phase = 'reveal'; s.buzz = null;
    s.deadline = now + 9000;
    log(s, `Round over (${why}). ${s.found.filter(f => f.ok).length} of ${s.board.solutions.length} answers found.`);
  }
  function finishOrNext(s, now) {
    if (s.round >= s.rounds) {
      const best = Math.max(...s.scores);
      const leaders = range(s.n).filter(i => s.scores[i] === best);
      if (leaders.length > 1 && s.n > 1 && s.round < s.rounds + 3) {
        log(s, 'Tie for first place — an extra board is played.');
        return startRound(s, now);
      }
      s.over = true; s.phase = 'over';
      s.result = leaders.length === 1 ? `${s.names[leaders[0]]} wins with ${best} point${best === 1 ? '' : 's'}!` : `Draw between ${leaders.map(i => s.names[i]).join(' & ')} (${best})`;
      log(s, s.result);
      return;
    }
    startRound(s, now);
  }
  function resolveTimeout(s, now) {
    const seat = s.buzz.seat;
    s.scores[seat]--;
    s.found.push({ seat, picks: [], label: '(no answer)', ok: false, reason: 'timeout' });
    log(s, `${s.names[seat]} ran out of time (−1).`);
    s.buzz = null;
    if (cfg.idleReset) s.deadline = now + s.idleMs;
  }

  return {
    id: cfg.id, name: cfg.name, season: cfg.season, min: 1, max: 16,
    options: cfg.options,
    setup({ n, names, options, now }) {
      const s = {
        n, names, round: 0, rounds: Number(options.rounds) || 5, scores: Array(n).fill(0),
        memoMs: (Number(options.memo) || 30) * 1000, roundMs: (Number(options.roundTime) || 180) * 1000,
        idleMs: 60000, answerMs: cfg.answerMs || 12000, log: [], over: false, result: '',
      };
      startRound(s, now);
      return s;
    },
    action(s, seat, a, now) {
      if (a.type === 'ready') {
        assert(s.phase === 'memo', 'Not memorising now');
        s.ready[seat] = true;
        if (s.ready.every(Boolean)) { s.phase = 'play'; s.deadline = now + (cfg.idleReset ? s.idleMs : s.roundMs); }
        return;
      }
      if (a.type === 'buzz') {
        assert(s.phase === 'play', 'You cannot buzz right now');
        assert(!s.done[seat], 'You declared you have no more answers this round');
        assert(!s.buzz, `${s.buzz && s.names[s.buzz.seat]} has the floor`);
        s.buzz = { seat, deadline: now + s.answerMs };
        return;
      }
      if (a.type === 'answer') {
        assert(s.buzz && s.buzz.seat === seat, 'Buzz first');
        const picks = (Array.isArray(a.picks) ? a.picks : []).map(Number);
        const res = cfg.check(s.board, picks);
        let entry = { seat, picks, label: res.label, ok: false, reason: '' };
        if (!res.ok) { entry.reason = res.reason || 'wrong'; s.scores[seat]--; }
        else if (s.found.some(f => f.ok && f.key === res.key)) { entry.reason = 'already found'; s.scores[seat]--; }
        else { entry.ok = true; entry.key = res.key; s.scores[seat]++; }
        s.found.push(entry);
        log(s, `${s.names[seat]}: ${res.label} — ${entry.ok ? 'correct (+1)' : entry.reason + ' (−1)'}`);
        s.buzz = null;
        if (cfg.idleReset) s.deadline = now + s.idleMs;
        if (s.found.filter(f => f.ok).length >= s.board.solutions.length) endRound(s, now, 'all answers found');
        else if (s.done.every(Boolean)) endRound(s, now, 'everyone is done');
        else if (!cfg.idleReset && now >= s.deadline) endRound(s, now, 'time up');
        return;
      }
      if (a.type === 'done') {
        assert(s.phase === 'play', 'Not now');
        assert(!(s.buzz && s.buzz.seat === seat), 'Answer first');
        s.done[seat] = true;
        if (s.done.every(Boolean) && !s.buzz) endRound(s, now, 'everyone is done');
        return;
      }
      throw new Error('Unknown action');
    },
    tick(s, now) {
      if (s.over) return false;
      if (s.buzz && now >= s.buzz.deadline) {
        resolveTimeout(s, now);
        if (s.done.every(Boolean)) endRound(s, now, 'everyone is done');
        return true;
      }
      if (now < s.deadline) return false;
      if (s.phase === 'memo') { s.phase = 'play'; s.deadline = now + (cfg.idleReset ? s.idleMs : s.roundMs); return true; }
      if (s.phase === 'play') {
        if (s.buzz) return false; // let the open answer window finish
        endRound(s, now, cfg.idleReset ? 'no buzz for 60 seconds' : 'time up');
        return true;
      }
      if (s.phase === 'reveal') { finishOrNext(s, now); return true; }
      return false;
    },
    view(s, seat) {
      return {
        phase: s.phase, round: s.round, rounds: s.rounds, scores: s.scores, buzz: s.buzz, done: s.done, ready: s.ready,
        deadline: s.deadline, found: s.found, board: cfg.view(s.board, s.phase), over: s.over, result: s.result,
        log: s.log.slice(-30), solutionCount: s.phase === 'reveal' || s.phase === 'over' ? s.board.solutions.length : null,
      };
    },
  };
}

module.exports = { makeBuzzGame };
