/* ================= SEASON 1 — added games ================= */
Object.assign(RULES, {
  'virus-game': { players: '5–12 players', blurb: 'Saboteurs release a virus on a ring of secret numbers. Find the cure — or the culprits — before it spreads.', adapted: 'Roles scale down with fewer players; rounds are timed phases instead of 30-minute real-time rounds.',
    html: `<h4>Roles</h4><ul><li>Saboteurs (know each other; each has 1 bullet and 1 antidote), civilians (one is secretly immune), researchers (a pair), reporter, marshal (a bullet every round), martyr (wants to die). Fewer players use fewer roles.</li><li>Everyone has a secret number; the numbers form a ring.</li></ul>
<h4>Each round</h4><ul><li>Act on your device, then press Ready. Saboteurs must agree on who starts the outbreak.</li><li>The infection spreads one number each way per round to the next living player; an infected player dies two rounds later. The immune civilian recovers.</li><li>Researchers try to make the cure on one player per round — it only works on the immune civilian. Two successes win the game.</li><li>The reporter learns one player's role per round. Anyone may privately test themselves once.</li></ul>
<h4>Winning</h4><p>Citizens win if both saboteurs die or the cure is completed. Saboteurs win if everyone but them and the immune civilian is dead. Marshal and martyr score on their own goals.</p>` },
  'rules-race': { players: '3–12 players', blurb: 'A dice race where every player secretly wrote a rule that triggers in their favour.', adapted: 'Players build their personal rule from a menu of triggers and effects instead of free writing.',
    html: `<h4>Rules</h4><ul><li>Before the race, build your personal rule: "When [something happens], [I benefit]". Turn order is by rule length — shortest first.</li><li>The die has faces 1, 2, 2, 3, PRISON and ESCAPE. PRISON locks you until you roll ESCAPE or use an escape card.</li><li>Landing on an office: take an escape card or roll again.</li><li>Whenever a rule's trigger happens, its owner benefits — rules are public once the race starts.</li><li>First three across square 30 win; the last players lose.</li></ul>` },
  'zoo': { players: '3–9 players', blurb: 'Hide a line of three animals, then bid in secret to decide which tiles fall into the pen.',
    html: `<h4>Setup</h4><ul><li>You get 3 animal cards and a secret condition ("more X than Y"). Arrange your animals into a line and show the table one of them.</li><li>Everyone has 30 secret credits.</li></ul>
<h4>Five rounds</h4><ul><li>Four tiles are turned up for group A and four for group B.</li><li>Each player secretly bids at least 1 credit on A or B, with columns for that group's tiles. The group with the <b>smaller</b> total wins, and its highest bidder's placement is used. Ties void the auction (up to 3 tries).</li><li>Tiles drop into the 5×5 pen.</li></ul>
<h4>Scoring</h4><p>1 point for each place your line appears as three in a row (any direction, either way round). Meeting your condition doubles it. Most points wins.</p>` },
  'equation-high-low': { players: '3–7 players', blurb: 'Poker with formulas: build an equation from your cards and bet it lands nearest 20, 1, or both.',
    html: `<h4>Cards</h4><ul><li>Numbers 0–10 in gold, silver, bronze and black, plus √ and × cards. Everyone holds +, − and ÷.</li><li>One number face down, two face up. A face-up √ is kept (attach it to a number). A × replaces your + or −.</li></ul>
<h4>A hand</h4><ul><li>Ante 1. Betting, a fourth number face up, then build your formula: number op number op number op number (× ÷ before + −, roots first).</li><li>Second betting round, then declare HIGH (closest to 20), LOW (closest to 1) or SWING (both — you must win both sides).</li><li>High and Low winners split the pot. Ties: highest card for High, lowest for Low, then suit.</li></ul>
<h4>End</h4><p>0 chips eliminates you. Play ends when 3 players remain.</p>` },
  'four-player-three': { players: '4 players', blurb: 'Stack coloured pieces for three in a row — but one of you is a secret guest who must not win.',
    html: `<h4>Setup</h4><ul><li>4×4 board, four colours with 5 pieces each. One player is secretly the guest; only they know.</li><li>Colours rotate each of the 4 rounds; you only know your own colour.</li></ul>
<h4>Your turn</h4><ul><li>Place 1–3 pieces from your supply on one square, or move your top piece to any of the 8 neighbouring squares. Stacks are at most 3 high.</li><li>Only top pieces count. Three tops of one colour in a line win the round immediately.</li></ul>
<h4>Winning</h4><p>The contestants win together if the guest never wins a round. If the guest wins any round, the guest wins.</p>` },
  'cooperative-puzzle': { players: '1–10 players', blurb: 'Work together to fill outlines with pieces — but you can only touch the table when it turns to your seat.',
    html: `<h4>Rules</h4><ul><li>Each puzzle is an outline and a set of pieces. Fill it exactly (pieces may rotate and flip).</li><li>The table turns to a new seat every 6 seconds. Only the player at the active seat can place or lift pieces; the last 1.5 seconds are locked.</li><li>Each puzzle has 3 minutes. If any puzzle runs out of time, the whole table loses.</li><li>Score = total time left. Talk to each other!</li></ul>` },
  'fragments-of-memory': { players: '1–16 players', blurb: 'Memorise a hospital ward, then answer ten questions — one mistake and you\'re out.',
    html: `<h4>Rules</h4><ul><li>Study the ward: each patient's name, bed number, gown colour and item, plus the wall clock and notice board.</li><li>Then answer ten multiple-choice questions, getting harder: details, who had what, who was beside whom, chained facts — and finally today's date from the notice board.</li><li>"Right" means the next bed in the same row as you look at the screen. One wrong answer ends your run. Most correct wins.</li></ul>` },
  'word-tower': { players: '1–16 players', blurb: 'Split a pile of letter tiles into seven towers that each spell a word on the theme.',
    html: `<h4>Rules</h4><ul><li>Each round reveals a theme (countries, fruit, animals, vegetables, sports) and a pile of letters.</li><li>Split all the tiles into exactly 7 words that fit the theme (3+ letters each, all different), using every tile once.</li><li>Any valid split counts. Checking is free. Fastest total time wins.</li></ul>` },
  'scale-game': { players: '1–16 players', blurb: 'Weigh five minerals on two scales and name every weight — using as few cubes as possible.',
    html: `<h4>Rules</h4><ul><li>Five minerals have different hidden whole-number weights. You're told one mineral's weight and rank.</li><li>Seven seats take turns (you play them all). Each seat has two cubes of each mineral. On a turn, place at least two cubes on the main scale and/or the test scale, then end the turn to see how they tip.</li><li>Cubes stay where they are placed. While the main scale is level and not empty, you may name all five weights.</li><li>Score = cubes placed + 3 per wrong guess. Lower is better.</li></ul>` },
  'laying-grass': { players: '2–9 players', blurb: 'Grow your territory tile by tile and build the largest solid square.', adapted: 'The board shrinks with fewer players; rob cells and the final tile sale are left out.',
    html: `<h4>Rules</h4><ul><li>Place a 1×1 base. Then for 9 rounds take the next tile from a public queue and lay it touching your territory (rotate/flip freely).</li><li>A tile may not share an edge with another player's territory (corners are fine) or a stone.</li><li>Coupons (1 to start, buy more for 1 piece) let you take one of the next five tiles instead.</li><li>Surround a special cell on all four sides to claim it: coupon, piece or stone.</li></ul>
<h4>Scoring</h4><p>Side of your largest solid square: 5 is neutral, each step above +1 piece, each below −1. The biggest square on the board earns +3.</p>` },
  'montage': { players: '1–16 players', blurb: 'Faces flash by every 3 seconds. Buzz the instant one repeats.',
    html: `<h4>Rules</h4><ul><li>A new face appears every 3 seconds. Each round has exactly one repeat — a face already shown that round.</li><li>Buzz while the repeat is on screen to win the round. Look-alikes differ in only one or two features; only an exact match counts.</li><li>Buzzing a new face costs a penalty. If the repeat slips by unbuzzed, nobody wins the round.</li><li>Most rounds won wins; fewer penalties break ties.</li></ul>` },
});
Object.assign(ART, { 'virus-game': 'virus', 'rules-race': 'dice', 'zoo': 'grid:5', 'equation-high-low': 'number:20', 'four-player-three': 'grid:4', 'cooperative-puzzle': 'puzzle', 'fragments-of-memory': 'eye', 'word-tower': 'word', 'scale-game': 'scale', 'laying-grass': 'grid:8', 'montage': 'face' });

