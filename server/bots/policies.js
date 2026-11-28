/* Game-specific bot policies. Each returns an action, null (wait this tick) or undefined (use a random legal move).
   B.smart() is true with the bot's skill probability; easy bots therefore mix in random moves.
   Policies only read the bot's own view, except where a simulated skill is intended (puzzle solving and memory),
   which is noted inline. */
const R = n => Math.floor(Math.random() * n);
const pick = a => a[R(a.length)];
const range = n => Array.from({ length: n }, (_, i) => i);
const sh = a => [...a].sort(() => Math.random() - .5);
const P = {};

/* ---------- shared helpers ---------- */
function gomokuScore(board, N, i, isMine, isEmpty) {
  const r0 = Math.floor(i / N), c0 = i % N; let total = 0;
  for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    let len = 1, open = 0;
    for (const sg of [1, -1]) {
      let r = r0 + dr * sg, c = c0 + dc * sg;
      while (r >= 0 && r < N && c >= 0 && c < N && isMine(r * N + c)) { len++; r += dr * sg; c += dc * sg; }
      if (r >= 0 && r < N && c >= 0 && c < N && isEmpty(r * N + c)) open++;
    }
    total += len >= 5 ? 1e6 : len === 4 ? (open === 2 ? 5e4 : open ? 6e3 : 0) : len === 3 ? (open === 2 ? 3e3 : open ? 300 : 0) : len === 2 ? (open === 2 ? 120 : open ? 20 : 0) : open * 2;
  }
  return total;
}
function gomokuPick(N, cells, isMine, isTheirs, isEmpty, B) {
  let best = -1, bv = -1;
  const any = cells.some(x => !isEmpty(x));
  for (let i = 0; i < N * N; i++) {
    if (!isEmpty(i)) continue;
    const r = Math.floor(i / N), c = i % N, ctr = N / 2;
    const v = gomokuScore(null, N, i, isMine, isEmpty) * 1.1 + gomokuScore(null, N, i, isTheirs, isEmpty) * (B.lvl === 3 ? 1 : .6) + (any ? 0 : 50 - Math.abs(r - ctr) - Math.abs(c - ctr)) + Math.random() * (B.lvl === 1 ? 400 : 5);
    if (v > bv) { bv = v; best = i; }
  }
  return best;
}
/* two-ply search for perfect-information duels */
function duel(B, myCands, oppCands, evalFn) {
  const opp = B.n === 2 ? 1 - B.seat : null;
  if (!B.smart()) return undefined;
  const scored = [];
  for (const a of myCands) {
    const c = B.test(a); if (!c) continue;
    let val = evalFn(c);
    if (B.lvl === 3 && opp !== null && !c.over) {
      const oc = oppCands(c, opp).slice(0, 24);
      let worst = Infinity;
      for (const oa of oc) { try { const c2 = structuredClone(c); B.g.action(c2, opp, oa, B.now); worst = Math.min(worst, evalFn(c2)); } catch { } }
      if (worst < Infinity) val = val * 0.3 + worst * 0.7;
    }
    scored.push([val + Math.random() * 1e-3, a]);
  }
  scored.sort((x, y) => y[0] - x[0]);
  return scored.length ? scored[0][1] : undefined;
}
const won = (c, seat, key = 'winner') => c.over && (c[key] === seat);

/* ---------- Nine Men's Morris ---------- */
const NM_ADJ = [[1, 9], [0, 2, 4], [1, 14], [4, 10], [1, 3, 5, 7], [4, 13], [7, 11], [4, 6, 8], [7, 12], [0, 10, 21], [3, 9, 11, 18], [6, 10, 15], [8, 13, 17], [5, 12, 14, 20], [2, 13, 23], [11, 16], [15, 17, 19], [12, 16], [10, 19], [16, 18, 20, 22], [13, 19], [9, 22], [19, 21, 23], [14, 22]];
const NM_MILLS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14], [15, 16, 17], [18, 19, 20], [21, 22, 23], [0, 9, 21], [3, 10, 18], [6, 11, 15], [1, 4, 7], [16, 19, 22], [8, 12, 17], [5, 13, 20], [2, 14, 23]];
function nmCands(s, color) {
  const b = s.board, out = [];
  if (s.removing) { b.forEach((x, i) => { if (x === 1 - color) out.push({ type: 'remove', p: i }); }); return out; }
  if (s.hand[color] > 0) { b.forEach((x, i) => { if (x === -1) out.push({ type: 'place', p: i }); }); return out; }
  const fly = b.filter(x => x === color).length === 3;
  b.forEach((x, i) => { if (x !== color) return; (fly ? range(24) : NM_ADJ[i]).forEach(j => { if (b[j] === -1) out.push({ type: 'move', from: i, to: j }); }); });
  return out;
}
function nmEval(c, color) {
  if (c.over) return c.winner === color ? 1e5 : c.winner === null ? 0 : -1e5;
  const cnt = k => c.board.filter(x => x === k).length + c.hand[k];
  let v = (cnt(color) - cnt(1 - color)) * 100;
  NM_MILLS.forEach(m => { const xs = m.map(i => c.board[i]); const mine = xs.filter(x => x === color).length, th = xs.filter(x => x === 1 - color).length, em = xs.filter(x => x === -1).length;
    if (mine === 2 && em === 1) v += 12; if (th === 2 && em === 1) v -= 15; if (mine === 3) v += 6; });
  if (c.removing) v += c.seatOf[c.turn] === c.seatOf[color] ? 60 : -60;
  return v;
}
P['nine-mens-morris'] = B => {
  const s = B.s, color = s.seatOf.indexOf(B.seat);
  return duel(B, nmCands(s, color), (c) => nmCands(c, 1 - color), c => nmEval(c, color));
};

/* ---------- Bagh-Chal ---------- */
P['bagh-chal'] = B => {
  const s = B.s, side = B.v.mySide;
  const ev = c => { if (c.over) return /tiger/i.test(c.result) === (side === 'T') ? 1e5 : -1e5; let tm = 0; try { tm = (side === 'T' ? B.g.view(c, c.tiger).moves : []).length; } catch { } const tigerMoves = side === 'T' ? tm : (c.turn === 'T' ? B.g.view(c, c.tiger).moves.length : 4); return (side === 'T' ? 1 : -1) * (c.captured * 100 + tigerMoves * 3); };
  const cands = B.v.moves.map(m => ({ type: 'move', from: m.from, to: m.to }));
  return duel(B, cands, (c, o) => (B.g.view(c, o).moves || []).map(m => ({ type: 'move', from: m.from, to: m.to })), ev);
};

