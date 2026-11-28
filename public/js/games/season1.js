/* ================= SEASON 1 ================= */

/* ---------- Nine Men's Morris ---------- */
GameUI['nine-mens-morris'] = {
  render(el, v, ctx) {
    const P = [[0, 0], [3, 0], [6, 0], [1, 1], [3, 1], [5, 1], [2, 2], [3, 2], [4, 2], [0, 3], [1, 3], [2, 3], [4, 3], [5, 3], [6, 3], [2, 4], [3, 4], [4, 4], [1, 5], [3, 5], [5, 5], [0, 6], [3, 6], [6, 6]];
    const ADJ = [[1, 9], [0, 2, 4], [1, 14], [4, 10], [1, 3, 5, 7], [4, 13], [7, 11], [4, 6, 8], [7, 12], [0, 10, 21], [3, 9, 11, 18], [6, 10, 15], [8, 13, 17], [5, 12, 14, 20], [2, 13, 23], [11, 16], [15, 17, 19], [12, 16], [10, 19], [16, 18, 20, 22], [13, 19], [9, 22], [19, 21, 23], [14, 22]];
    const COL = ['#e5383b', '#f1ede4'];
    const S = 64, M = 34, X = i => M + P[i][0] * S, Y = i => M + P[i][1] * S;
    const me = v.myColor, myTurn = me === v.turn && !v.over;
    const ui = ctx.ui;
    const mode = !myTurn ? 'wait' : v.removing ? 'remove' : v.hand[me] > 0 ? 'place' : 'move';
    const flying = me >= 0 && v.flying[me];
    let targets = [];
    if (mode === 'move' && ui.sel != null) targets = (flying ? v.board.map((x, i) => i) : ADJ[ui.sel]).filter(i => v.board[i] === -1);
    const msg = v.over ? 'Game over' : !myTurn ? `${esc(ctx.name(v.turnSeat))} is thinking…` :
      mode === 'remove' ? 'MILL! Remove one of your opponent\'s pieces.' : mode === 'place' ? `Place a piece (${v.hand[me]} left in hand).` :
        ui.sel == null ? `Select a piece to move${flying ? ' — you can fly anywhere' : ''}.` : 'Choose where to move it.';
    const lines = [[0, 2], [3, 5], [6, 8], [9, 11], [12, 14], [15, 17], [18, 20], [21, 23], [0, 21], [3, 18], [6, 15], [1, 7], [16, 22], [8, 17], [5, 20], [2, 23]];
    let svg = `<svg class="board" viewBox="0 0 ${M * 2 + S * 6} ${M * 2 + S * 6}" width="${M * 2 + S * 6}">
      <rect x="4" y="4" width="${M * 2 + S * 6 - 8}" height="${M * 2 + S * 6 - 8}" rx="8" fill="#0d0d12" stroke="#2a2a33"/>`;
    lines.forEach(([a, b]) => svg += `<line x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}" stroke="#5b5866" stroke-width="3"/>`);
    v.board.forEach((x, i) => {
      const last = v.last && (v.last.to === i);
      if (x === -1) {
        const t = (mode === 'place') || targets.includes(i);
        svg += `<circle cx="${X(i)}" cy="${Y(i)}" r="${t ? 12 : 6}" fill="${t ? 'rgba(201,164,92,.35)' : '#5b5866'}" ${t ? `class="hl" data-p="${i}"` : ''}/>`;
        if (v.last && v.last.from === i) svg += `<circle cx="${X(i)}" cy="${Y(i)}" r="14" fill="none" stroke="#c9a45c" stroke-dasharray="3 3"/>`;
      } else {
        const clickable = (mode === 'remove' && x !== me) || (mode === 'move' && x === me);
        svg += `<circle cx="${X(i)}" cy="${Y(i)}" r="22" fill="${COL[x]}" stroke="${ui.sel === i ? '#c9a45c' : last ? '#c9a45c' : '#000'}" stroke-width="${ui.sel === i ? 5 : last ? 3 : 2}" ${clickable ? `class="hl" data-p="${i}"` : ''}/>`;
        svg += `<circle cx="${X(i)}" cy="${Y(i)}" r="12" fill="none" stroke="${x === 0 ? '#8d1a1c' : '#bdb6a8'}" stroke-width="2" pointer-events="none"/>`;
        if (mode === 'remove' && x !== me && v.protected[i]) svg += `<circle cx="${X(i)}" cy="${Y(i)}" r="26" fill="none" stroke="#c9a45c" stroke-width="1" pointer-events="none" stroke-dasharray="2 3"/>`;
      }
    });
    svg += '</svg>';
    const side = c => `<div class="box"><h4><span class="dot" style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${COL[c]}"></span> ${c === 0 ? 'Red' : 'Ivory'} — ${esc(ctx.name(v.seatOf[c]))}${v.seatOf[c] === ctx.seat ? ' (you)' : ''}</h4>
      <div>In hand: <b>${v.hand[c]}</b> · On board: <b>${v.onBoard[c]}</b>${v.flying[c] ? ' · <span class="tag gold">flying</span>' : ''}</div></div>`;
    el.innerHTML = statusBar(msg, null, '', !myTurn) + `<div class="subgrid" style="margin-bottom:14px">${side(0)}${side(1)}</div><div class="boardwrap">${svg}</div>`;
    on(el, '[data-p]', 'click', n => {
      const p = Number(n.dataset.p);
      if (mode === 'remove') return ctx.send({ type: 'remove', p });
      if (mode === 'place') return ctx.send({ type: 'place', p });
      if (mode === 'move') {
        if (v.board[p] === me) { ui.sel = ui.sel === p ? null : p; return ctx.rerender(); }
        if (ui.sel != null) { ctx.send({ type: 'move', from: ui.sel, to: p }); ui.sel = null; }
      }
    });
  },
};