/* ---------- Virus Game ---------- */
GameUI['virus-game'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, role = v.myRole;
    const alive = i => v.alive[i];
    const canAct = v.phase === 'night' && me >= 0 && alive(me) && !v.over;
    const targetSel = `<select class="input" id="vg-t">${ctx.players.map((p, i) => alive(i) ? `<option value="${i}" ${ui.t === i ? 'selected' : ''}>${esc(p.name)}</option>` : '').join('')}</select>`;
    const btn = (type, label, ok = true) => ok ? `<button class="btn" data-vg="${type}">${label}</button>` : '';
    let controls = '';
    if (canAct) controls = `<div class="box"><h4>Your actions</h4><div class="row">${targetSel}
      ${btn('infect', 'Start outbreak', role === 'saboteur' && !v.outbreak)}${btn('shoot', 'Shoot', (role === 'saboteur' && v.bullets > 0) || role === 'marshal')}${btn('antidote', 'Give antidote', role === 'saboteur' && v.antidote > 0)}
      ${btn('research', 'Research attempt', role === 'researcher')}${btn('report', 'Report on', role === 'reporter')}</div>
      <div class="row" style="margin-top:8px">${!v.tested ? '<button class="btn ghost" data-vg="test">Test myself (once)</button>' : ''}<button class="btn ${v.ready[me] ? 'on' : 'gold'}" data-vg="ready">${v.ready[me] ? 'Ready ✓ (undo)' : "I'm done this round"}</button></div></div>`;
    const ROLE = { saboteur: '☣ SABOTEUR', civilian: '🧑 CIVILIAN', researcher: '🔬 RESEARCHER', reporter: '📰 REPORTER', marshal: '🎯 MARSHAL', martyr: '🕯 MARTYR' };
    el.innerHTML = statusBar(v.over ? 'Game over' : canAct ? 'Choose your secret actions, then mark yourself done.' : me >= 0 && !alive(me) ? 'You are dead. Watch in silence.' : 'Waiting…', v.deadline, `<span class="tag">Round ${v.round}</span><span class="tag gold">Cure ${v.cure}/2</span>`, !canAct) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, !alive(i) ? `<span class="tag">dead · ${(v.deaths.find(d => d.seat === i) || {}).role || ''}</span>` : v.ready[i] ? '✓' : '')).join('')}</div>` +
      (role ? `<div class="box" style="margin-bottom:12px"><h4>Your identity</h4><b style="font-size:20px">${ROLE[role]}</b> · your number is <b style="font-size:20px;color:var(--gold)">${v.myNum}</b>${v.partners.length ? ` · partner${v.partners.length > 1 ? 's' : ''}: ${v.partners.map(i => esc(ctx.name(i))).join(', ')}` : ''}</div>` : '') + controls +
      `<div class="subgrid" style="margin-top:12px"><div class="box"><h4>Announcements</h4><div class="small">${v.ann.slice().reverse().map(esc).join('<br>') || '—'}</div></div><div class="box"><h4>Your private notes</h4><div class="small">${v.notes.slice().reverse().map(esc).join('<br>') || '—'}</div></div></div>` +
      (v.roles ? `<div class="box" style="margin-top:12px"><h4>Revealed</h4>${ctx.players.map((p, i) => `<div class="small">${esc(p.name)} · #${v.nums[i]} · ${v.roles[i]}${v.immune === i ? ' (immune)' : ''} · <b>${v.final.pieces[i]} pieces</b></div>`).join('')}</div>` : '');
    const t = $('#vg-t', el); if (t) t.addEventListener('change', () => ui.t = +t.value);
    on(el, '[data-vg]', 'click', b => ctx.send({ type: b.dataset.vg, target: Number(($('#vg-t', el) || {}).value) }));
  },
};

/* ---------- Rules Race ---------- */
GameUI['rules-race'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    let html;
    if (v.phase === 'rules') {
      html = statusBar(v.myRule ? 'Rule locked — waiting…' : 'Write your secret rule.', v.deadline, '', !!v.myRule);
      if (me >= 0 && !v.myRule) html += `<div class="box"><h4>When…</h4><div class="opt-grid">${v.triggers.map(t => `<button class="btn ${ui.t === t.id ? 'on' : ''}" data-t="${t.id}">${esc(t.text)}</button>`).join('')}</div><h4 style="margin-top:12px">…then</h4><div class="opt-grid">${v.effects.map(e => `<button class="btn ${ui.e === e.id ? 'on' : ''}" data-e="${e.id}">${esc(e.text)}</button>`).join('')}</div><button class="btn gold" id="rr-go" style="margin-top:12px" ${ui.t && ui.e ? '' : 'disabled'}>Lock rule</button></div>`;
    } else {
      const cur = v.order[v.turn], myTurn = cur === me && !v.over;
      const track = Array.from({ length: 31 }, (_, k) => `<div style="flex:1;min-width:22px;height:46px;border-radius:4px;background:${v.offices.includes(k) ? '#2a230d' : k === 30 ? 'var(--metal)' : '#1b1b22'};position:relative;font-size:9px;color:#777;text-align:center">${k}${ctx.players.map((p, i) => v.pos[i] === k ? `<span style="position:absolute;left:${2 + (i % 4) * 5}px;top:${14 + Math.floor(i / 4) * 9}px;width:8px;height:8px;border-radius:50%;background:${seatColor(i)}"></span>` : '').join('')}</div>`).join('');
      html = statusBar(v.over ? 'Race over' : v.phase === 'office' ? (v.officeSeat === me ? 'Office! Take an escape card or roll again.' : `${ctx.name(v.officeSeat)} is at an office…`) : myTurn ? 'Roll the die.' : `${ctx.name(cur)} to roll…`, v.deadline, v.lastRoll ? `<span class="tag gold">${esc(ctx.name(v.lastRoll.seat))} rolled ${v.lastRoll.f}</span>` : '', !myTurn) +
        `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `<b>${v.pos[i]}</b>${v.jail[i] ? ' 🔒' : ''}${v.cards[i] ? ` · ${v.cards[i]}🎫` : ''}${v.finished.includes(i) ? ` <span class="tag gold">#${v.finished.indexOf(i) + 1}</span>` : ''}`, i === cur ? 'turn' : '')).join('')}</div>
        <div class="row" style="gap:2px;flex-wrap:nowrap;overflow-x:auto;margin-bottom:12px">${track}</div>
        ${myTurn && v.phase === 'roll' ? `<div class="row"><button class="btn gold lg" id="rr-roll">🎲 Roll</button>${v.jail[me] && v.cards[me] ? '<button class="btn" id="rr-card">Use escape card</button>' : ''}</div>` : ''}
        ${v.phase === 'office' && v.officeSeat === me ? '<div class="row"><button class="btn gold" data-oc="card">Take escape card</button><button class="btn" data-oc="again">Roll again</button></div>' : ''}
        <div class="subgrid" style="margin-top:12px"><div class="box"><h4>Everyone's rules</h4>${ctx.players.map((p, i) => `<div class="small"><b style="color:${seatColor(i)}">${esc(p.name)}</b>: ${esc(v.rules[i] ? v.rules[i].text : '')}</div>`).join('')}</div><div class="box"><h4>Race feed</h4><div class="small">${v.feed.slice().reverse().map(esc).join('<br>')}</div></div></div>`;
    }
    el.innerHTML = html;
    on(el, '[data-t]', 'click', b => { ui.t = b.dataset.t; ctx.rerender(); });
    on(el, '[data-e]', 'click', b => { ui.e = b.dataset.e; ctx.rerender(); });
    const go = $('#rr-go', el); if (go) go.addEventListener('click', () => ctx.send({ type: 'rule', trigger: ui.t, effect: ui.e }));
    const r = $('#rr-roll', el); if (r) r.addEventListener('click', () => ctx.send({ type: 'roll' }));
    const c = $('#rr-card', el); if (c) c.addEventListener('click', () => ctx.send({ type: 'usecard' }));
    on(el, '[data-oc]', 'click', b => ctx.send({ type: 'office', choice: b.dataset.oc }));
  },
};

