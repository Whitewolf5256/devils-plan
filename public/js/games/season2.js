/* ================= SEASON 2 ================= */

/* ---------- Wall Go & Wall Go II (shared renderer) ---------- */
function renderWallGo(el, v, ctx) {
  const ui = ctx.ui;
  const S = 60, M = 12, N = 7, size = M * 2 + S * N;
  const myTurn = v.cur === ctx.seat && !v.over && !ctx.spectator;
  const occ = (r, c) => v.pieces.find(p => p.placed && p.r === r && p.c === c);
  if (!myTurn || v.sub !== 'move') ui.sel = null;
  const selMoves = ui.sel != null ? v.moves.filter(m => m.pi === ui.sel) : [];
  let svg = `<svg class="board" viewBox="0 0 ${size} ${size}" width="${size}"><rect width="${size}" height="${size}" rx="6" fill="#0b0b0f"/>`;
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const i = r * N + c, t = v.territory[i];
    const x = M + c * S, y = M + r * S;
    const dest = selMoves.find(m => m.r === r && m.c === c);
    const placeable = v.phase === 'place' && myTurn && !occ(r, c);
    svg += `<rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="3" fill="${t >= 0 ? seatColor(t) : '#17171e'}" fill-opacity="${t >= 0 ? 0.16 : 1}" stroke="#23232c"
      ${dest || placeable ? `class="hl" data-cell="${r},${c}"` : ''}/>`;
    if (dest) svg += `<circle cx="${x + S / 2}" cy="${y + S / 2}" r="9" fill="${dest.brk ? '#ff8c42' : '#c9a45c'}" opacity=".85" pointer-events="none"/>`;
    if (placeable) svg += `<circle cx="${x + S / 2}" cy="${y + S / 2}" r="4" fill="#c9a45c" opacity=".5" pointer-events="none"/>`;
  }
  // walls
  const wallLine = (k, stroke, w, attrs = '') => {
    const t = k[0], [a, b] = k.slice(1).split(',').map(Number);
    if (t === 'h') return `<line x1="${M + b * S + 3}" y1="${M + (a + 1) * S}" x2="${M + (b + 1) * S - 3}" y2="${M + (a + 1) * S}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${attrs}/>`;
    return `<line x1="${M + (b + 1) * S}" y1="${M + a * S + 3}" x2="${M + (b + 1) * S}" y2="${M + (a + 1) * S - 3}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${attrs}/>`;
  };
  v.walls.forEach(k => svg += wallLine(k, k === v.lastWall ? '#ff2d3f' : '#e8e2d6', 7));
  svg += `<rect x="${M}" y="${M}" width="${S * N}" height="${S * N}" fill="none" stroke="#c8102e" stroke-width="3"/>`;
  // pieces
  v.pieces.forEach((p, pi) => {
    if (!p.placed) return;
    const cx = M + p.c * S + S / 2, cy = M + p.r * S + S / 2;
    const can = myTurn && v.sub === 'move' && v.moves.some(m => m.pi === pi);
    const sel = ui.sel === pi || v.moved === pi;
    const stroke = sel ? '#c9a45c' : '#000', sw = sel ? 4 : 2;
    const attrs = can ? `class="hl" data-pi="${pi}"` : '';
    if (p.kind === 'sq') svg += `<rect x="${cx - 18}" y="${cy - 18}" width="36" height="36" rx="5" fill="${seatColor(p.owner)}" stroke="${stroke}" stroke-width="${sw}" ${attrs}/>`;
    else svg += `<circle cx="${cx}" cy="${cy}" r="19" fill="${seatColor(p.owner)}" stroke="${stroke}" stroke-width="${sw}" ${attrs}/>`;
    if (p.kind === 'rd') svg += `<circle cx="${cx}" cy="${cy}" r="8" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="2" pointer-events="none"/>`;
  });
  // wall choices
  if (myTurn && v.sub === 'wall') v.wallSides.forEach(k => {
    svg += wallLine(k, 'rgba(201,164,92,.55)', 12, `class="hl" data-wall="${k}"`);
  });
  svg += '</svg>';

  let msg;
  if (v.over) msg = 'Game over';
  else if (v.phase === 'place') msg = myTurn ? `Place a piece on any empty square.` : `${esc(ctx.name(v.cur))} is placing a piece…`;
  else if (!myTurn) msg = `${esc(ctx.name(v.cur))} is ${v.sub === 'wall' ? 'building a wall' : 'moving'}…`;
  else if (v.sub === 'move') msg = ui.sel == null ? 'Select one of your pieces.' : 'Choose a destination (orange = smashes a wall).';
  else msg = 'Build a wall on a highlighted side of your piece.';
  const kindPick = v.phase === 'place' && myTurn && new Set(v.toPlace).size > 1
    ? `<div class="row"><span class="muted small">Piece to place:</span>${['sq', 'rd'].map(k => `<button class="btn sm ${(ui.kind || v.toPlace[0]) === k ? 'on' : ''}" data-kind="${k}">${k === 'sq' ? '■ Square' : '● Round'}</button>`).join('')}</div>` : '';
  const stay = myTurn && v.sub === 'move' && ui.sel != null && selMoves.some(m => m.r === v.pieces[ui.sel].r && m.c === v.pieces[ui.sel].c)
    ? '<button class="btn sm" id="stay">Stay in place</button>' : '';
  const scores = v.scores || v.live;
  el.innerHTML = statusBar(msg, null, stay, !myTurn) +
    `<div class="score-row">${v.order.map(i => nameChip(ctx, i, `<b>${scores[i]}</b> <span class="muted small">${v.scores ? 'final' : 'sealed'}</span>${v.canBreak ? (v.breakUsed[i] ? ' <span class="tag">break used</span>' : ' <span class="tag gold">break ready</span>') : ''}`, i === v.cur && !v.over ? 'turn' : '')).join('')}</div>
    ${kindPick}<div class="boardwrap">${svg}</div>
    <div class="legend center" style="margin-top:8px"><span>${v.variant === 2 ? '■ square: 1–2 straight · ● round: 1 step, then may turn 1' : 'Move 0–2 steps, then build a wall'}</span><span>Tinted squares are sealed territory.</span></div>`;
  on(el, '[data-kind]', 'click', b => { ui.kind = b.dataset.kind; ctx.rerender(); });
  on(el, '[data-pi]', 'click', n => { const pi = Number(n.dataset.pi); ui.sel = ui.sel === pi ? null : pi; ctx.rerender(); });
  on(el, '[data-cell]', 'click', n => {
    const [r, c] = n.dataset.cell.split(',').map(Number);
    if (v.phase === 'place') return ctx.send({ type: 'place', r, c, kind: ui.kind || v.toPlace[0] });
    if (ui.sel != null) { ctx.send({ type: 'move', pi: ui.sel, r, c }); ui.sel = null; }
  });
  const st = $('#stay', el); if (st) st.addEventListener('click', () => { const p = v.pieces[ui.sel]; ctx.send({ type: 'move', pi: ui.sel, r: p.r, c: p.c }); ui.sel = null; });
  on(el, '[data-wall]', 'click', n => ctx.send({ type: 'wall', key: n.dataset.wall }));
}
GameUI['wall-go'] = { render: renderWallGo };
GameUI['wall-go-2'] = { render: renderWallGo };

