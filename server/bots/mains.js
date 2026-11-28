/* Bots for The Genius main matches. Policies read the full state; candidates are random fallbacks. */
const R = n => Math.floor(Math.random() * n);
const pick = a => a[R(a.length)];
const range = n => Array.from({ length: n }, (_, i) => i);
const sh = a => [...a].sort(() => Math.random() - .5);
const { minusScore } = require('../games/genius/mains')._x;
const waiting = (s, seat) => !(s.who || []).includes(seat) || s.sub[seat] !== null;

const C = {
  'minus-auction': () => [{ type: 'take' }, { type: 'pass' }],
  'abundance-famine': () => [{ land: 'A' }, { land: 'F' }],
  'investment-donation': v => [{ invest: R((v.myMoney || 0) / 3 + 1), donate: R((v.myMoney || 0) / 5 + 1) }, { invest: 0, donate: 0 }],
  'kongs-dilemma': v => [{ beans: R((v.myBeans || 0) + 1) }],
  'garnet-thief': () => [{ role: pick(['mafia', 'cartel', 'police', 'beggar']) }],
  'fruit-stand': v => { const p = {}; (v.myRights || []).forEach(g => p[g] = 1 + R(5)); return [{ prices: p }]; },
  'fish-shop': v => { const sell = sh([0, 1, 2]).slice(0, R(Math.min(3, v.myTickets || 0) + 1)); const p = {}; sell.forEach(g => p[g] = 1 + R(5)); return [{ sell, prices: p }]; },
  'king-game': (v, seat, n) => { const sub = sh(range(n).filter(i => i !== v.king)); return [{ g: pick(['thumb', 'index']) }, { zoneB: sub.slice(0, 2 + R(Math.max(1, sub.length - 3))) }, { rebel: false }]; },
  'catch-the-burglar': (v, seat, n) => range(n).map(t => ({ target: t })),
  'horror-race': v => [{ pick: sh(range(5)).slice(0, 2) }, { zones: (v.hand || [0, 0, 0]).map(() => pick([1, 2, 4])) }],
  'big-deal': v => { const sp = {}; (v.elig || []).forEach(i => sp[i] = 0); if (v.elig) sp[v.master] = v.pool; return [{ split: sp }, { type: 'cancel' }, { yes: true }, { yes: false }]; },
};