/* ---------- Zoo ---------- */
GameUI['zoo'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const EM = { snake: '🐍', parrot: '🦜', elephant: '🐘', lion: '🦁', monkey: '🐒' };
    let html = '';
    const penHTML = `<div style="display:grid;grid-template-columns:repeat(5,52px);gap:3px">${[4, 3, 2, 1, 0].map(r => [0, 1, 2, 3, 4].map(c => `<div style="height:52px;border-radius:5px;background:#16301b;display:flex;align-items:center;justify-content:center;font-size:28px">${v.pen[c][r] ? EM[v.pen[c][r]] : ''}</div>`).join('')).join('')}${[0, 1, 2, 3, 4].map(c => `<div class="center small muted">col ${c + 1}</div>`).join('')}</div>`;
    if (v.phase === 'arrange' && me >= 0 && !v.lineSet[me]) {
      ui.line = ui.line || [...v.myHand]; ui.show = ui.show ?? 0;
      html += `<div class="box"><h4>Arrange your line (tap two to swap) and choose one to show</h4><div class="row">${ui.line.map((a, i) => `<button class="btn lg ${ui.pick === i ? 'on' : ''}" data-sw="${i}" style="font-size:30px">${EM[a]}</button>`).join('')}</div>
        <div class="row" style="margin-top:8px">Show: ${ui.line.map((a, i) => `<button class="btn sm ${ui.show === i ? 'on' : ''}" data-show="${i}">${EM[a]}</button>`).join('')}</div><button class="btn gold" id="zoo-lock" style="margin-top:8px">Lock line</button></div>`;
    }
    if (v.phase === 'bid' && me >= 0 && !v.bidDone[me]) {
      ui.g = ui.g || 'A'; ui.cols = ui.cols || [0, 1, 2, 3]; ui.amt = ui.amt || 1;
      html += `<div class="box"><h4>Secret bid — the SMALLER total wins (credits ${v.myCredits})</h4><div class="row">${['A', 'B'].map(g => `<button class="btn ${ui.g === g ? 'on' : ''}" data-g="${g}">Group ${g}: ${v.groups[g].map(a => EM[a]).join('')}</button>`).join('')}</div>
        <div class="row" style="margin-top:8px">Credits <input class="input num" id="zoo-amt" value="${ui.amt}"> · columns for each tile: ${v.groups[ui.g].map((a, k) => `${EM[a]}<select class="input" data-col="${k}">${[0, 1, 2, 3, 4].map(c => `<option value="${c}" ${ui.cols[k] === c ? 'selected' : ''}>${c + 1}</option>`).join('')}</select>`).join(' ')}</div>
        <button class="btn gold" id="zoo-bid" style="margin-top:8px">Bid</button></div>`;
    }
    const side = `<div class="col" style="flex:1;min-width:250px">${v.myLine ? `<div class="box"><h4>Your secret line</h4><div style="font-size:30px">${v.myLine.map(a => EM[a]).join(' ')}</div><div class="small">Condition: more ${EM[v.myCond[0]]} than ${EM[v.myCond[1]]} · ${v.myCredits} credits</div></div>` : ''}
      <div class="box"><h4>Shown animals</h4>${ctx.players.map((p, i) => `<span class="tag">${esc(p.name)} ${v.shown[i] ? EM[v.shown[i]] : '?'}</span>`).join(' ')}</div>
      <div class="box"><h4>Auctions</h4>${v.history.map(h => `<div class="small">R${h.round}: ${h.note || `A ${h.tot.A} · B ${h.tot.B} → group ${h.win}`}</div>`).join('') || '<span class="muted small">—</span>'}</div>
      ${v.final ? `<div class="box"><h4>Final</h4>${ctx.players.map((p, i) => `<div class="small">${esc(p.name)} ${v.lines[i].map(a => EM[a]).join('')} · ${v.final.sc[i].pts} pts${v.final.sc[i].met ? ' (×2)' : ''} · ${v.final.pieces[i] >= 0 ? '+' : ''}${v.final.pieces[i]} pieces</div>`).join('')}</div>` : ''}</div>`;
    el.innerHTML = statusBar(v.over ? 'Game over' : v.phase === 'arrange' ? 'Arrange your animals.' : v.phase === 'bid' ? `Round ${v.round} · auction ${v.attempt}/3` : 'The pen fills…', v.deadline, `<span class="tag">Round ${v.round || 0}/5</span>`, !html) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, (v.phase === 'arrange' ? v.lineSet[i] : v.bidDone[i]) ? '✓' : '')).join('')}</div>` + html +
      `<div class="row" style="align-items:flex-start;gap:20px;margin-top:12px"><div>${penHTML}</div>${side}</div>`;
    on(el, '[data-sw]', 'click', b => { const i = +b.dataset.sw; if (ui.pick === undefined || ui.pick === null) ui.pick = i; else { [ui.line[ui.pick], ui.line[i]] = [ui.line[i], ui.line[ui.pick]]; ui.pick = null; } ctx.rerender(); });
    on(el, '[data-show]', 'click', b => { ui.show = +b.dataset.show; ctx.rerender(); });
    const lk = $('#zoo-lock', el); if (lk) lk.addEventListener('click', () => ctx.send({ type: 'line', line: ui.line, show: ui.show }));
    on(el, '[data-g]', 'click', b => { ui.g = b.dataset.g; ctx.rerender(); });
    on(el, '[data-col]', 'change', s => { ui.cols[+s.dataset.col] = +s.value; });
    const am = $('#zoo-amt', el); if (am) am.addEventListener('input', () => ui.amt = Number(am.value) || 1);
    const bd = $('#zoo-bid', el); if (bd) bd.addEventListener('click', () => ctx.send({ type: 'bid', group: ui.g, amount: ui.amt, cols: ui.cols }));
  },
};

/* ---------- Equation High-Low ---------- */
GameUI['equation-high-low'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, h = v.hand;
    const SC = { gold: '#d4af37', silver: '#c9ccd4', bronze: '#cd7f32', black: '#444' };
    const card = (c, extra = '') => c ? `<span class="pcard num ${extra}" style="border-color:${SC[c.su]};box-shadow:0 0 0 2px ${SC[c.su]} inset">${c.v}</span>` : '<span class="pcard back num"></span>';
    const myTurn = h && h.toAct === me && ['bet1', 'bet2', 'declare'].includes(v.phase);
    let html = statusBar(v.over ? 'Game over' : v.phase === 'between' ? 'Next hand…' : v.phase === 'formula' ? 'Build your formula.' : v.phase === 'swap' ? (h.swapNeed[0] === me ? 'You drew ×: give up + or −.' : 'A player is swapping an operator…') : myTurn ? (v.phase === 'declare' ? 'Declare HIGH, LOW or SWING.' : 'Your bet.') : `${ctx.name(h && h.toAct)} to act…`, v.deadline, `<span class="tag">Hand ${v.handNo}</span>`, !myTurn);
    html += `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `<b>${v.chips[i]}</b>${v.out[i] ? ' <span class="tag">out</span>' : ''}${h && h.dealt[i] && h.folded[i] ? ' <span class="tag">fold</span>' : ''}${h && h.decl[i] ? ` <span class="tag gold">${h.decl[i]}</span>` : ''}`, h && h.toAct === i ? 'turn' : '')).join('')}</div>`;
    if (h) {
      html += `<div class="center" style="margin-bottom:10px"><div class="col" style="align-items:center"><div class="muted small">POT</div><div class="big-num">${h.pot}</div></div></div>`;
      html += `<div class="subgrid">${ctx.players.map((p, i) => !h.dealt[i] ? '' : `<div class="box"><h4>${esc(p.name)} · ops ${h.ops[i].join(' ')}${h.roots[i] ? ' · √×' + h.roots[i] : ''}</h4><div class="cards">${i === me ? card(v.myDown, 'sel') : card(null)}${h.up[i].map(c => card(c)).join('')}</div></div>`).join('')}</div>`;
    }
    if (v.phase === 'swap' && h.swapNeed[0] === me) html += `<div class="row" style="margin-top:10px">${['+', '-', '×'].filter(o => h.ops[me].includes(o)).map(o => `<button class="btn gold" data-give="${o}">Give up ${o}</button>`).join('')}</div>`;
    if (v.phase === 'formula' && me >= 0 && h.dealt[me] && !h.folded[me] && !h.formulaDone[me]) {
      const cards = [v.myDown, ...h.up[me]];
      ui.order = ui.order && ui.order.length === cards.length ? ui.order : cards.map((_, i) => i); ui.ops = ui.ops && ui.ops.length === 3 ? ui.ops : [...h.ops[me]]; ui.roots = ui.roots || [];
      html += `<div class="box" style="margin-top:12px"><h4>Your formula — tap a number to move it left, tap an operator to cycle it, tap √ to attach</h4><div class="row" style="gap:6px;font-size:22px">${ui.order.map((k, i) => `<button class="btn" data-num="${i}">${ui.roots.includes(i) ? '√' : ''}${cards[k].v}</button>${i < 3 ? `<button class="btn ghost" data-op="${i}">${ui.ops[i]}</button>` : ''}`).join('')}</div>
        ${h.roots[me] ? `<div class="row" style="margin-top:6px">√ on: ${[0, 1, 2, 3].map(i => `<button class="btn sm ${ui.roots.includes(i) ? 'on' : ''}" data-root="${i}">#${i + 1}</button>`).join('')}</div>` : ''}<button class="btn gold" id="ehl-f" style="margin-top:8px">Lock formula</button></div>`;
    }
    if (v.myFormula && v.myFormula.text) html += `<div class="box" style="margin-top:10px"><h4>Your formula</h4><b style="font-size:20px">${esc(v.myFormula.text)} = ${+v.myFormula.value.toFixed(3)}</b></div>`;
    if (myTurn && v.phase === 'declare') html += `<div class="row" style="margin-top:10px"><button class="btn gold lg" data-decl="high">HIGH (20)</button><button class="btn gold lg" data-decl="low">LOW (1)</button><button class="btn lg" data-decl="swing">SWING</button></div>`;
    if (myTurn && v.phase !== 'declare') { const toCall = h.bet - h.committed[me]; ui.raise = Math.max(h.bet + 1, Math.min(h.cap, ui.raise || h.bet + 1));
      html += `<div class="box" style="margin-top:10px"><div class="row">${toCall === 0 ? '<button class="btn" data-a="check">Check</button>' : `<button class="btn gold" data-a="call">Call ${toCall}</button>`}${h.bet < h.cap ? `Raise to <input class="input num" id="ehl-r" value="${ui.raise}"><button class="btn gold" data-a="raise">Raise</button>` : ''}<button class="btn ghost" data-a="fold">Fold</button></div></div>`; }
    if (v.last && v.phase === 'between') html += `<div class="box" style="margin-top:12px"><h4>Last hand · pot ${v.last.pot}</h4>${v.last.hands.map(x => `<div class="small"><b>${esc(ctx.name(x.seat))}</b> ${esc(x.formula)} = ${+x.value.toFixed(3)} · ${x.decl}${x.seat === v.last.hiW ? ' <span class="tag gold">HIGH</span>' : ''}${x.seat === v.last.loW ? ' <span class="tag gold">LOW</span>' : ''}</div>`).join('') || esc(v.last.note || '')}</div>`;
    el.innerHTML = html;
    on(el, '[data-give]', 'click', b => ctx.send({ type: 'give', give: b.dataset.give }));
    on(el, '[data-num]', 'click', b => { const i = +b.dataset.num; if (i > 0) { [ui.order[i - 1], ui.order[i]] = [ui.order[i], ui.order[i - 1]]; } else ui.order.push(ui.order.shift()); ctx.rerender(); });
    on(el, '[data-op]', 'click', b => { const i = +b.dataset.op; const j = (i + 1) % 3; [ui.ops[i], ui.ops[j]] = [ui.ops[j], ui.ops[i]]; ctx.rerender(); });
    on(el, '[data-root]', 'click', b => { const i = +b.dataset.root; ui.roots = ui.roots.includes(i) ? ui.roots.filter(x => x !== i) : ui.roots.length < h.roots[me] ? [...ui.roots, i] : ui.roots; ctx.rerender(); });
    const f = $('#ehl-f', el); if (f) f.addEventListener('click', () => ctx.send({ type: 'formula', order: ui.order, ops: ui.ops, roots: ui.roots }));
    on(el, '[data-decl]', 'click', b => ctx.send({ type: 'declare', side: b.dataset.decl }));
    const r = $('#ehl-r', el); if (r) r.addEventListener('input', () => ui.raise = Number(r.value) || 0);
    on(el, '[data-a]', 'click', b => ctx.send(b.dataset.a === 'raise' ? { type: 'raise', to: ui.raise } : { type: b.dataset.a }));
  },
};