/* ---------- Bagh-Chal ---------- */
GameUI['bagh-chal'] = {
  render(el, v, ctx) {
    const ui = ctx.ui;
    const S = 90, M = 40, size = M * 2 + S * 4;
    const myTurn = v.mySide === v.turn && !v.over;
    const X = i => M + (i % 5) * S, Y = i => M + Math.floor(i / 5) * S;
    const placing = v.mySide === 'G' && v.toPlace > 0;
    if (!myTurn) ui.sel = null;
    const dests = myTurn ? (placing ? v.moves.map(m => m.to) : v.moves.filter(m => m.from === ui.sel).map(m => m.to)) : [];
    const movable = new Set(myTurn && !placing ? v.moves.map(m => m.from) : []);
    let svg = `<svg class="board" viewBox="0 0 ${size} ${size}" width="${size}"><rect width="${size}" height="${size}" rx="8" fill="#14110d"/>`;
    for (let k = 0; k < 5; k++) {
      svg += `<line x1="${M}" y1="${M + k * S}" x2="${M + 4 * S}" y2="${M + k * S}" stroke="#7a6440" stroke-width="2.5"/><line x1="${M + k * S}" y1="${M}" x2="${M + k * S}" y2="${M + 4 * S}" stroke="#7a6440" stroke-width="2.5"/>`;
    }
    [[0, 24], [4, 20], [2, 10], [2, 14], [10, 22], [14, 22]].forEach(([a, b]) => svg += `<line x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}" stroke="#7a6440" stroke-width="2.5"/>`);
    v.board.forEach((x, i) => {
      const isDest = dests.includes(i);
      if (!x) { svg += `<circle cx="${X(i)}" cy="${Y(i)}" r="${isDest ? 16 : 6}" fill="${isDest ? 'rgba(201,164,92,.45)' : '#7a6440'}" ${isDest ? `class="hl" data-to="${i}"` : ''}/>`; return; }
      const can = movable.has(i);
      const sel = ui.sel === i;
      const last = v.last && v.last.to === i;
      if (x === 'T') svg += `<g ${can ? `class="hl" data-from="${i}"` : ''}><circle cx="${X(i)}" cy="${Y(i)}" r="28" fill="#e07a1f" stroke="${sel ? '#fff' : last ? '#c9a45c' : '#000'}" stroke-width="${sel ? 4 : 2.5}"/>
        <text x="${X(i)}" y="${Y(i) + 9}" text-anchor="middle" font-size="26" pointer-events="none">🐯</text></g>`;
      else svg += `<g ${can ? `class="hl" data-from="${i}"` : ''}><circle cx="${X(i)}" cy="${Y(i)}" r="22" fill="#f1ede4" stroke="${sel ? '#c8102e' : last ? '#c9a45c' : '#000'}" stroke-width="${sel ? 4 : 2}"/>
        <text x="${X(i)}" y="${Y(i) + 8}" text-anchor="middle" font-size="20" pointer-events="none">🐐</text></g>`;
    });
    svg += '</svg>';
    const msg = v.over ? 'Game over' : !myTurn ? `${v.turn === 'T' ? 'Tigers' : 'Goats'} to move…` : v.mySide === 'G' ? (placing ? `Place a goat (${v.toPlace} left to place).` : 'Move a goat.') : 'Move a tiger or jump a goat.';
    el.innerHTML = statusBar(msg, null, '', !myTurn) +
      `<div class="score-row">${nameChip(ctx, v.tiger, '🐯 Tigers', v.turn === 'T' ? 'turn' : '')}${nameChip(ctx, v.goat, '🐐 Goats', v.turn === 'G' ? 'turn' : '')}
       <span class="chip">Goats to place <b>${v.toPlace}</b></span><span class="chip">Captured <b>${v.captured}/5</b></span></div><div class="boardwrap">${svg}</div>`;
    on(el, '[data-from]', 'click', n => { const i = Number(n.dataset.from); ui.sel = ui.sel === i ? null : i; ctx.rerender(); });
    on(el, '[data-to]', 'click', n => {
      const to = Number(n.dataset.to);
      if (placing) ctx.send({ type: 'move', to }); else ctx.send({ type: 'move', from: ui.sel, to });
      ui.sel = null;
    });
  },
};

