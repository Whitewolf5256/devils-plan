/* Bot candidates and policies for The Genius games. */
const R = n => Math.floor(Math.random() * n);
const pick = a => a[R(a.length)];
const range = n => Array.from({ length: n }, (_, i) => i);
const sh = a => [...a].sort(() => Math.random() - .5);
const BX = require('../games/genius/boards')._x;
const D2 = require('../games/genius/duels2')._x;
const ihEval = require('../games/genius/duels1')._ihEval;

const pokerCands = v => [{ type: pick(['check', 'call', 'fold', 'check', 'call']) }, { type: 'raise', to: (v.hand ? v.hand.bet : 1) + 1 + R(3) }, { type: 'side', side: pick(['a', 'b', 'both']) }];
const C = {
  'indian-poker': pokerCands, 'indian-holdem': pokerCands, 'double-sided-poker': pokerCands,
  'black-and-white': v => [{ tile: pick(v.myHand || [0]) }],
  'black-and-white-2': v => [{ bid: R((v.myPts || 0) + 1) }],
  'betting-black-and-white': v => [{ type: 'arrange', order: sh(range(10)), bets: Array(10).fill(3) }, { type: 'fold' }, { type: 'match', from: -1 }, { type: 'match', from: (v.idx || 0) + 1 + R(3) }],
  'winning-streak': () => [{ hand: pick(['rock', 'paper', 'scissors']) }],
  'betting-rps': v => [{ role: pick(['duel', 'bet']) }, { hand: pick(['rock', 'paper', 'scissors']) }, { call: pick(['win', 'lose', 'draw']), stake: R(3) }],
  'sun-moon-star': () => [{ sym: pick(['sun', 'moon', 'star']), stake: 1 }],
  'gyul-hap': () => [{ type: 'hap', picks: sh(range(9)).slice(0, 3) }, { type: 'pass' }, { type: 'pass' }, { type: 'gyul' }],
  'same-picture-hunt': () => [{ panel: R(16) }],
  'same-number-hunt': () => [{ type: 'buzz' }, { type: 'answer', picks: [R(16), R(16), R(16)] }],
  'quattro': () => [{ card: R(4) }, { type: 'trade', card: R(4), virtual: R(6) }, { type: 'pass' }],
  'truth-detector': v => [{ code: sh(range(10)).slice(0, 4).join('') }, { kind: pick(['digit', 'sum', 'evens', 'max', 'has']), k: R(10) }, { type: 'guess', code: sh(range(10)).slice(0, 4).join('') }, { answer: v.pending ? pick(v.pending.opts) : '0' }],
  'mystery-sign': () => [{ num: 1 + R(9) }, { answers: [R(50), R(50), R(50)] }],
  'twelve-janggi': v => v.moves,
  'memory-maze': (v, seat) => { const p = [v.pos[seat]]; for (let k = 0; k < 3; k++) p.push(pick(BX.mzNb(p[p.length - 1]))); return [{ path: p.slice(1) }]; },
  'monorail': v => { const out = [{ type: 'impossible' }, { type: 'giveup' }]; Object.keys(v.tiles).forEach(k => { const [r, c] = k.split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => out.push({ type: 'place', items: [{ r: r + dr, c: c + dc, t: pick(['H', 'V', 'NE', 'NW', 'SE', 'SW']) }] })); }); return out; },
  'number-janggi': (v, seat) => { const out = [{ type: 'ready' }]; v.board.forEach((p, i) => { if (p && p.o === seat && !p.hidden) [i - 6, i + 6, i - 1, i + 1].forEach(t => out.push({ from: i, to: t })); }); return out; },
  'laser-chess': v => v.moves,
  'tactical-yutnori': () => [{ flats: R(3) }, { piece: R(2) }],
};