/* ---------- Four Player Three in a Row ---------- */
GameUI['four-player-three'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, myTurn = v.phase === 'play' && v.turn === v.myColor && !v.over;
    const C = { red: '#e5484d', yellow: '#f2c14e', green: '#46d39a', blue: '#4ea8de' };
    ui.k = ui.k || 1;
    let grid = `<div style="display:grid;grid-template-columns:repeat(4,86px);gap:6px">${v.board.map((st, i) => `<div data-cell="${i}" style="height:86px;border-radius:8px;background:${ui.from === i ? '#3d2f08' : '#16161b'};border:1px solid #2c2c36;display:flex;flex-direction:column-reverse;align-items:center;justify-content:flex-start;padding:6px;gap:3px;cursor:${myTurn ? 'pointer' : 'default'}">
      ${st.map((c, k) => `<div style="width:${70 - k * 10}px;height:18px;border-radius:9px;background:${C[v.colors[c]]};box-shadow:0 2px 0 rgba(0,0,0,.5)"></div>`).join('')}</div>`).join('')}</div>`;
    el.innerHTML = statusBar(v.over ? 'Game over' : myTurn ? (ui.mode === 'move' ? (ui.from === undefined ? 'Tap one of your top pieces to move.' : 'Tap a neighbouring square.') : `Tap a square to place ${ui.k}.`) : `${v.colors[v.turn].toUpperCase()} is playing…`, v.deadline, `<span class="tag">Round ${v.round}/4</span>`, !myTurn) +
      `<div class="row" style="margin-bottom:12px">${v.colors.map((c, i) => `<span class="chip ${v.turn === i ? 'turn' : ''}"><span class="dot" style="background:${C[c]}"></span>${c}${i === v.myColor ? ' (you)' : ''} · supply ${v.supply[i]}</span>`).join('')}</div>` +
      (v.myColor >= 0 ? `<div class="box" style="margin-bottom:12px"><b>You are ${v.colors[v.myColor].toUpperCase()} this round.</b> ${v.amGuest ? '<span class="tag violet">You are the GUEST — win a round without being caught!</span>' : '<span class="tag">Contestant — stop the guest from winning a round.</span>'}</div>` : '') +
      (myTurn ? `<div class="row" style="margin-bottom:10px">${[1, 2, 3].map(k => `<button class="btn ${ui.mode !== 'move' && ui.k === k ? 'on' : ''}" data-k="${k}">Place ${k}</button>`).join('')}<button class="btn ${ui.mode === 'move' ? 'on' : ''}" id="fw-move">Move a piece</button></div>` : '') +
      `<div class="row" style="align-items:flex-start;gap:20px"><div>${grid}</div><div class="box" style="flex:1;min-width:220px"><h4>Round wins</h4>${v.roundWins.map(r => `<div class="small">Round ${r.round}: ${r.colors.map(c => v.colors[c]).join(' & ')}</div>`).join('') || '<span class="muted small">None yet</span>'}
      ${v.reveal ? `<h4 style="margin-top:10px">Guest: ${esc(ctx.name(v.reveal.guest))}</h4>` : ''}</div></div>`;
    on(el, '[data-k]', 'click', b => { ui.k = +b.dataset.k; ui.mode = 'place'; ui.from = undefined; ctx.rerender(); });
    const mv = $('#fw-move', el); if (mv) mv.addEventListener('click', () => { ui.mode = 'move'; ui.from = undefined; ctx.rerender(); });
    if (myTurn) on(el, '[data-cell]', 'click', b => {
      const i = +b.dataset.cell;
      if (ui.mode === 'move') { if (ui.from === undefined) { ui.from = i; ctx.rerender(); } else { ctx.send({ type: 'move', from: ui.from, to: i }); ui.from = undefined; } }
      else ctx.send({ type: 'place', cell: i, count: ui.k });
    });
  },
};