/* ---------- Wall Go & II ---------- */
function wgVoronoi(c, seat) {
  const N = 7, dist = Array(c.n).fill(0).map(() => Array(49).fill(99));
  const key = (r1, c1, r2, c2) => r1 === r2 ? `v${r1},${Math.min(c1, c2)}` : `h${Math.min(r1, r2)},${c1}`;
  c.pieces.forEach(p => { if (!p.placed) return; const q = [[p.r, p.c]]; dist[p.owner][p.r * 7 + p.c] = 0; while (q.length) { const [r, cc] = q.shift(); const d = dist[p.owner][r * 7 + cc]; for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const r2 = r + dr, c2 = cc + dc; if (r2 < 0 || c2 < 0 || r2 >= N || c2 >= N || c.walls.has(key(r, cc, r2, c2))) continue; if (dist[p.owner][r2 * 7 + c2] > d + 1) { dist[p.owner][r2 * 7 + c2] = d + 1; q.push([r2, c2]); } } } });
  let mine = 0, theirs = 0;
  for (let i = 0; i < 49; i++) { const md = dist[seat][i], od = Math.min(...range(c.n).filter(o => o !== seat).map(o => dist[o][i])); if (md < od) mine++; else if (od < md) theirs++; }
  return mine - theirs;
}
function wgEval(c, seat) {
  if (c.over) { const best = Math.max(...c.scores); return c.scores[seat] === best ? 1e4 + c.scores[seat] : -1e4; }
  return wgVoronoi(c, seat);
}
P['wall-go'] = P['wall-go-2'] = B => {
  const v = B.v, s = B.s;
  if (!B.smart()) return undefined;
  if (v.phase === 'place') { const empt = []; for (let r = 1; r < 6; r++) for (let c = 1; c < 6; c++) if (!s.pieces.some(p => p.placed && p.r === r && p.c === c)) empt.push({ type: 'place', r, c, kind: v.toPlace[0] }); return B.best(sh(empt).slice(0, 20), c => wgEval(c, B.seat)); }
  if (v.sub === 'wall') return B.best(v.wallSides.map(k => ({ type: 'wall', key: k })), c => wgEval(c, B.seat));
  let best = null, bv = -Infinity;
  for (const m of v.moves) {
    const a = { type: 'move', pi: m.pi, r: m.r, c: m.c }; const c = B.test(a); if (!c) continue;
    const sides = B.g.view(c, B.seat).wallSides;
    for (const k of sides) { try { const c2 = structuredClone(c); B.g.action(c2, B.seat, { type: 'wall', key: k }, B.now); const val = wgEval(c2, B.seat) + Math.random() * .01; if (val > bv) { bv = val; best = a; } } catch { } }
  }
  return best || undefined;
};

/* ---------- Gomoku family ---------- */
P['blind-gomoku'] = B => {
  const s = B.s, N = 13; if (!B.v.myTurn) return null;
  const mine = i => s.board[i] && s.board[i].o === B.seat, theirs = i => s.board[i] && s.board[i].o !== B.seat, empty = i => !s.board[i];
  const i = B.smart() ? gomokuPick(N, range(N * N), mine, theirs, empty, B) : pick(range(N * N).filter(empty));
  return { type: 'place', i, color: s.lastColor || 'red' };
};
P['point-omok'] = B => {
  const s = B.s, N = 15, me = s.color[B.seat];
  const mine = i => s.board[i] === me, theirs = i => s.board[i] && s.board[i] !== me, empty = i => !s.board[i];
  if (s.phase === 'select') {
    const center = B.smart() ? gomokuPick(N, range(N * N), mine, theirs, empty, B) : R(N * N);
    for (const [dr, dc] of sh([[0, 1], [1, 0], [1, 1], [1, -1]])) for (const off of sh([0, -1, -2])) {
      const r = Math.floor(center / N) + dr * off, c = center % N + dc * off;
      const sp = [0, 1, 2].map(k => (r + dr * k) * N + (c + dc * k));
      if ([0, 1, 2].every(k => r + dr * k >= 0 && r + dr * k < N && c + dc * k >= 0 && c + dc * k < N) && sp.every(empty)) return { type: 'select', spots: sp };
    }
    return undefined;
  }
  if (s.phase === 'bid') {
    const bank = s.bank[B.seat], val = s.spots.map(i => 1 + gomokuScore(null, N, i, mine, empty) + gomokuScore(null, N, i, theirs, empty));
    const spend = Math.max(3, Math.floor(bank * (B.smart() ? .75 : .4 + Math.random() * .4)));
    const tot = val.reduce((t, x) => t + x, 0);
    let bids = val.map(x => Math.max(1, Math.floor(spend * x / tot)));
    while (bids.reduce((t, x) => t + x, 0) > bank) bids[bids.indexOf(Math.max(...bids))]--;
    return { type: 'bid', bids: bids.map(x => Math.max(1, x)) };
  }
  return null;
};

/* ---------- Card Chess ---------- */
P['card-janggi'] = B => {
  const s = B.s, v = B.v;
  if (v.phase === 'arrange') return { type: 'arrange', order: sh(['mouse', 'monkey', 'giraffe', 'elephant', 'horse']).slice(0, v.needCount) };
  const opp = 1 - B.seat;
  const ev = c => {
    if (c.wins[B.seat] > s.wins[B.seat]) return 1e5; if (c.wins[opp] > s.wins[opp]) return -1e5;
    let val = 0; c.pieces.forEach(p => { if (!p.alive) return; const w = p.big ? 50 : 10; val += p.owner === B.seat ? w : -w; });
    const big = c.pieces.find(p => p.big && p.owner === B.seat && p.alive), home = c.homes[opp];
    if (big) val -= (Math.abs(big.r - home[0]) + Math.abs(big.c - home[1])) * 1.5;
    return val;
  };
  return duel(B, v.moves.map(m => ({ type: 'move', pi: m.pi, r: m.r, c: m.c })), (c, o) => (B.g.view(c, o).moves || []).map(m => ({ type: 'move', pi: m.pi, r: m.r, c: m.c })), ev);
};

/* ---------- Color Link ---------- */
function linkSolver(board) {
  const N = Math.round(Math.sqrt(board.length)), MIN = N <= 6 ? 5 : 6, used = new Set(), paths = {};
  const colors = [...new Set(board.filter(x => x !== null))];
  const pieceCells = col => board.map((x, i) => x === col ? i : -1).filter(i => i >= 0);
  colors.sort((a, b) => { const d = c => { const p = pieceCells(c); return p.length === 2 ? Math.abs(Math.floor(p[0] / N) - Math.floor(p[1] / N)) + Math.abs(p[0] % N - p[1] % N) : 0; }; return d(a) - d(b); });
  const nb = i => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dr, dc]) => [Math.floor(i / N) + dr, i % N + dc]).filter(([r, c]) => r >= 0 && c >= 0 && r < N && c < N).map(([r, c]) => r * N + c);
  for (const col of colors) {
    const pc = pieceCells(col), start = pc[0], goal = pc[1];
    let found = null; const stack = [[start]]; let iter = 0;
    while (stack.length && !found && iter++ < 30000) {
      const path = stack.pop(), last = path[path.length - 1];
      if (path.length >= MIN && ((goal !== undefined && last === goal) || (goal === undefined && board[last] === null))) { found = path; break; }
      if (path.length > 22) continue;
      for (const n2 of sh(nb(last))) {
        if (path.includes(n2) || used.has(n2)) continue;
        if (board[n2] !== null && n2 !== goal) continue;
        if (n2 === goal && path.length + 1 < MIN) continue;
        stack.push([...path, n2]);
      }
    }
    if (!found) return null;
    found.forEach(i => used.add(i)); paths[col] = found;
  }
  return paths;
}
P['color-link'] = B => {
  const s = B.s, v = B.v;
  if (v.phase === 'chooseFirst') return { type: 'chooseFirst', first: B.seat };
  if (v.phase === 'prove') { const p = linkSolver(s.board); return p ? { type: 'proof', paths: p } : { type: 'giveUp' }; }
  if (v.phase !== 'place') return null;
  if (B.lvl === 3 && !v.opening && v.lastPlacer !== null && Math.random() < .5 && !linkSolver(s.board)) return { type: 'impossible' };
  const colsLeft = range(s.remaining.length).filter(c => s.remaining[c] > 0);
  const need = v.opening ? 1 : colsLeft.length >= 2 ? 2 : 1;
  for (let t = 0; t < 30; t++) {
    const cols = sh(colsLeft).slice(0, need), empt = sh(range(s.board.length).filter(i => s.board[i] === null));
    const items = cols.map((c, k) => ({ i: empt[k], c }));
    const a = { type: 'place', items };
    const c = B.test(a); if (!c) continue;
    if (B.smart() && c.remaining.some(x => x > 0) && !linkSolver(c.board)) continue;
    return a;
  }
  return undefined;
};