/* ---------- Shared buzz-game chrome (Hexagon, Equation Pyramid) ---------- */
function buzzChrome(v, ctx, { pickCount, pickLabel }) {
  const ui = ctx.ui;
  const myFloor = v.buzz && v.buzz.seat === ctx.seat;
  if (!myFloor) ui.picks = [];
  let msg, deadline = v.deadline, extra = '';
  if (v.phase === 'memo') { msg = 'MEMORISE the board.'; extra = ctx.spectator ? '' : `<button class="btn sm ${v.ready[ctx.seat] ? 'on' : ''}" id="readybtn" ${v.ready[ctx.seat] ? 'disabled' : ''}>${v.ready[ctx.seat] ? 'Ready ✓' : "I'm ready"}</button>`; }
  else if (v.phase === 'play') {
    if (myFloor) { msg = `You have the floor — ${pickLabel} (${(ui.picks || []).length}/${pickCount})`; deadline = v.buzz.deadline; }
    else if (v.buzz) { msg = `${esc(ctx.name(v.buzz.seat))} has the floor…`; deadline = v.buzz.deadline; }
    else msg = 'Buzz when you see an answer!';
  } else if (v.phase === 'reveal') msg = `Round ${v.round} results — ${v.solutionCount} answer${v.solutionCount === 1 ? '' : 's'} existed.`;
  else msg = 'Final results';
  const round = `<span class="tag">${v.round > v.rounds ? 'Tie-break ' + (v.round - v.rounds) : `Round ${v.round}/${v.rounds}`}</span>`;
  const scores = scoreChips(ctx, v.scores, { turn: v.buzz ? v.buzz.seat : null, fmt: (s, i) => s + (v.done[i] && v.phase === 'play' ? ' ✓' : '') });
  const canBuzz = v.phase === 'play' && !v.buzz && !v.done[ctx.seat] && !ctx.spectator;
  const controls = v.phase === 'play' && !ctx.spectator ? `<div class="col" style="align-items:center;gap:14px">
      <button class="buzzer" id="buzz" ${canBuzz ? '' : 'disabled'}>${myFloor ? 'ANSWER' : 'BUZZ'}</button>
      <button class="btn sm ghost" id="donebtn" ${v.done[ctx.seat] || myFloor ? 'disabled' : ''}>${v.done[ctx.seat] ? 'Declared done' : 'No more answers'}</button>
      ${myFloor ? '<button class="btn sm" id="clearpick">Clear picks</button>' : ''}
    </div>` : '';
  const found = `<div class="box"><h4>Answers given</h4><div class="qa">${v.found.length ? v.found.slice().reverse().map(f => `<div class="${f.ok ? 'mine' : 'theirs'}"><b style="color:${seatColor(f.seat)}">${esc(ctx.name(f.seat))}</b> ${esc(f.label)} — ${f.ok ? '<span style="color:var(--ok)">+1</span>' : `<span style="color:var(--red2)">−1 ${esc(f.reason)}</span>`}</div>`).join('') : '<span class="muted small">No answers yet.</span>'}</div></div>`;
  return { status: statusBar(msg, deadline, round + extra, v.phase !== 'play'), scores, controls, found, myFloor };
}
function bindBuzz(el, v, ctx, pickCount) {
  const b = $('#buzz', el);
  if (b) b.addEventListener('click', () => { if (!(v.buzz && v.buzz.seat === ctx.seat)) ctx.send({ type: 'buzz' }); });
  const d = $('#donebtn', el); if (d) d.addEventListener('click', () => ctx.send({ type: 'done' }));
  const r = $('#readybtn', el); if (r) r.addEventListener('click', () => ctx.send({ type: 'ready' }));
  const c = $('#clearpick', el); if (c) c.addEventListener('click', () => { ctx.ui.picks = []; ctx.rerender(); });
  on(el, '[data-pick]', 'click', n => {
    if (!(v.buzz && v.buzz.seat === ctx.seat)) return;
    const i = Number(n.dataset.pick);
    const p = ctx.ui.picks = ctx.ui.picks || [];
    if (p.includes(i)) p.splice(p.indexOf(i), 1); else p.push(i);
    if (p.length === pickCount) { ctx.send({ type: 'answer', picks: [...p] }); ctx.ui.picks = []; }
    ctx.rerender();
  });
}

