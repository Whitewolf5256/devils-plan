/* The Genius — board duels */
const { assert, log, shuffle, range, rint, pick } = require('../../util');
const GM = (season, type, day) => ({ season, meta: { show: 'genius', type, day } });
const end = (s, msg) => { s.over = true; s.phase = 'over'; s.deadline = null; s.result = msg; log(s, msg); };
const timerOpt = (def = 60) => ({ key: 'timer', label: 'Move timer', default: def, choices: [{ value: 0, label: 'None' }, { value: 30, label: '30s' }, { value: 60, label: '60s' }, { value: 90, label: '90s' }] });

/* ================= Twelve Janggi (S3 final) ================= */
const TJ_MOVES = { K: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], G: [[1, 0], [-1, 0], [0, 1], [0, -1]], M: [[1, 1], [1, -1], [-1, 1], [-1, -1]], C: [[-1, 0]], H: [[1, 0], [-1, 0], [0, 1], [0, -1], [-1, 1], [-1, -1]] };
function tjMoves(s, seat) {
  const out = [], fw = seat === 0 ? 1 : -1;
  s.board.forEach((p, i) => {
    if (!p || p.o !== seat) return; const r = Math.floor(i / 3), c = i % 3;
    TJ_MOVES[p.t].forEach(([dr, dc]) => { const r2 = r + dr * fw, c2 = c + dc; if (r2 < 0 || r2 > 3 || c2 < 0 || c2 > 2) return; const q = s.board[r2 * 3 + c2]; if (q && q.o === seat) return; out.push({ type: 'move', from: i, to: r2 * 3 + c2 }); });
  });
  const enemyRow = seat === 0 ? 0 : 3;
  [...new Set(s.hand[seat])].forEach(t => s.board.forEach((q, i) => { if (!q && Math.floor(i / 3) !== enemyRow) out.push({ type: 'drop', piece: t, to: i }); }));
  return out;
}
const twelveJanggi = {
  id: 'twelve-janggi', name: 'Twelve Janggi', ...GM(3, 'Death match', 7), min: 2, max: 2,
  options: [timerOpt(60)],
  active: s => [s.turn],
  setup({ names, options, now }) {
    const board = Array(12).fill(null), put = (r, c, t, o) => board[r * 3 + c] = { t, o };
    put(3, 0, 'M', 0); put(3, 1, 'K', 0); put(3, 2, 'G', 0); put(2, 1, 'C', 0);
    put(0, 0, 'G', 1); put(0, 1, 'K', 1); put(0, 2, 'M', 1); put(1, 1, 'C', 1);
    return { names, n: 2, board, hand: [[], []], turn: rint(0, 1), plies: 0, kingTry: [false, false], timer: Number(options.timer) || 0, deadline: options.timer ? now + options.timer * 1000 : null, last: null, over: false, result: '', log: [] };
  },
  action(s, seat, a, now) {
    assert(seat === s.turn, 'Not your turn');
    const mv = tjMoves(s, seat).find(m => m.type === a.type && m.to === Number(a.to) && (a.type === 'move' ? m.from === Number(a.from) : m.piece === a.piece));
    assert(mv, 'Illegal move');
    if (mv.type === 'move') {
      const p = s.board[mv.from], victim = s.board[mv.to];
      s.board[mv.from] = null; s.board[mv.to] = p;
      if (victim) { s.hand[seat].push(victim.t === 'H' ? 'C' : victim.t); log(s, `${s.names[seat]} captures a ${TJ_NAME[victim.t]}.`); if (victim.t === 'K') return end(s, `${s.names[seat]} captures the king and wins!`); }
      const backRow = seat === 0 ? 0 : 3;
      if (p.t === 'C' && Math.floor(mv.to / 3) === backRow) { p.t = 'H'; log(s, 'The man is promoted to a lord.'); }
      if (p.t === 'K' && Math.floor(mv.to / 3) === backRow) s.kingTry[seat] = true;
    } else { s.board[mv.to] = { t: mv.piece, o: seat }; s.hand[seat].splice(s.hand[seat].indexOf(mv.piece), 1); }
    s.last = mv; s.plies++; s.turn = 1 - seat;
    const kIdx = s.board.findIndex(p => p && p.t === 'K' && p.o === s.turn);
    if (s.kingTry[s.turn] && kIdx >= 0 && Math.floor(kIdx / 3) === (s.turn === 0 ? 0 : 3)) return end(s, `${s.names[s.turn]}'s king survives in enemy territory — victory!`);
    s.kingTry[s.turn] = false;
    if (s.plies >= 200) return end(s, 'Draw after 200 moves.');
    s.deadline = s.timer ? now + s.timer * 1000 : null;
  },
  tick(s, now) { if (s.over || !s.deadline || now < s.deadline) return false; this.action(s, s.turn, pick(tjMoves(s, s.turn)), now); return true; },
  view(s, seat) { return { board: s.board, hand: s.hand, turn: s.turn, moves: seat === s.turn && !s.over ? tjMoves(s, seat) : [], last: s.last, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
const TJ_NAME = { K: 'king', G: 'general', M: 'minister', C: 'man', H: 'lord' };

/* ================= Memory Maze (S3) ================= */
const MZ = 7;
function mzKey(a, b) { return a < b ? a + '-' + b : b + '-' + a; }
function mzBfs(walls, from, to) { const d = Array(49).fill(-1); d[from] = 0; const q = [from]; while (q.length) { const x = q.shift(); for (const y of mzNb(x)) if (d[y] < 0 && !walls.has(mzKey(x, y))) { d[y] = d[x] + 1; q.push(y); } } return d[to]; }
function mzNb(x) { const r = Math.floor(x / MZ), c = x % MZ, out = []; if (r > 0) out.push(x - MZ); if (r < MZ - 1) out.push(x + MZ); if (c > 0) out.push(x - 1); if (c < MZ - 1) out.push(x + 1); return out; }
const memoryMaze = {
  id: 'memory-maze', name: 'Memory Maze', ...GM(3, 'Death match', 8), min: 2, max: 2,
  options: [timerOpt(60)],
  active: s => [s.turn],
  setup({ names, options, now }) {
    const starts = [0, MZ - 1], goals = [48, 42];
    let walls;
    for (let t = 0; t < 2000; t++) {
      const all = []; for (let x = 0; x < 49; x++) mzNb(x).forEach(y => { if (x < y) all.push(mzKey(x, y)); });
      walls = new Set(shuffle(all).slice(0, 32));
      const d0 = mzBfs(walls, starts[0], goals[0]), d1 = mzBfs(walls, starts[1], goals[1]);
      if (d0 > 0 && d0 === d1 && d0 >= 12) break;
    }
    return { names, n: 2, walls, starts, goals, pos: [...starts], doubles: [2, 2], turn: rint(0, 1), hits: [], trail: [[], []], timer: Number(options.timer) || 0, deadline: options.timer ? now + options.timer * 1000 : null, over: false, result: '', log: ['32 invisible walls. Move exactly 3 steps a turn — hit a wall and you go back to the start.'] };
  },
  action(s, seat, a, now) {
    assert(seat === s.turn, 'Not your turn');
    const path = (a.path || []).map(Number), dbl = path.length === 6;
    assert(path.length === 3 || (dbl && s.doubles[seat] > 0), dbl ? 'No double moves left' : 'Move exactly 3 steps');
    let prev = s.pos[seat];
    for (const nx of path) { assert(mzNb(prev).includes(nx), 'Steps must be to neighbouring squares'); prev = nx; }
    if (dbl) s.doubles[seat]--;
    let cur = s.pos[seat]; const done = [];
    for (const nx of path) {
      if (s.walls.has(mzKey(cur, nx))) { s.hits.push({ seat, from: cur, to: nx }); log(s, `${s.names[seat]} hits a wall and returns to the start!`); s.pos[seat] = s.starts[seat]; s.trail[seat] = []; return mzNext(s, now); }
      cur = nx; done.push(nx);
      if (cur === s.goals[seat]) { s.pos[seat] = cur; return end(s, `${s.names[seat]} escapes the maze and wins!`); }
    }
    s.pos[seat] = cur; s.trail[seat].push(...done); log(s, `${s.names[seat]} moves ${dbl ? 6 : 3} steps safely.`); mzNext(s, now);
  },
  tick(s, now) { if (s.over || !s.deadline || now < s.deadline) return false; log(s, `${s.names[s.turn]} ran out of time.`); mzNext(s, now); return true; },
  view(s, seat) { return { N: MZ, pos: s.pos, starts: s.starts, goals: s.goals, doubles: s.doubles, turn: s.turn, lastHit: s.hits[s.hits.length - 1] || null, myTrail: seat >= 0 ? s.trail[seat] : [], walls: s.over ? [...s.walls] : null, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function mzNext(s, now) { s.turn = 1 - s.turn; s.deadline = s.timer ? now + s.timer * 1000 : null; }

/* ================= Monorail (S3) ================= */
const MR_N = 12, CONN = { H: 'WE', V: 'NS', NE: 'NE', NW: 'NW', SE: 'SE', SW: 'SW' }, DIR = { N: [-1, 0, 'S'], S: [1, 0, 'N'], E: [0, 1, 'W'], W: [0, -1, 'E'] };
function mrLoop(tiles) {
  const keys = Object.keys(tiles); if (keys.length < 4) return false;
  for (const k of keys) { const [r, c] = k.split(',').map(Number); for (const d of CONN[tiles[k]]) { const [dr, dc, back] = DIR[d]; const nk = (r + dr) + ',' + (c + dc); if (!tiles[nk] || !CONN[tiles[nk]].includes(back)) return false; } }
  const seen = new Set([keys[0]]), q = [keys[0]];
  while (q.length) { const k = q.pop(); const [r, c] = k.split(',').map(Number); for (const d of CONN[tiles[k]]) { const [dr, dc] = DIR[d]; const nk = (r + dr) + ',' + (c + dc); if (!seen.has(nk)) { seen.add(nk); q.push(nk); } } }
  return seen.size === keys.length;
}
const monorail = {
  id: 'monorail', name: 'Monorail', ...GM(3, 'Death match', 10), min: 2, max: 2,
  options: [],
  active: s => s.phase === 'play' ? [s.turn] : [],
  setup({ names }) { const c = MR_N / 2; return { names, n: 2, tiles: { [`${c},${c - 1}`]: 'H', [`${c},${c}`]: 'H' }, stations: [`${c},${c - 1}`, `${c},${c}`], pool: { straight: 6, curve: 10 }, turn: rint(0, 1), prover: null, caller: null, phase: 'play', last: [], over: false, result: '', log: ['Complete one closed loop through both stations — whoever places the last tile wins.'] }; },
  action(s, seat, a) {
    assert(s.phase === 'play' && seat === s.turn, 'Not your turn');
    if (a.type === 'impossible') { assert(s.prover === null, 'Already called'); s.caller = seat; s.prover = 1 - seat; s.turn = s.prover; log(s, `${s.names[seat]} declares the loop impossible! ${s.names[s.prover]} must finish it alone.`); return; }
    if (a.type === 'giveup') { assert(s.prover === seat, 'Only after an impossible call'); return end(s, `${s.names[seat]} cannot finish — ${s.names[s.caller]} wins!`); }
    const items = (a.items || []).map(x => ({ r: Number(x.r), c: Number(x.c), t: String(x.t) }));
    assert(items.length >= 1 && items.length <= 3, 'Place 1–3 tiles');
    assert(items.every(x => CONN[x.t] && x.r >= 0 && x.c >= 0 && x.r < MR_N && x.c < MR_N && !s.tiles[x.r + ',' + x.c]), 'Place tiles on empty squares');
    const rows = new Set(items.map(x => x.r)), cols = new Set(items.map(x => x.c));
    const line = rows.size === 1 ? items.map(x => x.c).sort((a, b) => a - b) : cols.size === 1 ? items.map(x => x.r).sort((a, b) => a - b) : null;
    assert(line && line.every((v, i) => i === 0 || v === line[i - 1] + 1), 'Tiles must form one straight line without gaps');
    assert(items.some(x => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dr, dc]) => s.tiles[(x.r + dr) + ',' + (x.c + dc)])), 'At least one tile must touch the track');
    const need = { straight: items.filter(x => x.t === 'H' || x.t === 'V').length, curve: items.filter(x => x.t.length === 2).length };
    assert(need.straight <= s.pool.straight && need.curve <= s.pool.curve, 'Not enough tiles of that kind left');
    s.pool.straight -= need.straight; s.pool.curve -= need.curve;
    items.forEach(x => s.tiles[x.r + ',' + x.c] = x.t); s.last = items.map(x => x.r + ',' + x.c);
    log(s, `${s.names[seat]} places ${items.length} tile${items.length > 1 ? 's' : ''}.`);
    if (mrLoop(s.tiles)) return end(s, `${s.names[seat]} closes the loop and wins!`);
    if (!s.pool.straight && !s.pool.curve) return end(s, s.prover !== null ? `${s.names[s.prover]} ran out of tiles — ${s.names[s.caller]} wins!` : 'Out of tiles — nobody completed the loop. Draw.');
    if (s.prover === null) s.turn = 1 - seat;
  },
  view(s) { return { N: MR_N, tiles: s.tiles, stations: s.stations, pool: s.pool, turn: s.turn, prover: s.prover, caller: s.caller, last: s.last, phase: s.phase, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
monorail._loop = mrLoop;

/* ================= Number Janggi (S4 final) ================= */
const NJ_W = 6, NJ_H = 9;
const numberJanggi = {
  id: 'number-janggi', name: 'Number Janggi', ...GM(4, 'Final', 12), min: 2, max: 2, secret: true,
  options: [timerOpt(60)],
  active: s => s.phase === 'setup' ? [0, 1].filter(i => !s.ready[i]) : [s.turn],
  setup({ names, options }) {
    const s = { names, n: 2, board: Array(NJ_W * NJ_H).fill(null), ready: [false, false], turn: rint(0, 1), timer: Number(options.timer) || 0, phase: 'setup', last: null, over: false, result: '', log: ['Arrange your hidden pieces (shuffle until you like it), then lock in.'] };
    [0, 1].forEach(o => njShuffle(s, o)); return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'setup') { assert(!s.ready[seat], 'Locked'); if (a.type === 'shuffle') return njShuffle(s, seat); s.ready[seat] = true; if (s.ready.every(Boolean)) { s.phase = 'play'; s.deadline = s.timer ? now + s.timer * 1000 : null; } return; }
    assert(seat === s.turn, 'Not your turn');
    const from = Number(a.from), to = Number(a.to), p = s.board[from];
    assert(p && p.o === seat && p.t !== 'mine', 'Move one of your pieces (mines cannot move)');
    const fr = Math.floor(from / NJ_W), fc = from % NJ_W, tr = Math.floor(to / NJ_W), tc = to % NJ_W;
    assert(tr >= 0 && tr < NJ_H && Math.abs(fr - tr) + Math.abs(fc - tc) === 1, 'Move one square orthogonally');
    const q = s.board[to]; assert(!q || q.o !== seat, 'That square is yours');
    s.last = { from, to };
    if (!q) { s.board[to] = p; s.board[from] = null; }
    else {
      p.seen = q.seen = true;
      if (q.t === 'king') { s.board[to] = p; s.board[from] = null; return end(s, `${s.names[seat]} captures the king and wins!`); }
      if (q.t === 'mine') { s.board[from] = null; log(s, `${s.names[seat]}'s ${njName(p)} steps on a mine!`); }
      else if (p.t === 'king') { s.board[from] = null; return end(s, `${s.names[seat]}'s king attacked and fell — ${s.names[1 - seat]} wins!`); }
      else {
        const x = p.v, y = q.v; const w = x === y ? 0 : (x + y >= 10 ? (x > y ? 1 : -1) : (x < y ? 1 : -1));
        log(s, `Battle: ${x} vs ${y} — ${w === 0 ? 'both fall' : w > 0 ? s.names[seat] + ' wins' : s.names[1 - seat] + ' wins'}.`);
        if (w === 0) { s.board[from] = null; s.board[to] = null; } else if (w > 0) { s.board[to] = p; s.board[from] = null; } else s.board[from] = null;
      }
    }
    const kIdx = s.board.findIndex(b => b && b.o === seat && b.t === 'king');
    if (kIdx >= 0 && Math.floor(kIdx / NJ_W) === (seat === 0 ? 0 : NJ_H - 1)) return end(s, `${s.names[seat]}'s king reaches the far side and wins!`);
    if (!s.board.some(b => b && b.o === 1 - seat && b.t === 'num')) return end(s, `${s.names[seat]} eliminates every enemy number and wins!`);
    s.turn = 1 - seat; s.deadline = s.timer ? now + s.timer * 1000 : null;
  },
  tick(s, now) { if (s.over || !s.deadline || now < s.deadline || s.phase !== 'play') return false; s.turn = 1 - s.turn; s.deadline = s.timer ? now + s.timer * 1000 : null; return true; },
  view(s, seat) { return { W: NJ_W, H: NJ_H, phase: s.phase, ready: s.ready, turn: s.turn, last: s.last, board: s.board.map(p => p ? (p.o === seat || p.seen || s.over ? { o: p.o, t: p.t, v: p.v, seen: !!p.seen } : { o: p.o, hidden: true }) : null), deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function njName(p) { return p.t === 'num' ? p.v : p.t; }
function njShuffle(s, o) {
  for (let i = 0; i < s.board.length; i++) if (s.board[i] && s.board[i].o === o) s.board[i] = null;
  const rows = o === 0 ? [NJ_H - 1, NJ_H - 2, NJ_H - 3] : [0, 1, 2];
  const cells = shuffle(rows.flatMap(r => range(NJ_W).map(c => r * NJ_W + c))).slice(0, 14);
  const pcs = [...range(10).map(v => ({ t: 'num', v: v + 1 })), { t: 'mine' }, { t: 'mine' }, { t: 'mine' }, { t: 'king' }];
  shuffle(pcs).forEach((p, k) => s.board[cells[k]] = { ...p, o });
  const kIdx = s.board.findIndex(b => b && b.o === o && b.t === 'king'); const back = o === 0 ? NJ_H - 1 : 0;
  if (Math.floor(kIdx / NJ_W) !== back) { const sw = range(NJ_W).map(c => back * NJ_W + c).find(i => s.board[i] && s.board[i].o === o); if (sw !== undefined) [s.board[kIdx], s.board[sw]] = [s.board[sw], s.board[kIdx]]; }
}

/* ================= Laser Chess (S2) ================= */
/* dirs: 0 N, 1 E, 2 S, 3 W. Pyramid o: mirror faces o and o+1. Scarab o: 0 '/', 1 '\'. Anubis o: shield facing o. */
const LC_D = [[-1, 0], [0, 1], [1, 0], [0, -1]];
function lcFire(board, seat) {
  const li = board.findIndex(p => p && p.t === 'L' && p.o === seat); if (li < 0) return { path: [], hit: null };
  let r = Math.floor(li / 8), c = li % 8, d = board[li].d; const path = [li];
  for (let guard = 0; guard < 100; guard++) {
    r += LC_D[d][0]; c += LC_D[d][1]; if (r < 0 || r > 7 || c < 0 || c > 7) return { path, hit: null };
    const i = r * 8 + c; path.push(i); const p = board[i]; if (!p) continue;
    const face = (d + 2) % 4;
    if (p.t === 'P') { if (face === p.d) d = (p.d + 1) % 4; else if (face === (p.d + 1) % 4) d = p.d; else return { path, hit: i }; continue; }
    if (p.t === 'S') { d = p.d === 0 ? [1, 0, 3, 2][d] : [3, 2, 1, 0][d]; continue; }
    if (p.t === 'A') return face === p.d ? { path, hit: null } : { path, hit: i };
    if (p.t === 'L') return { path, hit: null };
    return { path, hit: i };
  }
  return { path, hit: null };
}
function lcSetup() {
  const b = Array(64).fill(null), put = (r, c, t, o, d) => b[r * 8 + c] = { t, o, d };
  put(7, 7, 'L', 0, 0); put(0, 0, 'L', 1, 2);
  put(7, 3, 'K', 0, 0); put(0, 4, 'K', 1, 2);
  put(7, 2, 'A', 0, 0); put(7, 4, 'A', 0, 0); put(0, 3, 'A', 1, 2); put(0, 5, 'A', 1, 2);
  put(6, 3, 'S', 0, 0); put(6, 4, 'S', 0, 1); put(1, 4, 'S', 1, 0); put(1, 3, 'S', 1, 1);
  [[5, 0, 1], [4, 2, 0], [5, 6, 3], [3, 7, 0], [6, 1, 0], [4, 5, 2]].forEach(([r, c, d]) => put(r, c, 'P', 0, d));
  [[2, 7, 3], [3, 5, 2], [2, 1, 1], [4, 0, 2], [1, 6, 2], [3, 2, 0]].forEach(([r, c, d]) => put(r, c, 'P', 1, d));
  return b;
}
function lcMoves(s, seat) {
  const out = [];
  s.board.forEach((p, i) => {
    if (!p || p.o !== seat) return;
    if (p.t === 'L') { out.push({ type: 'rotate', at: i, dir: 1 }, { type: 'rotate', at: i, dir: -1 }); return; }
    out.push({ type: 'rotate', at: i, dir: 1 }, { type: 'rotate', at: i, dir: -1 });
    const r = Math.floor(i / 8), c = i % 8;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { if (!dr && !dc) continue; const r2 = r + dr, c2 = c + dc; if (r2 < 0 || r2 > 7 || c2 < 0 || c2 > 7) continue; const q = s.board[r2 * 8 + c2]; if (!q || (p.t === 'S' && (q.t === 'P' || q.t === 'A'))) out.push({ type: 'move', from: i, to: r2 * 8 + c2 }); }
  });
  return out;
}
const laserChess = {
  id: 'laser-chess', name: 'Laser Chess', ...GM(2, 'Death match', 5), min: 2, max: 2,
  options: [timerOpt(90)],
  active: s => [s.turn],
  setup({ names, options, now }) { return { names, n: 2, board: lcSetup(), turn: rint(0, 1), beam: null, plies: 0, timer: Number(options.timer) || 0, deadline: options.timer ? now + options.timer * 1000 : null, over: false, result: '', log: ['Move or rotate one piece — then your laser fires.'] }; },
  action(s, seat, a, now) {
    assert(seat === s.turn, 'Not your turn');
    const mv = lcMoves(s, seat).find(m => m.type === a.type && (m.type === 'move' ? m.from === Number(a.from) && m.to === Number(a.to) : m.at === Number(a.at) && m.dir === Number(a.dir)));
    assert(mv, 'Illegal move');
    if (mv.type === 'rotate') { const p = s.board[mv.at]; p.d = p.t === 'S' ? 1 - p.d : p.t === 'L' ? (p.o === 0 ? (p.d === 0 ? 3 : 0) : (p.d === 2 ? 1 : 2)) : (p.d + mv.dir + 4) % 4; }
    else { const p = s.board[mv.from], q = s.board[mv.to]; s.board[mv.to] = p; s.board[mv.from] = q || null; }
    const shot = lcFire(s.board, seat); s.beam = shot;
    if (shot.hit !== null) {
      const v = s.board[shot.hit]; s.board[shot.hit] = null;
      log(s, `${s.names[seat]}'s laser destroys ${v.o === seat ? 'their own' : 'an enemy'} ${({ K: 'KING', P: 'pyramid', A: 'guard' })[v.t] || v.t}!`);
      if (v.t === 'K') return end(s, `${s.names[1 - v.o]} wins — the ${v.o === seat ? 'laser hit its own king' : 'enemy king is destroyed'}!`);
    }
    s.plies++; if (s.plies >= 200) return end(s, 'Draw after 200 moves.');
    s.turn = 1 - seat; s.deadline = s.timer ? now + s.timer * 1000 : null;
  },
  tick(s, now) { if (s.over || !s.deadline || now < s.deadline) return false; this.action(s, s.turn, pick(lcMoves(s, s.turn).filter(m => m.type === 'rotate')), now); return true; },
  view(s, seat) { return { board: s.board, turn: s.turn, beam: s.beam, moves: seat === s.turn && !s.over ? lcMoves(s, seat) : [], deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
laserChess._x = { lcFire, lcMoves };

/* ================= Tactical Yutnori (S1) ================= */
const HOME = 'H';
function yutRoute(pos) {
  const outer = [...range(20), HOME];
  if (pos === -1) return [-1, ...range(20).slice(1), HOME].map((x, i) => i === 0 ? 0 : x);
  if (pos === 5) return [5, 20, 21, 22, 23, 24, 15, 16, 17, 18, 19, HOME];
  if (pos === 10) return [10, 25, 26, 22, 27, 28, HOME];
  if (pos === 22) return [22, 27, 28, HOME];
  if (pos === 20 || pos === 21) return [pos, ...(pos === 20 ? [21] : []), 22, 23, 24, 15, 16, 17, 18, 19, HOME];
  if (pos === 23 || pos === 24) return [pos, ...(pos === 23 ? [24] : []), 15, 16, 17, 18, 19, HOME];
  if (pos === 25 || pos === 26) return [pos, ...(pos === 25 ? [26] : []), 22, 27, 28, HOME];
  if (pos === 27 || pos === 28) return [pos, ...(pos === 27 ? [28] : []), HOME];
  return outer.slice(outer.indexOf(pos));
}
const THROW = { 0: ['Mo', 5], 1: ['Back-do', -1], 2: ['Gae', 2], 3: ['Geol', 3], 4: ['Yut', 4] };
const tacticalYut = {
  id: 'tactical-yutnori', name: 'Tactical Yutnori', ...GM(1, 'Death match', 3), min: 2, max: 2,
  options: [],
  active: s => s.phase === 'throw' || s.phase === 'move' ? [s.turn] : [],
  setup({ names }) { return { names, n: 2, mal: [[{ pos: -1, prev: [] }, { pos: -1, prev: [] }], [{ pos: -1, prev: [] }, { pos: -1, prev: [] }]], turn: rint(0, 1), phase: 'throw', pending: [], last: null, over: false, result: '', log: ['Choose how your two sticks land; two more are thrown at random. Bring both pieces home.'] }; },
  action(s, seat, a) {
    assert(seat === s.turn, 'Not your turn');
    if (s.phase === 'throw') {
      const mine = Number(a.flats); assert([0, 1, 2].includes(mine), 'Choose 0, 1 or 2 flat sides');
      const total = mine + (Math.random() < .5 ? 1 : 0) + (Math.random() < .5 ? 1 : 0), [nm, steps] = THROW[total];
      s.pending.push(steps); s.last = { seat, mine, total, nm }; log(s, `${s.names[seat]} throws ${nm} (${steps > 0 ? steps : 'back 1'}).`);
      if (steps !== 4 && steps !== 5) s.phase = 'move';
      return;
    }
    assert(s.phase === 'move', 'Not now');
    const k = Number(a.piece), steps = a.use !== undefined ? s.pending[Number(a.use)] : s.pending[0]; const ui = a.use !== undefined ? Number(a.use) : 0;
    const m = s.mal[seat][k]; assert(m && m.pos !== HOME, 'Move a piece still on the board');
    s.pending.splice(ui, 1);
    const stack = s.mal[seat].filter(x => x.pos === m.pos && x.pos !== -1 && x.pos !== HOME);
    const movers = m.pos === -1 ? [m] : stack;
    let dest;
    if (steps < 0) { dest = m.prev.length ? m.prev[m.prev.length - 1] : m.pos; if (m.pos === -1) dest = -1; }
    else { const route = yutRoute(m.pos); dest = route[Math.min(route.length - 1, steps)]; }
    movers.forEach(x => { if (steps > 0) x.prev.push(x.pos); else x.prev.pop(); x.pos = dest; });
    let extra = false;
    if (dest !== HOME && dest !== -1) s.mal[1 - seat].forEach(o => { if (o.pos === dest) { o.pos = -1; o.prev = []; extra = true; } });
    if (extra) log(s, `${s.names[seat]} captures! Extra throw.`);
    if (s.mal[seat].every(x => x.pos === HOME)) return end(s, `${s.names[seat]} brings both pieces home and wins!`);
    if (extra) { s.phase = 'throw'; return; }
    if (s.pending.length) return;
    s.turn = 1 - seat; s.phase = 'throw';
  },
  view(s) { return { mal: s.mal, turn: s.turn, phase: s.phase, pending: s.pending, last: s.last, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
tacticalYut._route = yutRoute;

module.exports = [twelveJanggi, memoryMaze, monorail, numberJanggi, laserChess, tacticalYut];
module.exports._x = { tjMoves, mzNb, mzKey, mzBfs, lcMoves, lcFire, mrLoop, yutRoute };