/* ---------- Four Player Three in a Row ---------- */
P['four-player-three'] = B => {
  const s = B.s, col = s.colorOwner.indexOf(B.seat); if (s.turn !== col) return null;
  const cands = []; for (let i = 0; i < 16; i++) { for (const k of [1, 2, 3]) cands.push({ type: 'place', cell: i, count: k }); for (const j of range(16)) cands.push({ type: 'move', from: i, to: j }); }
  if (!B.smart()) return undefined;
  return B.best(sh(cands), c => { const w = c.roundWins.length > s.roundWins.length ? c.roundWins[c.roundWins.length - 1].colors : []; return w.includes(col) ? 1000 : w.length ? -500 : c.supply[col] * .1; });
};

/* ---------- Balance Mancala ---------- */
P['balance-mancala'] = B => {
  const s = B.s; if (s.order[s.turn % s.n] !== B.seat) return null;
  if (s.phase === 'setup') return { type: 'place', space: pick(range(14).filter(i => s.ring[i].length < 2)) };
  const bal = (c, i) => { const x = c.score[i]; return 2 * Math.min(x.r, x.b, x.g) - Math.max(x.r, x.b, x.g); };
  const cands = [];
  range(14).filter(i => s.ring[i].includes(B.seat)).forEach(sp => { const lifted = s.ring[sp]; [...new Set(lifted)].forEach(last => { const order = [...lifted]; order.splice(order.indexOf(last), 1); order.push(last); ['r', 'b', 'g'].forEach(tie => cands.push({ type: 'sow', space: sp, order, tie })); }); });
  if (!B.smart()) return undefined;
  return B.best(cands, c => bal(c, B.seat) - Math.max(...range(c.n).filter(i => i !== B.seat).map(i => bal(c, i))) * .5);
};

/* ---------- Buzz games (simulated recall/arithmetic skill) ---------- */
function buzzBot(B) {
  const s = B.s;
  if (s.phase === 'memo') return s.ready[B.seat] ? null : { type: 'ready' };
  if (s.phase !== 'play' || s.done[B.seat]) return null;
  const found = new Set(s.found.filter(f => f.ok).map(f => f.key));
  const left = s.board.solutions.filter(k => !found.has(k));
  if (s.buzz && s.buzz.seat === B.seat) {
    const correct = Math.random() < ({ 1: .55, 2: .8, 3: .95 }[B.lvl]);
    const key = correct && left.length ? pick(left) : null;
    const picks = key ? key.split(',').map(Number) : [R(s.board.nums ? 19 : 10), R(s.board.nums ? 19 : 10), R(s.board.nums ? 19 : 10)];
    return { type: 'answer', picks };
  }
  if (s.buzz) return null;
  if (!left.length || Math.random() < .25) return { type: 'done' };
  return Math.random() < ({ 1: .05, 2: .1, 3: .18 }[B.lvl]) ? { type: 'buzz' } : null;
}
P['hexagon'] = buzzBot; P['hexagon'].always = true;
P['equation-pyramid'] = buzzBot; P['equation-pyramid'].always = true;

/* ---------- Memory games ---------- */
P['memory-poker'] = B => {
  const s = B.s;
  if (s.phase === 'memo') return s.ready[B.seat] ? null : { type: 'ready' };
  if (s.phase !== 'pick' || s.picks[B.seat]) return null;
  if (!B.smart()) return { type: 'pick', picks: sh(range(16)).slice(0, 2) };
  const { evalPoker5, cmpArr } = require('../util');
  let best = null, bv = null;
  for (let a = 0; a < 16; a++) for (let b = a + 1; b < 16; b++) { const sc = evalPoker5([...s.community, s.grid[a], s.grid[b]]); if (!bv || cmpArr(sc, bv) > 0) { bv = sc; best = [a, b]; } }
  return { type: 'pick', picks: best };
};
P['fragments-of-memory'] = B => {
  const s = B.s;
  if (s.phase === 'memo') return s.ready[B.seat] ? null : { type: 'ready' };
  if (s.phase !== 'quiz' || s.doneAt[B.seat]) return null;
  const q = s.qs[s.idx[B.seat]];
  return { type: 'answer', answer: Math.random() < ({ 1: .75, 2: .88, 3: .97 }[B.lvl]) ? q.a : pick(q.o) };
};
P['montage'] = B => {
  const s = B.s; if (s.phase !== 'stream' || s.buzzed[B.seat].includes(s.idx)) return null;
  if (s.idx === s.stream.repeat) return Math.random() < ({ 1: .25, 2: .45, 3: .7 }[B.lvl]) ? { type: 'buzz' } : null;
  return Math.random() < ({ 1: .02, 2: .01, 3: .002 }[B.lvl]) ? { type: 'buzz' } : null;
};
P['montage'].always = true;