/* ---------- Big or Small ---------- */
GameUI['big-or-small'] = {
  render(el, v, ctx) {
    const ui = ctx.ui;
    const me = ctx.seat, opp = 1 - me;
    const isDuel = v.duelist === me, isBet = v.bettor === me;
    if (ui.round !== v.round) { ui.round = v.round; ui.stake = 1; ui.card = null; }
    let msg;
    if (v.over) msg = 'Game over';
    else if (v.phase === 'duel') msg = isDuel ? 'You are the DUELIST — answer the dealer card face down.' : `${esc(ctx.name(v.duelist))} is choosing a card…`;
    else msg = isBet ? 'You are the BETTOR — is the hidden card BIG or SMALL?' : `${esc(ctx.name(v.bettor))} is betting on your card…`;
    const myAct = (v.phase === 'duel' && isDuel) || (v.phase === 'bet' && isBet);
    let center = `<div class="row" style="justify-content:center;gap:30px;margin:18px 0">
      <div class="col" style="align-items:center"><div class="muted small">DEALER</div>${numCard(v.dealerCard ?? '?', 'lg')}</div>
      <div class="col" style="align-items:center"><div class="muted small">${esc(ctx.name(v.duelist))}'S CARD</div>${v.phase === 'bet' ? (v.played != null ? numCard(v.played, 'lg sel') : '<span class="pcard back lg"></span>') : '<span class="pcard lg" style="opacity:.2"></span>'}</div></div>`;
    let controls = '';
    if (!v.over && myAct && v.phase === 'duel') {
      controls = `<div class="box"><h4>Your cards — tap one to play it face down</h4><div class="cards">${v.myHand.map(c => numCard(c, 'click', `data-card="${c}"`)).join('')}</div></div>`;
    }
    if (!v.over && myAct && v.phase === 'bet') {
      const max = v.chips[me];
      controls = `<div class="box"><h4>Your bet</h4><div class="row">
        <span class="muted small">Stake</span><button class="btn sm" id="sminus">−</button><input class="input num" id="stake" value="${Math.min(ui.stake || 1, max)}" inputmode="numeric"><button class="btn sm" id="splus">+</button>
        <button class="btn sm ghost" id="sall">All in (${max})</button></div>
        <div class="row" style="margin-top:12px"><button class="btn red lg" data-call="big">BIG ▲</button><button class="btn red lg" data-call="small">SMALL ▼</button>${v.equal ? '<button class="btn lg" data-call="equal">EQUAL (2×)</button>' : ''}</div></div>`;
    }
    const hist = v.history.length ? `<div class="box"><h4>History</h4><div class="tablewrap"><table class="t"><tr><th>#</th><th>Duelist</th><th>Dealer</th><th>Card</th><th>Bet</th><th>Bettor</th><th>Duelist</th></tr>
      ${v.history.slice().reverse().map(h => `<tr><td>${h.round}</td><td>${esc(ctx.name(h.duelist))}</td><td>${h.dealer}</td><td><b>${h.card}</b></td><td>${h.call ? h.stake + ' on ' + h.call.toUpperCase() : 'timeout'}</td><td style="color:${h.betDelta > 0 ? 'var(--ok)' : h.betDelta < 0 ? 'var(--red2)' : ''}">${h.betDelta > 0 ? '+' : ''}${h.betDelta}</td><td>${h.duelGain ? '+' + h.duelGain : '0'}</td></tr>`).join('')}</table></div></div>` : '';
    const info = me >= 0 ? `<div class="box"><h4>Remaining cards</h4>
      <div class="small">Your hand: ${v.myHand.join(' ')}</div><div class="small">${esc(ctx.name(opp))}'s hand: ${v.oppHand.join(' ')}</div>
      <div class="small">Your dealer deck: ${v.dealerLeft[me].join(' ') || '—'}</div><div class="small">${esc(ctx.name(opp))}'s dealer deck: ${v.dealerLeft[opp].join(' ') || '—'}</div></div>` : '';
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${Math.min(v.round, v.rounds)}/${v.rounds}</span>`, !myAct) +
      scoreChips(ctx, v.chips, { label: 'chips', turn: v.phase === 'duel' ? v.duelist : v.bettor }) + center + controls +
      `<div class="subgrid" style="margin-top:14px">${info}${hist}</div>`;
    on(el, '[data-card]', 'click', b => ctx.send({ type: 'card', card: Number(b.dataset.card) }));
    const st = $('#stake', el);
    const setStake = x => { ui.stake = Math.max(1, Math.min(v.chips[me], x)); st.value = ui.stake; };
    if (st) {
      st.addEventListener('input', () => ui.stake = Number(st.value.replace(/\D/g, '')) || 1);
      $('#sminus', el).addEventListener('click', () => setStake((ui.stake || 1) - 1));
      $('#splus', el).addEventListener('click', () => setStake((ui.stake || 1) + 1));
      $('#sall', el).addEventListener('click', () => setStake(v.chips[me]));
    }
    on(el, '[data-call]', 'click', b => ctx.send({ type: 'bet', call: b.dataset.call, stake: Math.max(1, Math.min(v.chips[me], ui.stake || 1)) }));
  },
};

/* ---------- Question and Truth ---------- */
GameUI['question-and-truth'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, opp = 1 - me;
    const S = v.suits, RN = v.rn;
    const card = c => cardHTML({ r: c.r, s: c.s });
    if (v.phase === 'setup' && me >= 0 && !v.rowLocked) {
      ui.row = ui.row || [];
      const used = new Set(ui.row.map(c => c.r + ':' + c.s));
      const pickGrid = [0, 1, 2, 3].map(s => `<div class="cards" style="margin-bottom:6px">${Array.from({ length: 13 }, (_, k) => k + 1).map(r => {
        const u = used.has(r + ':' + s);
        const lastSame = [...ui.row].reverse().find(c => c.s === s);
        const blocked = !u && lastSame && lastSame.r >= r;
        return cardHTML({ r, s }, `mini click ${u ? 'sel' : ''} ${blocked ? 'dim' : ''}`, `data-add="${r}:${s}"`);
      }).join('')}</div>`).join('');
      el.innerHTML = statusBar('Build your secret row of 8 cards (same suit must increase left → right).', v.deadline) +
        `<div class="box"><h4>Your row (${ui.row.length}/8) — tap a card to remove it</h4><div class="cards">${Array.from({ length: 8 }, (_, i) => ui.row[i] ? cardHTML(ui.row[i], 'click', `data-rm="${i}"`) : `<span class="pcard" style="opacity:.15"></span>`).join('')}</div>
         <div class="row" style="margin-top:10px"><button class="btn red" id="lock" ${ui.row.length === 8 ? '' : 'disabled'}>Lock in row</button><button class="btn" id="rand">Random row</button><button class="btn ghost" id="clear">Clear</button></div></div>
         <div class="box" style="margin-top:12px"><h4>Deck — tap to add (dimmed cards would break the suit order)</h4>${pickGrid}</div>`;
      on(el, '[data-add]', 'click', b => {
        const [r, s] = b.dataset.add.split(':').map(Number);
        const i = ui.row.findIndex(c => c.r === r && c.s === s);
        if (i >= 0) ui.row.splice(i, 1);
        else if (ui.row.length < 8) ui.row.push({ r, s });
        ctx.rerender();
      });
      on(el, '[data-rm]', 'click', b => { ui.row.splice(Number(b.dataset.rm), 1); ctx.rerender(); });
      $('#lock', el).addEventListener('click', () => ctx.send({ type: 'row', row: ui.row }));
      $('#rand', el).addEventListener('click', () => ctx.send({ type: 'random' }));
      $('#clear', el).addEventListener('click', () => { ui.row = []; ctx.rerender(); });
      return;
    }
    let msg;
    if (v.over) msg = 'Game over';
    else if (v.phase === 'setup') msg = 'Waiting for your opponent to lock in a row…';
    else if (v.phase === 'bid') msg = v.myBid !== null ? 'Bid placed — waiting…' : `Round ${v.round}: secretly bid tokens for the right to act.`;
    else msg = v.winner === me ? 'You won the bid! Ask a question or declare.' : `${esc(ctx.name(v.winner))} won the bid and is acting…`;
    let controls = '';
    if (!v.over && me >= 0 && v.phase === 'bid' && v.myBid === null) {
      controls = `<div class="box"><h4>Your bid (you have ${v.myTokens} tokens)</h4><div class="row"><input class="input num" id="bid" inputmode="numeric" value="${ui.bid ?? 0}"><button class="btn red" id="bidbtn">Bid</button>
        ${[0, 1, 2, 3, 5].filter(x => x <= v.myTokens).map(x => `<button class="btn sm ghost" data-quick="${x}">${x}</button>`).join('')}</div></div>`;
    }
    if (!v.over && v.phase === 'act' && v.winner === me) {
      ui.q = ui.q || 'sum3';
      const Q = [['sum3', 'Sum of 3 positions'], ['sumSuit', 'Sum of a suit'], ['sumLetter', 'Sum of letter cards'], ['sumNumber', 'Sum of number cards'], ['countLetter', 'Count letter cards'], ['countNumber', 'Count number cards'], ['countRank', 'Count a rank'],
      ['posSuit', 'Positions of a suit'], ['posPair', 'Positions sharing a rank'], ['posNeighbor', 'Positions one rank apart'], ['posHigh', 'Position of highest'], ['posLow', 'Position of lowest'], ['declare', '⚖ DECLARE the row']];
      let param = '';
      if (ui.q === 'sum3') param = `<div class="row">${[1, 2, 3, 4, 5, 6, 7, 8].map(p => `<button class="btn sm ${(ui.pos || []).includes(p) ? 'on' : ''}" data-pos="${p}">${p}</button>`).join('')}</div>`;
      if (ui.q === 'sumSuit' || ui.q === 'posSuit') param = `<div class="row">${S.map((s, i) => `<button class="btn sm ${ui.suit === i ? 'on' : ''}" data-suit="${i}">${s}</button>`).join('')}</div>`;
      if (ui.q === 'countRank') param = `<div class="row">${RN.slice(1).map((r, i) => `<button class="btn sm ${ui.rank === i + 1 ? 'on' : ''}" data-rank="${i + 1}">${r}</button>`).join('')}</div>`;
      if (ui.q === 'declare') { ui.dec = ui.dec || Array(8).fill(''); param = `<div class="row">${ui.dec.map((d, i) => `<label class="col small muted" style="gap:2px;align-items:center">${i + 1}<select class="input" data-dec="${i}" id="dec${i}"><option value="">?</option>${RN.slice(1).map((r, k) => `<option value="${k + 1}" ${String(d) === String(k + 1) ? 'selected' : ''}>${r}</option>`).join('')}</select></label>`).join('')}</div>`; }
      controls = `<div class="box"><h4>Your action</h4><div class="opt-grid" style="margin-bottom:10px">${Q.map(([k, l]) => `<button class="btn sm ${ui.q === k ? 'on' : ''}" data-q="${k}">${l}</button>`).join('')}</div>${param}
        <div style="margin-top:10px"><button class="btn red" id="go">${ui.q === 'declare' ? 'Declare' : 'Ask'}</button></div></div>`;
    }
    const qa = `<div class="box"><h4>Questions & answers</h4><div class="qa">${v.qa.length ? v.qa.slice().reverse().map(x => `<div class="${x.by === me ? 'mine' : 'theirs'}"><span class="muted small">R${x.round} · ${esc(ctx.name(x.by))} about ${esc(ctx.name(1 - x.by))}'s row</span><br>${esc(x.q)} → <b>${esc(x.a)}</b></div>`).join('') : '<span class="muted small">Nothing asked yet.</span>'}</div></div>`;
    const mine = v.myRow ? `<div class="box"><h4>Your row (secret)</h4><div class="cards">${v.myRow.map((c, i) => `<div class="col" style="align-items:center;gap:2px"><span class="muted small">${i + 1}</span>${card(c)}</div>`).join('')}</div></div>` : '';
    const reveal = v.rows ? `<div class="box"><h4>Both rows</h4>${[0, 1].map(i => `<div class="small muted" style="margin:6px 0">${esc(ctx.name(i))}</div><div class="cards">${v.rows[i].map(card).join('')}</div>`).join('')}</div>` : '';
    const lights = [0, 1].map(i => `<span class="chip ${v.winner === i ? 'turn' : ''}"><span class="dot" style="background:${seatColor(i)}"></span>${esc(ctx.name(i))}${i === me ? ` · <b>${v.myTokens}</b> tokens` : ''} ${v.warn[i] ? '<span class="tag red">⚠ under 5</span>' : ''} ${v.phase === 'bid' && v.bidDone[i] ? '✓' : ''}</span>`).join('');
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round || 0}/60</span>`, !(controls)) + `<div class="score-row">${lights}</div>` +
      (v.lastBid ? `<div class="muted small" style="margin-bottom:10px">Last bid: ${v.lastBid.winner === null ? 'tie — nobody acted' : esc(ctx.name(v.lastBid.winner)) + ' won'}</div>` : '') +
      controls + `<div class="subgrid" style="margin-top:14px">${mine}${qa}${reveal}</div>`;
    const bid = $('#bid', el);
    if (bid) {
      bid.addEventListener('input', () => ui.bid = bid.value.replace(/\D/g, ''));
      $('#bidbtn', el).addEventListener('click', () => ctx.send({ type: 'bid', amount: Number(ui.bid || 0) }));
      on(el, '[data-quick]', 'click', b => ctx.send({ type: 'bid', amount: Number(b.dataset.quick) }));
    }
    on(el, '[data-q]', 'click', b => { ui.q = b.dataset.q; ctx.rerender(); });
    on(el, '[data-pos]', 'click', b => { const p = Number(b.dataset.pos); ui.pos = ui.pos || []; if (ui.pos.includes(p)) ui.pos = ui.pos.filter(x => x !== p); else if (ui.pos.length < 3) ui.pos.push(p); ctx.rerender(); });
    on(el, '[data-suit]', 'click', b => { ui.suit = Number(b.dataset.suit); ctx.rerender(); });
    on(el, '[data-rank]', 'click', b => { ui.rank = Number(b.dataset.rank); ctx.rerender(); });
    on(el, '[data-dec]', 'change', s => { ui.dec[Number(s.dataset.dec)] = s.value; });
    const go = $('#go', el);
    if (go) go.addEventListener('click', () => {
      if (ui.q === 'declare') return ctx.send({ type: 'declare', ranks: ui.dec.map(Number) });
      ctx.send({ type: 'ask', q: { kind: ui.q, pos: ui.pos, suit: ui.suit, rank: ui.rank } });
    });
  },
};

