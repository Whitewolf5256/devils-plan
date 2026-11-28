/* Shared engine for "everyone solves the same puzzle" games.
   cfg.generate(s, round) -> { pub, memo?, secret }   pub = shown while solving, memo = shown only during the memorise phase
   cfg.check(puzzle, answer, s, seat) -> { ok, msg }   puzzle = { pub, memo, secret }
   Scoring: finishing time + penalties per round; fastest total wins. A round not solved counts as the full limit + 60s. */
const { assert, log, range } = require('../util');

function makeRace(cfg) {
  const penaltyMs = (cfg.penalty ?? 20) * 1000;
  function startRound(s, now) {
    s.round++;
    s.puzzle = cfg.generate(s, s.round);
    s.solved = Array(s.n).fill(null); s.pen = Array(s.n).fill(0); s.lock = Array(s.n).fill(0); s.tries = Array(s.n).fill(0);
    s.ready = Array(s.n).fill(false); s.gaveUp = Array(s.n).fill(false); s.feedback = Array(s.n).fill(null);
    if (s.puzzle.memo) { s.phase = 'memo'; s.deadline = now + s.memoMs; }
    else { s.phase = 'play'; s.start = now; s.deadline = now + s.limitMs; }
    log(s, `${cfg.roundName || 'Round'} ${s.round} of ${s.rounds}`);
  }
  function endRound(s, now) {
    s.phase = 'reveal'; s.deadline = now + 8000;
    for (let i = 0; i < s.n; i++) {
      const t = s.solved[i] !== null ? s.solved[i] : s.limitMs + 60000;
      s.total[i] += t;
      s.roundTimes[i].push(s.solved[i]);
    }
    const order = range(s.n).filter(i => s.solved[i] !== null).sort((a, b) => s.solved[a] - s.solved[b]);
    order.forEach((i, k) => s.wins[i] += k === 0 ? 1 : 0);
    log(s, order.length ? `Fastest: ${s.names[order[0]]} (${(s.solved[order[0]] / 1000).toFixed(1)}s)` : 'Nobody solved it.');
  }
  function finish(s) {
    s.over = true; s.phase = 'over'; s.deadline = null;
    const rank = range(s.n).sort((a, b) => s.total[a] - s.total[b]);
    s.ranking = rank;
    s.result = s.n === 1 ? `Finished in ${(s.total[0] / 1000).toFixed(1)}s total` : `${s.names[rank[0]]} wins — fastest total time (${(s.total[rank[0]] / 1000).toFixed(1)}s)`;
    log(s, s.result);
  }
  const g = {
    id: cfg.id, name: cfg.name, season: cfg.season, meta: cfg.meta, min: cfg.min || 1, max: cfg.max || 16,
    options: [
      { key: 'rounds', label: 'Rounds', default: cfg.rounds || 3, choices: (cfg.roundChoices || [1, 3, 5]).map(v => ({ value: v, label: String(v) })) },
      ...(cfg.options || []),
    ],
    active: s => s.phase === 'memo' ? range(s.n).filter(i => !s.ready[i]) : s.phase === 'play' ? range(s.n).filter(i => s.solved[i] === null && !s.gaveUp[i]) : [],
    secret: !!cfg.secret,
    setup({ n, names, options, now }) {
      const s = {
        n, names, options, round: 0, rounds: Number(options.rounds) || cfg.rounds || 3, total: Array(n).fill(0), wins: Array(n).fill(0),
        roundTimes: range(n).map(() => []), limitMs: (cfg.limit || 300) * 1000, memoMs: (cfg.memo || 30) * 1000,
        over: false, result: '', log: [],
      };
      if (cfg.init) cfg.init(s, options);
      startRound(s, now);
      return s;
    },
    action(s, seat, a, now) {
      if (a.type === 'ready') {
        assert(s.phase === 'memo', 'Not now');
        s.ready[seat] = true;
        if (s.ready.every(Boolean)) { s.phase = 'play'; s.start = now; s.deadline = now + s.limitMs; }
        return;
      }
      if (a.type === 'giveup') {
        assert(s.phase === 'play' && s.solved[seat] === null, 'Not now');
        s.gaveUp[seat] = true;
        if (range(s.n).every(i => s.solved[i] !== null || s.gaveUp[i])) endRound(s, now);
        return;
      }
      if (a.type === 'step' && cfg.step) { assert(s.phase === 'play' && s.solved[seat] === null, 'Not now'); s.feedback[seat] = cfg.step(s.puzzle, a, s, seat); return; }
      assert(a.type === 'answer', 'Unknown action');
      assert(s.phase === 'play', 'Not now');
      assert(s.solved[seat] === null && !s.gaveUp[seat], 'You are done this round');
      assert(now >= s.lock[seat], `Locked out for ${Math.ceil((s.lock[seat] - now) / 1000)}s`);
      s.tries[seat]++;
      const res = cfg.check(s.puzzle, a.answer, s, seat);
      s.feedback[seat] = res.msg || (res.ok ? 'Correct!' : 'Wrong');
      if (res.ok) {
        s.solved[seat] = now - s.start + s.pen[seat];
        log(s, `${s.names[seat]} solved it in ${(s.solved[seat] / 1000).toFixed(1)}s.`);
        if (range(s.n).every(i => s.solved[i] !== null || s.gaveUp[i])) endRound(s, now);
      } else if (!res.free) {
        if (cfg.lockout) s.lock[seat] = now + penaltyMs; else s.pen[seat] += penaltyMs;
      }
    },
    tick(s, now) {
      if (s.over) return false;
      let botCh = false;
      const bots = s.__bots || {};
      for (const k of Object.keys(bots)) {
        const i = Number(k), lvl = bots[k];
        if (s.phase === 'memo' && !s.ready[i]) { s.ready[i] = true; if (s.ready.every(Boolean)) { s.phase = 'play'; s.start = now; s.deadline = now + s.limitMs; } botCh = true; }
        if (s.phase !== 'play' || s.solved[i] !== null || s.gaveUp[i]) continue;
        s.botPlan = s.botPlan || {};
        const key = s.round + ':' + i;
        if (!s.botPlan[key]) {
          const base = (cfg.botTime || 60) * 1000, f = { 1: 2.2, 2: 1.4, 3: 0.8 }[lvl] || 1.4;
          const ok = Math.random() < ({ 1: 0.55, 2: 0.8, 3: 0.97 }[lvl] || .8);
          s.botPlan[key] = { at: now + base * f * (0.7 + Math.random() * 0.6), ok, pen: lvl === 3 ? 0 : Math.random() < .5 ? penaltyMs : 0 };
        }
        const pl = s.botPlan[key];
        if (now >= pl.at) {
          if (pl.ok) { s.solved[i] = now - s.start + pl.pen; log(s, `${s.names[i]} solved it in ${(s.solved[i] / 1000).toFixed(1)}s.`); }
          else s.gaveUp[i] = true;
          botCh = true;
          if (range(s.n).every(j => s.solved[j] !== null || s.gaveUp[j])) { endRound(s, now); return true; }
        }
      }
      if (!s.deadline || now < s.deadline) return botCh;
      if (s.phase === 'memo') { s.phase = 'play'; s.start = now; s.deadline = now + s.limitMs; return true; }
      if (s.phase === 'play') { endRound(s, now); return true; }
      if (s.phase === 'reveal') { if (s.round >= s.rounds) finish(s); else startRound(s, now); return true; }
      return false;
    },
    view(s, seat, now) {
      const P = s.puzzle;
      const reveal = s.phase === 'reveal' || s.over;
      return {
        phase: s.phase, round: s.round, rounds: s.rounds, deadline: s.deadline, start: s.start,
        pub: P.pub, memo: s.phase === 'memo' ? P.memo : null, solution: reveal ? (cfg.reveal ? cfg.reveal(P) : P.secret) : null,
        solved: s.solved, gaveUp: s.gaveUp, total: s.total, wins: s.wins, pen: seat >= 0 ? s.pen[seat] : 0,
        lockUntil: seat >= 0 ? s.lock[seat] : 0, feedback: seat >= 0 ? s.feedback[seat] : null, tries: seat >= 0 ? s.tries[seat] : 0,
        ready: s.ready, mine: seat >= 0 && cfg.mine ? cfg.mine(P, s, seat) : null,
        ranking: s.ranking || null, over: s.over, result: s.result, log: s.log.slice(-30),
      };
    },
  };
  return g;
}
module.exports = { makeRace };
