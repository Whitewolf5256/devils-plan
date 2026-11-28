/* Computer opponents for every game.
   Levels: 1 Easy, 2 Medium, 3 Hard. Each level sets how often the bot plays its best known move
   (instead of a random legal one), how accurate its memory and puzzle-solving are, and how fast it is. */
const POL = require('./policies');
const CANDS = require('./cands');

const SKILL = { 1: 0.3, 2: 0.65, 3: 0.95 };
const THINK = { 1: [1400, 2600], 2: [900, 1800], 3: [600, 1200] };
const R = n => Math.floor(Math.random() * n);
const pick = a => a[R(a.length)];

function makeB(g, s, seat, lvl, now) {
  const n = s.n || (s.names ? s.names.length : 2);
  const B = {
    g, s, seat, lvl, n, now, v: g.view(s, seat, now), R, pick,
    skill: SKILL[lvl] || 0.6,
    smart() { return Math.random() < B.skill; },
    test(a) { try { const c = structuredClone(s); g.action(c, seat, a, now); return c; } catch { return null; } },
    legal(a) { return !!B.test(a); },
    best(cands, evalFn) {
      let bestA = null, bestV = -Infinity;
      for (const a of cands) { const c = B.test(a); if (!c) continue; const val = evalFn(c, a) + Math.random() * 1e-3; if (val > bestV) { bestV = val; bestA = a; } }
      return bestA;
    },
    random(cands) { const ok = cands.filter(a => B.legal(a)); return ok.length ? pick(ok) : null; },
  };
  return B;
}

function decide(g, s, seat, lvl, now) {
  const B = makeB(g, s, seat, lvl, now);
  const pol = POL[g.id];
  let a;
  if (pol) { try { a = pol(B); } catch (e) { if (!(e instanceof Error) || /TypeError|ReferenceError/.test(e.name)) console.error('bot policy', g.id, e); a = undefined; } }
  if (a === null) return null; // policy chose to wait
  if (a && B.legal(a)) return a;
  const gen = CANDS[g.id];
  if (!gen) return null;
  for (let k = 0; k < 6; k++) { const c = B.random(gen(B.v, seat, B.n, s)); if (c) return c; }
  return null;
}

function run(room, now) {
  const g = room.game, s = room.state;
  const bots = room.players.map((p, i) => p.bot ? i : -1).filter(i => i >= 0);
  if (!bots.length || s.over) return false;
  room.botNext = room.botNext || {};
  const always = POL[g.id] && POL[g.id].always;
  const act = always || !g.active ? bots : g.active(s, now);
  let changed = false;
  for (const seat of bots) {
    if (s.over) break;
    if (!act.includes(seat)) { delete room.botNext[seat]; continue; }
    const lvl = room.players[seat].level || 2;
    if (room.botNext[seat] === undefined) { const [a, b] = always ? [250, 500] : THINK[lvl]; room.botNext[seat] = now + a + R(b - a); continue; }
    if (now < room.botNext[seat]) continue;
    delete room.botNext[seat];
    const a = decide(g, s, seat, lvl, now);
    if (!a) continue;
    try { g.action(s, seat, a, now); changed = true; } catch { /* the game's own timers will cover a stuck bot */ }
  }
  return changed;
}

module.exports = { run, decide };
