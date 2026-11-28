/* ================= SEASON 2 — added games ================= */
Object.assign(RULES, {
  'crooked-cops': { players: '4–14 players', blurb: 'Thieves loot a city of stations while the police hunt them — and some officers are on the take.', adapted: 'Scaled for smaller groups: a smaller map, fewer Pieces, and fewer corrupt officers with fewer players. The prize-pot bonus is omitted.',
    html: `<h4>Roles</h4><ul><li>1–2 thieves (everyone knows who) against teams of officers. One or two officers are secretly corrupt: they know each other and the thieves know them.</li><li>Pieces are hidden on stations; only the thieves see them.</li></ul>
<h4>Each round</h4><ul><li><b>Thieves</b> secretly move 0–2 stations along the lines, collecting any Piece they pass or stop on. Corrupt officers then learn where they are.</li><li><b>Police</b> teams act in rotation; each officer gets 2 actions: optionally step to an adjacent station, then <b>Investigate</b> (privately learn if a thief has ever been there) or <b>Arrest</b> (catch every free thief there — a corrupt arrest always fails).</li><li>Officers may <b>Share</b> a clue with everyone at any time. Talk freely in chat.</li></ul>
<h4>End & scoring</h4><ul><li>The hunt ends when the free thieves hold half the Pieces, every thief is caught, or the rounds run out.</li><li>Each officer votes for the teammate they think is corrupt. Honest officers earn 1 per thief arrested (+1 if their team caught its traitor). Uncaught corrupt officers split half the loot; free thieves share the rest.</li></ul>` },
  'unknown': { players: '2–12 players', blurb: 'A board game with eight hidden rules. Play, watch what happens, and work out the rules before your rivals.', adapted: 'The show\'s eight rules were never published, so this board uses its own hidden rules in the same spirit.',
    html: `<h4>Rules you know</h4><ul><li>A loop of 24 spaces. On your turn move 1, 2 or 3 spaces. Everyone starts with 5 coins.</li><li>Eight hidden rules change coins and positions. You see every effect, but not why it happened.</li><li>After each round one rule is revealed. After 8 rounds, the most coins wins.</li></ul>` },
  'time-auction': { players: '2–8 players', blurb: 'Hold the button to bid seconds from a hidden time bank. The last to let go wins the token.',
    html: `<h4>Rules</h4><ul><li>Everyone has a hidden time bank. Each auction starts when everyone is holding their button (or after 20 seconds).</li><li>A 5-second countdown follows — let go now and you sit out for free.</li><li>Then the clock runs: your bank drains while you hold. Let go to stop bidding. The last player to let go wins the token; equal last releases void the auction. Time spent is lost either way.</li><li>An empty bank releases automatically. Banks stay secret until the end.</li></ul>
<h4>End</h4><p>Most tokens wins (ties: more time left). Fewest tokens is eliminated. In local play, every player's button appears on screen — hold them together on a touchscreen.</p>` },
  'halloween-monster': { players: '3–11 players', blurb: 'Form alliances of up to three to bring down monsters and split the reward.', adapted: 'The full rules were never published; this recreates the alliance-and-reward core.',
    html: `<h4>Rules</h4><ul><li>Each round three monsters appear with hit points and a reward.</li><li>Everyone secretly picks a monster and plays one power card (1–6; each card once until your hand is empty), or rests.</li><li>Up to three players on the same monster form an alliance (strongest three; anyone else is crowded out, −1). If their total power reaches the monster's HP, it falls and the reward is split evenly. Otherwise each attacker loses 1.</li><li>Negotiate alliances in chat. After 6 rounds, the most points wins.</li></ul>` },
  'treasure-island': { players: '2–10 players', blurb: 'Bid for arrow clues, then dig for the buried treasure.', adapted: 'Only the outline (5 arrow auctions, 4 exploration rounds, 20 chips) is known; details are reconstructed.',
    html: `<h4>Rules</h4><ul><li>A treasure is buried somewhere on the island. Everyone has 20 auction chips.</li><li><b>Odd rounds (5):</b> an arrow on a revealed square is auctioned with sealed bids (all bids are spent). The single highest bidder privately learns which direction the treasure lies from that square.</li><li><b>Even rounds (4):</b> everyone secretly digs one square and privately learns how many steps (rows + columns) they were from the treasure.</li><li>Dig up the treasure to win. If nobody finds it after 9 rounds, the most chips left wins.</li></ul>` },
  'balance-mancala': { players: '2–7 players', blurb: 'Sow pieces around a shared ring and keep your red, blue and green scores level.',
    html: `<h4>The ring</h4><ul><li>14 spaces: the Devil, plates 01–06, the Angel, plates 07–12. Plates are red, blue, green in turn.</li><li>Everyone places 4 pieces in turn order (max 2 per space during setup).</li></ul>
<h4>Your turn</h4><ul><li>Lift every piece from a space holding one of yours and sow them clockwise, one per space. You choose the order — and so whose piece lands last.</li><li>The owner of the last piece scores one point per piece on that final space: plate colour; the Angel scores their lowest colour; the Devil their highest.</li></ul>
<h4>End</h4><p>When any colour reaches 30. Final score = 2 × lowest colour − highest colour. Below 15 loses half your Pieces; the top score takes 5 from the bottom.</p>` },
  'doubt-and-bet': { players: '3–8 players', blurb: 'Bid on colours nobody can fully see, then back your doubt with chips and card slots.',
    html: `<h4>Setup</h4><ul><li>60 cards: 10 each of 5 colours plus 10 rainbows (count as every colour). You start with 10 chips, 5 slots and 4 slot tokens; secretly buy up to 3 extra slots for 1 chip each.</li><li>Each round you get one private card per slot.</li></ul>
<h4>Bidding</h4><ul><li>The starter bids a colour and count (1–20): all hands together hold at least that many, rainbows included. Every bid needs a stake (chips and/or tokens).</li><li>The next player either accepts (the bidder's stake is returned and they must bid higher with a new stake) or doubts. A bid of 20 must be doubted.</li></ul>
<h4>The duel</h4><ul><li>The doubter calls or raises; then call, raise or fold. When stakes match, hands are revealed. Winner takes the loser's stake (won tokens become chips; lost tokens remove a slot).</li><li>From round 15, every 5th round costs 1 chip. You are out with no chips and only your last slot. The game ends when 3 remain: most chips + slots wins.</li></ul>` },
  'knights-tour': { players: '1–16 players', blurb: 'Visit every square of three boards with a single knight.', html: `<h4>Rules</h4><ul><li>Three boards in order: 6×6, 7×7, 8×8. The knight starts on the marked square.</li><li>Jump two squares in a line then one to the side, never landing on a visited square. Visit every square once.</li><li>Undo and restart freely. Fastest total time wins.</li></ul>` },
  'find-the-key': { players: '1–16 players', blurb: 'One phrase, a wall of picture bricks, and a locked safe. Press exactly the right bricks.', adapted: 'The show\'s wall and phrase are replaced with new riddles of the same kind.', html: `<h4>Rules</h4><ul><li>Read the phrase. Press in the picture bricks it points to — and only those. The safe opens the moment exactly the right bricks are pressed.</li><li>You're never told how many bricks are needed. Water rises over the wall as time passes.</li><li>Fastest total time wins.</li></ul>` },
});
Object.assign(ART, { 'crooked-cops': 'map', 'unknown': 'question', 'time-auction': 'clock', 'halloween-monster': 'monster', 'treasure-island': 'treasure', 'balance-mancala': 'ring', 'doubt-and-bet': 'cards', 'knights-tour': 'knight', 'find-the-key': 'key' });