/* ---------- Cooperative Puzzle ---------- */
GameUI['cooperative-puzzle'] = {
  render(el, v, ctx) {
    const ui = ctx.ui; clearInterval(ui.tm);
    if (ui.k !== v.k) { Object.keys(ui).forEach(k => k !== 'tm' && delete ui[k]); ui.k = v.k; }
    const mine = v.phase === 'play' && (v.n === 1 || v.active % v.n === ctx.seat || ctx.local);
    if (v.phase !== 'play' || !v.outline) { el.innerHTML = statusBar(v.over ? v.result : `Puzzle ${v.k} solved! Next one…`, v.deadline, '', true) + `<div class="box"><h4>Seat credits</h4>${ctx.players.map((p, i) => `<span class="tag">${esc(p.name)}: ${v.credit[i]}</span>`).join(' ')}</div>`; return; }
    ui.pl = {}; Object.entries(v.placed).forEach(([i, cells]) => ui.pl[i] = cells);
    const R = Math.max(...v.outline.map(x => x[0])) + 1, C = Math.max(...v.outline.map(x => x[1])) + 1;
    const board = KIT.poly(ctx, { R, C, outline: v.outline, pieces: v.pieces, flip: true, prefix: 'cp' });
    const seatName = ctx.name(v.active % v.n);
    el.innerHTML = statusBar(v.locked ? 'LOCKED — the table is turning…' : `The table faces seat ${v.active + 1} (${seatName})${mine ? ' — your move!' : ''}`, v.deadline, `<span class="tag">Puzzle ${v.k}/${v.total}</span><span class="tag gold">Seat ${v.active + 1}/10 · <span data-deadline="${v.seatEnd}"></span></span>`, !mine || v.locked) +
      `<div style="${!mine || v.locked ? 'opacity:.55;pointer-events:none' : ''}">${board.html}</div>`;
    board.bind(el, () => {
      const prev = v.placed, now = ui.pl;
      Object.keys(prev).forEach(i => { if (!now[i]) ctx.send({ type: 'lift', p: +i }); });
      Object.entries(now).forEach(([i, cells]) => { if (!prev[i] || JSON.stringify(prev[i]) !== JSON.stringify(cells)) ctx.send({ type: 'place', p: +i, cells }); });
    });
    ui.tm = setTimeout(() => ctx.rerender(), Math.max(200, v.seatEnd - ctx.now() + 50));
  },
};