/* ---------- Hexagon ---------- */
GameUI['hexagon'] = {
  render(el, v, ctx) {
    const c = buzzChrome(v, ctx, { pickCount: 3, pickLabel: 'tap three cells in a line' });
    const b = v.board, R = 42, sq = Math.sqrt(3);
    const pos = b.cells.map(([q, r]) => [R * sq * (q + r / 2), R * 1.5 * r]);
    const W = R * sq * 5 + 20, H = R * 1.5 * 4 + R * 2 + 20;
    const hex = (x, y, r) => Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 180 * (60 * k - 30); return `${x + r * Math.cos(a)},${y + r * Math.sin(a)}`; }).join(' ');
    const picks = ctx.ui.picks || [];
    const revealSet = new Set();
    let svg = `<svg class="board" viewBox="${-W / 2} ${-H / 2} ${W} ${H}" width="${W}">`;
    pos.forEach(([x, y], i) => {
      const sel = picks.includes(i);
      svg += `<g class="hexcell ${c.myFloor ? 'hl' : ''}" data-pick="${i}"><polygon points="${hex(x, y, R - 3)}" fill="${sel ? '#3d2f08' : '#15151c'}" stroke="${sel ? '#c9a45c' : '#d4af37'}" stroke-width="${sel ? 3 : 1.5}"/>`;
      if (b.nums) {
        svg += `<text x="${x}" y="${y + 9}" text-anchor="middle" font-size="26" fill="#fff">${b.nums[i]}</text>`;
        if (v.phase !== 'memo') svg += `<text x="${x}" y="${y - 18}" text-anchor="middle" font-size="11" fill="#8f8b96">${b.letters[i]}</text>`;
      } else svg += `<text x="${x}" y="${y + 9}" text-anchor="middle" font-size="24" fill="${sel ? '#c9a45c' : '#ece8e1'}">${b.letters[i]}</text>`;
      svg += '</g>';
    });
    svg += '</svg>';
    const sols = b.solutions ? `<div class="box"><h4>All lines</h4><div class="small">${b.solutions.map(k => k.split(',').map(i => b.letters[i] + '(' + b.nums[i] + ')').join(' + ')).join('<br>')}</div></div>` : '';
    el.innerHTML = c.status + c.scores + `
      <div class="row" style="align-items:flex-start;gap:24px;justify-content:center">
        <div class="col" style="align-items:center"><div class="muted small" style="letter-spacing:.3em">TARGET</div><div class="big-num">${b.target ?? '?'}</div>${svg}</div>
        ${c.controls}
      </div><div class="subgrid" style="margin-top:16px">${c.found}${sols}</div>`;
    bindBuzz(el, v, ctx, 3);
  },
};

