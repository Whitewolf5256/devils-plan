/* Shared engine for Wall Go (S2) and Wall Go II (S3). 7x7 board, walls on cell edges. */
const { assert, log, shuffle, range } = require('../util');

const N = 7;
const inB = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
const DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function wallKey(r1, c1, r2, c2) {
  if (r1 === r2) return `v${r1},${Math.min(c1, c2)}`;
  return `h${Math.min(r1, r2)},${c1}`;
}
function openSides(walls, r, c) {
  const out = [];
  for (const [dr, dc] of DIRS) {
    const r2 = r + dr, c2 = c + dc;
    if (!inB(r2, c2)) continue;
    const k = wallKey(r, c, r2, c2);
    if (!walls.has(k)) out.push(k);
  }
  return out;
}
function regions(walls) {
  const reg = Array(N * N).fill(-1);
  const list = [];
  for (let i = 0; i < N * N; i++) {
    if (reg[i] >= 0) continue;
    const id = list.length, cells = [i];
    reg[i] = id;
    for (let k = 0; k < cells.length; k++) {
      const r = Math.floor(cells[k] / N), c = cells[k] % N;
      for (const [dr, dc] of DIRS) {
        const r2 = r + dr, c2 = c + dc;
        if (!inB(r2, c2) || walls.has(wallKey(r, c, r2, c2))) continue;
        const j = r2 * N + c2;
        if (reg[j] < 0) { reg[j] = id; cells.push(j); }
      }
    }
    list.push(cells);
  }
  return { reg, list };
}