/* ---------- Fragments of Memory ---------- */
GameUI['fragments-of-memory'] = {
  render(el, v, ctx) {
    const me = ctx.seat;
    const COL = { red: '#e5484d', blue: '#4ea8de', green: '#46d39a', yellow: '#f2c14e', purple: '#9b6dff', white: '#f1ede4' };
    const ITEM = { book: '📕', apple: '🍎', 'teddy bear': '🧸', phone: '📱', cup: '☕', flower: '🌷', glasses: '👓', pillow: '🛏️' };
    let html = statusBar(v.over ? 'Results' : v.phase === 'memo' ? 'Memorise the ward. No notes!' : v.q ? `Question ${v.q.n}/10` : 'Waiting for the others…', v.deadline,
      v.phase === 'memo' && me >= 0 ? `<button class="btn sm" id="fr-ready" ${v.ready[me] ? 'disabled' : ''}>${v.ready[me] ? 'Ready ✓' : "I'm ready"}</button>` : '', v.phase !== 'quiz') +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `<b>${v.right[i]}</b>/10${v.failed[i] ? ' ✗' : v.done[i] ? ' ✓' : ''}`)).join('')}</div>`;
    if (v.ward) {
      const W = v.ward;
      html += `<div class="row" style="gap:20px;align-items:flex-start"><div style="flex:2;min-width:320px"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">${W.beds.map(b => `<div class="box" style="text-align:center;border-top:4px solid ${COL[b.gown]}"><div class="muted small">BED ${b.bed}</div><div style="font-size:34px">${ITEM[b.item]}</div><b>${esc(b.name)}</b><div class="small" style="color:${COL[b.gown]}">${b.gown} gown</div></div>`).join('')}</div></div>
        <div class="col" style="flex:1;min-width:200px"><div class="box" style="text-align:center"><h4>Wall clock</h4><div class="big-num">${esc(W.clock)}</div></div><div class="box"><h4>Notice board</h4>${esc(W.notice)}</div></div></div>`;
    }
    if (v.q) html += `<div class="box"><h4>Question ${v.q.n}</h4><div style="font-size:18px;margin-bottom:12px">${esc(v.q.q)}</div><div class="subgrid">${v.q.o.map(o => `<button class="btn lg" data-ans="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`;
    if (v.answers) html += `<div class="box" style="margin-top:12px"><h4>Answers</h4>${v.answers.map((x, i) => `<div class="small">${i + 1}. ${esc(x.q)} — <b>${esc(x.a)}</b></div>`).join('')}</div>`;
    el.innerHTML = html;
    const r = $('#fr-ready', el); if (r) r.addEventListener('click', () => ctx.send({ type: 'ready' }));
    on(el, '[data-ans]', 'click', b => ctx.send({ type: 'answer', answer: b.dataset.ans }));
  },
};

/* ---------- Word Tower ---------- */
GameUI['word-tower'] = {
  render(el, v, ctx) {
    const ui = ctx.ui; if (ui.r !== v.round) { ui.r = v.round; ui.towers = Array.from({ length: 7 }, () => []); ui.sel = 0; }
    const used = new Set(ui.towers.flat());
    KIT.race(el, v, ctx, {
      title: `Theme: ${v.pub.theme.toUpperCase()} — split the tiles into 7 words.`,
      body(v, ctx, st) {
        if (st.reveal) return `<div class="box"><h4>One solution</h4><div class="row">${v.solution.map(w => `<span class="tag gold" style="font-size:14px">${esc(w)}</span>`).join('')}</div></div>`;
        const tile = (ch, attrs, cls = '') => `<span ${attrs} class="${cls}" style="display:inline-flex;width:36px;height:40px;align-items:center;justify-content:center;border-radius:5px;background:${cls.includes('dim') ? '#1a1a1f' : 'linear-gradient(180deg,#fff4c7,#d4af37)'};color:${cls.includes('dim') ? '#444' : '#1a1405'};font-family:var(--display);font-size:24px;cursor:pointer">${ch.toUpperCase()}</span>`;
        return `<div class="box"><h4>Tiles — tap to add to the selected tower</h4><div class="row" style="gap:5px">${v.pub.tiles.map((ch, i) => tile(ch, used.has(i) ? '' : `data-tile="${i}"`, used.has(i) ? 'dim' : '')).join('')}</div></div>
          <div class="col" style="margin-top:12px;gap:6px">${ui.towers.map((t, k) => `<div class="row" data-tw="${k}" style="padding:6px;border-radius:6px;border:1px solid ${ui.sel === k ? 'var(--gold)' : 'var(--line)'};min-height:52px;cursor:pointer"><span class="muted small" style="width:60px">Tower ${k + 1}</span>${t.map((ti, j) => tile(v.pub.tiles[ti], `data-un="${k}:${j}"`)).join('')}</div>`).join('')}</div>
          ${!st.done ? '<div class="row" style="margin-top:12px"><button class="btn gold" id="wt-go">Check towers</button><button class="btn ghost" id="wt-clr">Clear all</button></div>' : ''}`;
      },
      bind(el, v, ctx, st) {
        if (st.done || v.phase !== 'play') return;
        on(el, '[data-tile]', 'click', b => { ui.towers[ui.sel].push(+b.dataset.tile); ctx.rerender(); });
        on(el, '[data-tw]', 'click', b => { ui.sel = +b.dataset.tw; ctx.rerender(); });
        on(el, '[data-un]', 'click', (b, e) => { e.stopPropagation(); const [k, j] = b.dataset.un.split(':').map(Number); ui.towers[k].splice(j, 1); ctx.rerender(); });
        const g = $('#wt-go', el); if (g) g.addEventListener('click', () => ctx.send({ type: 'answer', answer: ui.towers.map(t => t.map(i => v.pub.tiles[i]).join('')) }));
        const c = $('#wt-clr', el); if (c) c.addEventListener('click', () => { ui.towers = Array.from({ length: 7 }, () => []); ctx.rerender(); });
      },
    });
  },
};