/* ---------- Time Auction ---------- */
GameUI['time-auction'] = {
  render(el, v, ctx) {
    const ui = ctx.ui;
    clearInterval(ui.clock);
    if (!ui.bound) {
      ui.bound = true; ui.ptr = {};
      const rel = e => { const seat = ui.ptr[e.pointerId]; if (seat === undefined) return; delete ui.ptr[e.pointerId]; ctx.local ? ctx.sendAs(seat, { type: 'release' }) : ctx.send({ type: 'release' }); };
      window.addEventListener('pointerup', rel); window.addEventListener('pointercancel', rel);
      window.addEventListener('keyup', e => { if (e.code === 'Space' && ui.spaceDown) { ui.spaceDown = false; ctx.send({ type: 'release' }); } });
      window.addEventListener('keydown', e => { if (e.code === 'Space' && !ui.spaceDown && !ctx.local && document.activeElement.tagName !== 'INPUT') { ui.spaceDown = true; e.preventDefault(); ctx.send({ type: 'press' }); } });
    }
    const msg = v.over ? 'Final results' : v.phase === 'gather' ? `Auction ${v.k}/${v.total}: hold your button to join (${v.holdingCount}/${v.n} holding).` : v.phase === 'countdown' ? 'COUNTDOWN — let go now to sit out for free.' : v.phase === 'bid' ? 'The clock is running. Last to let go wins.' : 'Auction result';
    const btn = (seat, label) => `<button class="buzzer" data-hold="${seat}" style="touch-action:none;width:170px;height:170px;font-size:26px" ${v.over || (v.myEmpty && !ctx.local) ? 'disabled' : ''}>${label}</button>`;
    const buttons = ctx.local ? `<div class="row" style="justify-content:center;gap:24px">${ctx.players.map((p, i) => `<div class="col" style="align-items:center">${btn(i, 'HOLD')}<span style="color:${seatColor(i)}">${esc(p.name)}</span></div>`).join('')}</div>`
      : ctx.seat >= 0 ? `<div class="col" style="align-items:center;gap:10px">${btn(ctx.seat, v.myHold ? 'HOLDING' : 'HOLD')}<div class="muted small">Press and hold (or hold the space bar).${v.myOut ? ' You sat out this auction.' : ''}</div></div>` : '';
    const res = `<div class="box" style="margin-top:16px"><h4>Results</h4><table class="t"><tr><th>#</th><th>Winner</th><th>Winning time</th></tr>${v.results.map(r => `<tr><td>${r.k}</td><td>${r.winner === null ? '— void —' : esc(ctx.name(r.winner))}</td><td>${(r.time / 1000).toFixed(1)}s</td></tr>`).join('') || '<tr><td colspan="3" class="muted">No auctions yet</td></tr>'}</table></div>`;
    const banks = v.banks ? `<div class="box" style="margin-top:12px"><h4>Banks left</h4>${v.banks.map((b, i) => `<span class="tag">${esc(ctx.name(i))}: ${(b / 1000).toFixed(1)}s</span>`).join(' ')}</div>` : '';
    el.innerHTML = statusBar(msg, v.phase === 'bid' ? null : v.deadline, '', v.phase !== 'bid') + scoreChips(ctx, v.tokens, { label: 'tokens' }) +
      `<div class="center" style="margin:10px 0 18px"><div class="big-num" id="ta-clock" style="font-size:72px">${v.phase === 'bid' ? '0.0' : '—'}</div></div>` + buttons + res + banks;
    on(el, '[data-hold]', 'pointerdown', (b, e) => { const seat = +b.dataset.hold; ui.ptr[e.pointerId] = seat; e.preventDefault(); ctx.local ? ctx.sendAs(seat, { type: 'press' }) : ctx.send({ type: 'press' }); });
    if (v.phase === 'bid' && v.start) ui.clock = setInterval(() => { const c = $('#ta-clock'); if (!c) return clearInterval(ui.clock); c.textContent = ((ctx.now() - v.start) / 1000).toFixed(1); }, 100);
  },
};

