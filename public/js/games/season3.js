/* ================= SEASON 3 ================= */

/* ---------- Point Omok ---------- */
GameUI['point-omok'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const N = v.n, S = 32, M = 22, size = M * 2 + S * (N - 1);
    if (ui.round !== v.round) { ui.round = v.round; ui.sel = []; ui.bids = [1, 1, 1]; }
    const selecting = v.phase === 'select' && v.selector === me && !v.over;
    const bidding = v.phase === 'bid' && me >= 0 && !v.myBids && !v.over;
    const spots = v.spots || (selecting ? ui.sel : []);
    const win = new Set((v.winLines || []).flat());
    let svg = `<svg class="board linkboard" data-nodrag viewBox="0 0 ${size} ${size}" style="width:100%;max-width:${size}px;height:auto;touch-action:${proving || myPlace ? 'none' : 'auto'}"><rect width="${size}" height="${size}" rx="8" fill="#1b1611"/>`;
    for (let i = 0; i < N; i++) svg += `<line x1="${M}" y1="${M + i * S}" x2="${M + (N - 1) * S}" y2="${M + i * S}" stroke="#6b5636"/><line x1="${M + i * S}" y1="${M}" x2="${M + i * S}" y2="${M + (N - 1) * S}" stroke="#6b5636"/>`;
    [[3, 3], [3, 11], [11, 3], [11, 11], [7, 7]].forEach(([r, c]) => svg += `<circle cx="${M + c * S}" cy="${M + r * S}" r="3.5" fill="#6b5636"/>`);
    const lastSet = new Set(v.lastRound && v.phase !== 'select' ? v.lastRound.spots : []);
    v.board.forEach((x, i) => {
      const r = Math.floor(i / N), c = i % N, cx = M + c * S, cy = M + r * S;
      const k = spots.indexOf(i);
      if (x) {
        svg += `<circle cx="${cx}" cy="${cy}" r="13" fill="${x === 'B' ? '#111' : '#f1ede4'}" stroke="${win.has(i) ? '#d4af37' : x === 'B' ? '#555' : '#999'}" stroke-width="${win.has(i) ? 3 : 1.2}"/>`;
        if (lastSet.has(i)) svg += `<circle cx="${cx}" cy="${cy}" r="4" fill="#d4af37"/>`;
      } else if (k >= 0) {
        svg += `<circle cx="${cx}" cy="${cy}" r="13" fill="rgba(212,175,55,.3)" stroke="#f6e3a1" stroke-width="2" ${selecting ? `class="hl" data-i="${i}"` : ''}/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" pointer-events="none">${k + 1}</text>`;
      } else if (selecting) svg += `<circle cx="${cx}" cy="${cy}" r="13" fill="transparent" class="hl" data-i="${i}"/>`;
    });
    svg += '</svg>';
    const colorOf = i => v.color[i] === 'B' ? '● Black' : '○ White';
    let msg;
    if (v.over) msg = 'Game over';
    else if (v.phase === 'select') msg = selecting ? 'You are the SELECTOR — mark three consecutive empty points in a line.' : `${esc(ctx.name(v.selector))} is marking three spots…`;
    else if (v.phase === 'bid') msg = bidding ? `Split your points across the three spots (at least 1 each). Ties go to ${v.selector === me ? 'your opponent' : 'you'}.` : 'Bids locked — waiting…';
    else msg = 'Stones placed.';
    let controls = '';
    if (selecting) controls = `<div class="box"><h4>Mark spots</h4><div class="row"><button class="btn red" id="mark" ${ui.sel.length === 3 ? '' : 'disabled'}>Confirm ${ui.sel.length}/3 spots</button><button class="btn ghost" id="clr">Clear</button></div></div>`;
    if (bidding) {
      const total = ui.bids.reduce((t, x) => t + (Number(x) || 0), 0);
      controls = `<div class="box"><h4>Your bids · bank ${v.myBank} · spending ${total} · carry ${Math.floor(Math.max(0, v.myBank - total) / 2)}</h4><div class="row">${[0, 1, 2].map(k => `<label class="col small muted" style="align-items:center;gap:3px">Spot ${k + 1}<span class="row" style="gap:4px"><button class="btn sm" data-dn="${k}">−</button><input class="input num" id="b${k}" data-b="${k}" inputmode="numeric" value="${ui.bids[k]}" style="width:54px"><button class="btn sm" data-up="${k}">+</button></span></label>`).join('')}
        <button class="btn red" id="bidgo" ${total <= v.myBank && ui.bids.every(x => Number(x) >= 1) ? '' : 'disabled'}>Lock bids</button></div></div>`;
    }
    let last = '';
    if (v.lastRound) {
      const L = v.lastRound;
      last = `<div class="box"><h4>Round ${L.round} reveal</h4><table class="t"><tr><th></th><th>Spot 1</th><th>Spot 2</th><th>Spot 3</th><th>Carried</th></tr>
        ${[0, 1].map(i => `<tr><td style="color:${seatColor(i)}">${esc(ctx.name(i))} ${colorOf(i)}</td>${[0, 1, 2].map(k => `<td style="${L.owner[k] === i ? 'color:var(--gold);font-weight:800' : 'color:var(--muted)'}">${L.bids[i] ? L.bids[i][k] : (L.owner[k] === i ? 'won' : '—')}</td>`).join('')}<td>${L.carried[i] ?? '?'}</td></tr>`).join('')}</table>
        <div class="muted small">Gold = won that spot. Your rival's amounts stay secret.</div></div>`;
    }
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}</span>`, !controls) +
      `<div class="score-row">${[0, 1].map(i => nameChip(ctx, i, `${colorOf(i)}${i === me ? ` · <b>${v.myBank}</b> pts` : ''}${v.selector === i ? ' <span class="tag gold">selector</span>' : ''}${v.phase === 'bid' && v.bidDone[i] ? ' ✓' : ''}`)).join('')}</div>` +
      `<div class="row" style="align-items:flex-start;justify-content:center;gap:20px"><div class="boardwrap" style="display:block;flex:1 1 320px;width:100%;max-width:${size}px">${svg}<div class="muted small" style="margin-top:6px;text-align:center"><span style="color:#f5c518">◯</span> last move &nbsp; <span style="color:#8d96a8">◌</span> move before</div></div><div class="col" style="min-width:260px;flex:1;max-width:420px">${controls}${last}</div></div>`;
    on(el, '[data-i]', 'click', n => {
      const i = Number(n.dataset.i);
      if (ui.sel.includes(i)) ui.sel = ui.sel.filter(x => x !== i); else if (ui.sel.length < 3) ui.sel.push(i);
      ctx.rerender();
    });
    const q = id => $('#' + id, el);
    if (q('mark')) q('mark').addEventListener('click', () => ctx.send({ type: 'select', spots: ui.sel }));
    if (q('clr')) q('clr').addEventListener('click', () => { ui.sel = []; ctx.rerender(); });
    on(el, '[data-b]', 'input', inp => { ui.bids[Number(inp.dataset.b)] = Number(inp.value.replace(/\D/g, '')) || 0; });
    on(el, '[data-b]', 'change', () => ctx.rerender());
    on(el, '[data-up]', 'click', b => { ui.bids[Number(b.dataset.up)]++; ctx.rerender(); });
    on(el, '[data-dn]', 'click', b => { const k = Number(b.dataset.dn); ui.bids[k] = Math.max(1, ui.bids[k] - 1); ctx.rerender(); });
    if (q('bidgo')) q('bidgo').addEventListener('click', () => ctx.send({ type: 'bid', bids: ui.bids.map(Number) }));
  },
};

/* ---------- Card Janggi ---------- */
GameUI['card-janggi'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const ICON = { mouse: '🐭', monkey: '🐵', giraffe: '🦒', elephant: '🐘', horse: '🐴' };
    const S = 74, M = 10, W = v.W, H = v.H;
    const flip = me === 1;
    const dr = r => flip ? H - 1 - r : r, dc = c => flip ? W - 1 - c : c;
    const myTurn = v.phase === 'play' && v.turn === me && !v.over;
    if (!myTurn) ui.sel = null;
    const dests = myTurn && ui.sel != null ? v.moves.filter(m => m.pi === ui.sel) : [];
    const movable = new Set(myTurn ? v.moves.map(m => m.pi) : []);
    let svg = `<svg class="board" viewBox="0 0 ${M * 2 + S * W} ${M * 2 + S * H}" width="${M * 2 + S * W}">`;
    for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
      const x = M + dc(c) * S, y = M + dr(r) * S;
      const home = v.homes && v.homes.findIndex(h => h[0] === r && h[1] === c);
      const d = dests.find(m => m.r === r && m.c === c);
      svg += `<rect x="${x + 1}" y="${y + 1}" width="${S - 2}" height="${S - 2}" fill="${(r + c) % 2 ? '#15151b' : '#1b1b23'}" stroke="#2a2a33" ${d ? `class="hl" data-to="${r},${c}"` : ''}/>`;
      if (home >= 0) svg += `<rect x="${x + 6}" y="${y + 6}" width="${S - 12}" height="${S - 12}" fill="none" stroke="${seatColor(home)}" stroke-opacity=".5" stroke-dasharray="4 4" pointer-events="none"/>`;
      if (d) svg += `<circle cx="${x + S / 2}" cy="${y + S / 2}" r="10" fill="#c9a45c" opacity=".8" pointer-events="none"/>`;
    }
    if (v.last) {
      const [fr, fc] = v.last.from, [tr, tc] = v.last.to;
      svg += `<line x1="${M + dc(fc) * S + S / 2}" y1="${M + dr(fr) * S + S / 2}" x2="${M + dc(tc) * S + S / 2}" y2="${M + dr(tr) * S + S / 2}" stroke="#d4af37" stroke-width="3" stroke-dasharray="6 5" opacity=".7"/>`;
    }
    v.pieces.forEach((p, pi) => {
      if (!p.alive) return;
      const cx = M + dc(p.c) * S + S / 2, cy = M + dr(p.r) * S + S / 2;
      const can = movable.has(pi), sel = ui.sel === pi;
      const cap = dests.find(m => m.r === p.r && m.c === p.c);
      const attrs = cap ? `class="hl" data-to="${p.r},${p.c}"` : can ? `class="hl" data-pi="${pi}"` : '';
      const rad = p.big ? 30 : 21;
      svg += `<g ${attrs}><polygon points="${Array.from({ length: 8 }, (_, k) => { const a = Math.PI / 8 + k * Math.PI / 4; return `${cx + rad * Math.cos(a)},${cy + rad * Math.sin(a)}`; }).join(' ')}"
        fill="${p.owner === 0 ? '#9c0c1f' : '#2a3f63'}" stroke="${sel ? '#c9a45c' : cap ? '#f6e3a1' : '#000'}" stroke-width="${sel || cap ? 4 : 2}"/>
        <text x="${cx}" y="${cy + (p.big ? 9 : 6)}" text-anchor="middle" font-size="${p.big ? 24 : 16}" font-family="Cinzel,serif" font-weight="900" fill="#fff" pointer-events="none">${p.big ? '王' : '兵'}</text></g>`;
    });
    svg += '</svg>';
    const cardBox = (name, cls = '') => name ? `<span class="pcard ${cls}" style="width:84px;height:110px;align-items:center;justify-content:center;gap:4px;text-align:center"><span style="font-size:34px">${ICON[name]}</span><span style="font-size:11px;text-transform:uppercase;letter-spacing:.1em">${name}</span></span>` : '<span class="pcard back" style="width:84px;height:110px"></span>';
    let msg;
    if (v.over) msg = 'Match over';
    else if (v.phase === 'arrange') msg = v.arranging.includes(me) ? `Arrange your cards in secret — choose ${v.needCount} in the order you'll play them.` : 'Waiting for card arrangement…';
    else if (v.phase === 'roundOver') msg = 'Round over — next round starting…';
    else msg = myTurn ? `Your turn — move any piece with your ${v.revealed[me]}.` : `${esc(ctx.name(v.turn))} plays ${v.revealed[v.turn] || ''}…`;
    let controls = '';
    if (v.phase === 'arrange' && v.arranging.includes(me) && !v.over) {
      ui.order = ui.order || [];
      controls = `<div class="box"><h4>Build your stack (${ui.order.length}/${v.needCount})</h4>
        <div class="cards">${v.cards.map(c => `<button class="btn ${ui.order.includes(c) ? 'on' : ''}" data-card="${c}">${ICON[c]} ${c}${ui.order.includes(c) ? ' #' + (ui.order.indexOf(c) + 1) : ''}</button>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="btn red" id="arr" ${ui.order.length === v.needCount ? '' : 'disabled'}>Lock order</button><button class="btn ghost" id="arrclr">Reset</button></div></div>`;
    }
    const opp = 1 - me;
    const side = `<div class="col" style="min-width:250px;max-width:360px;flex:1">
      ${me >= 0 ? `<div class="box"><h4>${esc(ctx.name(opp))}'s next card</h4>${cardBox(v.revealed[opp])}<div class="muted small">${v.remaining[opp]} left in stack</div></div>
      <div class="box"><h4>Your stack</h4><div class="cards">${v.myStack ? v.myStack.map((c, i) => i < v.myPtr ? '' : cardBox(c, i === v.myPtr ? 'sel' : '')).join('') : '<span class="muted small">Not arranged yet</span>'}</div></div>` : ''}
      <div class="box"><h4>Cards</h4>${v.cards.map(c => `<div class="small">${ICON[c]} <b>${c}</b> — ${esc(v.cardInfo[c])}</div>`).join('')}</div></div>`;
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}/3</span><span class="tag">Cards played ${v.played}/60</span>`, !myTurn && !controls) +
      `<div class="score-row">${[0, 1].map(i => nameChip(ctx, i, `<b>${v.wins[i]}</b> wins ${i === 0 ? '<span class="tag red">red</span>' : '<span class="tag">blue</span>'}${v.first === i ? ' <span class="tag gold">first</span>' : ''}`, v.turn === i && v.phase === 'play' ? 'turn' : '')).join('')}</div>` +
      controls + `<div class="row" style="align-items:flex-start;justify-content:center;gap:20px"><div class="boardwrap" style="display:block;flex:1 1 320px;width:100%;max-width:${size}px">${svg}<div class="muted small" style="margin-top:6px;text-align:center"><span style="color:#f5c518">◯</span> last move &nbsp; <span style="color:#8d96a8">◌</span> move before</div></div>${side}</div>`;
    on(el, '[data-card]', 'click', b => { const c = b.dataset.card; if (ui.order.includes(c)) ui.order = ui.order.filter(x => x !== c); else if (ui.order.length < v.needCount) ui.order.push(c); ctx.rerender(); });
    const a = $('#arr', el); if (a) a.addEventListener('click', () => { ctx.send({ type: 'arrange', order: ui.order }); ui.order = []; });
    const ac = $('#arrclr', el); if (ac) ac.addEventListener('click', () => { ui.order = []; ctx.rerender(); });
    on(el, '[data-pi]', 'click', n => { const pi = Number(n.dataset.pi); ui.sel = ui.sel === pi ? null : pi; ctx.rerender(); });
    on(el, '[data-to]', 'click', n => { const [r, c] = n.dataset.to.split(',').map(Number); ctx.send({ type: 'move', pi: ui.sel, r, c }); ui.sel = null; });
  },
};