const P = {
  'minus-auction': B => {
    const s = B.s; if (s.phase !== 'bid' || s.turn !== B.seat) return null;
    if (!s.chips[B.seat]) return { type: 'take' };
    const mine = s.cubes[B.seat], gain = minusScore([...mine, s.cube]) - minusScore(mine) + s.pot;
    if (!B.smart()) return { type: Math.random() < .3 ? 'take' : 'pass' };
    const thresh = s.chips[B.seat] <= 2 ? -12 : -4 - s.chips[B.seat] / 3;
    return { type: gain >= thresh ? 'take' : 'pass' };
  },
  'abundance-famine': B => {
    const s = B.s; if (s.phase !== 'choose' || waiting(s, B.seat)) return null;
    const t = s.tickets[B.seat]; if (!t.A) return { land: 'F' }; if (!t.F) return { land: 'A' };
    // most players crowd Abundance early: smart bots take Famine when they expect a crowd
    const roundsLeft = s.rounds - s.round + 1;
    return { land: B.smart() ? (t.F >= roundsLeft - 1 || Math.random() < .45 ? 'F' : 'A') : pick(['A', 'F']) };
  },
  'investment-donation': B => {
    const s = B.s; if (s.phase !== 'submit' || waiting(s, B.seat)) return null;
    const m = s.money[B.seat], left = s.rounds - s.round + 1;
    if (!B.smart()) { const inv = R(Math.floor(m / 2) + 1); return { invest: inv, donate: R(m - inv + 1) }; }
    const per = m / left, inv = Math.min(m, Math.round(per * (Math.random() < .35 ? 1.6 + Math.random() : .4 + Math.random() * .5)) + R(3));
    const don = Math.min(m - inv, Math.round(per * .25 + R(3)));
    return { invest: Math.max(0, inv), donate: Math.max(0, don) };
  },
  'kongs-dilemma': B => {
    const s = B.s; if (s.phase !== 'jar' || waiting(s, B.seat)) return null;
    const b = s.beans[B.seat]; if (!B.smart()) return { beans: R(b + 1) };
    const need = 3 - s.wins[s.team[B.seat]];
    return { beans: Math.min(b, Math.max(0, Math.round(b / Math.max(1, need + 1) + R(3) - 1))) };
  },
  'garnet-thief': B => {
    const s = B.s;
    if (s.phase === 'commit') { if (waiting(s, B.seat)) return null; return { role: B.smart() ? pick(['mafia', 'cartel', 'mafia', 'cartel', 'police']) : pick(['mafia', 'cartel', 'police', 'beggar']) }; }
    if (s.phase !== 'claim' || s.order[s.ci] !== B.seat) return null;
    const mine = s.sub[B.seat];
    if (!B.smart()) return { role: mine };
    // join the side that is ahead, but only lie when it is safe enough
    const m = s.claims.filter(x => x === 'mafia').length, c = s.claims.filter(x => x === 'cartel').length;
    if ((mine === 'mafia' && m >= c) || (mine === 'cartel' && c >= m)) return { role: mine };
    if (mine === 'police' && m === c) return { role: 'police' };
    return { role: Math.random() < .5 ? (m > c ? 'mafia' : c > m ? 'cartel' : mine) : mine };
  },
  'fruit-stand': B => {
    const s = B.s; if (s.phase !== 'price' || waiting(s, B.seat)) return null;
    const p = {}; s.rights[B.seat].forEach(g => p[g] = B.smart() ? pick([1, 2, 2, 3, 4, 5]) : 1 + R(5));
    return { prices: p };
  },
  'fish-shop': B => {
    const s = B.s; if (s.phase !== 'price' || waiting(s, B.seat)) return null;
    const t = s.tickets[B.seat], left = s.rounds - s.round + 1;
    const k = Math.min(3, t, left === 1 ? t : Math.ceil(t / left) + (Math.random() < .3 ? 1 : 0));
    const sell = sh([0, 1, 2]).slice(0, k); const p = {}; sell.forEach(g => p[g] = B.smart() ? pick([2, 3, 3, 4, 5]) : 1 + R(5));
    return { sell, prices: p };
  },
  'king-game': B => {
    const s = B.s;
    if (s.phase === 'gesture') return waiting(s, B.seat) ? null : { g: pick(['thumb', 'index']) };
    if (s.phase === 'assign') { if (s.king !== B.seat) return null; const sub = sh(range(s.n).filter(i => i !== s.king)); return { zoneB: sub.slice(0, 2 + R(sub.length - 3)) }; }
    if (s.phase === 'rebel') {
      if (waiting(s, B.seat)) return null;
      if (!B.smart() || s.rebelUsed[B.seat] || s.garnets[B.seat] < s.rebelCost) return { rebel: false };
      // would switching zones make me the minority?
      const z = s.zone, g = s.gest, mine = g[B.seat], other = z[B.seat] === 'A' ? 'B' : 'A';
      const count = zn => Object.keys(z).map(Number).filter(i => z[i] === zn && i !== B.seat);
      const minority = (ppl, add) => { const all = [...ppl.map(i => g[i]), add]; const t = all.filter(x => x === 'thumb').length, x = all.length - t; return t !== x && (add === 'thumb' ? t < x : x < t); };
      return { rebel: !minority(count(z[B.seat]), mine) && minority(count(other), mine) };
    }
    return null;
  },
  'catch-the-burglar': B => {
    const s = B.s; if (s.phase !== 'vote' || waiting(s, B.seat)) return null;
    const mates = range(s.n).filter(j => j !== B.seat && s.village[j] === s.village[B.seat]);
    if (B.seat === s.thief) return { target: pick(mates) };
    // gold went missing last night → the burglar is here; skilled bots also read who arrived recently
    // only what this seat can see: its own gold and who moved where
    const robbed = s.gold[B.seat] < 10;
    const recent = s.history.length ? s.history[s.history.length - 1].moves.map(m => m.who).filter(i => mates.includes(i)) : [];
    return { target: robbed && recent.length && B.smart() ? pick(recent) : pick(mates) };
  },
  'horror-race': B => {
    const s = B.s;
    if (s.phase === 'support') return waiting(s, B.seat) ? null : { pick: sh(range(5)).slice(0, 2) };
    if (s.phase !== 'place' || s.order[s.oi] !== B.seat) return null;
    const mine = s.support[B.seat];
    if (!B.smart()) return { zones: s.hand.map(() => pick([1, 2, 4])) };
    const zones = s.hand.map(m => {
      if (mine.includes(m)) return 4;
      // block: drop rival coins where they create a tie or spread them thinly
      return pick([1, 2]);
    });
    return { zones };
  },
  'big-deal': B => {
    const s = B.s;
    if (s.phase === 'propose') {
      if (s.master !== B.seat) return null;
      const others = s.elig.filter(i => i !== B.seat), sp = {};
      if (!others.length) { sp[B.seat] = s.pool; return { split: sp }; }
      const fair = Math.floor(s.pool / s.elig.length), give = B.smart() ? fair + (s.tries ? 1 : 0) : Math.max(0, fair - 2);
      others.forEach(i => sp[i] = Math.min(give, s.pool)); sp[B.seat] = s.pool - others.reduce((t, i) => t + sp[i], 0);
      if (sp[B.seat] < 0) { others.forEach(i => sp[i] = 0); sp[B.seat] = s.pool; }
      return { split: sp };
    }
    if (s.phase === 'vote') {
      if (waiting(s, B.seat)) return null;
      const mine = s.split[B.seat] || 0, fair = s.pool / s.elig.length;
      return { yes: B.smart() ? mine >= fair * .75 : Math.random() < .6 };
    }
    return null;
  },
};
module.exports = { C, P };