/* ---------- Balance Mancala ---------- */
GameUI['balance-mancala'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, myTurn = v.cur === me && !v.over;
    const COL = { r: '#e5484d', b: '#4ea8de', g: '#46d39a', devil: '#7c5cff', angel: '#f6e3a1' };
    const label = i => i === 0 ? 'DEVIL' : i === 7 ? 'ANGEL' : String(i < 7 ? i : i - 1).padStart(2, '0');
    if (!myTurn) { ui.lift = null; ui.order = []; }
    const R = 175, cx = 220, cy = 220;
    let svg = `<svg class="board" viewBox="0 0 440 440" width="440"><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#2a2a33" stroke-width="40"/>`;
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 14, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      const can = myTurn && (v.phase === 'setup' ? v.ring[i].length < 2 : v.ring[i].includes(me));
      const hl = v.last && v.last.to === i;
      svg += `<circle cx="${x}" cy="${y}" r="${i % 7 ? 26 : 32}" fill="${COL[v.colors[i]]}" fill-opacity=".22" stroke="${ui.lift === i ? '#fff' : hl ? '#d4af37' : COL[v.colors[i]]}" stroke-width="${ui.lift === i || hl ? 4 : 2}" ${can ? `class="hl" data-sp="${i}"` : ''}/>
        <text x="${x}" y="${y - (i % 7 ? 30 : 37)}" text-anchor="middle" font-size="10" fill="#aaa" pointer-events="none">${label(i)}</text>`;
      v.ring[i].forEach((o, k) => { const ang = k * 2 * Math.PI / Math.max(1, v.ring[i].length); const rr = v.ring[i].length > 1 ? 12 : 0; svg += `<circle cx="${x + rr * Math.cos(ang)}" cy="${y + rr * Math.sin(ang)}" r="7" fill="${seatColor(o)}" stroke="#000" pointer-events="none"/>`; });
    }
    svg += `<text x="${cx}" y="${cy}" text-anchor="middle" font-family="Bebas Neue" font-size="28" fill="#d4af37">BALANCE</text></svg>`;
    let controls = '';
    if (myTurn && v.phase === 'play' && ui.lift !== null && ui.lift !== undefined) {
      const lifted = v.ring[ui.lift]; ui.order = ui.order || [];
      const remaining = [...lifted]; ui.order.forEach(o => remaining.splice(remaining.indexOf(o), 1));
      controls = `<div class="box"><h4>Drop order — tap pieces in the order they are sown (last one decides who scores)</h4>
        <div class="row">${remaining.map((o, k) => `<button class="btn sm" data-ord="${o}" style="border-color:${seatColor(o)}">${esc(ctx.name(o))}</button>`).join('')}</div>
        <div class="row" style="margin-top:6px">Order: ${ui.order.map(o => `<span class="tag" style="color:${seatColor(o)}">${esc(ctx.name(o))}</span>`).join(' → ') || '<span class="muted small">—</span>'}</div>
        <div class="row" style="margin-top:8px"><span class="muted small">If Angel/Devil ties:</span>${['r', 'b', 'g'].map(c => `<button class="btn sm ${ui.tie === c ? 'on' : ''}" data-tie="${c}">${c.toUpperCase()}</button>`).join('')}</div>
        <div class="row" style="margin-top:8px"><button class="btn gold" id="bm-sow" ${remaining.length ? 'disabled' : ''}>Sow</button><button class="btn ghost" id="bm-cancel">Cancel</button></div></div>`;
    }
    const scores = `<div class="tablewrap"><table class="t"><tr><th>Player</th><th style="color:${COL.r}">Red</th><th style="color:${COL.b}">Blue</th><th style="color:${COL.g}">Green</th><th>Balance score</th>${v.final ? '<th>Pieces</th>' : ''}</tr>${v.order.map(i => { const c = v.score[i]; const f = 2 * Math.min(c.r, c.b, c.g) - Math.max(c.r, c.b, c.g); return `<tr style="${i === v.cur ? 'background:rgba(212,175,55,.08)' : ''}"><td><span style="color:${seatColor(i)}">●</span> ${esc(ctx.name(i))}</td><td>${c.r}</td><td>${c.b}</td><td>${c.g}</td><td><b>${f}</b></td>${v.final ? `<td>${v.final.pieces[i]}</td>` : ''}</tr>`; }).join('')}</table></div>`;
    el.innerHTML = statusBar(v.over ? 'Game over' : myTurn ? (v.phase === 'setup' ? 'Place a piece on any space with room.' : ui.lift == null ? 'Tap a space holding your piece to lift it.' : 'Choose the drop order.') : `${ctx.name(v.cur)} is ${v.phase === 'setup' ? 'placing' : 'sowing'}…`, v.deadline, '', !myTurn) +
      `<div class="row" style="align-items:flex-start;justify-content:center;gap:20px"><div class="boardwrap">${svg}</div><div class="col" style="flex:1;min-width:280px">${controls}${scores}</div></div>`;
    on(el, '[data-sp]', 'click', b => { const i = +b.dataset.sp; if (v.phase === 'setup') return ctx.send({ type: 'place', space: i }); ui.lift = i; ui.order = []; ctx.rerender(); });
    on(el, '[data-ord]', 'click', b => { ui.order.push(+b.dataset.ord); ctx.rerender(); });
    on(el, '[data-tie]', 'click', b => { ui.tie = b.dataset.tie; ctx.rerender(); });
    const sw = $('#bm-sow', el); if (sw) sw.addEventListener('click', () => { ctx.send({ type: 'sow', space: ui.lift, order: ui.order, tie: ui.tie }); ui.lift = null; ui.order = []; });
    const cc = $('#bm-cancel', el); if (cc) cc.addEventListener('click', () => { ui.lift = null; ui.order = []; ctx.rerender(); });
  },
};