/* ---------- Poker-style games ---------- */
function betByStrength(B, h, strength) {
  const toCall = h.bet - h.committed[B.seat];
  const noisy = B.smart() ? strength : Math.random();
  if (noisy > .75 && h.bet < h.cap) return { type: 'raise', to: Math.min(h.cap, h.bet + 1 + R(Math.max(1, Math.floor((h.cap - h.bet) / 3)))) };
  if (toCall === 0) return { type: 'check' };
  if (noisy > .35 || toCall <= 1) return { type: 'call' };
  return { type: 'fold' };
}
P['sniper-holdem'] = B => {
  const s = B.s, v = B.v;
  if (s.phase === 'between') { if (s.status[B.seat] === 'in' && s.chips[B.seat] >= s.escapeCost && (B.lvl > 1 || Math.random() < .5)) return { type: 'escape' }; return s.ready[B.seat] || s.chips[B.seat] === 0 ? null : { type: 'ready' }; }
  const h = s.hand; if (!h || h.toAct !== B.seat) return null;
  const best = v.me && v.me.best ? v.me.best : null;
  const pr = h.priv[B.seat]; const st = best ? best.cat / 4 : (pr[0] === pr[1] ? .55 : (pr[0] + pr[1]) / 25);
  if (s.phase === 'snipe') {
    if (!B.smart() || Math.random() < .3) return { type: 'pass' };
    const cat = pick([3, 4, 5]); let num = Math.max(...h.board) ;
    if (best && best.cat === cat && best.key === num) num = num > 1 ? num - 1 : num + 1;
    return { type: 'snipe', cat, num: Math.max(1, Math.min(10, num)) };
  }
  return betByStrength(B, h, Math.min(1, st));
};
P['hit-stay'] = B => {
  const s = B.s, h = s.hand; if (!h || h.toAct !== B.seat) return null;
  const tot = [...h.down[B.seat], ...h.up[B.seat]].reduce((t, x) => t + x, 0);
  if (s.phase === 'draw') return { type: (B.smart() ? tot <= h.limit - 3 : Math.random() < .5) && h.deck.length ? 'hit' : 'stay' };
  const st = tot > h.limit ? .05 : 1 - (h.limit - tot) / h.limit;
  return betByStrength(B, h, st);
};
P['big-or-small'] = B => {
  const s = B.s, v = B.v;
  if (s.phase === 'duel' && s.duelist === B.seat) { const hand = v.myHand; const want = B.smart() ? hand.filter(c => c > s.dealerCard) : hand; return { type: 'card', card: pick(want.length ? want : hand) }; }
  if (s.phase === 'bet' && s.bettor === B.seat) {
    const opp = v.oppHand.concat([]); const d = s.dealerCard;
    const pool = s.hands[s.duelist].concat([s.hidden]); // remaining + played: the bot reasons over what could have been played
    const big = pool.filter(c => c > d).length, small = pool.filter(c => c < d).length;
    const call = B.smart() ? (big >= small ? 'big' : 'small') : pick(['big', 'small']);
    const conf = Math.max(big, small) / Math.max(1, big + small);
    const stake = Math.max(1, Math.min(s.chips[B.seat], Math.round(s.chips[B.seat] * (conf - .4) * (B.lvl === 3 ? .6 : .3))));
    return { type: 'bet', call, stake };
  }
  return null;
};
P['big-or-small'].note = 'The bettor reasons over the duelist\'s full remaining hand (public), not the hidden card.';

/* ---------- Remove One ---------- */
P['remove-one'] = B => {
  const s = B.s, v = B.v; if (!s.active.includes(B.seat)) return null;
  if (s.phase === 'place' && !s.placed[B.seat]) { const av = [...v.avail].sort((a, b) => a - b); const two = B.smart() ? [av[0], av[Math.min(av.length - 1, 1 + R(2))]] : sh(av).slice(0, 2); return { type: 'place', left: two[0], right: two[1] }; }
  if (s.phase === 'choose' && s.kept[B.seat] === null) {
    const [a, b] = s.placed[B.seat]; if (!B.smart()) return { type: 'keep', card: pick([a, b]) };
    const contest = c => s.active.filter(i => i !== B.seat && s.placed[i] && s.placed[i].includes(c)).length;
    const ka = contest(a), kb = contest(b);
    return { type: 'keep', card: ka !== kb ? (ka < kb ? a : b) : Math.min(a, b) };
  }
  return null;
};

/* ---------- Triple Dice ---------- */
P['triple-dice'] = B => {
  const s = B.s;
  if (s.phase === 'predict' && !s.pred[B.seat]) { const ds = s.dice[B.seat].map(d => d.v); const pairs = range(7).filter(k => ds.filter(x => x === k).length >= 2).length; return { type: 'predict', pred: B.smart() ? (pairs >= 3 ? 'more' : 'min') : pick(['zero', 'min', 'more', 'max']) }; }
  if (s.phase === 'commit' && s.order[s.turn] === B.seat) {
    const free = s.dice[B.seat].filter(d => !d.used);
    if (!B.smart() || s.pred[B.seat] === 'zero') return { type: 'commit', dice: (s.pred[B.seat] === 'zero' ? [...free].sort((a, b) => a.v - b.v) : sh(free)).slice(0, 3).map(d => d.id) };
    let best = null, bv = -1;
    for (let a = 0; a < free.length; a++) for (let b = a + 1; b < free.length; b++) for (let c = b + 1; c < free.length; c++) {
      const vs = [free[a].v, free[b].v, free[c].v].sort((x, y) => y - x);
      const sc = (vs[0] === vs[2] ? 300 : vs[0] - vs[1] === 1 && vs[1] - vs[2] === 1 ? 200 : vs[0] === vs[1] || vs[1] === vs[2] ? 100 : 0) + vs[0];
      if (sc > bv) { bv = sc; best = [free[a].id, free[b].id, free[c].id]; }
    }
    return { type: 'commit', dice: best };
  }
  return null;
};