function pokerPolicy(strength) {
  return B => {
    const s = B.s, h = s.hand; if (!h) return null;
    if (s.phase === 'side') { if (h.side[B.seat] !== null) return null; const me = h.cards[B.seat], opp = h.cards[1 - B.seat].a; return { side: B.smart() ? (me.a > opp + 6 && me.b > opp + 6 ? 'both' : me.a >= me.b ? 'a' : 'b') : pick(['a', 'b']) }; }
    if (s.phase !== 'bet' || h.toAct !== B.seat) return null;
    const st = B.smart() ? strength(s, B.seat) : Math.random(), toCall = h.bet - h.committed[B.seat];
    if (st > .78 && h.bet < h.cap) return { type: 'raise', to: Math.min(h.cap, h.bet + 1 + R(Math.max(1, Math.floor(st * 5)))) };
    if (toCall === 0) return { type: 'check' };
    return st > .38 || toCall <= 1 ? { type: 'call' } : { type: 'fold' };
  };
}
const P = {
  'indian-poker': pokerPolicy((s, me) => (10 - s.hand.cards[1 - me]) / 9),
  'indian-holdem': pokerPolicy((s, me) => { const opp = ihEval(s.hand.cards[1 - me], s.hand.board); return Math.max(0, 1 - opp[0] / 3 - opp[1] / 40); }),
  'double-sided-poker': pokerPolicy((s, me) => { const c = s.hand.cards[me]; return Math.max(c.a, c.b) / 49; }),
  'black-and-white': B => {
    const s = B.s, hand = s.hands[B.seat].sort((a, b) => a - b);
    if (s.phase === 'lead' && s.leader === B.seat) return { tile: B.smart() ? hand[Math.floor(hand.length / 2)] : pick(hand) };
    if (s.phase === 'follow' && s.leader !== B.seat) { const col = s.lead % 2; const oppPossible = s.hands[1 - B.seat].concat([s.lead]).filter(x => x % 2 === col); const avg = oppPossible.reduce((t, x) => t + x, 0) / Math.max(1, oppPossible.length); const beat = hand.filter(t => t > avg); return { tile: B.smart() && beat.length ? beat[0] : hand[0] }; }
    return null;
  },
  'black-and-white-2': B => {
    const s = B.s, me = s.pts[B.seat], need = Math.max(1, 5 - s.wins[B.seat]);
    if (!((s.phase === 'lead' && s.leader === B.seat) || (s.phase === 'follow' && s.leader !== B.seat))) return null;
    const base = me / (need + 1); return { bid: Math.max(0, Math.min(me, Math.round(B.smart() ? base * (.7 + Math.random() * .8) : R(me + 1)))) };
  },
  'betting-black-and-white': B => {
    const s = B.s;
    if (s.phase === 'arrange') { if (s.plan[B.seat]) return null; const order = sh(range(10)); const bets = order.map(t => B.smart() ? 1 + Math.floor(t / 3) : 3); let sum = bets.reduce((a, b) => a + b, 0); let i = 0; while (sum < 30) { bets[i % 10]++; sum++; i++; } while (sum > 30) { const j = bets.findIndex(x => x > 1); bets[j]--; sum--; } return { type: 'arrange', order, bets }; }
    if (s.phase === 'match' && s.lower === B.seat) { const mine = s.plan[B.seat].order[s.idx]; const need = s.plan[1 - B.seat].bets[s.idx] - s.plan[B.seat].bets[s.idx]; if (mine >= 6 || !B.smart()) { if (s.chips[B.seat] >= need) return { type: 'match', from: -1 }; const j = range(10).find(k => k > s.idx && s.plan[B.seat].bets[k] - 1 >= need); if (j !== undefined) return { type: 'match', from: j }; } return { type: 'fold' }; }
    return null;
  },
  'winning-streak': B => B.s.order[B.s.turn] === B.seat ? { hand: pick(['rock', 'paper', 'scissors']) } : null,
  'betting-rps': B => {
    const s = B.s;
    if (s.phase === 'choose') return s.leader === B.seat ? { role: B.smart() ? 'bet' : pick(['duel', 'bet']) } : null;
    if (s.phase !== 'play' || s.sub[B.seat] !== null) return null;
    return s.duelist === B.seat ? { hand: pick(['rock', 'paper', 'scissors']) } : { call: B.smart() ? pick(['win', 'lose']) : pick(['win', 'lose', 'draw']), stake: Math.min(s.chips[B.seat], B.smart() ? 1 + R(2) : R(3)) };
  },
  'sun-moon-star': B => {
    const s = B.s; if (s.sub[B.seat] !== null) return null;
    const cnt = { sun: 0, moon: 0, star: 0 }; s.hint.forEach(x => cnt[x]++);
    const best = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
    const max = Math.max(1, Math.min(s.chips[B.seat], Math.floor(s.chips[1 - B.seat] / 2)));
    return { sym: B.smart() ? best : pick(['sun', 'moon', 'star']), stake: Math.max(1, Math.min(max, cnt[best] >= 2 && B.smart() ? max : 1)) };
  },
  'gyul-hap': B => {
    const s = B.s; if (s.turn !== B.seat) return null;
    const left = s.haps.filter(h => !s.found.includes(h));
    if (left.length && Math.random() < ({ 1: .35, 2: .6, 3: .9 }[B.lvl])) return { type: 'hap', picks: pick(left).split(',').map(Number) };
    if (!left.length && Math.random() < B.skill) return { type: 'gyul' };
    return { type: 'pass' };
  },
  'same-picture-hunt': B => {
    const s = B.s; if (s.turn !== B.seat) return null;
    const target = s.belts[B.seat][s.pos[B.seat]], mem = { 1: .35, 2: .6, 3: .9 }[B.lvl];
    const known = (s.history || []).filter(h => Math.random() < mem);
    const hit = known.find(h => h.pic === target);
    if (hit) return { panel: hit.k };
    const tried = new Set(known.map(h => h.k));
    return { panel: pick(range(16).filter(k => !tried.has(k)).length ? range(16).filter(k => !tried.has(k)) : range(16)) };
  },
  'same-number-hunt': B => {
    const s = B.s; if (s.phase !== 'play') return null;
    if (s.floor === B.seat) {
      const sols = []; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) for (let k = 0; k < 16; k++) if (D2.snEval(s.panels, [i, j, k]) === s.target) sols.push([i, j, k]);
      return { type: 'answer', picks: sols.length && Math.random() < ({ 1: .5, 2: .75, 3: .93 }[B.lvl]) ? pick(sols) : [R(16), R(16), R(16)] };
    }
    if (s.floor === null && !s.lockout.includes(B.seat) && Math.random() < ({ 1: .06, 2: .12, 3: .2 }[B.lvl])) return { type: 'buzz' };
    return null;
  },
  'quattro': B => {
    const s = B.s;
    if (s.phase === 'open') return s.opened[B.seat] === null ? { card: R(4) } : null;
    if (s.phase !== 'trade' || s.seq[s.step] !== B.seat) return null;
    const h = s.hands[B.seat], open = s.opened[B.seat];
    const bad = range(4).find(i => i !== open && (h[i].c === 'black' || h.some((c, j) => j !== i && (c.v === h[i].v || c.c === h[i].c))));
    const vp = range(6).find(v => !s.traded[B.seat].includes(v));
    if (vp === undefined) return { type: 'pass' };
    if (bad !== undefined || !B.smart()) return { type: 'trade', card: bad !== undefined ? bad : range(4).find(i => i !== open), virtual: vp };
    return { type: 'pass' };
  },
  'truth-detector': B => {
    const s = B.s;
    if (s.phase === 'write') return s.code[B.seat] ? null : { code: sh(range(10)).slice(0, 4).join('') };
    if (s.phase === 'answer' && s.turn !== B.seat) return { answer: pick(s.pending.opts.filter(o => o !== s.pending.truth)) };
    if (s.phase === 'ask' && s.turn === B.seat) {
      const asked = s.qa.filter(q => q.by === B.seat).length;
      if (asked >= { 1: 14, 2: 10, 3: 7 }[B.lvl] && Math.random() < B.skill) return { type: 'guess', code: s.code[1 - B.seat] };
      return { kind: pick(['digit', 'sum', 'evens', 'max', 'has']), k: R(10) };
    }
    return null;
  },
  'mystery-sign': B => {
    const s = B.s;
    if (s.phase === 'hint') return s.hintIn[B.seat] === null ? { num: 2 + R(8) } : null;
    if (s.phase === 'buzz' && !s.out.includes(B.seat)) {
      const need = { 1: 4, 2: 3, 3: 2 }[B.lvl];
      if (s.hints.length >= need && Math.random() < .5) return { answers: s.tests.map(([a, b]) => Math.random() < B.skill ? D2.RULES_MS[s.rule][1](a, b) : a + b) };
    }
    return null;
  },
  'twelve-janggi': B => {
    const opp = 1 - B.seat, val = { K: 0, G: 5, M: 5, C: 2, H: 6 };
    const ev = c => { if (c.over) return /wins|victory/.test(c.result) && c.result.includes(B.g.names ? '' : '') && c.result.startsWith(c.names[B.seat]) ? 1e5 : -1e5; let v = 0; c.board.forEach(p => { if (p) v += (p.o === B.seat ? 1 : -1) * val[p.t]; }); c.hand[B.seat].forEach(t => v += val[t] * .8); c.hand[opp].forEach(t => v -= val[t] * .8); return v; };
    if (!B.smart()) return undefined;
    let best = null, bv = -Infinity;
    for (const m of BX.tjMoves(B.s, B.seat)) { const c = B.test(m); if (!c) continue; let v = ev(c); if (!c.over && B.lvl === 3) { let worst = Infinity; for (const om of BX.tjMoves(c, opp).slice(0, 30)) { try { const c2 = structuredClone(c); B.g.action(c2, opp, om, B.now); worst = Math.min(worst, ev(c2)); } catch { } } if (worst < Infinity) v = v * .3 + worst * .7; } v += Math.random() * .01; if (v > bv) { bv = v; best = m; } }
    return best || undefined;
  },
  'memory-maze': B => {
    const s = B.s; if (s.turn !== B.seat) return null;
    const mem = { 1: .4, 2: .75, 3: 1 }[B.lvl];
    const known = new Set(s.hits.filter(() => Math.random() < mem).map(h => BX.mzKey(h.from, h.to)));
    const goal = s.goals[B.seat], d = Array(49).fill(-1); d[goal] = 0; const q = [goal];
    while (q.length) { const x = q.shift(); for (const y of BX.mzNb(x)) if (d[y] < 0 && !known.has(BX.mzKey(x, y))) { d[y] = d[x] + 1; q.push(y); } }
    const path = []; let cur = s.pos[B.seat];
    for (let k = 0; k < 3; k++) { const nb = BX.mzNb(cur).filter(y => !known.has(BX.mzKey(cur, y))); const nx = nb.length ? nb.sort((a, b) => (d[a] < 0 ? 99 : d[a]) - (d[b] < 0 ? 99 : d[b]) + (Math.random() - .5) * (B.lvl === 1 ? 4 : .1))[0] : pick(BX.mzNb(cur)); path.push(nx); cur = nx; }
    return { path };
  },
  'monorail': B => {
    const s = B.s; if (s.turn !== B.seat) return null;
    const empt = new Set(); Object.keys(s.tiles).forEach(k => { const [r, c] = k.split(',').map(Number); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => { const nk = (r + dr) + ',' + (c + dc); if (!s.tiles[nk] && r + dr >= 0 && c + dc >= 0 && r + dr < 12 && c + dc < 12) empt.add(nk); }); });
    const cands = [];
    empt.forEach(k => { const [r, c] = k.split(',').map(Number); ['H', 'V', 'NE', 'NW', 'SE', 'SW'].forEach(t => cands.push({ type: 'place', items: [{ r, c, t }] })); });
    const win = cands.find(a => { const c = B.test(a); return c && c.over && c.result.startsWith(c.names[B.seat]); });
    if (win) return win;
    if (s.prover === B.seat && !cands.some(a => B.legal(a))) return { type: 'giveup' };
    const safe = sh(cands).find(a => { if (!B.smart()) return B.legal(a); const c = B.test(a); if (!c) return false; return !Object.keys(c.tiles).some(k => { const [r, cc] = k.split(',').map(Number); return ['H', 'V', 'NE', 'NW', 'SE', 'SW'].some(t => { const nk = (r + 1) + ',' + cc; if (c.tiles[nk]) return false; const tt = { ...c.tiles, [nk]: t }; return BX.mrLoop(tt); }); }); });
    return safe || pick(cands);
  },
  'number-janggi': B => {
    const s = B.s;
    if (s.phase === 'setup') return s.ready[B.seat] ? null : { type: 'ready' };
    if (s.turn !== B.seat) return null;
    const mine = s.board.map((p, i) => p && p.o === B.seat && p.t !== 'mine' && p.t !== 'king' ? i : -1).filter(i => i >= 0);
    const fwd = B.seat === 0 ? -6 : 6, moves = [];
    mine.forEach(i => [fwd, -fwd, 1, -1].forEach(d => { const t = i + d; if (t < 0 || t >= 54 || (Math.abs(d) === 1 && Math.floor(t / 6) !== Math.floor(i / 6))) return; const q = s.board[t]; if (q && q.o === B.seat) return; let sc = d === fwd ? 2 : 0; if (q) { sc += q.seen ? (q.t === 'mine' ? -50 : q.t === 'king' ? 1e3 : (s.board[i].v + q.v >= 10 ? (s.board[i].v > q.v ? 20 : -20) : (s.board[i].v < q.v ? 20 : -20))) : 5; } moves.push([sc + Math.random() * (B.lvl === 1 ? 30 : 3), { from: i, to: t }]); }));
    moves.sort((a, b) => b[0] - a[0]);
    return moves.length ? moves[0][1] : undefined;
  },
  'laser-chess': B => {
    if (!B.smart()) return undefined;
    const opp = 1 - B.seat;
    const ev = c => { if (c.over) return c.result.startsWith(c.names[B.seat]) ? 1e5 : -1e5; let v = 0; c.board.forEach(p => { if (p && p.t !== 'L') v += (p.o === B.seat ? 1 : -1) * (p.t === 'K' ? 0 : p.t === 'S' ? 3 : 2); }); const threat = BX.lcFire(c.board, opp); if (threat.hit !== null && c.board[threat.hit] && c.board[threat.hit].t === 'K' && c.board[threat.hit].o === B.seat) v -= 500; return v; };
    let best = null, bv = -Infinity; for (const m of BX.lcMoves(B.s, B.seat)) { const c = B.test(m); if (!c) continue; const v = ev(c) + Math.random() * .01; if (v > bv) { bv = v; best = m; } }
    return best || undefined;
  },
  'tactical-yutnori': B => {
    const s = B.s; if (s.turn !== B.seat) return null;
    if (s.phase === 'throw') return { flats: B.smart() ? pick([0, 2]) : R(3) };
    const opts = range(2).filter(k => s.mal[B.seat][k].pos !== 'H');
    if (!B.smart()) return { piece: pick(opts) };
    const steps = s.pending[0];
    const score = k => { const m = s.mal[B.seat][k]; if (steps < 0) return m.pos === -1 ? -9 : 0; const route = BX.yutRoute(m.pos); const dest = route[Math.min(route.length - 1, steps)]; let v = 0; if (dest === 'H') v += 50; if (s.mal[1 - B.seat].some(o => o.pos === dest)) v += 30; if (m.pos === -1) v += 1; return v + Math.random(); };
    return { piece: opts.sort((a, b) => score(b) - score(a))[0] };
  },
};
P['same-number-hunt'].always = true;
const MAINS = require('./mains');
Object.assign(C, MAINS.C); Object.assign(P, MAINS.P);
module.exports = { C, P };