/* ---------- Blind Gomoku ---------- */
GameUI['blind-gomoku'] = {
  render(el, v, ctx) {
    const CMAP = { red: '#e5383b', orange: '#ff8c42', yellow: '#f4d35e', green: '#57cc99', blue: '#4ea8de', purple: '#9b6dff', white: '#f1ede4' };
    const ui = ctx.ui;
    ui.color = ui.color || 'red';
    const N = v.n, S = 36, M = 26, size = M * 2 + S * (N - 1);
    const myTurn = v.myTurn && !v.over && !ctx.spectator;
    const win = new Set(v.winLine || []);
    let svg = `<svg class="board" viewBox="0 0 ${size} ${size}" width="${size}"><rect width="${size}" height="${size}" rx="8" fill="#1b1611"/>`;
    for (let i = 0; i < N; i++) {
      svg += `<line x1="${M}" y1="${M + i * S}" x2="${M + (N - 1) * S}" y2="${M + i * S}" stroke="#6b5636"/><line x1="${M + i * S}" y1="${M}" x2="${M + i * S}" y2="${M + (N - 1) * S}" stroke="#6b5636"/>`;
    }
    [[3, 3], [3, 9], [9, 3], [9, 9], [6, 6]].forEach(([r, c]) => svg += `<circle cx="${M + c * S}" cy="${M + r * S}" r="3.5" fill="#6b5636"/>`);
    v.board.forEach((x, i) => {
      const r = Math.floor(i / N), c = i % N, cx = M + c * S, cy = M + r * S;
      if (!x) { if (myTurn) svg += `<circle cx="${cx}" cy="${cy}" r="15" fill="transparent" class="hl" data-i="${i}"/>`; return; }
      svg += `<circle cx="${cx}" cy="${cy}" r="15" fill="${CMAP[x.c]}" stroke="${win.has(i) ? '#fff' : '#000'}" stroke-width="${win.has(i) ? 3 : 1.5}"/>`;
      if (x.mine === true) svg += `<circle cx="${cx}" cy="${cy}" r="5" fill="#000" opacity=".55"/>`;
      if (x.o !== null && x.o !== undefined && !x.mine) svg += `<circle cx="${cx}" cy="${cy}" r="5" fill="none" stroke="#000" stroke-width="2" opacity=".6"/>`;
      if (i === v.last) svg += `<circle cx="${cx}" cy="${cy}" r="19" fill="none" stroke="#c9a45c" stroke-width="2.5"/>`;
    });
    svg += '</svg>';
    const msg = v.over ? 'Game over' : myTurn ? 'Your move — choose a colour, then a point.' : `${esc(v.labels[v.turnSeat] || ctx.name(v.turnSeat))} is placing…`;
    const palette = `<div class="row">${v.colors.map(c => `<button class="btn sm ${ui.color === c ? 'on' : ''}" data-color="${c}" title="${c}"><span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:${CMAP[c]}"></span></button>`).join('')}</div>`;
    el.innerHTML = statusBar(msg, null, '', !myTurn) +
      `<div class="score-row">${[0, 1].map(i => `<span class="chip ${v.turnSeat === i ? 'turn' : ''}">${esc(v.labels[i])} · stones placed <b>${v.moves[i]}</b></span>`).join('')}</div>
      <div class="row" style="margin-bottom:12px">${palette}<span class="muted small">Colours are a memory aid only — every stone looks the same regardless of owner.${v.over ? ' Dark dot = your stones, ring = opponent.' : ''}</span></div>
      <div class="boardwrap">${svg}</div>`;
    on(el, '[data-color]', 'click', b => { ui.color = b.dataset.color; ctx.rerender(); });
    on(el, '[data-i]', 'click', n => ctx.send({ type: 'place', i: Number(n.dataset.i), color: ui.color }));
  },
};

