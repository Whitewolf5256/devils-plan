/* Shared client components for the newer games. */
const KIT = {
  fmtS: ms => ms === null || ms === undefined ? '—' : (ms / 1000).toFixed(1) + 's',
  /* Standard frame for race (solve-it-fastest) games. body(v, ctx) returns the puzzle HTML. */
  race(el, v, ctx, { title, body, bind, memo, answerBox }) {
    const me = ctx.seat, done = me >= 0 && (v.solved[me] !== null || v.gaveUp[me]);
    const locked = v.lockUntil && v.lockUntil > ctx.now();
    let msg = v.over ? 'Final results' : v.phase === 'memo' ? 'MEMORISE' : v.phase === 'reveal' ? `Round ${v.round} solution` : done ? (v.solved[me] !== null ? `Solved in ${KIT.fmtS(v.solved[me])} — waiting for others` : 'You gave up this round') : title;
    const extra = `<span class="tag">Round ${v.round}/${v.rounds}</span>` + (v.phase === 'memo' && me >= 0 ? `<button class="btn sm" id="k-ready" ${v.ready[me] ? 'disabled' : ''}>${v.ready[me] ? 'Ready ✓' : "I'm ready"}</button>` : '') +
      (v.phase === 'play' && !done && me >= 0 ? '<button class="btn sm ghost" id="k-giveup">Give up</button>' : '');
    const chips = `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `<b>${v.solved[i] !== null ? KIT.fmtS(v.solved[i]) : v.gaveUp[i] ? '✗' : '…'}</b> <span class="muted small">total ${KIT.fmtS(v.total[i])}</span>`)).join('')}</div>`;
    const fb = v.feedback && v.phase === 'play' ? `<div class="box" style="margin-bottom:12px;border-color:${/correct|solved|found all|opens|symmetric/i.test(v.feedback) ? 'var(--ok)' : 'rgba(212,175,55,.4)'}">${esc(v.feedback)}${locked ? ` · locked <span data-deadline="${v.lockUntil}"></span>` : ''}${v.pen ? ` · penalty ${KIT.fmtS(v.pen)}` : ''}</div>` : '';
    let inner;
    if (v.phase === 'memo' && memo) inner = memo(v, ctx);
    else inner = body(v, ctx, { done, locked, reveal: v.phase === 'reveal' || v.over });
    const ans = answerBox && v.phase === 'play' && !done && me >= 0 ? answerBox(v, ctx, locked) : '';
    el.innerHTML = statusBar(msg, v.phase === 'reveal' ? v.deadline : v.deadline, extra, v.phase !== 'play') + chips + fb + inner + ans;
    const r = $('#k-ready', el); if (r) r.addEventListener('click', () => ctx.send({ type: 'ready' }));
    const g = $('#k-giveup', el); if (g) g.addEventListener('click', () => ctx.send({ type: 'giveup' }));
    if (bind) bind(el, v, ctx, { done, locked });
  },
  numAnswer(label = 'Your answer') {
    return (v, ctx, locked) => `<div class="box" style="margin-top:14px"><h4>${label}</h4><form class="row" id="k-form"><input class="input num" id="k-ans" inputmode="numeric" autocomplete="off" ${locked ? 'disabled' : ''}><button class="btn gold" ${locked ? 'disabled' : ''}>Submit</button></form></div>`;
  },
  bindNum(el, ctx, parse = x => Number(x)) {
    const f = $('#k-form', el); if (!f) return;
    const inp = $('#k-ans', el);
    if (ctx.ui.draft !== undefined) inp.value = ctx.ui.draft;
    inp.addEventListener('input', () => ctx.ui.draft = inp.value);
    f.addEventListener('submit', e => { e.preventDefault(); if (inp.value.trim() === '') return; ctx.send({ type: 'answer', answer: parse(inp.value) }); ctx.ui.draft = ''; });
  },

  /* Isometric cube pile */
  cubes(heights, rot = 0, size = 34) {
    let h = heights.map(r => [...r]);
    for (let k = 0; k < rot; k++) h = h[0].map((_, i) => h.map(row => row[i]).reverse());
    const N = h.length, w = size, hh = size / 2, H = size * .9;
    const maxZ = Math.max(...h.flat(), 1);
    const W = (N * 2) * w / 1 + 40, HT = N * hh * 2 + maxZ * H + 40;
    const ox = W / 2, oy = maxZ * H + 20;
    let out = '';
    for (let s = 0; s <= 2 * (N - 1); s++) for (let r = 0; r < N; r++) { const c = s - r; if (c < 0 || c >= N) continue;
      for (let z = 0; z < h[r][c]; z++) {
        const x = ox + (c - r) * w, y = oy + (c + r) * hh - z * H;
        out += `<polygon points="${x},${y} ${x + w},${y + hh} ${x},${y + 2 * hh} ${x - w},${y + hh}" fill="#f0d98c" stroke="#5c460c"/>`;
        out += `<polygon points="${x - w},${y + hh} ${x},${y + 2 * hh} ${x},${y + 2 * hh + H} ${x - w},${y + hh + H}" fill="#b48e26" stroke="#5c460c"/>`;
        out += `<polygon points="${x + w},${y + hh} ${x},${y + 2 * hh} ${x},${y + 2 * hh + H} ${x + w},${y + hh + H}" fill="#7a5c10" stroke="#5c460c"/>`;
      } }
    return `<svg class="board" viewBox="0 0 ${W} ${HT + 10}" width="${Math.min(W, 520)}">${out}</svg>`;
  },

  /* Polyomino placement board. opts: { R, C, outline (cells) | null, pieces, flip, placed (ui map), key } */
  poly(ctx, { R, C, outline, pieces, flip, prefix = 'pp' }) {
    const ui = ctx.ui; ui.pl = ui.pl || {}; ui.orient = ui.orient || {};
    const orient = i => { let cells = pieces[i]; const o = ui.orient[i] || { rot: 0, flip: false }; if (o.flip) cells = cells.map(([r, c]) => [r, -c]); for (let k = 0; k < o.rot; k++) cells = cells.map(([r, c]) => [c, -r]); const mr = Math.min(...cells.map(x => x[0])), mc = Math.min(...cells.map(x => x[1])); return cells.map(([r, c]) => [r - mr, c - mc]); };
    const cellOwner = {};
    Object.entries(ui.pl).forEach(([i, cells]) => cells.forEach(([r, c]) => cellOwner[r + ',' + c] = Number(i)));
    const outSet = outline ? new Set(outline.map(([r, c]) => r + ',' + c)) : null;
    const S = 34;
    let svg = `<svg class="board" id="${prefix}-board" viewBox="0 0 ${C * S + 2} ${R * S + 2}" width="${C * S + 2}" style="max-width:100%;height:auto;touch-action:none">`;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const k = r + ',' + c, own = cellOwner[k];
      const inOut = !outSet || outSet.has(k);
      svg += `<rect x="${c * S + 1}" y="${r * S + 1}" width="${S - 2}" height="${S - 2}" rx="3" data-pcell="${r},${c}" class="hl" style="cursor:${own !== undefined ? 'grab' : 'pointer'}" fill="${own !== undefined ? seatColor(own + 2) : inOut ? (outSet ? 'rgba(212,175,55,.18)' : '#16161b') : '#0a0a0c'}" stroke="${outSet && inOut ? 'rgba(212,175,55,.5)' : '#24242b'}"/>`;
    }
    svg += `<g id="${prefix}-prev" pointer-events="none"></g></svg>`;
    const tray = pieces.map((p, i) => {
      const cells = orient(i), pr = Math.max(...cells.map(x => x[0])) + 1, pc = Math.max(...cells.map(x => x[1])) + 1, s = 16;
      const placed = !!ui.pl[i];
      return `<div class="box" style="padding:8px;cursor:grab;touch-action:none;${ui.sel === i ? 'border-color:var(--gold)' : ''};opacity:${placed ? .35 : 1}" data-psel="${i}">
        <svg width="${pc * s}" height="${pr * s}" data-tray-s="${s}">${cells.map(([r, c]) => `<rect x="${c * s}" y="${r * s}" width="${s - 1}" height="${s - 1}" fill="${seatColor(i + 2)}"/>`).join('')}</svg></div>`;
    }).join('');
    const html = `<div class="row" data-nodrag style="align-items:flex-start;gap:18px;justify-content:center">
      <div class="boardwrap">${svg}</div>
      <div class="col" style="max-width:340px"><div class="row" style="gap:8px">${tray}</div>
      <div class="row"><button class="btn sm" id="${prefix}-rot">⟳ Rotate</button>${flip ? `<button class="btn sm" id="${prefix}-flip">⇋ Flip</button>` : ''}<button class="btn sm ghost" id="${prefix}-clear">Clear board</button></div>
      <div class="muted small">Drag a piece onto the board, or drag a placed piece to move it (drop it off the board to take it back). Tap a selected piece to rotate it. Tapping a square also drops the selected piece there.</div></div></div>`;
    let dragged = false;
    const fits = (cells, ignore) => cells.every(([a, b2]) => a >= 0 && b2 >= 0 && a < R && b2 < C && (cellOwner[a + ',' + b2] === undefined || cellOwner[a + ',' + b2] === ignore));
    // Drag and drop with mouse, pen or finger. `grab` is the cell of the oriented piece held under the pointer.
    const startDrag = (el, e, i, grab, fromBoard, onChange) => {
      if (e.button > 0) return;
      const board = $('#' + prefix + '-board', el), prev = $('#' + prefix + '-prev', el);
      if (!board) return;
      const shape = orient(i), x0 = e.clientX, y0 = e.clientY;
      let ghost = null, target = null;
      const cellPx = () => board.getBoundingClientRect().width / (C * S + 2) * S;
      const move = ev => {
        if (!ghost) {
          if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
          const px = cellPx();
          ghost = document.createElement('div');
          ghost.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:200;opacity:.85;filter:drop-shadow(0 6px 10px rgba(0,0,0,.6))';
          const pr = Math.max(...shape.map(x => x[0])) + 1, pc = Math.max(...shape.map(x => x[1])) + 1;
          ghost.innerHTML = `<svg width="${pc * px}" height="${pr * px}">${shape.map(([r, c]) => `<rect x="${c * px + 1}" y="${r * px + 1}" width="${px - 2}" height="${px - 2}" rx="3" fill="${seatColor(i + 2)}"/>`).join('')}</svg>`;
          document.body.appendChild(ghost);
          if (fromBoard) (ui.pl[i] || []).forEach(([r, c]) => { const q = board.querySelector(`[data-pcell="${r},${c}"]`); if (q) q.style.opacity = '.25'; });
        }
        ev.preventDefault();
        const px = cellPx();
        ghost.style.transform = `translate(${ev.clientX - (grab[1] + .5) * px}px, ${ev.clientY - (grab[0] + .5) * px}px)`;
        const bb = board.getBoundingClientRect();
        const r = Math.floor((ev.clientY - bb.top) / px), c = Math.floor((ev.clientX - bb.left) / px);
        const onBoard = ev.clientX >= bb.left && ev.clientX <= bb.right && ev.clientY >= bb.top && ev.clientY <= bb.bottom;
        const cells = onBoard ? shape.map(([a, b2]) => [a + r - grab[0], b2 + c - grab[1]]) : null;
        target = cells ? { cells, ok: fits(cells, i) } : null;
        prev.innerHTML = target ? target.cells.filter(([a, b2]) => a >= 0 && b2 >= 0 && a < R && b2 < C).map(([a, b2]) => `<rect x="${b2 * S + 1}" y="${a * S + 1}" width="${S - 2}" height="${S - 2}" rx="3" fill="${target.ok ? 'rgba(120,220,130,.55)' : 'rgba(229,56,59,.55)'}" stroke="${target.ok ? '#7bdc85' : '#e5383b'}"/>`).join('') : '';
      };
      const up = () => {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        document.removeEventListener('pointercancel', up);
        if (!ghost) return;
        ghost.remove();
        dragged = true; setTimeout(() => { dragged = false; }, 0);
        if (target && target.ok) {
          ui.pl[i] = target.cells;
          const next = pieces.findIndex((_, k) => !ui.pl[k]); ui.sel = next >= 0 ? next : i;
        } else if (target) toast('It does not fit there', 'info');
        else if (fromBoard) { delete ui.pl[i]; ui.sel = i; }
        ctx.rerender(); onChange && onChange();
      };
      document.addEventListener('pointermove', move, { passive: false });
      document.addEventListener('pointerup', up);
      document.addEventListener('pointercancel', up);
    };
    const bind = (el, onChange) => {
      on(el, '[data-psel]', 'pointerdown', (b, e) => {
        const i = Number(b.dataset.psel), sv = $('svg', b), s = Number(sv.dataset.trayS), bb = sv.getBoundingClientRect(), shape = orient(i);
        const r = Math.floor((e.clientY - bb.top) / s), c = Math.floor((e.clientX - bb.left) / s);
        const grab = shape.reduce((best, p) => Math.hypot(p[0] - r, p[1] - c) < Math.hypot(best[0] - r, best[1] - c) ? p : best, shape[0]);
        startDrag(el, e, i, grab, false, onChange);
      });
      on(el, '[data-pcell]', 'pointerdown', (b, e) => {
        const [r, c] = b.dataset.pcell.split(',').map(Number), i = cellOwner[r + ',' + c];
        if (i === undefined) return;
        const cells = ui.pl[i], mr = Math.min(...cells.map(x => x[0])), mc = Math.min(...cells.map(x => x[1]));
        startDrag(el, e, i, [r - mr, c - mc], true, onChange);
      });
      on(el, '[data-psel]', 'click', b => {
        if (dragged) return;
        const i = Number(b.dataset.psel);
        if (ui.sel === i && !ui.pl[i]) { const o = ui.orient[i] = ui.orient[i] || { rot: 0, flip: false }; o.rot = (o.rot + 1) % 4; }
        else { if (ui.pl[i]) delete ui.pl[i]; ui.sel = i; }
        ctx.rerender();
      });
      on(el, '[data-pcell]', 'click', b => {
        if (dragged) return;
        const [r, c] = b.dataset.pcell.split(',').map(Number), k = r + ',' + c;
        if (cellOwner[k] !== undefined) { const i = cellOwner[k]; delete ui.pl[i]; ui.sel = i; ctx.rerender(); onChange && onChange(); return; }
        if (ui.sel === undefined || ui.sel === null) return toast('Select a piece first', 'info');
        const cells = orient(ui.sel).map(([a, b2]) => [a + r, b2 + c]);
        if (cells.some(([a, b2]) => a >= R || b2 >= C || cellOwner[a + ',' + b2] !== undefined)) return toast('It does not fit there', 'info');
        ui.pl[ui.sel] = cells;
        const next = pieces.findIndex((_, i) => !ui.pl[i]); ui.sel = next >= 0 ? next : null;
        ctx.rerender(); onChange && onChange();
      });
      const rot = $('#' + prefix + '-rot', el); if (rot) rot.addEventListener('click', () => { if (ui.sel === null || ui.sel === undefined) return; const o = ui.orient[ui.sel] = ui.orient[ui.sel] || { rot: 0, flip: false }; o.rot = (o.rot + 1) % 4; ctx.rerender(); });
      const fl = $('#' + prefix + '-flip', el); if (fl) fl.addEventListener('click', () => { if (ui.sel === null || ui.sel === undefined) return; const o = ui.orient[ui.sel] = ui.orient[ui.sel] || { rot: 0, flip: false }; o.flip = !o.flip; ctx.rerender(); });
      const cl = $('#' + prefix + '-clear', el); if (cl) cl.addEventListener('click', () => { ui.pl = {}; ctx.rerender(); });
    };
    const answer = () => Object.entries(ui.pl).map(([i, cells]) => ({ p: Number(i), cells }));
    if (ui.sel === undefined) ui.sel = 0;
    return { html, bind, answer, allPlaced: () => pieces.every((_, i) => ui.pl[i]) };
  },

  /* Flag drawing from a spec */
  flag(f, w = 90) {
    const h = Math.round(w * 2 / 3), c = f.colors;
    let b = '';
    if (f.kind === 'v') c.forEach((col, i) => b += `<rect x="${i * w / c.length}" y="0" width="${w / c.length + .5}" height="${h}" fill="${col}"/>`);
    else if (f.kind === 'h') c.forEach((col, i) => b += `<rect x="0" y="${i * h / c.length}" width="${w}" height="${h / c.length + .5}" fill="${col}"/>`);
    else if (f.kind === 'h3') b = `<rect width="${w}" height="${h / 2}" fill="${c[0]}"/><rect y="${h / 2}" width="${w}" height="${h / 4}" fill="${c[1]}"/><rect y="${h * 3 / 4}" width="${w}" height="${h / 4}" fill="${c[2]}"/>`;
    else if (f.kind === 'disc') b = `<rect width="${w}" height="${h}" fill="${c[0]}"/><circle cx="${f.name === 'Japan' ? w / 2 : w * .45}" cy="${h / 2}" r="${h * .3}" fill="${c[1]}"/>`;
    else if (f.kind === 'h3disc') b = `<rect width="${w}" height="${h}" fill="${c[0]}"/><rect y="${h / 4}" width="${w}" height="${h / 2}" fill="${c[1]}"/><circle cx="${w / 2}" cy="${h / 2}" r="${h * .2}" fill="${c[3]}"/>`;
    else if (f.kind === 'cross') b = `<rect width="${w}" height="${h}" fill="${c[0]}"/><rect x="${w * .3}" width="${w * .13}" height="${h}" fill="${c[1]}"/><rect y="${h * .42}" width="${w}" height="${h * .16}" fill="${c[1]}"/>`;
    else if (f.kind === 'cross2') b = `<rect width="${w}" height="${h}" fill="${c[0]}"/><rect x="${w * .27}" width="${w * .2}" height="${h}" fill="${c[1]}"/><rect y="${h * .38}" width="${w}" height="${h * .24}" fill="${c[1]}"/><rect x="${w * .31}" width="${w * .12}" height="${h}" fill="${c[2]}"/><rect y="${h * .44}" width="${w}" height="${h * .12}" fill="${c[2]}"/>`;
    else if (f.kind === 'swiss') b = `<rect width="${w}" height="${h}" fill="${c[0]}"/><rect x="${w * .42}" y="${h * .2}" width="${w * .16}" height="${h * .6}" fill="${c[1]}"/><rect x="${w * .3}" y="${h * .42}" width="${w * .4}" height="${h * .16}" fill="${c[1]}"/>`;
    else if (f.kind === 'thai') b = [c[0], c[1], c[2], c[2], c[1], c[0]].map((col, i) => `<rect y="${[0, 1, 2, 3, 4, 5][i] * h / 6}" width="${w}" height="${h / 6 + .5}" fill="${col}"/>`).join('');
    else if (f.kind === 'latvia') b = `<rect width="${w}" height="${h}" fill="${c[0]}"/><rect y="${h * .4}" width="${w}" height="${h * .2}" fill="${c[1]}"/>`;
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="border-radius:3px;box-shadow:0 0 0 1px rgba(255,255,255,.15)">${b}</svg>`;
  },

  /* 9-cell formula editor (Equation Traffic Light) */
  formula(ctx, id, syms, cells) {
    const ui = ctx.ui; ui[id] = ui[id] || Array(cells).fill(''); ui[id + 'Pos'] = ui[id + 'Pos'] ?? 0;
    const row = ui[id].map((ch, i) => `<button class="btn ${ui[id + 'Pos'] === i ? 'on' : 'ghost'}" data-fcell="${id}:${i}" style="width:46px;height:52px;font-family:var(--mono);font-size:22px;padding:0">${esc(ch || '')}</button>`).join('');
    const pad = syms.map(s => `<button class="btn sm" data-fsym="${id}:${s}" style="min-width:38px;font-family:var(--mono);font-size:16px">${s}</button>`).join('') + `<button class="btn sm ghost" data-fsym="${id}:⌫">⌫</button>`;
    return {
      html: `<div class="row" style="gap:6px">${row}</div><div class="row" style="gap:6px;margin-top:8px">${pad}</div>`,
      bind(el) {
        on(el, '[data-fcell]', 'click', b => { const [k, i] = b.dataset.fcell.split(':'); if (k === id) { ui[id + 'Pos'] = Number(i); ctx.rerender(); } });
        on(el, '[data-fsym]', 'click', b => {
          const [k, s] = b.dataset.fsym.split(':'); if (k !== id) return;
          const p = ui[id + 'Pos'];
          if (s === '⌫') { ui[id][p] = ''; ui[id + 'Pos'] = Math.max(0, p - (ui[id][p] ? 0 : 1)); }
          else { ui[id][p] = s; ui[id + 'Pos'] = Math.min(cells - 1, p + 1); }
          ctx.rerender();
        });
      },
      value: () => ui[id].join(''), full: () => ui[id].every(Boolean),
    };
  },
};