/* ---------- Doubt and Bet ---------- */
GameUI['doubt-and-bet'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const COL = { red: '#e5484d', yellow: '#f2c14e', green: '#46d39a', blue: '#4ea8de', purple: '#9b6dff', rainbow: 'linear-gradient(135deg,#e5484d,#f2c14e,#46d39a,#4ea8de,#9b6dff)' };
    const card = c => `<span class="pcard" style="background:${COL[c]};width:40px;height:56px"></span>`;
    ui.col = ui.col || 'red'; ui.cnt = ui.cnt || (v.bid ? v.bid.count + 1 : 3); ui.sc = ui.sc ?? 1; ui.st = ui.st ?? 0;
    const stakeForm = (id, label) => `<span class="muted small">${label}</span> chips <input class="input num" id="${id}c" value="${ui.sc}" style="width:60px"> tokens <input class="input num" id="${id}t" value="${ui.st}" style="width:60px">`;
    let msg = v.over ? 'Game over' : v.phase === 'buy' ? 'Buy extra slots (secret).' : v.phase === 'bid' ? (v.cur === me ? 'Make a bid.' : `${ctx.name(v.cur)} is bidding…`) : v.phase === 'respond' ? (v.resp === me ? `Accept or doubt ${ctx.name(v.bid.by)}'s bid.` : `${ctx.name(v.resp)} is deciding…`) : v.phase === 'duel' ? (v.duelTurn === me ? 'Duel: call, raise or fold.' : 'Duel in progress…') : 'Round result';
    let controls = '';
    if (v.phase === 'buy' && me >= 0 && !v.bought[me]) controls = `<div class="row">${[0, 1, 2, 3].map(k => `<button class="btn gold" data-buy="${k}">Buy ${k}</button>`).join('')}</div>`;
    if (v.phase === 'bid' && v.cur === me) controls = `<div class="box"><h4>Your bid${v.bid ? ` (must exceed ${v.bid.count})` : ''}</h4><div class="row">${v.colors.map(c => `<button class="btn sm ${ui.col === c ? 'on' : ''}" data-col="${c}"><span style="width:12px;height:12px;border-radius:50%;background:${COL[c]}"></span>${c}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px">count <input class="input num" id="db-n" value="${ui.cnt}" style="width:60px"> ${stakeForm('db-s', 'stake')}<button class="btn gold" id="db-bid">Bid</button></div></div>`;
    if (v.phase === 'respond' && v.resp === me) controls = `<div class="row">${v.bid.count < 20 ? '<button class="btn gold lg" data-r="accept">Accept (then bid higher)</button>' : ''}<button class="btn lg danger" data-r="doubt">DOUBT</button></div>`;
    if (v.phase === 'duel' && v.duelTurn === me) { const D = v.duel; const val = x => D.stake[x].c + D.stake[x].t; const other = me === D.b ? D.d : D.b;
      controls = `<div class="box"><h4>Duel — your stake ${val(me)} vs ${val(other)}</h4><div class="row">${stakeForm('db-a', 'add')}<button class="btn gold" data-d="call">Call</button><button class="btn" data-d="raise">Raise</button><button class="btn ghost" data-d="fold">Fold</button></div><div class="muted small">To call, add exactly ${Math.max(0, val(other) - val(me))} (or everything you have).</div></div>`; }
    const bid = v.bid ? `<div class="box"><h4>Current bid</h4><b>${esc(ctx.name(v.bid.by))}</b>: at least <b>${v.bid.count}</b> <span style="color:${COL[v.bid.color]}">${v.bid.color}</span> (stake ${v.bid.stake.c + v.bid.stake.t})${v.duel ? ` · duel stakes: ${esc(ctx.name(v.duel.b))} ${v.duel.stake[v.duel.b].c + v.duel.stake[v.duel.b].t} vs ${esc(ctx.name(v.duel.d))} ${v.duel.stake[v.duel.d].c + v.duel.stake[v.duel.d].t}` : ''}</div>` : '';
    const last = v.last && v.phase === 'result' ? `<div class="box"><h4>Reveal</h4>${v.last.count !== undefined ? `${v.last.count} ${v.last.bid.color} (incl. rainbows) vs bid ${v.last.bid.count}` : 'Folded — no cards shown'} · winner <b>${esc(ctx.name(v.last.winner))}</b>${v.last.hands ? `<div class="col" style="margin-top:8px;gap:6px">${v.last.hands.map((h, i) => h ? `<div class="row small">${esc(ctx.name(i))} ${h.map(card).join('')}</div>` : '').join('')}</div>` : ''}</div>` : '';
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}</span>`, !controls) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, v.alive.includes(i) ? `<b>${v.chips[i]}</b> chips · ${v.tok[i]} tokens · ${v.slots[i]} slots` : '<span class="tag">out</span>', [v.cur, v.resp, v.duelTurn].includes(i) && v.phase !== 'result' ? 'turn' : '')).join('')}</div>` +
      (v.myCards ? `<div class="box" style="margin-bottom:12px"><h4>Your cards</h4><div class="cards">${v.myCards.map(card).join('')}</div></div>` : '') + bid + controls + last;
    on(el, '[data-buy]', 'click', b => ctx.send({ type: 'buy', slots: +b.dataset.buy }));
    on(el, '[data-col]', 'click', b => { ui.col = b.dataset.col; ctx.rerender(); });
    const rd = id => Number(($('#' + id, el) || {}).value) || 0;
    const bb = $('#db-bid', el); if (bb) bb.addEventListener('click', () => { ui.cnt = rd('db-n'); ui.sc = rd('db-sc'); ui.st = rd('db-st'); ctx.send({ type: 'bid', color: ui.col, count: ui.cnt, stake: { c: ui.sc, t: ui.st } }); });
    on(el, '[data-r]', 'click', b => ctx.send({ type: b.dataset.r }));
    on(el, '[data-d]', 'click', b => ctx.send({ type: b.dataset.d, add: { c: rd('db-ac'), t: rd('db-at') } }));
  },
};