/* ---------- Question and Truth ---------- */
P['question-and-truth'] = B => {
  const s = B.s;
  if (s.phase === 'setup') return s.rows[B.seat] ? null : { type: 'random' };
  if (s.phase === 'bid' && s.bids[B.seat] === null) return { type: 'bid', amount: Math.min(s.tokens[B.seat], B.smart() ? 2 + R(3) : R(3)) };
  if (s.phase === 'act' && s.winner === B.seat) return { type: 'ask', q: { kind: pick(['sum3', 'sumSuit', 'countLetter', 'posSuit', 'posHigh', 'posLow', 'posPair']), pos: sh([1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 3), suit: R(4), rank: 1 + R(13) } };
  return null;
};

/* ---------- Secret Number ---------- */
P['secret-number'] = B => {
  const s = B.s;
  if (s.phase === 'contact') {
    const inc = s.requests.find(r => r.to === B.seat); if (inc) return { type: 'respond', id: inc.id, accept: s.tickets[B.seat][inc.ticket] > 0 };
    if (s.done[B.seat]) return null;
    const t = ['plus', 'mul', 'div', 'zero'].find(k => s.tickets[B.seat][k] > 0);
    if (t && Math.random() < .5 && !s.requests.some(r => r.from === B.seat)) return { type: 'request', to: pick(range(s.n).filter(i => i !== B.seat)), ticket: t };
    return { type: 'done' };
  }
  if (s.phase === 'guess' && !s.submitted[B.seat]) return { type: 'guess', guesses: Array(s.n).fill(null), final: true };
  return null;
};

/* ---------- Heavy 13 ---------- */
P['heavy-13'] = B => {
  const s = B.s, sum = a => a.reduce((t, x) => t + x, 0);
  if (s.phase === 'submit' && !s.sub[B.seat]) {
    const cards = s.cards[B.seat], chips = s.chips[B.seat];
    if (!B.smart()) return { type: 'submit', card: pick(cards), chip: pick(chips) };
    const opts = []; cards.forEach(c => [...new Set(chips)].forEach(ch => { const room = ch === 'w' ? Math.max(...['r', 'g', 'b'].map(k => 12 - sum(s.stands[k]))) : 12 - sum(s.stands[ch]); opts.push([room - c, c, ch]); }));
    opts.sort((a, b) => (a[0] >= 0 ? 0 : 1) - (b[0] >= 0 ? 0 : 1) || b[1] - a[1]);
    return { type: 'submit', card: opts[0][1], chip: opts[0][2] };
  }
  if (s.phase === 'place' && s.queue[0] === B.seat) {
    const sub = s.sub[B.seat];
    const stands = sub.chip === 'w' ? ['r', 'g', 'b'] : [sub.chip];
    const safe = stands.filter(k => sum(s.stands[k]) + sub.card < 13);
    if (!safe.length && !s.passed[B.seat] && B.smart()) return { type: 'pass' };
    const st = (safe.length ? safe : stands).sort((a, b) => s.stands[a].length - s.stands[b].length)[0];
    return { type: 'place', stand: st };
  }
  return null;
};

/* ---------- Russian Roulette ---------- */
P['russian-roulette'] = B => {
  const s = B.s; if (s.phase !== 'act' || s.order[s.turn] !== B.seat) return null;
  const cr = s.credits[B.seat], n = s.n, me = B.seat;
  const knows = s.priv[me].slice().reverse().find(x => x.text.startsWith(String.fromCharCode(65 + me)));
  if (B.smart() && knows && /MARKED/.test(knows.text.split(',')[0]) && cr >= 3) return { type: 'rotate', steps: 1 };
  if (B.smart() && cr >= 2 && !knows) return { type: 'private', slot: me };
  if (cr >= 1) return { type: 'public', slot: R(n) };
  return undefined;
};

/* ---------- Gem Black Market ---------- */
P['gem-black-market'] = B => {
  const s = B.s; if (s.phase !== 'swap' || s.seq[s.step] !== B.seat) return null;
  const k = s.known[B.seat] || s.hand[B.seat];
  const others = range(s.n).filter(i => i !== B.seat);
  if (k.k === 'X') return { type: 'swap', target: 'player', idx: pick(others) };
  if (B.smart() && (k.k === 'D' || k.k === 'G')) return { type: 'swap', target: 'buyer', idx: R(3) };
  return { type: 'swap', target: pick(['bin', 'buyer', 'player']), idx: pick(others) % 3 === 0 ? R(3) : pick(others) };
};

/* ---------- Piggy Bank (all drops are public, so a perfect memory knows every jar) ---------- */
P['piggy-bank'] = B => {
  const s = B.s, mem = { 1: .45, 2: .75, 3: .97 }[B.lvl];
  if (s.phase === 'drop' && s.cur === B.seat) return { type: 'drop', b: R(3), w: 1 + R(2), to: pick(range(s.n).filter(i => i !== B.seat)), jar: pick(s.hold[B.seat]) };
  if (s.phase === 'answer' && s.recv === B.seat) { const J = s.jars.find(j => j.id === s.jarInPlay); const t = s.color === 'black' ? J.b : J.w; return { type: 'answer', count: Math.random() < mem ? t : Math.max(0, t + pick([-1, 1])) }; }
  if (s.phase === 'doubt' && s.recv !== B.seat) { const J = s.jars.find(j => j.id === s.jarInPlay); const t = s.color === 'black' ? J.b : J.w; const thinks = Math.random() < mem ? t : t + pick([-1, 1]); return thinks !== s.claim && Math.random() < .6 ? { type: 'doubt' } : null; }
  return null;
};
P['piggy-bank'].always = true;

/* ---------- Auction Bingo ---------- */
P['auction-bingo'] = B => {
  const s = B.s; if (!s.alive.includes(B.seat)) return null;
  if (s.phase === 'name' && !s.named[B.seat]) { const need = ['star', 'circle', 'triangle'].sort((a, b) => s.won[B.seat][a] - s.won[B.seat][b]); return { type: 'name', shape: B.smart() ? need[0] : pick(need) }; }
  if (s.phase === 'bid' && !s.bids[B.seat]) { const c = s.coins[B.seat]; const order = c.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const k = B.smart() ? Math.min(order.length, 1 + R(2)) : 1; return { type: 'bid', coins: order.slice(0, k).map(x => x[1]) }; }
  return null;
};

/* ---------- Time Auction ---------- */
P['time-auction'] = B => {
  const s = B.s;
  if (s.phase === 'gather' && !s.hold[B.seat] && s.bank[B.seat] > 0) return Math.random() < ({ 1: .5, 2: .8, 3: .95 }[B.lvl]) ? { type: 'press' } : null;
  if (s.phase === 'countdown' && s.hold[B.seat] && Math.random() < ({ 1: .15, 2: .1, 3: .05 }[B.lvl])) return { type: 'release' };
  if (s.phase === 'bid' && s.hold[B.seat] && s.rel[B.seat] === null) {
    s.botStop = s.botStop || {}; const key = s.k + ':' + B.seat;
    if (!s.botStop[key]) { const left = s.total - s.k + 1; const share = s.bank[B.seat] / Math.max(1, left); s.botStop[key] = share * ({ 1: .3 + Math.random() * 1.5, 2: .6 + Math.random(), 3: .8 + Math.random() * .7 }[B.lvl]); }
    return B.now - s.start >= s.botStop[key] ? { type: 'release' } : null;
  }
  return null;
};
P['time-auction'].always = true;

/* ---------- Halloween Monster ---------- */
P['halloween-monster'] = B => {
  const s = B.s; if (s.phase !== 'attack' || s.sub[B.seat]) return null;
  const hand = s.hand[B.seat];
  if (!B.smart()) return { type: 'attack', monster: R(3), power: pick(hand) };
  const m = s.monsters.map((x, k) => [x.reward / x.hp, k]).sort((a, b) => b[0] - a[0])[0][1];
  return { type: 'attack', monster: m, power: Math.max(...hand) };
};

/* ---------- Treasure Island ---------- */
P['treasure-island'] = B => {
  const s = B.s;
  if (s.phase === 'auction' && s.bids[B.seat] === null) return { type: 'bid', bid: Math.min(s.chips[B.seat], B.smart() ? 2 + R(4) : R(3)) };
  if (s.phase === 'dig' && !s.digs[B.seat]) {
    const cands = []; s.land.forEach((row, r) => row.forEach((x, c) => { if (!x) return; const ok = s.clues[B.seat].every(cl => cl.at ? (() => { const [ar, ac] = cl.at; const d = (r < ar ? 'N' : r > ar ? 'S' : '') + (c < ac ? 'W' : c > ac ? 'E' : ''); return d === cl.dir; })() : Math.abs(r - cl.dig[0]) + Math.abs(c - cl.dig[1]) === cl.dist); if (ok) cands.push([r, c]); }));
    const [r, c] = B.smart() && cands.length ? pick(cands) : pick(cands.length ? cands : [[4, 4]]);
    return { type: 'dig', r, c };
  }
  return null;
};

/* ---------- Doubt and Bet ---------- */
P['doubt-and-bet'] = B => {
  const s = B.s;
  if (s.phase === 'buy') return s.bought[B.seat] === null ? { type: 'buy', slots: B.smart() ? 1 : 0 } : null;
  const mine = s.hands ? s.hands[B.seat] : [];
  const others = s.alive.filter(i => i !== B.seat).reduce((t, i) => t + s.hands[i].length, 0);
  const expect = col => mine.filter(c => c === col || c === 'rainbow').length + others * 0.28;
  const stake = { c: s.chips[B.seat] > 0 ? 1 : 0, t: s.chips[B.seat] > 0 ? 0 : 1 };
  if (s.phase === 'bid' && s.cur === B.seat) {
    const col = ['red', 'yellow', 'green', 'blue', 'purple'].sort((a, b) => expect(b) - expect(a))[0];
    const base = s.bid ? s.bid.count + 1 : Math.max(1, Math.floor(expect(col) * .8));
    return { type: 'bid', color: s.bid && !B.smart() ? s.bid.color : col, count: Math.min(20, base), stake };
  }
  if (s.phase === 'respond' && s.resp === B.seat) return s.bid.count > expect(s.bid.color) + (B.lvl === 3 ? .5 : 1.5) || s.bid.count >= 20 ? { type: 'doubt' } : { type: 'accept' };
  if (s.phase === 'duel' && s.duelTurn === B.seat) {
    const D = s.duel, other = B.seat === D.b ? D.d : D.b, val = x => D.stake[x].c + D.stake[x].t;
    const need = Math.max(0, val(other) - val(B.seat));
    const c = Math.min(need, s.chips[B.seat]), t = Math.min(need - c, s.tok[B.seat]);
    return { type: 'call', add: { c, t } };
  }
  return null;
};

/* ---------- Crooked Cops ---------- */
P['crooked-cops'] = B => {
  const s = B.s, me = B.seat, adj = s.map.adj;
  if (s.phase === 'setup' && s.pos[me] === null) { let st; do st = R(s.map.st.length); while (s.thieves.includes(me) && s.pieces.includes(st)); return { type: 'place', station: st }; }
  if (s.phase === 'thief' && s.thieves.includes(me) && !s.caught[me] && !s.moved[me]) {
    if (!B.smart()) { const a1 = pick(adj[s.pos[me]]); return { type: 'move', path: [a1] }; }
    const prev = new Map([[s.pos[me], null]]), q = [s.pos[me]]; let goal = null;
    while (q.length && goal === null) { const x = q.shift(); if (s.pieces.includes(x) && x !== s.pos[me]) { goal = x; break; } adj[x].forEach(y => { if (!prev.has(y)) { prev.set(y, x); q.push(y); } }); }
    if (goal === null) return { type: 'move', path: [] };
    const path = []; for (let x = goal; x !== s.pos[me]; x = prev.get(x)) path.unshift(x);
    return { type: 'move', path: path.slice(0, 2) };
  }
  if (s.phase === 'police' && s.officerTurn === me) {
    const corrupt = s.corrupt.includes(me);
    const hit = s.clues[me].concat(s.shared).filter(c => c.hit).map(c => c.st);
    const step = B.smart() && hit.length ? (adj[s.pos[me]].find(x => hit.includes(x)) ?? pick(adj[s.pos[me]])) : pick(adj[s.pos[me]]);
    if (!corrupt && B.smart() && s.thieves.some(t => !s.caught[t] && s.pos[t] === step) && false) return { type: 'arrest', step };
    return { type: Math.random() < (corrupt ? .1 : .35) ? 'arrest' : 'investigate', step };
  }
  if (s.phase === 'vote' && s.officers.includes(me) && s.votes[me] === undefined) { const mates = s.officers.filter(o => o !== me && s.team[o] === s.team[me]); return { type: 'vote', vote: mates.length && Math.random() < .6 ? pick(mates) : null }; }
  return null;
};

/* ---------- Unknown / Rules Race / Virus / Zoo ---------- */
P['unknown'] = B => B.s.phase === 'move' && B.s.order[B.s.turn] === B.seat ? { type: 'move', move: 1 + R(3) } : null;
P['rules-race'] = B => {
  const s = B.s;
  if (s.phase === 'rules') return s.rule[B.seat] ? null : { type: 'rule', trigger: pick(['prison', 'office', 'three', 'half', 'escape', 'overtake']), effect: pick(['adv2', 'card', 'adv1']) };
  if (s.phase === 'office' && s.officeSeat === B.seat) return { type: 'office', choice: B.smart() ? 'again' : 'card' };
  if (s.phase === 'roll' && s.order[s.turn] === B.seat) return s.jail[B.seat] && s.cards[B.seat] ? { type: 'usecard' } : { type: 'roll' };
  return null;
};
P['virus-game'] = B => {
  const s = B.s; if (s.phase !== 'night' || !s.alive[B.seat] || s.ready[B.seat]) return null;
  const role = s.roles[B.seat], living = range(s.n).filter(i => s.alive[i] && i !== B.seat);
  s.botDid = s.botDid || {}; const key = s.round + ':' + B.seat;
  if (!s.botDid[key]) {
    s.botDid[key] = true;
    if (role === 'saboteur' && !s.outbreak) { const t = pick(living.filter(i => s.roles[i] !== 'saboteur')); const sab = range(s.n).find(i => s.roles[i] === 'saboteur' && s.pend.infect && s.pend.infect[i] !== undefined); return { type: 'infect', target: sab !== undefined ? s.pend.infect[sab] : t }; }
    if (role === 'researcher' && !s.pend.research) return { type: 'research', target: pick(living.filter(i => s.roles[i] !== 'researcher')) };
    if (role === 'reporter') return { type: 'report', target: pick(living) };
    if (role === 'marshal' && Math.random() < .3) return { type: 'shoot', target: pick(living) };
  }
  return { type: 'ready' };
};
P['zoo'] = B => {
  const s = B.s;
  if (s.phase === 'arrange') return s.lineSet[B.seat] ? null : { type: 'line', line: s.hand[B.seat], show: R(3) };
  if (s.phase === 'bid' && !s.bids[B.seat] && s.credits[B.seat] > 0) { const line = s.line[B.seat]; const g = B.smart() ? (['A', 'B'].sort((x, y) => s.groups[y].filter(a => line.includes(a)).length - s.groups[x].filter(a => line.includes(a)).length)[0]) : pick(['A', 'B']); return { type: 'bid', group: g, amount: Math.min(s.credits[B.seat], 1 + R(B.smart() ? 4 : 2)), cols: [R(5), R(5), R(5), R(5)] }; }
  return null;
};

/* ---------- Equation High-Low ---------- */
P['equation-high-low'] = B => {
  const s = B.s, h = s.hand; if (!h) return null;
  if (s.phase === 'swap') return h.swapNeed[0] === B.seat ? { type: 'give', give: h.ops[B.seat].includes('-') ? '-' : h.ops[B.seat].includes('+') ? '+' : '×' } : null;
  const cards = h.dealt[B.seat] ? [h.down[B.seat], ...h.up[B.seat]] : [];
  const bestFor = target => {
    if (cards.length !== 4) return null; let best = null;
    const perms = a => a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
    for (const order of perms([0, 1, 2, 3])) for (const ops of perms(h.ops[B.seat])) {
      const nums = order.map(k => cards[k].v); let v = [...nums], o = [...ops], bad = false;
      for (let i = 0; i < o.length;) { if (o[i] === '×' || o[i] === '÷') { if (o[i] === '÷' && v[i + 1] === 0) { bad = true; break; } v.splice(i, 2, o[i] === '×' ? v[i] * v[i + 1] : v[i] / v[i + 1]); o.splice(i, 1); } else i++; }
      if (bad) continue; let r = v[0]; for (let i = 0; i < o.length; i++) r = o[i] === '+' ? r + v[i + 1] : r - v[i + 1];
      const d = Math.abs(r - target); if (!best || d < best.d) best = { d, order, ops, val: r };
    }
    return best;
  };
  if (s.phase === 'formula' && h.live.includes(B.seat) && !h.formula[B.seat]) {
    const hi = bestFor(20), lo = bestFor(1); const f = !hi ? lo : !lo ? hi : (hi.d <= lo.d ? hi : lo);
    return f ? { type: 'formula', order: f.order, ops: f.ops, roots: [] } : undefined;
  }
  if (h.toAct !== B.seat) return null;
  if (s.phase === 'declare') { const v = h.formula[B.seat].value; return { type: 'declare', side: Math.abs(v - 20) <= Math.abs(v - 1) ? 'high' : 'low' }; }
  const hi = bestFor(20), lo = bestFor(1);
  const st = hi && lo ? 1 - Math.min(hi.d, lo.d) / 10 : .5;
  return betByStrength(B, h, Math.max(0, st));
};

/* ---------- Equation Traffic Light (simulated deduction) ---------- */
P['equation-traffic-light'] = B => {
  const s = B.s;
  if (s.phase === 'write') return s.secret[B.seat] ? null : { type: 'random' };
  if (s.phase !== 'guess' || s.guess[B.seat]) return null;
  s.botSolveTurn = s.botSolveTurn || {}; if (!s.botSolveTurn[B.seat]) s.botSolveTurn[B.seat] = { 1: 9, 2: 6, 3: 4 }[B.lvl] + R(3);
  const target = s.secret[1 - B.seat];
  if (s.turn >= s.botSolveTurn[B.seat]) return { type: 'guess', formula: target };
  const { _internals } = require('../games/s3/finalsAndPrison');
  return { type: 'guess', formula: _internals.randomFormula() };
};

/* ---------- Gradation ---------- */
P['gradation'] = B => {
  const s = B.s; if (!s.duel.includes(B.seat)) return null;
  if (s.phase === 'rows') return s.rows[B.seat] ? null : { type: 'row', row: B.lvl === 3 ? [1, 2, 3, 5, 6, 6, 7] : B.lvl === 2 ? [0, 1, 3, 4, 5, 6, 9] : [0, 0, 1, 1, 2, 2, 3] };
  const row = s.rows[B.seat], free = range(7).filter(i => !s.played[B.seat][i]);
  if (s.phase === 'lead' && s.leader === B.seat) return { type: 'box', box: B.smart() ? free.sort((a, b) => row[a] - row[b])[Math.floor(free.length / 2)] : pick(free) };
  if (s.phase === 'answer' && s.leader !== B.seat) {
    const shade = ['black', 'silver', 'grey', 'white', 'grey', 'silver', 'black'][s.lead]; const guess = { black: 4, silver: 4, grey: 4, white: 4 }[shade] + (s.lead === 6 ? 3 : s.lead === 0 ? -3 : 0);
    const beat = free.filter(i => row[i] > guess).sort((a, b) => row[a] - row[b]);
    return { type: 'box', box: B.smart() && beat.length ? beat[0] : free.sort((a, b) => row[a] - row[b])[0] };
  }
  return null;
};

/* ---------- Tower of Equations (searches up to 2 moves) ---------- */
P['tower-of-equations'] = B => {
  const s = B.s;
  if (s.phase === 'declare' && s.decl[B.seat] === undefined) {
    const plan = toeSearch(B, s, B.lvl === 1 ? 1 : 2);
    if (plan && (!s.best || plan.length < s.best.moves) && Math.random() < B.skill) { s.botPlans = s.botPlans || {}; s.botPlans[B.seat] = plan; return { type: 'declare', moves: plan.length }; }
    return s.first !== null ? { type: 'pass' } : null;
  }
  if (s.phase === 'attempt' && s.attempter === B.seat) { const plan = (s.botPlans || {})[B.seat]; if (plan && plan[s.used]) return plan[s.used]; return { type: 'giveup' }; }
  return null;
};
function toeSearch(B, s, depth) {
  const moves = st => { const out = []; st.towers.forEach((t, ti) => t.forEach((_, idx) => out.push({ type: 'flip', tower: ti, idx }))); st.towers.forEach((t, from) => { for (let k = 1; k <= Math.min(3, t.length); k++) for (let to = 0; to < 3; to++) if (to !== from) { const ids = t.slice(t.length - k); for (let m = 0; m < 1 << k; m++) out.push({ type: 'move', from, to, count: k, flips: ids.filter((_, j) => m >> j & 1) }); } }); return out; };
  const solved = st => st.towers.some(t => { if (t.length !== st.floors) return false; const top = t.map(id => st.blocks[id]).reverse(); if (!top[0].up || top.slice(1).some(b => b.up)) return false; const toks = []; top.forEach((b, i) => { if (i === 0) toks.push(b.n); else toks.push(b.op, b.m); }); let v = [toks[0]], o = []; for (let i = 1; i < toks.length; i += 2) { o.push(toks[i]); v.push(toks[i + 1]); } for (let i = 0; i < o.length;) { if (o[i] === '×') { v.splice(i, 2, v[i] * v[i + 1]); o.splice(i, 1); } else i++; } let r = v[0]; o.forEach((op, i) => r = op === '+' ? r + v[i + 1] : r - v[i + 1]); return r === st.target; });
  const apply = (st, m) => { const c = { towers: st.towers.map(t => [...t]), blocks: st.blocks.map(b => ({ ...b })), floors: st.floors, target: st.target }; if (m.type === 'flip') { const id = c.towers[m.tower][m.idx]; c.blocks[id].up = !c.blocks[id].up; } else { const lifted = c.towers[m.from].splice(c.towers[m.from].length - m.count, m.count); lifted.forEach(id => { if (m.flips.includes(id)) c.blocks[id].up = !c.blocks[id].up; }); c.towers[m.to].push(...lifted); } return c; };
  const root = { towers: s.towers, blocks: s.blocks, floors: s.floors, target: s.target };
  for (const m1 of moves(root)) { const a = apply(root, m1); if (solved(a)) return [m1]; }
  if (depth < 2) return null;
  let n = 0;
  for (const m1 of moves(root)) { const a = apply(root, m1); for (const m2 of moves(a)) { if (++n > 25000) return null; if (solved(apply(a, m2))) return [m1, m2]; } }
  return null;
}

/* ---------- Hidden Word ---------- */
P['hidden-word'] = B => {
  const s = B.s;
  if (s.phase === 'choose') return s.word[B.seat] ? null : { type: 'choose', word: s.env[B.seat][0] };
  if (s.phase === 'clue' && s.giver === B.seat) { const w = s.word[B.seat], k = s.clues[B.seat].length; return { type: 'clue', clue: k === 0 ? `${w.length} letters` : k === 1 ? `starts with ${w[0].toUpperCase()}` : `ends with ${w[w.length - 1].toUpperCase()}` }; }
  if (s.phase === 'guess' && s.giver !== B.seat && s.guess[B.seat] === undefined && !s.solved[s.giver].includes(B.seat)) {
    const { WORDS } = require('./words');
    let cands = WORDS; s.clues[s.giver].forEach(c => { let m; if ((m = c.match(/^(\d+) letters$/))) cands = cands.filter(w => w.length === +m[1]); if ((m = c.match(/^starts with (\w)$/i))) cands = cands.filter(w => w[0] === m[1].toLowerCase()); if ((m = c.match(/^ends with (\w)$/i))) cands = cands.filter(w => w.endsWith(m[1].toLowerCase())); });
    return { type: 'guess', guess: B.smart() && cands.length ? pick(cands) : pick(WORDS) };
  }
  return null;
};

/* ---------- Mystery Stock Market ---------- */
P['mystery-stock-market'] = B => {
  const s = B.s; if (s.phase !== 'trade' || s.done[B.seat]) return null;
  s.botOrders = s.botOrders || {}; const key = s.round + ':' + B.seat;
  if (!s.botOrders[key]) {
    s.botOrders[key] = true;
    const trend = s.stocks.map((st, k) => [st.hist.length > 1 ? st.price - st.hist[st.hist.length - 2] : 0, k]).sort((a, b) => b[0] - a[0]);
    const sellK = s.hold[B.seat].findIndex((q, k) => q > 0 && trend.find(t => t[1] === k)[0] < 0);
    if (B.smart() && sellK >= 0) return { type: 'order', stock: sellK, qty: -s.hold[B.seat][sellK] };
    const k = B.smart() ? trend[0][1] : R(7); const qty = Math.floor(s.cash[B.seat] * .4 / s.stocks[k].price);
    if (qty > 0) return { type: 'order', stock: k, qty: Math.min(50, qty) };
  }
  return { type: 'done' };
};

/* ---------- Either Or (simulated counting skill) ---------- */
P['either-or'] = B => {
  const s = B.s;
  if (s.phase.startsWith('sel')) return s.choice[B.seat] !== null ? null : { type: 'choose', choice: s.phase === 'sel3' ? (B.lvl === 3 ? 'challenge' : pick(s.opts)) : pick(s.opts) };
  if (['cubes', 'rects', 'challenge'].includes(s.phase) && s.inGame[B.seat] && s.solvedAt[B.seat] === null && !s.failed[B.seat] && B.now >= s.lock[B.seat]) {
    if (Math.random() > ({ 1: .08, 2: .14, 3: .22 }[B.lvl])) return null;
    return { type: 'answer', answer: Math.random() < ({ 1: .5, 2: .75, 3: .92 }[B.lvl]) ? s.puzzle.secret : s.puzzle.secret + pick([-2, -1, 1, 2]) };
  }
  return null;
};
P['either-or'].always = true;

/* ---------- Lay the Grass (S3) & Laying Grass (S1) ---------- */
const PO = require('../games/poly');
P['lay-the-grass'] = B => {
  const s = B.s;
  if (s.phase === 'pick') return s.tile[B.seat] !== null ? null : { type: 'pick', size: B.smart() ? 6 + R(4) : 3 + R(7) };
  if (s.phase === 'stance') return s.stance[B.seat] !== null ? null : { type: 'stance', stance: B.lvl === 3 && Math.random() < .5 ? 'attack' : 'defence' };
  if (s.phase === 'lay' && s.queue[0] === B.seat) {
    const tiles = { 3: [[0, 0], [0, 1], [1, 0]], 4: [[0, 0], [0, 1], [0, 2], [1, 1]], 5: [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2]], 6: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]], 7: [[0, 1], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]], 8: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]], 9: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]] };
    for (const v of sh(PO.variants(tiles[s.tile[B.seat]], false))) for (let r = 0; r < s.H; r++) for (let c = 0; c < s.W; c++) { const cells = v.map(([a, b]) => [a + r, b + c]); if (cells.every(([a, b]) => a < s.H && b < s.W && s.park[a][b] && s.owner[a][b] < 0)) return { type: 'lay', cells }; }
    return { type: 'giveup' };
  }
  return null;
};
P['laying-grass'] = B => {
  const s = B.s; if (s.order[s.turn] !== B.seat) return null;
  if (s.phase === 'base') { for (let t = 0; t < 200; t++) { const r = R(s.N), c = R(s.N); const a = { type: 'base', r, c }; if (B.legal(a)) return a; } return undefined; }
  const tile = s.queue[s.qi]; let best = null, bv = -1;
  for (const v of PO.variants(tile, true)) for (let r = 0; r < s.N; r++) for (let c = 0; c < s.N; c++) {
    const cells = v.map(([a, b]) => [a + r, b + c]); if (cells.some(([a, b]) => a >= s.N || b >= s.N || s.grid[a][b] >= 0)) continue;
    const a = { type: 'tile', cells };
    if (!B.smart()) { if (B.legal(a)) return a; continue; }
    const cl = B.test(a); if (!cl) continue;
    const N = cl.N, dp = range(N).map(() => Array(N).fill(0)); let sq = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (cl.grid[i][j] === B.seat) { dp[i][j] = i && j ? Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]) + 1 : 1; sq = Math.max(sq, dp[i][j]); }
    const val = sq * 10 + Math.random(); if (val > bv) { bv = val; best = a; }
  }
  return best || { type: 'discard' };
};

/* ---------- Cooperative Puzzle (bots know where pieces go once they study the outline) ---------- */
P['cooperative-puzzle'] = B => {
  const s = B.s; if (s.phase !== 'play') return null;
  const idx = range(s.pz.pieces.length).find(i => !s.placed[i]);
  if (idx === undefined) return null;
  const sol = s.pz.solution[idx];
  return Math.random() < ({ 1: .4, 2: .7, 3: .95 }[B.lvl]) ? { type: 'place', p: idx, cells: sol } : null;
};
P['cooperative-puzzle'].always = true;

/* ---------- Scale Game (simulated deduction) ---------- */
P['scale-game'] = B => { const p = B.s.p[B.seat]; return p.done ? null : { type: 'botsolve', cubes: { 1: 34, 2: 24, 3: 16 }[B.lvl] + R(8), wrong: B.lvl === 1 ? R(3) : 0 }; };

/* ---------- Four simultaneous-choice games ---------- */
P['remove-one'].always = false;

module.exports = P;

const GEN = require('./genius');
Object.assign(module.exports, GEN.P);