/* ---------- Sniper Hold'em ---------- */
GameUI['sniper-holdem'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, h = v.hand;
    const nc = (x, cls = '') => numCard(x, cls);
    const myTurn = h && h.toAct === me && !v.over;
    let msg;
    if (v.over) msg = 'Game over';
    else if (v.phase === 'between') msg = `Next hand starting soon…`;
    else if (v.phase === 'bet') msg = myTurn ? 'Your action.' : `${esc(ctx.name(h.toAct))} to act…`;
    else msg = myTurn ? 'SNIPE: name a hand to shoot down, or pass.' : `${esc(ctx.name(h.toAct))} is aiming…`;
    const players = `<div class="score-row">${Array.from({ length: v.n }, (_, i) => nameChip(ctx, i,
      `<b>${v.chips[i]}</b>${v.status[i] === 'escaped' ? ' <span class="tag ok">escaped</span>' : ''}${h && h.dealt[i] ? (h.folded[i] ? ' <span class="tag">fold</span>' : ` <span class="muted small">in ${h.committed[i]}</span>`) : ''}${v.phase === 'between' && v.ready[i] ? ' ✓' : ''}`,
      h && h.toAct === i ? 'turn' : '')).join('')}</div>`;
    let table = '';
    if (h) {
      table = `<div class="row" style="justify-content:center;gap:28px;margin:16px 0;align-items:flex-end">
        <div class="col" style="align-items:center"><div class="muted small">SHARED CARDS</div><div class="cards">${h.board.map(x => nc(x)).join('')}${h.board.length < 4 ? '<span class="pcard back num"></span><span class="pcard back num"></span>' : ''}</div></div>
        <div class="col" style="align-items:center"><div class="muted small">POT</div><div class="big-num">${h.pot}</div><div class="muted small">bet ${h.bet} · cap ${h.cap}</div></div>
        ${v.me ? `<div class="col" style="align-items:center"><div class="muted small">YOUR CARDS</div><div class="cards">${v.me.cards.map(x => nc(x, 'sel')).join('')}</div>${v.me.best ? `<div class="small" style="color:var(--gold)">${esc(v.cats[v.me.best.cat])} (${v.me.best.key})</div>` : ''}</div>` : ''}
      </div>`;
      if (h.snipes.length) table += `<div class="center" style="margin-bottom:10px"><div class="row">${h.snipes.map(sn => `<span class="tag red">🎯 ${esc(ctx.name(sn.seat))}: ${esc(v.cats[sn.cat])} (${sn.num})</span>`).join('')}</div></div>`;
    }
    let controls = '';
    if (myTurn && v.phase === 'bet') {
      const toCall = h.bet - h.committed[me];
      const minR = h.bet + 1;
      ui.raise = Math.max(minR, Math.min(h.cap, ui.raise || minR));
      controls = `<div class="box"><h4>Your move</h4><div class="row">
        ${toCall === 0 ? '<button class="btn" data-a="check">Check</button>' : `<button class="btn red" data-a="call">Call ${toCall}</button>`}
        ${h.bet < h.cap ? `<span class="muted small">Raise to</span><input class="input num" id="raise" inputmode="numeric" value="${ui.raise}"><button class="btn red" data-a="raise">Raise</button><button class="btn sm ghost" id="rmax">Max ${h.cap}</button>` : '<span class="muted small">Betting capped</span>'}
        <button class="btn ghost" data-a="fold">Fold</button></div></div>`;
    }
    if (myTurn && v.phase === 'snipe') {
      ui.cat = ui.cat ?? 4; ui.num = ui.num ?? 6;
      controls = `<div class="box"><h4>Snipe a hand</h4><div class="opt-grid">${v.cats.map((c, i) => `<button class="btn sm ${ui.cat === i ? 'on' : ''}" data-cat="${i}">${c}</button>`).join('')}</div>
        <div class="opt-grid" style="margin-top:8px">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(x => `<button class="btn sm ${ui.num === x ? 'on' : ''}" data-num="${x}">${x}</button>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="btn red" id="snipe">🎯 Snipe ${esc(v.cats[ui.cat])} (${ui.num})</button><button class="btn ghost" id="pass">Pass</button></div>
        <div class="muted small" style="margin-top:6px">Named by: four/full house/triple → the triple's number · straight/high card → top card · two pair → higher pair · pair → its number.</div></div>`;
    }
    if (v.phase === 'between' && !v.over && me >= 0 && v.status[me] === 'in') {
      controls = `<div class="box"><h4>Between hands</h4><div class="row">
        <button class="btn" id="ready" ${v.ready[me] || v.chips[me] === 0 ? 'disabled' : ''}>${v.ready[me] ? 'Ready ✓' : 'Deal next hand'}</button>
        <button class="btn red" id="escape" ${v.chips[me] >= v.escapeCost ? '' : 'disabled'}>Escape (pay ${v.escapeCost})</button>
        <span class="muted small">${v.chips[me] >= v.escapeCost ? `Your spare ${v.chips[me] - v.escapeCost} chips are shared evenly among those who remain.` : `You need ${v.escapeCost} chips to escape.`}</span></div></div>`;
    }
    let show = '';
    if (v.lastShow) {
      const ls = v.lastShow;
      show = `<div class="box" style="margin-top:14px"><h4>Last hand — pot ${ls.pot}</h4>
        <div class="small">Board: ${ls.board.join(' · ')}${ls.note ? ' · ' + esc(ls.note) : ''}</div>
        ${ls.hands.map(x => `<div class="row small" style="margin-top:4px"><b style="color:${seatColor(x.seat)}">${esc(ctx.name(x.seat))}</b> ${x.cards.join(' ')} → ${esc(x.name)} ${x.sniped ? '<span class="tag red">SNIPED</span>' : ''} ${ls.winners.includes(x.seat) ? '<span class="tag gold">winner</span>' : ''}</div>`).join('')}
        ${!ls.hands.length ? `<div class="small">Winner: ${ls.winners.map(i => esc(ctx.name(i))).join(', ')}</div>` : ''}</div>`;
    }
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Hand ${v.handNo}</span>`, !myTurn) + players + table + controls + show;
    const rs = $('#raise', el);
    if (rs) rs.addEventListener('input', () => ui.raise = Number(rs.value.replace(/\D/g, '')) || 0);
    const rmax = $('#rmax', el); if (rmax) rmax.addEventListener('click', () => { ui.raise = h.cap; ctx.rerender(); });
    on(el, '[data-a]', 'click', b => {
      const a = b.dataset.a;
      if (a === 'raise') ctx.send({ type: 'raise', to: ui.raise }); else ctx.send({ type: a });
    });
    on(el, '[data-cat]', 'click', b => { ui.cat = Number(b.dataset.cat); ctx.rerender(); });
    on(el, '[data-num]', 'click', b => { ui.num = Number(b.dataset.num); ctx.rerender(); });
    const q = id => $('#' + id, el);
    if (q('snipe')) q('snipe').addEventListener('click', () => ctx.send({ type: 'snipe', cat: ui.cat, num: ui.num }));
    if (q('pass')) q('pass').addEventListener('click', () => ctx.send({ type: 'pass' }));
    if (q('ready')) q('ready').addEventListener('click', () => ctx.send({ type: 'ready' }));
    if (q('escape')) q('escape').addEventListener('click', () => ctx.send({ type: 'escape' }));
  },
};

/* ---------- Remove One ---------- */
GameUI['remove-one'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const active = v.active.includes(me);
    if (ui.round !== v.round) { ui.round = v.round; ui.pick = []; }
    let msg;
    if (v.over) msg = 'Game over';
    else if (!active && me >= 0) msg = 'You are SAFE. Watch the others fight it out.';
    else if (v.phase === 'place') msg = v.placedDone[me] ? 'Cards placed — waiting for others…' : 'Place two cards face down.';
    else if (v.phase === 'choose') msg = v.keptDone[me] ? 'Choice locked — waiting…' : 'All pairs revealed. Keep ONE card.';
    else msg = `Round ${v.round} result`;
    const stat = i => {
      const st = v.safe.includes(i) ? '<span class="tag ok">safe</span>' : v.eliminated === i ? '<span class="tag red">eliminated</span>' : '';
      const done = v.phase === 'place' ? v.placedDone[i] : v.phase === 'choose' ? v.keptDone[i] : false;
      return `<b>${v.points[i]}</b> pts · ${v.tokens[i]} 🪙 ${st}${v.active.includes(i) && done ? ' ✓' : ''}`;
    };
    let controls = '';
    if (active && !v.over && v.phase === 'place' && !v.placedDone[me]) {
      controls = `<div class="box"><h4>Your hand — pick two (first = left, second = right)</h4><div class="cards">${[1, 2, 3, 4, 5, 6, 7, 8].map(c => {
        const ok = v.avail.includes(c);
        const k = ui.pick.indexOf(c);
        return numCard(c, `${ok ? 'click' : 'dim'} ${k >= 0 ? 'sel' : ''}`, ok ? `data-c="${c}"` : '');
      }).join('')}</div><div class="row" style="margin-top:10px"><button class="btn red" id="placebtn" ${ui.pick.length === 2 ? '' : 'disabled'}>Place ${ui.pick.join(' & ')}</button>
        <span class="muted small">Sitting out: ${v.sitting[me] ?? '—'} · Discarded: ${v.discarded[me].join(' ') || '—'}</span></div></div>`;
    }
    if (active && !v.over && v.phase === 'choose' && !v.keptDone[me]) {
      controls = `<div class="box"><h4>Keep one — the other sits out next round</h4><div class="cards">${v.placed[me].map(c => numCard(c, 'click lg', `data-keep="${c}"`)).join('')}</div></div>`;
    }
    const pairs = `<div class="box"><h4>${v.phase === 'place' ? 'Placed pairs (hidden)' : 'Pairs on the table'}</h4><div class="subgrid" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${v.active.map(i => {
      const p = v.placed[i];
      const kept = v.kept ? v.kept[i] : (i === me ? v.myKept : null);
      return `<div><div class="small" style="color:${seatColor(i)}">${esc(ctx.name(i))}</div><div class="cards">${p ? p.map(c => numCard(c, kept === c ? 'sel' : kept != null ? 'dim' : '')).join('') : '<span class="pcard back num"></span><span class="pcard back num"></span>'}</div></div>`;
    }).join('')}</div></div>`;
    const hist = v.history.length ? `<div class="box"><h4>Recent rounds</h4>${v.history.slice().reverse().map(hh => `<div class="small">R${hh.round}: ${hh.kept.map(([i, c]) => `<span style="color:${seatColor(i)}">${c}</span>`).join(' ')} → ${hh.winner === null ? 'no winner' : `<b>${esc(ctx.name(hh.winner))}</b>`}</div>`).join('')}</div>` : '';
    const sets = v.settlements.length ? `<div class="box"><h4>Settlements</h4>${v.settlements.map(s => `<div class="small">After R${s.round}: ${s.rank.map((i, k) => `${esc(ctx.name(i))} ${s.points[k]}`).join(' · ')}</div>`).join('')}</div>` : '';
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}/${v.total}</span><span class="tag gold">Next settlement after R${v.nextSettle}</span>`, !controls) +
      `<div class="score-row">${Array.from({ length: v.n }, (_, i) => nameChip(ctx, i, stat(i))).join('')}</div>` + controls + pairs + `<div class="subgrid" style="margin-top:14px">${hist}${sets}</div>`;
    on(el, '[data-c]', 'click', b => {
      const c = Number(b.dataset.c);
      if (ui.pick.includes(c)) ui.pick = ui.pick.filter(x => x !== c); else if (ui.pick.length < 2) ui.pick.push(c);
      ctx.rerender();
    });
    const pb = $('#placebtn', el); if (pb) pb.addEventListener('click', () => ctx.send({ type: 'place', left: ui.pick[0], right: ui.pick[1] }));
    on(el, '[data-keep]', 'click', b => ctx.send({ type: 'keep', card: Number(b.dataset.keep) }));
  },
};