/* ---------- Secret Number ---------- */
GameUI['secret-number'] = {
  render(el, v, ctx) {
    const ui = ctx.ui;
    ui.draft = ui.draft || {};
    const me = ctx.seat;
    const n = v.n;
    const T = ['plus', 'mul', 'div', 'zero'];
    if (v.over) {
      const rows = v.ranking.map((i, k) => `<tr><td>${k + 1}</td><td><span style="color:${seatColor(i)}">●</span> ${esc(ctx.name(i))}${i === me ? ' (you)' : ''}</td><td><b>${v.nums[i]}</b></td>
        <td>${v.allGuesses[i][i] ?? '—'}</td><td>${v.points[i]}</td><td>${v.delta[i] > 0 ? '+' : ''}${v.delta[i]}</td><td><b>${v.pieces[i]}</b></td><td>${v.prison.includes(i) ? '<span class="tag red">prison</span>' : ''}</td></tr>`).join('');
      el.innerHTML = `<div class="tablewrap"><table class="t"><tr><th>#</th><th>Player</th><th>Number</th><th>Own guess</th><th>Points</th><th>Δ pieces</th><th>Pieces</th><th></th></tr>${rows}</table></div>
        <div class="box" style="margin-top:14px"><h4>Everyone's sheets</h4><div class="tablewrap"><table class="t"><tr><th>Guesser ↓ / Target →</th>${Array.from({ length: n }, (_, j) => `<th>${esc(ctx.name(j))}</th>`).join('')}</tr>
        ${Array.from({ length: n }, (_, i) => `<tr><td>${esc(ctx.name(i))}</td>${Array.from({ length: n }, (_, j) => { const g = v.allGuesses[i][j]; return `<td style="color:${g === null ? 'var(--muted)' : g === v.nums[j] ? 'var(--ok)' : 'var(--red2)'}">${g ?? '—'}</td>`; }).join('')}</tr>`).join('')}</table></div></div>`;
      return;
    }
    const contact = v.phase === 'contact';
    const msg = contact ? 'CONTACT PHASE — trade tickets to learn about your number. Negotiate in chat.' : 'GUESSING PHASE — fill in your sheet and submit.';
    let html = statusBar(msg, v.deadline);
    html += scoreChips(ctx, v.pieces, { label: 'pieces', fmt: (p, i) => p + (contact && v.done[i] ? ' ✓' : '') + (!contact && v.submitted[i] ? ' ✓' : '') });
    if (ctx.spectator) { el.innerHTML = html + '<div class="muted">Numbers are secret until the end.</div>'; return; }
    if (contact) {
      const tk = v.tickets;
      html += `<div class="subgrid">
        <div class="box"><h4>Your tickets</h4><div class="row">${T.map(t => `<span class="tag ${tk[t] ? 'gold' : ''}">${v.tnames[t]} × ${tk[t]}</span>`).join('')}</div>
          <div class="row" style="margin-top:10px"><button class="btn sm" id="buy" ${v.pieces[me] < 1 ? 'disabled' : ''}>Buy a set (1 piece)</button>
          <button class="btn sm ${v.done[me] ? 'on' : ''}" id="done">${v.done[me] ? 'Done ✓ (undo)' : "I'm done"}</button></div></div>
        <div class="box"><h4>Incoming requests</h4>${v.incoming.length ? v.incoming.map(r => `<div class="row" style="margin-bottom:6px"><b>${esc(ctx.name(r.from))}</b> wants to use <span class="tag gold">${v.tnames[r.ticket]}</span>
          <button class="btn sm red" data-acc="${r.id}" ${tk[r.ticket] ? '' : 'disabled'}>Accept</button><button class="btn sm ghost" data-dec="${r.id}">Decline</button></div>`).join('') : '<span class="muted small">None</span>'}
          ${v.outgoing.length ? `<h4 style="margin-top:10px">Waiting for</h4>` + v.outgoing.map(r => `<div class="row small">${esc(ctx.name(r.to))} · ${v.tnames[r.ticket]} <button class="btn sm ghost" data-cancel="${r.id}">Cancel</button></div>`).join('') : ''}
        </div></div>
        <div class="box" style="margin-top:14px"><h4>Request a contact</h4><div class="tablewrap"><table class="t">${Array.from({ length: n }, (_, j) => j === me ? '' : `<tr><td><span style="color:${seatColor(j)}">●</span> ${esc(ctx.name(j))}</td><td>${T.map(t => `<button class="btn sm" data-req="${j}:${t}" ${tk[t] ? '' : 'disabled'}>${v.tnames[t]}</button>`).join(' ')}</td></tr>`).join('')}</table></div></div>`;
    }
    html += `<div class="subgrid" style="margin-top:14px">
      <div class="box"><h4>Your contact results</h4>${v.notes.length ? `<table class="t"><tr><th>With</th><th>Ticket</th><th>Result</th></tr>${v.notes.map(x => `<tr><td>${esc(ctx.name(x.with))}</td><td>${v.tnames[x.ticket]}</td><td><b>${esc(x.text)}</b></td></tr>`).join('')}</table>` : '<span class="muted small">No contacts yet.</span>'}</div>
      <div class="box"><h4>Guessing sheet ${contact ? '(draft — saved automatically)' : ''}</h4>
        <table class="t">${Array.from({ length: n }, (_, j) => {
          const val = ui.draft[j] !== undefined ? ui.draft[j] : (v.myGuesses[j] ?? '');
          return `<tr><td>${esc(ctx.name(j))}${j === me ? ' <b>(YOU)</b>' : ''}</td><td><input class="input num" id="g${j}" data-g="${j}" inputmode="numeric" maxlength="3" value="${esc(val)}" ${v.submitted[me] ? 'disabled' : ''}></td></tr>`;
        }).join('')}</table>
        ${!contact ? `<button class="btn red" id="submit" style="margin-top:10px" ${v.submitted[me] ? 'disabled' : ''}>${v.submitted[me] ? 'Submitted ✓' : 'Submit sheet'}</button>` : ''}
        <div class="muted small" style="margin-top:6px">Own number ±5 · others ±1 · blank 0</div></div></div>`;
    el.innerHTML = html;
    const sheet = () => Array.from({ length: n }, (_, j) => { const x = ui.draft[j] !== undefined ? ui.draft[j] : v.myGuesses[j]; return x === '' || x === null || x === undefined ? null : Number(x); });
    on(el, '[data-g]', 'input', inp => { ui.draft[inp.dataset.g] = inp.value.replace(/\D/g, ''); });
    on(el, '[data-g]', 'change', () => ctx.send({ type: 'guess', guesses: sheet() }));
    on(el, '[data-req]', 'click', b => { const [to, t] = b.dataset.req.split(':'); ctx.send({ type: 'request', to: Number(to), ticket: t }); });
    on(el, '[data-acc]', 'click', b => ctx.send({ type: 'respond', id: Number(b.dataset.acc), accept: true }));
    on(el, '[data-dec]', 'click', b => ctx.send({ type: 'respond', id: Number(b.dataset.dec), accept: false }));
    on(el, '[data-cancel]', 'click', b => ctx.send({ type: 'cancel', id: Number(b.dataset.cancel) }));
    const q = id => $('#' + id, el);
    if (q('buy')) q('buy').addEventListener('click', () => ctx.send({ type: 'buy' }));
    if (q('done')) q('done').addEventListener('click', () => ctx.send({ type: 'done' }));
    if (q('submit')) q('submit').addEventListener('click', () => ctx.send({ type: 'guess', guesses: sheet(), final: true }));
  },
};