/* ---------- Scale Game ---------- */
GameUI['scale-game'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, M = v.minerals, me = v.me;
    const COL = ['#f2a33a', '#46d39a', '#555', '#bfe6ff', '#e5484d'];
    const cube = m => `<span style="display:inline-block;width:18px;height:18px;border-radius:3px;background:${COL[m]};margin:1px" title="${M[m]}"></span>`;
    const scaleSVG = (sc, tip, label, name) => { const ang = tip === 'left' ? -8 : tip === 'right' ? 8 : 0; return `<div class="box" style="text-align:center;flex:1;min-width:240px"><h4>${label} · ${tip ? tip.toUpperCase() : 'not weighed yet'}</h4>
      <div style="transform:rotate(${ang}deg);transition:transform .5s;display:flex;justify-content:space-between;border-bottom:4px solid var(--gold);padding-bottom:4px;min-height:60px">${[0, 1].map(s => `<div data-pan="${name}:${s}" style="width:45%;min-height:56px;border:1px dashed #444;border-radius:6px;padding:4px;cursor:pointer">${sc[s].map(cube).join('')}</div>`).join('')}</div><div style="width:4px;height:30px;background:var(--gold);margin:0 auto"></div></div>`; };
    if (!me) { el.innerHTML = '<div class="muted">Watching.</div>'; return; }
    ui.m = ui.m ?? 0; ui.w = ui.w || ['', '', '', '', ''];
    let html = statusBar(v.over ? v.result : me.done ? (me.solved ? 'Solved! Waiting for the others…' : 'Out of cubes.') : `Seat ${me.seat + 1}/7: place at least two cubes, then end the turn.`, null, `<span class="tag gold">Cubes ${me.cubes} · wrong ${me.wrong}</span>`, me.done);
    html += `<div class="box" style="margin-bottom:12px"><h4>Clue</h4><b>${M[v.clue.m]}</b> weighs <b>${v.clue.w}</b> and is rank <b>${v.clue.rank}</b> of 5 (1 = lightest).</div>`;
    if (!me.done) html += `<div class="box" style="margin-bottom:12px"><h4>Seat ${me.seat + 1} cubes — pick a mineral, then tap a pan</h4><div class="row">${M.map((n, i) => `<button class="btn ${ui.m === i ? 'on' : ''}" data-m="${i}" ${me.stock[i] ? '' : 'disabled'}>${cube(i)} ${n} ×${me.stock[i]}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px"><button class="btn gold" id="sg-end" ${me.pending >= 2 ? '' : 'disabled'}>End turn (${me.pending} placed)</button><button class="btn ghost" id="sg-undo" ${me.pending ? '' : 'disabled'}>Undo</button></div></div>`;
    html += `<div class="row" style="gap:14px">${scaleSVG(me.main, me.mainTip, 'Main scale', 'main')}${scaleSVG(me.test, me.testTip, 'Test scale', 'test')}</div>`;
    if (!me.done && me.mainTip === 'level' && !me.pending) html += `<div class="box" style="margin-top:12px"><h4>The main scale is level — name all five weights</h4><div class="row">${M.map((n, i) => `${cube(i)}<input class="input num" id="sgw${i}" data-w="${i}" value="${esc(ui.w[i])}" style="width:56px">`).join(' ')}<button class="btn gold" id="sg-name">Name weights</button></div></div>`;
    html += `<div class="box" style="margin-top:12px"><h4>History</h4><div class="small">${me.history.map(h => h.wrong ? `Seat ${h.seat}: wrong guess (+3)` : `Seat ${h.seat}: main ${h.main}${h.test ? ', test ' + h.test : ''}`).join('<br>') || '—'}</div></div>`;
    if (v.weights) html += `<div class="box" style="margin-top:12px"><h4>Weights</h4>${M.map((n, i) => `${cube(i)} ${n}: <b>${v.weights[i]}</b>`).join(' · ')}</div>`;
    el.innerHTML = html;
    on(el, '[data-m]', 'click', b => { ui.m = +b.dataset.m; ctx.rerender(); });
    if (!me.done) on(el, '[data-pan]', 'click', b => { const [sc, side] = b.dataset.pan.split(':'); ctx.send({ type: 'add', m: ui.m, scale: sc, side: +side }); });
    const e = $('#sg-end', el); if (e) e.addEventListener('click', () => ctx.send({ type: 'end' }));
    const u = $('#sg-undo', el); if (u) u.addEventListener('click', () => ctx.send({ type: 'undo' }));
    on(el, '[data-w]', 'input', i => ui.w[+i.dataset.w] = i.value);
    const n = $('#sg-name', el); if (n) n.addEventListener('click', () => ctx.send({ type: 'name', weights: ui.w.map(Number) }));
  },
};