/* ---------- Color Link ---------- */
const LINK_COLORS = ['#e5383b', '#ff8c42', '#f4d35e', '#9ad35a', '#2ec4b6', '#4ea8de', '#3a5bd9', '#9b6dff', '#ef6fa8', '#b08968', '#f1ede4', '#7d8597', '#06d6a0', '#c9184a'];
GameUI['color-link'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, N = v.n, S = 46, M = 8, size = M * 2 + S * N;
    const myPlace = v.phase === 'place' && v.turn === me && !v.over;
    const proving = v.phase === 'prove' && v.prover === me && !v.over;
    if (ui.round !== v.round + ':' + v.phase) { ui.round = v.round + ':' + v.phase; ui.staged = []; if (v.phase !== 'prove') ui.paths = {}; }
    ui.staged = ui.staged || []; ui.paths = ui.paths || {};
    const left = v.remaining.map((x, c) => x - ui.staged.filter(s => s.c === c).length);
    const colorsLeft = v.remaining.filter(x => x > 0).length;
    const need = v.opening ? 1 : colorsLeft >= 2 ? 2 : 1;
    if (ui.color == null || (myPlace && left[ui.color] <= 0)) ui.color = left.findIndex(x => x > 0);
    const onBoard = [...new Set(v.board.filter(x => x !== null))].sort((a, b) => a - b);
    if (proving && (ui.pcolor == null || !onBoard.includes(ui.pcolor))) ui.pcolor = onBoard[0];
    const showPaths = proving ? ui.paths : v.phase === 'prove' && v.draft ? v.draft : (v.lastProof && v.lastProof.paths) || {};
    const cellOf = {};
    Object.entries(showPaths).forEach(([c, p]) => (p || []).forEach(i => cellOf[i] = Number(c)));
    const X = i => M + (i % N) * S + S / 2, Y = i => M + Math.floor(i / N) * S + S / 2;
    let svg = `<svg class="board linkboard" data-nodrag viewBox="0 0 ${size} ${size}" style="width:100%;max-width:${size}px;height:auto;touch-action:${proving || myPlace ? 'none' : 'auto'}"><rect width="${size}" height="${size}" rx="6" fill="#0b0b0f"/>`;
    for (let i = 0; i < N * N; i++) {
      const x = M + (i % N) * S, y = M + Math.floor(i / N) * S;
      const pc = cellOf[i];
      const clickable = (myPlace && v.board[i] === null) || proving;
      svg += `<rect x="${x + 1}" y="${y + 1}" width="${S - 2}" height="${S - 2}" rx="3" fill="${pc !== undefined ? LINK_COLORS[pc] : '#16161d'}" fill-opacity="${pc !== undefined ? .28 : 1}" stroke="#24242c" ${clickable ? `class="hl" data-cell="${i}"` : ''}/>`;
    }
    Object.entries(showPaths).forEach(([c, p]) => {
      if (!p || p.length < 2) return;
      svg += `<polyline points="${p.map(i => `${X(i)},${Y(i)}`).join(' ')}" fill="none" stroke="${LINK_COLORS[c]}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity=".85" pointer-events="none"/>`;
    });
    (v.prevPlaced || []).forEach(i => { if (v.board[i] !== null) svg += `<circle cx="${X(i)}" cy="${Y(i)}" r="21.5" fill="none" stroke="#8d96a8" stroke-width="2.5" stroke-dasharray="5 3" pointer-events="none"/>`; });
    (v.lastPlaced || []).forEach(i => { if (v.board[i] !== null) svg += `<circle cx="${X(i)}" cy="${Y(i)}" r="21.5" fill="none" stroke="#f5c518" stroke-width="3.5" pointer-events="none"/>`; });
    const drawPiece = (i, c, staged) => {
      svg += `<circle cx="${X(i)}" cy="${Y(i)}" r="17" fill="${LINK_COLORS[c]}" stroke="${staged ? '#fff' : '#000'}" stroke-width="${staged ? 3 : 2}" ${staged && myPlace ? `class="hl" data-unstage="${i}"` : 'pointer-events="none"'} ${staged ? 'stroke-dasharray="4 3"' : ''}/>
        <text x="${X(i)}" y="${Y(i) + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#000" pointer-events="none">${v.letters[c]}</text>`;
    };
    v.board.forEach((c, i) => { if (c !== null) drawPiece(i, c, false); });
    ui.staged.forEach(s => drawPiece(s.i, s.c, true));
    svg += '</svg>';
    let msg;
    if (v.over) msg = 'Match over';
    else if (v.phase === 'place') msg = myPlace ? (v.opening ? 'Open the round with ONE piece.' : `Place ${need} piece${need > 1 ? 's' : ''} of different colours — or call IMPOSSIBLE.`) : `${esc(ctx.name(v.turn))} is placing…`;
    else if (v.phase === 'prove') msg = proving ? 'PROVE IT — drag from a piece to draw a path for every colour.' : `${esc(ctx.name(v.prover))} is drawing the proof — watch live…`;
    else if (v.phase === 'chooseFirst') msg = v.chooser === me ? 'You lost the round — choose who places first next.' : `${esc(ctx.name(v.chooser))} is choosing who goes first…`;
    else msg = 'Round over.';
    let controls = '';
    if (myPlace) {
      controls = `<div class="box"><h4>Pick a colour (pieces left)</h4><div class="opt-grid">${left.map((x, c) => `<button class="btn sm ${ui.color === c ? 'on' : ''}" data-col="${c}" ${x > 0 ? '' : 'disabled'}><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${LINK_COLORS[c]}"></span> ${v.letters[c]} ×${x}</button>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="btn red" id="placego" ${ui.staged.length === need ? '' : 'disabled'}>Place ${ui.staged.length}/${need}</button>
        ${!v.opening ? `<button class="btn" id="impossible">⚠ Call IMPOSSIBLE</button>` : ''}<span class="muted small">Tap an empty square to stage a piece; tap it again to remove. Nothing is sent until you press Place.</span></div></div>`;
    }
    if (proving) {
      const status = onBoard.map(c => { const p = ui.paths[c] || []; return `<button class="btn sm ${ui.pcolor === c ? 'on' : ''}" data-pc="${c}"><span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${LINK_COLORS[c]}"></span> ${v.letters[c]} · ${p.length}</button>`; }).join('');
      controls = `<div class="box"><h4>Draw paths — pick a colour, then drag (or tap square by square) from its piece</h4><div class="opt-grid">${status}</div>
        <div class="row" style="margin-top:10px"><button class="btn red" id="proof">Submit proof</button><button class="btn sm" id="undo">Undo step</button><button class="btn sm ghost" id="clearpath">Clear colour</button><button class="btn ghost" id="giveup">Give up</button></div>
        <div class="muted small" style="margin-top:6px">Each path ≥ ${v.minLen || 6} squares including both ends · no shared squares · unpaired colours end on an empty square.</div></div>`;
    }
    if (v.phase === 'chooseFirst' && v.chooser === me) controls = `<div class="box"><h4>Who places first?</h4><div class="row"><button class="btn red" data-first="${me}">Me</button><button class="btn" data-first="${1 - me}">${esc(ctx.name(1 - me))}</button></div></div>`;
    const proofNote = v.lastProof && !proving ? `<div class="box"><h4>Last proof</h4><div class="small">${v.lastProof.err ? `<span style="color:var(--red2)">✗ ${esc(v.lastProof.err)}</span>` : '<span style="color:var(--ok)">✓ Sound proof</span>'}</div></div>` : '';
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}</span><span class="tag gold">First to ${v.target}</span>`, !controls) +
      `<div class="score-row">${[0, 1].map(i => nameChip(ctx, i, `<b>${v.wins[i]}</b>`, (v.phase === 'place' && v.turn === i) || (v.phase === 'prove' && v.prover === i) ? 'turn' : '')).join('')}</div>` +
      `<div class="row" style="align-items:flex-start;justify-content:center;gap:20px"><div class="boardwrap" style="display:block;flex:1 1 320px;width:100%;max-width:${size}px">${svg}<div class="muted small" style="margin-top:6px;text-align:center"><span style="color:#f5c518">◯</span> last move &nbsp; <span style="color:#8d96a8">◌</span> move before</div></div><div class="col" style="min-width:260px;max-width:420px;flex:1">${controls}${proofNote}</div></div>`;
    on(el, '[data-col]', 'click', b => { ui.color = Number(b.dataset.col); ctx.rerender(); });
    on(el, '[data-pc]', 'click', b => { ui.pcolor = Number(b.dataset.pc); ctx.rerender(); });
    on(el, '[data-unstage]', 'click', n => { ui.staged = ui.staged.filter(s => s.i !== Number(n.dataset.unstage)); ctx.rerender(); });
    const sendDraft = () => { clearTimeout(ui.dt); ui.dt = setTimeout(() => ctx.send({ type: 'draft', paths: ui.paths }), 250); };
    const step = (i, dragging) => {
      const c = ui.pcolor; const p = ui.paths[c] = ui.paths[c] || [];
      const k = p.indexOf(i);
      if (k >= 0) { if (k === p.length - 1) return false; p.splice(k + 1); return true; }
      if (!p.length) { if (v.board[i] !== c) { if (!dragging) toast(`Start on a ${v.letters[c]} piece`); return false; } p.push(i); return true; }
      const last = p[p.length - 1];
      const adj = Math.abs(Math.floor(last / N) - Math.floor(i / N)) + Math.abs((last % N) - (i % N)) === 1;
      if (!adj) { if (!dragging) toast('Paths move one square up, down, left or right'); return false; }
      p.push(i); return true;
    };
    on(el, '[data-cell]', 'click', n => {
      if (ui.skipClick) { ui.skipClick = false; return; }
      const i = Number(n.dataset.cell);
      if (myPlace) {
        if (ui.staged.some(s => s.i === i)) ui.staged = ui.staged.filter(s => s.i !== i);
        else {
          if (ui.staged.length >= need) ui.staged.shift();
          if (ui.staged.some(s => s.c === ui.color) || left[ui.color] <= 0) return toast('Choose a different colour for the second piece');
          ui.staged.push({ i, c: ui.color });
        }
        return ctx.rerender();
      }
      if (proving) {
        const p = ui.paths[ui.pcolor] || [];
        // tapping the start piece again with a one-square path clears it
        if (p.length === 1 && p[0] === i) ui.paths[ui.pcolor] = [];
        else if (!step(i, false)) return;
        sendDraft(); ctx.rerender();
      }
    });
    if (proving) {
      const board = $('.linkboard', el);
      board.addEventListener('pointerdown', e => {
        const cell = e.target.closest && e.target.closest('[data-cell]'); if (!cell) return;
        e.preventDefault();
        const i = Number(cell.dataset.cell);
        // start a drag; a piece of another colour switches to that colour
        if (v.board[i] !== null && v.board[i] !== ui.pcolor && onBoard.includes(v.board[i])) { ui.pcolor = v.board[i]; }
        const p = ui.paths[ui.pcolor] || [];
        if (v.board[i] === ui.pcolor && p.length && p[0] !== i && p[p.length - 1] !== i) ui.paths[ui.pcolor] = [];
        ui.drag = { last: i, moved: false };
        if (step(i, true)) { sendDraft(); }
        ui.skipClick = true; ctx.rerender();
      });
      if (!ui.dragBound) {
        ui.dragBound = true;
        document.addEventListener('pointermove', e => {
          if (!ui.drag) return;
          const t = document.elementFromPoint(e.clientX, e.clientY);
          const cell = t && t.closest && t.closest('.linkboard [data-cell]'); if (!cell) return;
          const i = Number(cell.dataset.cell);
          if (i === ui.drag.last) return;
          ui.drag.last = i; ui.drag.moved = true;
          if (ui.stepFn && ui.stepFn(i, true)) { sendDraft(); ctx.rerender(); }
        }, { passive: true });
        const end = () => { if (ui.drag) { ui.drag = null; setTimeout(() => { ui.skipClick = false; }, 50); } };
        document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
      }
      ui.stepFn = step;
    }
    const q = id => $('#' + id, el);
    if (q('placego')) q('placego').addEventListener('click', () => ctx.send({ type: 'place', items: ui.staged }));
    if (q('impossible')) q('impossible').addEventListener('click', () => ctx.send({ type: 'impossible' }));
    if (q('proof')) q('proof').addEventListener('click', () => ctx.send({ type: 'proof', paths: ui.paths }));
    if (q('undo')) q('undo').addEventListener('click', () => { const p = ui.paths[ui.pcolor]; if (p) p.pop(); sendDraft(); ctx.rerender(); });
    if (q('clearpath')) q('clearpath').addEventListener('click', () => { ui.paths[ui.pcolor] = []; sendDraft(); ctx.rerender(); });
    if (q('giveup')) q('giveup').addEventListener('click', () => { if (ui.confirmGive) ctx.send({ type: 'giveUp' }); else { ui.confirmGive = true; toast('Click Give up again to confirm', 'info'); } });
    on(el, '[data-first]', 'click', b => ctx.send({ type: 'chooseFirst', first: Number(b.dataset.first) }));
  },
};

/* ---------- Memory Poker ---------- */
GameUI['memory-poker'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    if (ui.deal !== v.deal) { ui.deal = v.deal; ui.picks = []; }
    const picking = v.phase === 'pick' && me >= 0 && !v.myPicks && !v.over;
    const sel = v.myPicks || ui.picks;
    const pickers = {};
    if (v.results) v.results.hands.forEach(h => (h.picks || []).forEach(p => (pickers[p] = pickers[p] || []).push(h.seat)));
    const grid = `<div style="display:grid;grid-template-columns:repeat(4,auto);gap:10px;justify-content:center">${Array.from({ length: 16 }, (_, i) => {
      const c = v.grid ? v.grid[i] : null;
      const s = sel.includes(i);
      const tags = (pickers[i] || []).map(x => `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${seatColor(x)}"></span>`).join('');
      return `<div class="col" style="align-items:center;gap:3px">${cardHTML(c, `lg ${picking ? 'click' : ''} ${s ? 'sel' : ''}`, picking ? `data-p="${i}"` : '')}<div style="height:10px;display:flex;gap:2px">${tags}</div></div>`;
    }).join('')}</div>`;
    let msg;
    if (v.over) msg = 'Game over';
    else if (v.phase === 'memo') msg = 'MEMORISE all sixteen cards!';
    else if (v.phase === 'pick') msg = v.myPicks ? 'Picks locked — waiting for others…' : 'Pick two face-down cards to complete your best hand.';
    else msg = 'Reveal!';
    const extra = v.phase === 'memo' && me >= 0 ? `<button class="btn sm" id="ready" ${v.ready[me] ? 'disabled' : ''}>${v.ready[me] ? 'Ready ✓' : "I'm ready"}</button>` : '';
    const comm = v.community ? `<div class="col" style="align-items:center"><div class="muted small" style="letter-spacing:.3em">COMMUNITY</div><div class="cards">${v.community.map(c => cardHTML(c, 'lg')).join('')}</div>
      ${picking ? `<button class="btn red" id="lock" style="margin-top:12px" ${ui.picks.length === 2 ? '' : 'disabled'}>Lock in ${ui.picks.length}/2</button>` : ''}</div>` : '';
    const res = v.results ? `<div class="box" style="margin-top:14px"><h4>Hands</h4>${v.results.hands.map(h => `<div class="small"><b style="color:${seatColor(h.seat)}">${esc(ctx.name(h.seat))}</b> — ${esc(h.name)} ${v.results.winner === h.seat ? '<span class="tag gold">wins deal</span>' : ''}</div>`).join('')}</div>` : '';
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">${v.deal > v.deals ? 'Tie-break' : `Deal ${v.deal}/${v.deals}`}</span>${extra}`, !picking) +
      scoreChips(ctx, v.points, { label: 'pts', fmt: (p, i) => p + (v.phase === 'pick' && v.pickDone[i] ? ' ✓' : '') }) +
      `<div class="row" style="align-items:center;justify-content:center;gap:30px">${grid}${comm}</div>` + res;
    on(el, '[data-p]', 'click', b => {
      const i = Number(b.dataset.p);
      if (ui.picks.includes(i)) ui.picks = ui.picks.filter(x => x !== i); else if (ui.picks.length < 2) ui.picks.push(i);
      ctx.rerender();
    });
    const l = $('#lock', el); if (l) l.addEventListener('click', () => ctx.send({ type: 'pick', picks: ui.picks }));
    const r = $('#ready', el); if (r) r.addEventListener('click', () => ctx.send({ type: 'ready' }));
  },
};