/* ---------- Knight's Tour ---------- */
GameUI['knights-tour'] = {
  render(el, v, ctx) {
    const ui = ctx.ui;
    if (ui.r !== v.round) { ui.r = v.round; ui.path = [v.pub.start]; }
    const N = v.pub.N, S = Math.min(64, Math.floor(480 / N));
    const last = ui.path[ui.path.length - 1], seen = new Set(ui.path.map(p => p.join()));
    const moves = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].map(([a, b]) => [last[0] + a, last[1] + b]).filter(([r, c]) => r >= 0 && c >= 0 && r < N && c < N && !seen.has(r + ',' + c));
    KIT.race(el, v, ctx, {
      title: `Board ${v.round}: visit all ${N * N} squares (${ui.path.length}/${N * N}).`,
      body(v, ctx, st) {
        let svg = `<svg class="board" viewBox="0 0 ${N * S} ${N * S}" width="${N * S}">`;
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          const k = ui.path.findIndex(p => p[0] === r && p[1] === c), can = !st.done && moves.some(m => m[0] === r && m[1] === c);
          svg += `<rect x="${c * S}" y="${r * S}" width="${S}" height="${S}" fill="${(r + c) % 2 ? '#1b1b22' : '#26262f'}" ${can ? `class="hl" data-k="${r},${c}"` : ''}/>`;
          if (k >= 0) svg += `<text x="${c * S + S / 2}" y="${r * S + S / 2 + 6}" text-anchor="middle" font-size="${S / 3}" fill="${k === ui.path.length - 1 ? '#f6e3a1' : '#8e8c94'}" pointer-events="none">${k + 1}</text>`;
          if (can) svg += `<circle cx="${c * S + S / 2}" cy="${r * S + S / 2}" r="${S / 6}" fill="#d4af37" opacity=".7" pointer-events="none"/>`;
        }
        svg += `<text x="${last[1] * S + S / 2}" y="${last[0] * S + S / 2 - S / 6}" text-anchor="middle" font-size="${S / 2.4}" pointer-events="none">♞</text></svg>`;
        return `<div class="boardwrap">${svg}</div>${!st.done ? `<div class="row center" style="margin-top:10px"><button class="btn sm" id="kt-undo">Undo</button><button class="btn sm ghost" id="kt-reset">Restart board</button>${!moves.length && ui.path.length < N * N ? '<span style="color:var(--red2)">Stuck! Undo or restart.</span>' : ''}</div>` : ''}`;
      },
      bind(el) {
        on(el, '[data-k]', 'click', b => { ui.path.push(b.dataset.k.split(',').map(Number)); if (ui.path.length === N * N) ctx.send({ type: 'answer', answer: ui.path }); ctx.rerender(); });
        const u = $('#kt-undo', el); if (u) u.addEventListener('click', () => { if (ui.path.length > 1) ui.path.pop(); ctx.rerender(); });
        const r = $('#kt-reset', el); if (r) r.addEventListener('click', () => { ui.path = [v.pub.start]; ctx.rerender(); });
      },
    });
  },
};