/* ---------- Triple Dice ---------- */
GameUI['triple-dice'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const die = (d, cls = '', attrs = '') => `<span class="die ${d.color === 'r' ? 'r' : d.color === 'b' ? 'b' : ''} ${cls}" ${attrs}>${d.v ?? '?'}</span>`;
    const myTurn = v.phase === 'commit' && v.order[v.turn] === me && !v.over;
    if (!myTurn) ui.sel = [];
    ui.sel = ui.sel || [];
    let msg;
    if (v.over) msg = 'Game over';
    else if (v.phase === 'predict') msg = v.myPred ? 'Prediction locked. Waiting for others…' : 'Study the dice, then secretly predict your trick points this round.';
    else if (v.phase === 'commit') msg = myTurn ? 'Your turn — commit three dice.' : `${esc(ctx.name(v.order[v.turn]))} is committing dice…`;
    else if (v.phase === 'trickResult') msg = `Trick ${v.trick} result`;
    else msg = `Round ${v.round} scoring`;
    let controls = '';
    if (!v.over && v.phase === 'predict' && me >= 0 && !v.myPred) {
      controls = `<div class="box"><h4>Prediction card</h4><div class="opt-grid">${Object.entries(v.preds).map(([k, l]) => `<button class="btn red" data-pred="${k}">${esc(l)}</button>`).join('')}</div>
        <div class="muted small" style="margin-top:6px">Correct MIN/MORE/MAX doubles your trick points · correct ZERO scores 40</div></div>`;
    }
    if (myTurn) controls = `<div class="box"><h4>Select 3 dice</h4><button class="btn red" id="commit" ${ui.sel.length === 3 ? '' : 'disabled'}>Commit ${ui.sel.length}/3</button></div>`;
    const players = v.seats.map(i => {
      const hand = v.dice[i];
      const cm = v.commits[i];
      return `<div class="box"><h4><span style="color:${seatColor(i)}">●</span> ${esc(ctx.name(i))}${i === me ? ' (you)' : ''} · ${v.total[i]} pts · this round ${v.roundPts[i]}${v.leader === i ? ' · <span class="tag gold">leader</span>' : ''}${v.predDone[i] ? ' · 🂠' : ''}${v.allPreds ? ' · ' + esc((v.allPreds[i] || '').toUpperCase()) : ''}</h4>
        <div class="row" style="gap:5px">${hand.map(d => die(d, `${d.used ? 'used' : ''} ${i === me && myTurn && !d.used ? 'click' : ''} ${ui.sel.includes(d.id) && i === me ? 'sel' : ''}`, i === me && myTurn && !d.used ? `data-d="${d.id}"` : '')).join('')}</div>
        ${cm ? `<div class="row" style="margin-top:8px;gap:5px"><span class="muted small">Committed:</span>${cm.map(d => die(d)).join('')}</div>` : ''}</div>`;
    }).join('');
    let tr = '';
    if (v.trickResult && (v.phase === 'trickResult' || v.phase === 'roundResult')) {
      tr = `<div class="box" style="margin-bottom:14px"><h4>Trick ${v.trick}</h4>${v.trickResult.sets.slice().sort((a, b) => b.pts - a.pts).map(s => `<div class="row small"><b style="color:${seatColor(s.seat)}">${esc(ctx.name(s.seat))}</b> ${s.dice.map(d => die(d)).join('')} ${esc(s.name)} → +${s.pts}</div>`).join('')}</div>`;
    }
    if (v.roundSummary) tr += `<div class="box" style="margin-bottom:14px"><h4>Round ${v.round} scoring</h4>${v.roundSummary.map(l => `<div class="small">${esc(l)}</div>`).join('')}</div>`;
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}/${v.rounds}</span>${v.trick ? `<span class="tag">Trick ${v.trick}/3</span>` : ''}${me >= 0 && v.myPred ? `<span class="tag gold">Your card: ${esc(v.myPred.toUpperCase())}</span>` : ''}`, !controls) +
      scoreChips(ctx, v.total, { label: 'pts', turn: v.phase === 'commit' ? v.order[v.turn] : null }) + controls + tr + `<div class="col">${players}</div>`;
    on(el, '[data-pred]', 'click', b => ctx.send({ type: 'predict', pred: b.dataset.pred }));
    on(el, '[data-d]', 'click', b => {
      const id = Number(b.dataset.d);
      if (ui.sel.includes(id)) ui.sel = ui.sel.filter(x => x !== id); else if (ui.sel.length < 3) ui.sel.push(id);
      ctx.rerender();
    });
    const c = $('#commit', el); if (c) c.addEventListener('click', () => ctx.send({ type: 'commit', dice: ui.sel }));
  },
};

/* ---------- Equation Pyramid ---------- */
GameUI['equation-pyramid'] = {
  render(el, v, ctx) {
    const c = buzzChrome(v, ctx, { pickCount: 3, pickLabel: 'tap three tiles in order' });
    const b = v.board, picks = ctx.ui.picks || [];
    const rows = [[0], [1, 2], [3, 4, 5], [6, 7, 8, 9]];
    const tile = i => {
      const t = b.tiles[i], k = picks.indexOf(i);
      return `<div class="hl" data-pick="${i}" style="width:84px;height:84px;margin:4px;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;border-radius:6px;cursor:${c.myFloor ? 'pointer' : 'default'};
        background:${k >= 0 ? '#5e0a14' : 'linear-gradient(180deg,#1d1d25,#121218)'};border:2px solid ${k >= 0 ? '#c9a45c' : '#c8102e'};position:relative">
        <span style="position:absolute;top:4px;left:7px;font-size:11px;color:#8f8b96">${b.letters[i]}</span>
        ${k >= 0 ? `<span style="position:absolute;top:4px;right:7px;font-size:12px;color:#c9a45c">#${k + 1}</span>` : ''}
        <span style="font-family:var(--display);font-size:28px;font-weight:900">${esc(t.op)}${t.n}</span></div>`;
    };
    const pyr = `<div class="col" style="align-items:center;gap:0">${rows.map(r => `<div>${r.map(tile).join('')}</div>`).join('')}</div>`;
    const sols = b.solutions ? `<div class="box"><h4>All answers</h4><div class="small">${b.solutions.map(k => { const [x, y, z] = k.split(',').map(Number); return `${b.letters[x]} ${b.letters[y]} ${b.letters[z]}: ${b.tiles[x].n} ${b.tiles[y].op} ${b.tiles[y].n} ${b.tiles[z].op} ${b.tiles[z].n}`; }).join('<br>')}</div></div>` : '';
    el.innerHTML = c.status + c.scores + `<div class="row" style="align-items:flex-start;gap:24px;justify-content:center">
      <div class="col" style="align-items:center"><div class="muted small" style="letter-spacing:.3em">TARGET</div><div class="big-num">${b.target}</div>${pyr}
      <div class="muted small" style="margin-top:8px">The first tile uses only its number. × ÷ before + −.</div></div>${c.controls}</div>
      <div class="subgrid" style="margin-top:16px">${c.found}${sols}</div>`;
    bindBuzz(el, v, ctx, 3);
  },
};