/* ---------- Laying Grass ---------- */
GameUI['laying-grass'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, myTurn = v.cur === me && !v.over;
    ui.rot = ui.rot || 0; ui.flip = ui.flip || false; ui.take = ui.take || 0;
    const tile = v.next[ui.take] || v.next[0];
    const shape = () => { let c = tile || [[0, 0]]; if (ui.flip) c = c.map(([r, q]) => [r, -q]); for (let k = 0; k < ui.rot; k++) c = c.map(([r, q]) => [q, -r]); const mr = Math.min(...c.map(x => x[0])), mq = Math.min(...c.map(x => x[1])); return c.map(([r, q]) => [r - mr, q - mq]); };
    const S = Math.max(18, Math.floor(560 / v.N));
    const SP = { coupon: '🎟', piece: '◆', stone: '🪨' };
    let svg = `<svg class="board" viewBox="0 0 ${v.N * S} ${v.N * S}" width="${v.N * S}"><rect width="${v.N * S}" height="${v.N * S}" fill="#0f2414"/>`;
    for (let r = 0; r < v.N; r++) for (let c = 0; c < v.N; c++) {
      const o = v.grid[r][c], k = r + ',' + c;
      svg += `<rect x="${c * S}" y="${r * S}" width="${S - 1}" height="${S - 1}" fill="${o >= 0 ? seatColor(o) : '#16301b'}" ${myTurn && o < 0 ? `class="hl" data-cell="${r},${c}"` : ''}/>`;
      if (v.special[k]) svg += `<text x="${c * S + S / 2}" y="${r * S + S * .72}" text-anchor="middle" font-size="${S * .6}" pointer-events="none">${SP[v.special[k]]}</text>`;
      if (v.stones.includes(k)) svg += `<circle cx="${c * S + S / 2}" cy="${r * S + S / 2}" r="${S * .35}" fill="#777" pointer-events="none"/>`;
    }
    svg += '</svg>';
    const mini = (cells, s = 12) => cells ? `<svg width="${(Math.max(...cells.map(x => x[1])) + 1) * s}" height="${(Math.max(...cells.map(x => x[0])) + 1) * s}">${cells.map(([r, c]) => `<rect x="${c * s}" y="${r * s}" width="${s - 1}" height="${s - 1}" fill="#d4af37"/>`).join('')}</svg>` : '';
    const queue = `<div class="row">${v.next.map((t, i) => `<div class="box" style="padding:6px;cursor:${myTurn && v.phase === 'tile' && i <= 5 ? 'pointer' : 'default'};${ui.take === i ? 'border-color:var(--gold)' : ''}" data-take="${i}">${mini(t)}${i ? `<div class="small muted">${i ? 'coupon' : ''}</div>` : '<div class="small">next</div>'}</div>`).join('')}</div>`;
    el.innerHTML = statusBar(v.over ? 'Game over' : v.phase === 'base' ? (myTurn ? 'Place your base (not touching another base).' : `${ctx.name(v.cur)} places a base…`) : myTurn ? 'Lay your tile touching your territory.' : `${ctx.name(v.cur)} is laying a tile…`, v.deadline, `<span class="tag">Round ${v.round}/9</span>`, !myTurn) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `${v.pieces[i]}◆ · ${v.coupons[i]}🎟`, v.cur === i ? 'turn' : '')).join('')}</div>` +
      (v.phase === 'tile' ? `<div class="box" style="margin-bottom:10px"><h4>Tile queue</h4>${queue}${myTurn ? `<div class="row" style="margin-top:8px"><span class="muted small">Placing:</span>${mini(shape(), 16)}<button class="btn sm" id="lg-r">⟳ Rotate</button><button class="btn sm" id="lg-f">⇋ Flip</button><button class="btn sm ghost" id="lg-buy">Buy coupon (1◆)</button><button class="btn sm ghost" id="lg-d">Discard</button></div>` : ''}</div>` : '') +
      `<div class="boardwrap">${svg}</div>` + (v.final ? `<div class="box" style="margin-top:12px"><h4>Final</h4>${ctx.players.map((p, i) => `<div class="small">${esc(p.name)}: largest square ${v.final.sq[i]}×${v.final.sq[i]} · ${v.final.pieces[i]} pieces</div>`).join('')}</div>` : '');
    on(el, '[data-take]', 'click', b => { if (!myTurn) return; ui.take = +b.dataset.take; ctx.rerender(); });
    const r = $('#lg-r', el); if (r) r.addEventListener('click', () => { ui.rot = (ui.rot + 1) % 4; ctx.rerender(); });
    const f = $('#lg-f', el); if (f) f.addEventListener('click', () => { ui.flip = !ui.flip; ctx.rerender(); });
    const bu = $('#lg-buy', el); if (bu) bu.addEventListener('click', () => ctx.send({ type: 'buy' }));
    const d = $('#lg-d', el); if (d) d.addEventListener('click', () => ctx.send({ type: 'discard' }));
    on(el, '[data-cell]', 'click', b => {
      const [r0, c0] = b.dataset.cell.split(',').map(Number);
      if (v.phase === 'base') return ctx.send({ type: 'base', r: r0, c: c0 });
      ctx.send({ type: 'tile', coupon: ui.take || 0, cells: shape().map(([a, q]) => [a + r0, q + c0]) }); ui.take = 0;
    });
  },
};

/* ---------- Montage ---------- */
function faceSVG(f, size = 220) {
  const [shape, hair, brows, eyes, nose, mouth, extra] = f;
  const skin = ['#f1c27d', '#e0ac69', '#c68642', '#8d5524'][shape % 4];
  const head = [`<ellipse cx="100" cy="110" rx="62" ry="78" fill="${skin}"/>`, `<rect x="40" y="35" width="120" height="150" rx="40" fill="${skin}"/>`, `<circle cx="100" cy="110" r="72" fill="${skin}"/>`, `<path d="M40 70 Q100 10 160 70 L150 160 Q100 200 50 160 Z" fill="${skin}"/>`][shape];
  const hairs = [`<path d="M38 80 Q100 0 162 80 Q150 40 100 35 Q50 40 38 80Z" fill="#2b1b0e"/>`, `<path d="M35 90 Q100 -10 165 90 L160 60 Q100 10 40 60Z" fill="#e6c35c"/>`, `<rect x="45" y="30" width="110" height="28" rx="14" fill="#5a2d0c"/>`, `<path d="M40 70 Q60 20 100 25 Q140 20 160 70 Q130 45 100 50 Q70 45 40 70Z" fill="#9b2c2c"/><circle cx="100" cy="28" r="14" fill="#9b2c2c"/>`, ''][hair];
  const browY = 85;
  const browsS = [`<path d="M65 ${browY} L90 ${browY - 4}M110 ${browY - 4} L135 ${browY}" stroke="#222" stroke-width="5"/>`, `<path d="M65 ${browY - 4} L90 ${browY}M110 ${browY} L135 ${browY - 4}" stroke="#222" stroke-width="5"/>`, `<path d="M62 ${browY} Q77 ${browY - 10} 92 ${browY}M108 ${browY} Q123 ${browY - 10} 138 ${browY}" stroke="#222" stroke-width="4" fill="none"/>`, `<path d="M65 ${browY - 2} L92 ${browY - 2}M108 ${browY - 2} L135 ${browY - 2}" stroke="#222" stroke-width="7"/>`][brows];
  const eyesS = [`<circle cx="78" cy="102" r="6" fill="#111"/><circle cx="122" cy="102" r="6" fill="#111"/>`, `<ellipse cx="78" cy="102" rx="11" ry="7" fill="#fff"/><circle cx="78" cy="102" r="4" fill="#111"/><ellipse cx="122" cy="102" rx="11" ry="7" fill="#fff"/><circle cx="122" cy="102" r="4" fill="#111"/>`, `<path d="M68 102 Q78 94 88 102M112 102 Q122 94 132 102" stroke="#111" stroke-width="4" fill="none"/>`, `<rect x="66" y="98" width="24" height="8" rx="4" fill="#111"/><rect x="110" y="98" width="24" height="8" rx="4" fill="#111"/>`, `<circle cx="78" cy="102" r="9" fill="#3a7bd5"/><circle cx="122" cy="102" r="9" fill="#3a7bd5"/>`][eyes];
  const noseS = [`<path d="M100 108 L94 132 L106 132" stroke="#8a5a3c" stroke-width="3" fill="none"/>`, `<circle cx="100" cy="128" r="7" fill="#d98c6a"/>`, `<path d="M100 108 Q112 128 98 134" stroke="#8a5a3c" stroke-width="3" fill="none"/>`, `<ellipse cx="100" cy="126" rx="10" ry="6" fill="#b36b4f"/>`][nose];
  const mouthS = [`<path d="M80 152 Q100 168 120 152" stroke="#7a1f1f" stroke-width="4" fill="none"/>`, `<path d="M82 156 L118 156" stroke="#7a1f1f" stroke-width="4"/>`, `<ellipse cx="100" cy="156" rx="12" ry="8" fill="#7a1f1f"/>`, `<path d="M80 160 Q100 146 120 160" stroke="#7a1f1f" stroke-width="4" fill="none"/>`][mouth];
  const extraS = ['', `<path d="M64 102 h28 M108 102 h28 M92 102 h16" stroke="#222" stroke-width="3" fill="none"/><circle cx="78" cy="102" r="14" stroke="#222" stroke-width="3" fill="none"/><circle cx="122" cy="102" r="14" stroke="#222" stroke-width="3" fill="none"/>`, `<path d="M78 140 Q100 150 122 140 L120 150 Q100 158 80 150Z" fill="#3b2412"/>`, `<circle cx="140" cy="130" r="4" fill="#5a3a22"/>`][extra];
  return `<svg width="${size}" height="${size}" viewBox="0 0 200 200">${head}${hairs}${browsS}${eyesS}${noseS}${mouthS}${extraS}</svg>`;
}
GameUI['montage'] = {
  render(el, v, ctx) {
    const me = ctx.seat;
    const buzzBtn = ctx.local ? `<div class="row" style="justify-content:center;gap:12px">${ctx.players.map((p, i) => `<button class="buzzer" data-bz="${i}" style="width:110px;height:110px;font-size:18px">${esc(p.name)}</button>`).join('')}</div>`
      : me >= 0 ? `<button class="buzzer" id="mt-bz" ${v.phase === 'stream' ? '' : 'disabled'}>BUZZ</button>` : '';
    el.innerHTML = statusBar(v.over ? 'Game over' : v.phase === 'stream' ? `Face ${v.idx + 1} — buzz if you've seen it before this round.` : (v.winner !== null && v.winner !== undefined ? `${ctx.name(v.winner)} spotted the repeat!` : 'The repeat got away.'), v.deadline, `<span class="tag">Round ${v.round}/${v.rounds}</span>`, v.phase !== 'stream') +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `<b>${v.wins[i]}</b> wins · ${v.pen[i]} pen.`)).join('')}</div>` +
      `<div class="row" style="justify-content:center;gap:40px;align-items:center"><div class="box" style="padding:20px;background:#f3efe8">${v.face ? faceSVG(v.face, 260) : v.reveal ? faceSVG(v.reveal.repeat, 260) : '<div style="width:260px;height:260px"></div>'}</div>${buzzBtn}</div>` +
      (v.reveal && !v.face ? '<div class="center muted small" style="margin-top:8px">This was the repeated face.</div>' : '');
    const b = $('#mt-bz', el); if (b) b.addEventListener('click', () => ctx.send({ type: 'buzz' }));
    on(el, '[data-bz]', 'click', b2 => ctx.sendAs(+b2.dataset.bz, { type: 'buzz' }));
  },
};