/* ---------- Find the Key ---------- */
GameUI['find-the-key'] = {
  render(el, v, ctx) {
    const ui = ctx.ui; if (ui.r !== v.round) { ui.r = v.round; ui.on = []; }
    const frac = v.phase === 'play' && v.start ? Math.min(1, (ctx.now() - v.start) / (v.deadline - v.start)) : 0;
    KIT.race(el, v, ctx, {
      title: 'Press exactly the bricks the phrase points to.',
      body: (v, ctx, st) => `<div class="center" style="margin-bottom:12px"><div style="font-family:var(--display);font-size:34px;letter-spacing:.04em;background:var(--metal);-webkit-background-clip:text;background-clip:text;color:transparent">“${esc(v.pub.phrase)}”</div></div>
        <div style="position:relative;max-width:640px;margin:0 auto">
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px">${v.pub.bricks.map((b, i) => { const on = st.reveal ? v.solution.includes(i) : ui.on.includes(i); return `<div data-brick="${i}" style="aspect-ratio:1.4;border-radius:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;
          background:${on ? '#3d2f08' : 'linear-gradient(180deg,#5a4a3a,#3b3027)'};box-shadow:${on ? 'inset 0 4px 10px rgba(0,0,0,.8)' : '0 3px 0 #241c15'};border:2px solid ${on ? '#d4af37' : '#2a211a'};transform:${on ? 'translateY(3px)' : 'none'}"><span style="font-size:30px">${b.e}</span><span class="small muted">${esc(b.n)}</span></div>`; }).join('')}</div>
        <div style="position:absolute;left:0;right:0;bottom:0;height:${Math.round(frac * 55)}%;background:linear-gradient(180deg,rgba(40,110,180,.35),rgba(20,60,120,.6));border-radius:6px;pointer-events:none;transition:height 1s"></div></div>`,
      bind(el, v, ctx, st) {
        if (st.done || v.phase !== 'play') return;
        on(el, '[data-brick]', 'click', b => { const i = +b.dataset.brick; ui.on = ui.on.includes(i) ? ui.on.filter(x => x !== i) : [...ui.on, i]; ctx.send({ type: 'answer', answer: ui.on }); ctx.rerender(); });
      },
    });
  },
};

/* ---------- Crooked Cops ---------- */
GameUI['crooked-cops'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const role = v.myRole, isThief = role === 'thief';
    if (v.phase !== 'thief') ui.path = [];
    ui.path = ui.path || [];
    const myPos = v.pos[me];
    const mode = v.over ? null : v.phase === 'setup' && v.pos[me] === null ? 'setup' : v.phase === 'thief' && isThief && !v.moved[me] && !v.caught[me] ? 'thief' : v.phase === 'police' && v.officerTurn === me ? 'police' : null;
    const adj = {}; v.map.edges.forEach(([a, b]) => { (adj[a] = adj[a] || []).push(b); (adj[b] = adj[b] || []).push(a); });
    const head = mode === 'thief' ? (ui.path.length ? ui.path[ui.path.length - 1] : myPos) : myPos;
    const clickable = st => mode === 'setup' ? !(isThief && v.pieces && v.pieces.includes(st)) : mode === 'thief' ? ui.path.length < 2 && (adj[head] || []).includes(st) : mode === 'police' ? (adj[myPos] || []).includes(st) : false;
    const W = Math.max(...v.map.st.map(s => s.x)) + 50, H = Math.max(...v.map.st.map(s => s.y)) + 45;
    let svg = `<svg class="board" viewBox="0 0 ${W} ${H}" width="${W}"><rect width="${W}" height="${H}" rx="10" fill="#0d0d12"/>`;
    v.map.edges.forEach(([a, b]) => { const A = v.map.st[a], B = v.map.st[b]; svg += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#2e2e38" stroke-width="3"/>`; });
    if (ui.path.length) { const pts = [myPos, ...ui.path].map(i => `${v.map.st[i].x},${v.map.st[i].y}`).join(' '); svg += `<polyline points="${pts}" fill="none" stroke="#7c5cff" stroke-width="5" stroke-dasharray="6 5"/>`; }
    const trail = new Set(v.myTrail || []);
    v.map.st.forEach((s, i) => {
      const c = clickable(i), sel = ui.step === i;
      svg += `<circle cx="${s.x}" cy="${s.y}" r="13" fill="${trail.has(i) ? '#2b1d4d' : '#1b1b22'}" stroke="${sel ? '#fff' : c ? '#d4af37' : '#3a3a46'}" stroke-width="${c || sel ? 3 : 1.5}" ${c ? `class="hl" data-st="${i}"` : ''}/>
        <text x="${s.x}" y="${s.y + 4}" text-anchor="middle" font-size="10" fill="#8e8c94" pointer-events="none">${i}</text>`;
      if (v.pieces && v.pieces.includes(i)) svg += `<polygon points="${s.x},${s.y - 20} ${s.x + 6},${s.y - 13} ${s.x},${s.y - 6} ${s.x - 6},${s.y - 13}" fill="#d4af37" pointer-events="none"/>`;
    });
    v.pos.forEach((p, i) => { if (p === null) return; const s = v.map.st[p], th = v.thieves.includes(i); const off = (i % 4 - 1.5) * 7; svg += `<${th ? 'rect' : 'circle'} ${th ? `x="${s.x + off - 6}" y="${s.y + 10}" width="12" height="12"` : `cx="${s.x + off}" cy="${s.y + 16}" r="6"`} fill="${seatColor(i)}" stroke="${v.caught[i] ? '#e50914' : '#000'}" stroke-width="2" pointer-events="none"/>`; });
    svg += '</svg>';
    const roleBox = role ? `<div class="box"><h4>Your role</h4><b style="font-size:18px">${role === 'thief' ? '🦹 THIEF' : role === 'corrupt' ? '🕴 CORRUPT OFFICER' : '👮 OFFICER'}</b>${role !== 'thief' ? ` · Team ${'ABC'[v.team[me]]}` : ''}
      ${v.allies && v.allies.length && role !== 'officer' ? `<div class="small">Corrupt officers: ${v.allies.map(i => esc(ctx.name(i))).join(', ')}</div>` : ''}
      ${isThief ? `<div class="small">Loot carried: ${v.carried[me]} · gold diamonds = Pieces still out there</div>` : ''}</div>` : '';
    let msg = v.over ? 'The hunt is over' : v.phase === 'setup' ? (mode ? 'Choose your starting station.' : 'Waiting for everyone to place a pawn…') : v.phase === 'thief' ? (mode ? 'Plan your route (0–2 stations), then confirm.' : 'The thieves are moving…') : v.phase === 'police' ? (mode ? `Action ${v.acts + 1}/2: optionally pick an adjacent station, then investigate or arrest.` : `${ctx.name(v.officerTurn)} (team ${'ABC'[v.team[v.officerTurn]]}) is acting…`) : v.phase === 'vote' ? 'Vote for the teammate you believe is corrupt.' : '';
    let controls = '';
    if (mode === 'thief') controls = `<div class="row"><button class="btn gold" id="cc-go">Confirm move (${ui.path.length} step${ui.path.length === 1 ? '' : 's'})</button><button class="btn ghost" id="cc-clr">Reset route</button></div>`;
    if (mode === 'police') controls = `<div class="row"><span class="muted small">${ui.step !== undefined && ui.step !== null ? `Step to ${ui.step}, then:` : 'Stay, then:'}</span><button class="btn gold" data-pa="investigate">Investigate</button><button class="btn danger" data-pa="arrest">Arrest</button><button class="btn ghost" data-pa="pass">Pass</button></div>`;
    if (v.phase === 'vote' && role && role !== 'thief' && v.myVote === undefined) controls = `<div class="row">${ctx.players.map((p, i) => v.team[i] === v.team[me] && i !== me && !v.thieves.includes(i) ? `<button class="btn" data-vote="${i}">${esc(p.name)}</button>` : '').join('')}<button class="btn ghost" data-vote="">Nobody</button></div>`;
    const clues = v.myClues ? `<div class="box"><h4>Your clues</h4>${v.myClues.map((c, k) => `<div class="row small">R${c.round} station ${c.st}: ${c.hit ? '<b style="color:var(--red2)">thief was here</b>' : 'no trace'} ${c.shared ? '<span class="tag">shared</span>' : `<button class="btn sm ghost" data-share="${k}">Share</button>`}</div>`).join('') || '<span class="muted small">None yet</span>'}</div>` : '';
    const shared = `<div class="box"><h4>Shared clues & actions</h4><div class="small">${v.shared.map(c => `${esc(ctx.name(c.by))}: station ${c.st} ${c.hit ? 'VISITED' : 'clean'}`).join('<br>')}${v.shared.length ? '<br>' : ''}${v.actions.map(esc).join('<br>')}</div>${v.announce ? `<div class="small" style="color:var(--gold);margin-top:6px">${esc(v.announce)}</div>` : ''}</div>`;
    const fin = v.final ? `<div class="box"><h4>Final Pieces</h4>${ctx.players.map((p, i) => `<div class="small">${esc(p.name)} ${v.thieves.includes(i) ? '(thief)' : v.corrupt.includes(i) ? '(corrupt)' : ''}: <b>${+v.final.pts[i].toFixed(1)}</b>${v.final.accused.includes(i) ? ' <span class="tag">accused</span>' : ''}</div>`).join('')}</div>` : '';
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}/${v.maxRounds}</span>`, !mode && !controls) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, v.thieves.includes(i) ? (v.caught[i] ? '<span class="tag">caught</span>' : '🦹') : `team ${'ABC'[v.team[i]]}`, v.officerTurn === i && v.phase === 'police' ? 'turn' : '')).join('')}</div>` + controls +
      `<div class="row" style="align-items:flex-start;gap:16px;margin-top:10px"><div class="boardwrap" style="flex:2;min-width:300px">${svg}</div><div class="col" style="flex:1;min-width:250px">${roleBox}${clues}${shared}${fin}</div></div>`;
    on(el, '[data-st]', 'click', b => {
      const i = +b.dataset.st;
      if (mode === 'setup') return ctx.send({ type: 'place', station: i });
      if (mode === 'thief') { ui.path.push(i); return ctx.rerender(); }
      if (mode === 'police') { ui.step = ui.step === i ? null : i; ctx.rerender(); }
    });
    const go = $('#cc-go', el); if (go) go.addEventListener('click', () => { ctx.send({ type: 'move', path: ui.path }); ui.path = []; });
    const clr = $('#cc-clr', el); if (clr) clr.addEventListener('click', () => { ui.path = []; ctx.rerender(); });
    on(el, '[data-pa]', 'click', b => { ctx.send({ type: b.dataset.pa, step: ui.step }); ui.step = null; });
    on(el, '[data-share]', 'click', b => ctx.send({ type: 'share', idx: +b.dataset.share }));
    on(el, '[data-vote]', 'click', b => ctx.send({ type: 'vote', vote: b.dataset.vote === '' ? null : +b.dataset.vote }));
  },
};