function makeWallGo({ id, name, season, variant }) {
  const occupied = (s, r, c) => s.pieces.some(p => p.placed && p.r === r && p.c === c);
  const canBreak = (s, seat) => s.n === 3 && !s.breakUsed[seat];

  /* Returns list of {pi, r, c, brk} legal moves for a seat */
  function movesFor(s, seat) {
    const out = [];
    s.pieces.forEach((p, pi) => {
      if (p.owner !== seat || !p.placed) return;
      const seen = new Map();
      const add = (r, c, brk) => {
        const key = r * N + c;
        const walls = brk ? new Set([...s.walls].filter(w => w !== brk)) : s.walls;
        if (openSides(walls, r, c).length === 0) return;
        const ex = seen.get(key);
        if (!ex) seen.set(key, { pi, r, c, brk });
        else if (ex.brk && !brk) ex.brk = null;
      };
      const step = (r, c, dr, dc, brk) => {
        const r2 = r + dr, c2 = c + dc;
        if (!inB(r2, c2) || occupied(s, r2, c2)) return null;
        const wk = wallKey(r, c, r2, c2);
        if (s.walls.has(wk)) {
          if (brk || !canBreak(s, seat)) return null;
          return { r: r2, c: c2, brk: wk };
        }
        return { r: r2, c: c2, brk };
      };
      const kind = variant === 1 ? 'std' : p.kind;
      if (kind === 'std') {
        add(p.r, p.c, null);
        for (const [dr, dc] of DIRS) {
          const a = step(p.r, p.c, dr, dc, null);
          if (!a) continue;
          add(a.r, a.c, a.brk);
          for (const [er, ec] of DIRS) {
            const b = step(a.r, a.c, er, ec, a.brk);
            if (b && !(b.r === p.r && b.c === p.c)) add(b.r, b.c, b.brk);
          }
        }
      } else if (kind === 'sq') {
        for (const [dr, dc] of DIRS) {
          const a = step(p.r, p.c, dr, dc, null);
          if (!a) continue;
          add(a.r, a.c, a.brk);
          const b = step(a.r, a.c, dr, dc, a.brk);
          if (b) add(b.r, b.c, b.brk);
        }
      } else { // round: one step, then optional one step turning left/right
        for (const [dr, dc] of DIRS) {
          const a = step(p.r, p.c, dr, dc, null);
          if (!a) continue;
          add(a.r, a.c, a.brk);
          for (const [er, ec] of (dr === 0 ? [[-1, 0], [1, 0]] : [[0, -1], [0, 1]])) {
            const b = step(a.r, a.c, er, ec, a.brk);
            if (b) add(b.r, b.c, b.brk);
          }
        }
      }
      // stationary pieces may still be blocked by their own square being occupied — they are on it, which is fine
      out.push(...seen.values());
    });
    return out;
  }

  function checkEnd(s) {
    const { reg, list } = regions(s.walls);
    const owners = list.map(() => new Set());
    s.pieces.forEach(p => { if (p.placed) owners[reg[p.r * N + p.c]].add(p.owner); });
    if (owners.every(o => o.size <= 1)) { score(s, list, owners); return true; }
    return false;
  }
  function score(s, list, owners) {
    if (!list) { const R = regions(s.walls); list = R.list; owners = list.map(() => new Set()); s.pieces.forEach(p => owners[R.reg[p.r * N + p.c]].add(p.owner)); }
    s.scores = Array(s.n).fill(0); s.biggest = Array(s.n).fill(0);
    list.forEach((cells, i) => {
      if (owners[i].size !== 1) return; // contested areas (only when the game stalls) score for nobody
      const o = [...owners[i]][0];
      s.scores[o] += cells.length; s.biggest[o] = Math.max(s.biggest[o], cells.length);
    });
    const rank = range(s.n).sort((a, b) => s.scores[b] - s.scores[a] || s.biggest[b] - s.biggest[a]);
    const top = rank.filter(i => s.scores[i] === s.scores[rank[0]] && s.biggest[i] === s.biggest[rank[0]]);
    s.over = true; s.phase = 'over'; s.ranking = rank;
    s.result = top.length === 1 ? `${s.names[top[0]]} wins with ${s.scores[top[0]]} squares!` : `Shared first place: ${top.map(i => s.names[i]).join(' & ')} (${s.scores[top[0]]} squares)`;
    log(s, s.result);
  }
  function advance(s) {
    for (let k = 1; k <= s.n; k++) {
      const t = (s.turnIdx + k) % s.n;
      if (movesFor(s, s.order[t]).length) {
        for (let m = 1; m < k; m++) log(s, `${s.names[s.order[(s.turnIdx + m) % s.n]]} has no legal move and is skipped.`);
        s.turnIdx = t; s.sub = 'move'; return;
      }
    }
    log(s, 'No one can move — the game is scored as it stands.');
    score(s);
  }

  return {
    id, name, season, min: 2, max: 3, options: [],
    setup({ n, names }) {
      const order = shuffle(range(n));
      const pieces = [];
      let placeQueue;
      const fixed = [[[1, 1], [5, 5]], [[1, 5], [5, 1]]];
      if (n === 2) {
        for (const [k, seat] of order.entries()) {
          for (const [r, c] of fixed[k]) pieces.push({ owner: seat, kind: variant === 1 ? 'std' : 'rd', r, c, placed: true });
          for (let j = 0; j < 2; j++) pieces.push({ owner: seat, kind: variant === 1 ? 'std' : 'sq', placed: false });
        }
        placeQueue = [order[0], order[1], order[1], order[0]];
      } else {
        for (const seat of order) {
          if (variant === 1) { pieces.push({ owner: seat, kind: 'std', placed: false }, { owner: seat, kind: 'std', placed: false }); }
          else { pieces.push({ owner: seat, kind: 'sq', placed: false }, { owner: seat, kind: 'rd', placed: false }); }
        }
        placeQueue = [...order, ...[...order].reverse()];
      }
      return {
        n, names, order, pieces, walls: new Set(), placeQueue, phase: 'place', turnIdx: 0, sub: 'move', moved: null,
        breakUsed: Array(n).fill(false), lastWall: null, over: false, result: '', scores: null, variant,
        log: [`Turn order: ${order.map(i => names[i]).join(' → ')}`],
      };
    },
    action(s, seat, a) {
      if (s.phase === 'place') {
        assert(a.type === 'place', 'Place your pieces first');
        assert(s.placeQueue[0] === seat, 'Not your turn to place');
        const r = Number(a.r), c = Number(a.c);
        assert(inB(r, c) && !occupied(s, r, c), 'Pick an empty square');
        let piece = s.pieces.find(p => p.owner === seat && !p.placed && (!a.kind || p.kind === a.kind));
        if (!piece) piece = s.pieces.find(p => p.owner === seat && !p.placed);
        assert(piece, 'No pieces left to place');
        Object.assign(piece, { r, c, placed: true });
        s.placeQueue.shift();
        if (!s.placeQueue.length) {
          s.phase = 'play'; s.turnIdx = s.n - 1; advance(s);
          if (!s.over) log(s, 'All pieces placed. Let the walls rise.');
        }
        return;
      }
      assert(s.phase === 'play', 'Game is over');
      assert(s.order[s.turnIdx] === seat, 'Not your turn');
      if (s.sub === 'move') {
        assert(a.type === 'move', 'Move a piece first');
        const mv = movesFor(s, seat).find(m => m.pi === Number(a.pi) && m.r === Number(a.r) && m.c === Number(a.c));
        assert(mv, 'Illegal move');
        const p = s.pieces[mv.pi];
        if (mv.brk) { s.walls.delete(mv.brk); s.breakUsed[seat] = true; log(s, `${s.names[seat]} smashes through a wall!`); }
        p.r = mv.r; p.c = mv.c;
        s.moved = mv.pi; s.sub = 'wall';
        return;
      }
      assert(a.type === 'wall', 'Build a wall next to the piece you moved');
      const p = s.pieces[s.moved];
      const sides = openSides(s.walls, p.r, p.c);
      assert(sides.includes(a.key), 'Pick an open side of your piece\'s square');
      s.walls.add(a.key); s.lastWall = a.key; s.moved = null;
      if (checkEnd(s)) return;
      advance(s);
    },
    view(s, seat) {
      const cur = s.phase === 'place' ? s.placeQueue[0] : s.order[s.turnIdx];
      const { reg, list } = regions(s.walls);
      const owners = list.map(() => new Set());
      s.pieces.forEach(p => { if (p.placed) owners[reg[p.r * N + p.c]].add(p.owner); });
      const terr = reg.map(id => owners[id].size === 1 ? [...owners[id]][0] : -1);
      let live = Array(s.n).fill(0);
      list.forEach((cells, i) => { if (owners[i].size === 1) live[[...owners[i]][0]] += cells.length; });
      return {
        n: s.n, phase: s.phase, sub: s.sub, order: s.order, cur, walls: [...s.walls], lastWall: s.lastWall,
        pieces: s.pieces, moves: s.phase === 'play' && cur === seat && s.sub === 'move' ? movesFor(s, seat) : [],
        wallSides: s.phase === 'play' && s.sub === 'wall' && cur === seat ? openSides(s.walls, s.pieces[s.moved].r, s.pieces[s.moved].c) : [],
        moved: s.moved, territory: terr, live, breakUsed: s.breakUsed, canBreak: s.n === 3,
        toPlace: s.phase === 'place' ? s.pieces.filter(p => p.owner === seat && !p.placed).map(p => p.kind) : [],
        scores: s.scores, over: s.over, result: s.result, log: s.log.slice(-30), variant,
      };
    },
  };
}

module.exports = { makeWallGo };