/* ---------- Unknown ---------- */
GameUI['unknown'] = {
  render(el, v, ctx) {
    const me = ctx.seat, cur = v.order[v.turn], myTurn = cur === me && !v.over;
    const R = 180, cx = 220, cy = 220;
    let svg = `<svg class="board" viewBox="0 0 440 440" width="440">`;
    for (let i = 0; i < 24; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 24, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      svg += `<rect x="${x - 17}" y="${y - 17}" width="34" height="34" rx="6" fill="${i === 0 ? '#3d2f08' : '#1b1b22'}" stroke="#3a3a46"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="12" fill="#8e8c94">${i}</text>`;
    }
    v.pos.forEach((p, i) => { const a = -Math.PI / 2 + p * 2 * Math.PI / 24, rr = R - 34 - (i % 3) * 13, x = cx + rr * Math.cos(a) + (Math.floor(i / 3) - 1) * 9, y = cy + rr * Math.sin(a); svg += `<circle cx="${x}" cy="${y}" r="7" fill="${seatColor(i)}" stroke="#000"/>`; });
    svg += `<text x="${cx}" y="${cy + 10}" text-anchor="middle" font-family="Bebas Neue" font-size="40" fill="#d4af37">${v.hidden} ?</text><text x="${cx}" y="${cy + 30}" text-anchor="middle" font-size="11" fill="#8e8c94">hidden rules</text></svg>`;
    el.innerHTML = statusBar(v.over ? 'Game over' : myTurn ? 'Move 1, 2 or 3 spaces.' : `${ctx.name(cur)} is moving…`, v.deadline, `<span class="tag">Round ${v.round}/8</span>`, !myTurn) + scoreChips(ctx, v.coins, { label: 'coins', turn: cur }) +
      (myTurn ? `<div class="row" style="margin-bottom:12px">${[1, 2, 3].map(m => `<button class="btn gold lg" data-m="${m}">Move ${m}</button>`).join('')}</div>` : '') +
      `<div class="row" style="align-items:flex-start;gap:20px;justify-content:center"><div class="boardwrap">${svg}</div><div class="col" style="flex:1;min-width:260px">
      <div class="box"><h4>Revealed rules</h4>${v.rules.map((r, i) => `<div class="small">${i + 1}. ${esc(r)}</div>`).join('') || '<span class="muted small">None yet — watch what happens!</span>'}</div>
      <div class="box"><h4>What happened</h4><div class="small">${v.feed.slice().reverse().map(esc).join('<br>') || '—'}</div></div>
      ${v.all ? `<div class="box"><h4>All eight rules</h4>${v.all.map((r, i) => `<div class="small">${i + 1}. ${esc(r)}</div>`).join('')}</div>` : ''}</div></div>`;
    on(el, '[data-m]', 'click', b => ctx.send({ type: 'move', move: +b.dataset.m }));
  },
};

/* ---------- Halloween Monster ---------- */
GameUI['halloween-monster'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat; if (ui.r !== v.round) { ui.r = v.round; ui.m = null; ui.p = null; }
    const choosing = v.phase === 'attack' && me >= 0 && !v.subDone[me] && !v.over;
    const mons = `<div class="subgrid">${(v.monsters || []).map((m, k) => `<div class="box" ${choosing ? `data-mon="${k}" style="cursor:pointer;${ui.m === k ? 'border-color:var(--gold);background:rgba(212,175,55,.1)' : ''}"` : ''}><h4>${['🎃', '🐺', '🧛'][k]} ${esc(m.name)}</h4><div class="row" style="gap:20px"><div><div class="muted small">HP</div><div class="big-num">${m.hp}</div></div><div><div class="muted small">REWARD</div><div class="big-num">${m.reward}</div></div></div></div>`).join('')}</div>`;
    const hand = choosing ? `<div class="box" style="margin-top:12px"><h4>Your power cards</h4><div class="cards">${v.myHand.map(p => numCard(p, `click ${ui.p === p ? 'sel' : ''}`, `data-pw="${p}"`)).join('')}</div>
      <div class="row" style="margin-top:10px"><button class="btn gold" id="hm-go" ${ui.m !== null && ui.p !== null ? '' : 'disabled'}>Attack</button><button class="btn ghost" id="hm-rest">Rest this round</button><span class="muted small">Coordinate alliances in chat — max 3 attackers per monster.</span></div></div>` : '';
    const hist = v.history.length ? `<div class="box" style="margin-top:12px"><h4>Battle log</h4>${v.history.slice().reverse().map(h => `<div class="small"><b>Round ${h.round}</b>: ${h.fights.map(esc).join(' · ')}</div>`).join('')}</div>` : '';
    el.innerHTML = statusBar(v.over ? 'Game over' : v.phase === 'attack' ? (choosing ? 'Pick a monster and a power card.' : 'Waiting for the others…') : 'The battle resolves…', v.deadline, `<span class="tag">Round ${v.round}/6</span>`, !choosing) +
      scoreChips(ctx, v.pts, { label: 'pts', fmt: (p, i) => p + (v.phase === 'attack' && v.subDone[i] ? ' ✓' : '') }) + mons + hand + hist;
    on(el, '[data-mon]', 'click', b => { ui.m = +b.dataset.mon; ctx.rerender(); });
    on(el, '[data-pw]', 'click', b => { ui.p = +b.dataset.pw; ctx.rerender(); });
    const g = $('#hm-go', el); if (g) g.addEventListener('click', () => ctx.send({ type: 'attack', monster: ui.m, power: ui.p }));
    const r = $('#hm-rest', el); if (r) r.addEventListener('click', () => ctx.send({ type: 'rest' }));
  },
};

/* ---------- Treasure Island ---------- */
GameUI['treasure-island'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const act = v.phase === 'auction' || v.phase === 'dig' ? me >= 0 && !v.done[me] && !v.over : false;
    const S = 46, N = v.N, dug = new Set(v.dug.map(x => x.join()));
    let svg = `<svg class="board" viewBox="0 0 ${N * S} ${N * S}" width="${N * S}"><rect width="${N * S}" height="${N * S}" fill="#0b2233"/>`;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (!v.land[r][c]) { svg += `<rect x="${c * S + 2}" y="${r * S + 2}" width="${S - 4}" height="${S - 4}" rx="6" fill="#0f2d44"/>`; continue; }
      const canDig = act && v.phase === 'dig';
      svg += `<rect x="${c * S + 1}" y="${r * S + 1}" width="${S - 2}" height="${S - 2}" rx="4" fill="${dug.has(r + ',' + c) ? '#4a3b22' : '#c2a46a'}" stroke="#8a7346" ${canDig ? `class="hl" data-dig="${r},${c}"` : ''}/>`;
      if (v.arrowAt && v.arrowAt[0] === r && v.arrowAt[1] === c && v.phase !== 'dig') svg += `<text x="${c * S + S / 2}" y="${r * S + S / 2 + 8}" text-anchor="middle" font-size="24" pointer-events="none">➹</text>`;
      if (v.treasure && v.treasure[0] === r && v.treasure[1] === c) svg += `<text x="${c * S + S / 2}" y="${r * S + S / 2 + 9}" text-anchor="middle" font-size="26" pointer-events="none">💰</text>`;
    }
    v.myClues.forEach(cl => { if (cl.at) { const [r, c] = cl.at; svg += `<text x="${c * S + S / 2}" y="${r * S + S - 4}" text-anchor="middle" font-size="12" fill="#1a1405" font-weight="800" pointer-events="none">${cl.dir}</text>`; } if (cl.dig) { const [r, c] = cl.dig; svg += `<text x="${c * S + S / 2}" y="${r * S + S / 2 + 6}" text-anchor="middle" font-size="16" fill="#fff" font-weight="800" pointer-events="none">${cl.dist}</text>`; } });
    svg += '</svg>';
    const controls = act && v.phase === 'auction' ? `<div class="box"><h4>Sealed bid for the arrow (you have ${v.myChips})</h4><form class="row" id="ti-f"><input class="input num" id="ti-b" value="0"><button class="btn gold">Bid</button></form></div>` : act ? '<div class="muted">Tap a sand square to dig.</div>' : '';
    el.innerHTML = statusBar(v.over ? 'Game over' : v.phase === 'auction' ? 'Arrow auction — sealed bids.' : v.phase === 'dig' ? 'Expedition — dig one square.' : 'Next round…', v.deadline, `<span class="tag">Round ${v.round}/9</span>${me >= 0 ? `<span class="tag gold">${v.myChips} chips</span>` : ''}`, !act) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, v.done[i] ? '✓' : '')).join('')}</div>` + controls +
      `<div class="row" style="align-items:flex-start;gap:20px;justify-content:center;margin-top:12px"><div class="boardwrap">${svg}</div><div class="col" style="min-width:240px;flex:1">
      <div class="box"><h4>Your private clues</h4>${v.myClues.map(cl => cl.at ? `<div class="small">R${cl.round}: from (${cl.at[0] + 1},${cl.at[1] + 1}) the treasure lies <b>${cl.dir}</b></div>` : `<div class="small">R${cl.round}: your dig at (${cl.dig[0] + 1},${cl.dig[1] + 1}) was <b>${cl.dist}</b> steps away</div>`).join('') || '<span class="muted small">None yet</span>'}</div>
      <div class="box"><h4>Auctions</h4><div class="small">${v.history.map(esc).join('<br>') || '—'}</div></div></div></div>`;
    on(el, '[data-dig]', 'click', b => { const [r, c] = b.dataset.dig.split(',').map(Number); ctx.send({ type: 'dig', r, c }); });
    const f = $('#ti-f', el); if (f) f.addEventListener('submit', e => { e.preventDefault(); ctx.send({ type: 'bid', bid: Number($('#ti-b', el).value) }); });
  },
};
