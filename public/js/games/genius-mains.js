/* The Genius — main matches: screens and rules */
(() => {
const won = x => '₩' + Number(x || 0).toLocaleString('en-US');
const doneRow = (ctx, v, label = 'submitted') => `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, v.done && v.done[i] ? `<span class="tag gold">${label}</span>` : '<span class="muted small">thinking…</span>')).join('')}</div>`;
const histBox = (title, rows) => rows ? `<div class="box" style="margin-top:12px"><h4>${title}</h4><div style="overflow-x:auto">${rows}</div></div>` : '';
const pill = (txt, on, attrs) => `<button class="btn ${on ? 'on' : ''}" ${attrs}>${txt}</button>`;

/* ---------- Minus Auction ---------- */
GameUI['minus-auction'] = {
  render(el, v, ctx) {
    const me = ctx.seat, mine = v.phase === 'bid' && v.turn === me && !v.over;
    let html = statusBar(v.over ? 'Game over' : mine ? `Take ${v.cube}${v.pot ? ` + ${v.pot} chip${v.pot > 1 ? 's' : ''}` : ''}, or pay a chip to pass?` : `${esc(ctx.name(v.turn))} is deciding…`, v.deadline, `<span class="tag">${v.left} cubes left${v.hiddenCount ? ' · 2 hidden' : ''}</span>`, !mine);
    html += `<div class="row" style="justify-content:center;gap:30px;margin:12px 0"><div class="col" style="align-items:center"><div class="muted small">CUBE</div><div class="big-num" style="color:#e5484d">${v.over ? '—' : v.cube}</div></div><div class="col" style="align-items:center"><div class="muted small">POT</div><div class="big-num">${v.pot}</div></div></div>`;
    if (mine) html += `<div class="row" style="justify-content:center"><button class="btn red lg" id="ma-take">Take ${v.cube}</button><button class="btn lg" id="ma-pass" ${v.chips[me] ? '' : 'disabled'}>Pass (pay 1 chip)</button></div>`;
    html += `<div class="box" style="margin-top:12px"><h4>Players · score = runs + chips (closest to zero wins)</h4>${ctx.players.map((p, i) => `<div class="row" style="gap:6px;margin:6px 0;flex-wrap:wrap">${nameChip(ctx, i, `<b>${v.chips[i]}</b> chips · score <b>${v.scores[i]}</b>`, i === v.turn ? 'turn' : '')}${[...v.cubes[i]].sort((a, b) => b - a).map(c => `<span class="tag">${c}</span>`).join('')}</div>`).join('')}</div>`;
    if (v.hidden) html += `<div class="muted small" style="margin-top:8px">Hidden cubes were ${v.hidden.join(' and ')}.</div>`;
    el.innerHTML = html;
    const t = $('#ma-take', el); if (t) t.addEventListener('click', () => ctx.send({ type: 'take' }));
    const p = $('#ma-pass', el); if (p) p.addEventListener('click', () => ctx.send({ type: 'pass' }));
  },
};

/* ---------- Abundance and Famine ---------- */
GameUI['abundance-famine'] = {
  render(el, v, ctx) {
    const me = ctx.seat, can = v.phase === 'choose' && me >= 0 && !v.done[me] && !v.over;
    let html = statusBar(v.over ? 'Game over' : can ? 'Where do you travel this round?' : 'Waiting for the other travellers…', v.deadline, `<span class="tag">Round ${v.round}/${v.rounds}</span>`, !can);
    html += scoreChips(ctx, v.bread, { label: 'bread' });
    if (can) {
      const t = v.myTickets;
      html += `<div class="row" style="justify-content:center;gap:16px;margin:14px 0">
        <button class="btn red lg" data-land="A" ${t.A ? '' : 'disabled'} style="flex-direction:column;padding:18px 26px">🌾 ABUNDANCE<span class="small">${v.yieldA} bread to share · ${t.A} ticket${t.A === 1 ? '' : 's'}</span></button>
        <button class="btn lg" data-land="F" ${t.F ? '' : 'disabled'} style="flex-direction:column;padding:18px 26px">🏜 FAMINE<span class="small">${v.yieldF} bread to share · ${t.F} ticket${t.F === 1 ? '' : 's'}</span></button></div>`;
    } else if (!v.over) html += doneRow(ctx, v, 'travelled');
    html += histBox('Past rounds', v.history.length ? `<table class="t"><tr><th>#</th><th>Abundance</th><th>Famine</th></tr>${v.history.map(h => `<tr><td>${h.round}</td><td>${h.A} went · ${h.eachA} each</td><td>${h.F} went · ${h.eachF} each</td></tr>`).join('')}</table>` : '');
    el.innerHTML = html;
    on(el, '[data-land]', 'click', b => ctx.send({ land: b.dataset.land }));
  },
};

/* ---------- Investment and Donation ---------- */
GameUI['investment-donation'] = {
  render(el, v, ctx) {
    const me = ctx.seat, ui = ctx.ui, can = v.phase === 'submit' && me >= 0 && !v.done[me] && !v.over;
    let html = statusBar(v.over ? 'Game over' : can ? 'Invest to be the highest UNIQUE investor; donate enough to avoid Miser.' : 'Waiting for everyone…', v.deadline, `<span class="tag">Round ${v.round}/${v.rounds}</span>${v.myMoney !== null ? `<span class="tag gold">You have ${won(v.myMoney * 1000)}</span>` : ''}`, !can);
    html += `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `🏆 <b>${v.top[i]}</b> · 🪙 miser <b>${v.miser[i]}</b>${v.money ? ` · ${won(v.money[i] * 1000)} left` : ''}`)).join('')}</div>`;
    if (can) {
      ui.inv = ui.inv ?? 0; ui.don = ui.don ?? 0;
      html += `<div class="box"><h4>Your envelope (in ₩1,000s)</h4><div class="row"><label>Invest <input class="input num" id="id-inv" type="number" min="0" max="${v.myMoney}" value="${ui.inv}"></label><label>Donate <input class="input num" id="id-don" type="number" min="0" max="${v.myMoney}" value="${ui.don}"></label><button class="btn red" id="id-go">Submit</button></div><div class="muted small" style="margin-top:6px">Ties for the top investment cancel out. The lowest donor (except the Top Investor) gets a Miser badge.</div></div>`;
    } else if (!v.over) html += doneRow(ctx, v);
    html += histBox('Badges by round', v.history.length ? `<table class="t"><tr><th>#</th><th>Top Investor</th><th>Miser</th></tr>${v.history.map(h => `<tr><td>${h.round}</td><td>${h.top >= 0 ? esc(ctx.name(h.top)) : '—'}</td><td>${h.misers.map(i => esc(ctx.name(i))).join(', ')}</td></tr>`).join('')}</table>` : '');
    el.innerHTML = html;
    const go = $('#id-go', el);
    if (go) {
      $('#id-inv', el).addEventListener('input', e => ui.inv = e.target.value); $('#id-don', el).addEventListener('input', e => ui.don = e.target.value);
      go.addEventListener('click', () => { ctx.send({ invest: Number(ui.inv) || 0, donate: Number(ui.don) || 0 }); ui.inv = 0; ui.don = 0; });
    }
  },
};

/* ---------- Kong's Dilemma ---------- */
GameUI['kongs-dilemma'] = {
  render(el, v, ctx) {
    const me = ctx.seat, ui = ctx.ui, can = v.phase === 'jar' && me >= 0 && !v.done[me] && !v.over;
    const TN = ['Red', 'White'], TC = ['#e5484d', '#f1ede4'];
    let html = statusBar(v.over ? 'Game over' : can ? `How many beans go in ${TN[v.team[me]]}'s jar?` : 'The booths are busy…', v.deadline, `<span class="tag">Round ${v.round} · Red ${v.wins[0]} – ${v.wins[1]} White</span>${v.myBeans !== null ? `<span class="tag gold">${v.myBeans} beans left</span>` : ''}`, !can);
    html += `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `<span style="color:${TC[v.team[i]]}">${TN[v.team[i]]}</span>${v.beans ? ` · ${v.beans[i]} left` : ''}`)).join('')}</div>`;
    if (can) { ui.b = Math.min(ui.b ?? 1, v.myBeans); html += `<div class="box"><h4>Your beans</h4><div class="row"><button class="btn" id="kg-m">−</button><span class="big-num" style="min-width:60px;text-align:center">${ui.b}</span><button class="btn" id="kg-p">+</button><button class="btn red" id="kg-go">Drop ${ui.b} in the jar</button></div><div class="muted small" style="margin-top:6px">Only the losing team's total is announced. Beans you keep are what count at the end.</div></div>`; }
    else if (!v.over) html += doneRow(ctx, v, 'in booth');
    html += histBox('Rounds', v.history.length ? `<table class="t"><tr><th>#</th><th>Winner</th><th>Loser's total</th></tr>${v.history.map(h => `<tr><td>${h.round}</td><td>${h.w === null ? 'Tie' : TN[h.w]}</td><td>${h.loserTotal}</td></tr>`).join('')}</table>` : '');
    el.innerHTML = html;
    const q = id => $('#' + id, el);
    if (q('kg-go')) { q('kg-m').addEventListener('click', () => { ui.b = Math.max(0, ui.b - 1); ctx.rerender(); }); q('kg-p').addEventListener('click', () => { ui.b = Math.min(v.myBeans, ui.b + 1); ctx.rerender(); }); q('kg-go').addEventListener('click', () => ctx.send({ beans: ui.b })); }
  },
};

/* ---------- Garnet Thief ---------- */
const RL = { mafia: '🕴 Mafia', cartel: '💼 Cartel', police: '🚓 Police', beggar: '🥫 Beggar' };
GameUI['garnet-thief'] = {
  render(el, v, ctx) {
    const me = ctx.seat;
    const commit = v.phase === 'commit' && me >= 0 && !v.done[me] && !v.over, claim = v.phase === 'claim' && v.order[v.ci] === me && !v.over;
    let msg = v.over ? 'Game over' : commit ? 'Secretly commit to a role.' : claim ? `Announce your claim (you committed to ${RL[v.myRole]}).` : v.phase === 'claim' ? `${esc(ctx.name(v.order[v.ci]))} is claiming…` : 'Everyone is committing…';
    let html = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}/${v.rounds} · pot 4</span>`, !(commit || claim)) + scoreChips(ctx, v.garnets, { label: 'garnets' });
    if (commit || claim) html += `<div class="row" style="justify-content:center;margin:12px 0">${Object.keys(RL).map(r => `<button class="btn ${claim && r === v.myRole ? 'gold' : ''} lg" data-role="${r}">${RL[r]}</button>`).join('')}</div>`;
    if (v.phase === 'claim') html += `<div class="box"><h4>Claims so far</h4><div class="row" style="flex-wrap:wrap">${v.order.map((i, k) => nameChip(ctx, i, v.claims[i] ? `<b>${RL[v.claims[i]]}</b>` : k === v.ci ? '<span class="tag gold">now</span>' : '…')).join('')}</div></div>`;
    else if (!v.over && v.phase === 'commit') html += doneRow(ctx, v, 'committed');
    const h = v.history[v.history.length - 1];
    if (h) html += histBox(`Round ${h.round}: ${h.win.toUpperCase()} took the pot`, `<table class="t"><tr><th>Player</th><th>Claimed</th><th>Truth</th></tr>${ctx.players.map((p, i) => `<tr><td>${esc(ctx.name(i))}</td><td>${RL[h.claims[i]]}</td><td>${h.claims[i] === h.truth[i] ? '✓' : RL[h.truth[i]] + (h.liars.includes(i) ? ' (−1)' : '')}</td></tr>`).join('')}</table>`);
    el.innerHTML = html;
    on(el, '[data-role]', 'click', b => ctx.send({ role: b.dataset.role }));
  },
};

/* ---------- Fruit Stand & Fish Shop ---------- */
const GOOD_ICON = { apple: '🍎', grape: '🍇', melon: '🍈', tangerine: '🍊', strawberry: '🍓', watermelon: '🍉', hairtail: '🐟', mackerel: '🐠', squid: '🦑' };
function stallUI(el, v, ctx) {
  const me = ctx.seat, ui = ctx.ui, can = v.phase === 'price' && me >= 0 && !v.done[me] && !v.over;
  if (ui.r !== v.round) { ui.r = v.round; ui.prices = {}; ui.sell = []; ui.power = null; }
  const G = v.goods, gname = k => `${GOOD_ICON[G[k]]} ${G[k]}`;
  let html = statusBar(v.over ? 'Game over' : can ? 'Set your prices (₩1,000 – ₩5,000). The lowest price takes the whole market.' : 'Waiting for the other sellers…', v.deadline,
    `<span class="tag">Round ${v.round}/${v.rounds}</span>${v.myMoney !== null ? `<span class="tag gold">You: ${won(v.myMoney)}</span>` : ''}${v.fish && v.myTickets !== null ? `<span class="tag">${v.myTickets} tickets</span>` : ''}`, !can);
  if (v.money) html += `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `<b>${won(v.money[i])}</b>`)).join('')}</div>`;
  if (can) {
    const mine = v.fish ? ui.sell : v.myRights;
    let rows = '';
    if (v.fish) rows += `<div class="row" style="margin-bottom:8px"><span class="muted small">Sell today (1 ticket each):</span>${G.map((g, k) => pill(gname(k), ui.sell.includes(k), `data-sell="${k}"`)).join('')}</div>`;
    rows += mine.map(k => `<div style="margin:8px 0"><b>${gname(k)}</b><div class="row" style="gap:6px;flex-wrap:nowrap;margin-top:4px">${[1, 2, 3, 4, 5].map(p => `<button class="btn sm ${ui.prices[k] === p ? 'on' : ''}" style="flex:1;justify-content:center;padding:8px 0" data-pr="${k}:${p}">₩${p}k</button>`).join('')}</div></div>`).join('') || '<div class="muted small">Not selling anything this round.</div>';
    const powers = v.powerUsed ? '<span class="muted small">Power already used.</span>' : (v.fish ? ['secret', 'check'] : ['secret', 'change']).map(t => pill({ secret: '🙈 Secret', check: '🔍 Check', change: '🔁 Change' }[t], ui.power && ui.power.type === t, `data-pow="${t}"`)).join('');
    let powExtra = '';
    if (ui.power && ui.power.type === 'secret') powExtra = `<div class="row" style="margin-top:6px"><span class="small">Hide:</span>${G.map((g, k) => pill(gname(k), ui.power.good === k, `data-pg="${k}"`)).join('')}</div>`;
    if (ui.power && ui.power.type === 'change') powExtra = `<div class="row" style="margin-top:6px"><span class="small">Give up</span>${v.myRights.map(k => pill(gname(k), ui.power.from === k, `data-pf="${k}"`)).join('')}<span class="small">for</span>${G.map((g, k) => v.myRights.includes(k) ? '' : pill(gname(k), ui.power.to === k, `data-pt="${k}"`)).join('')}</div>`;
    html += `<div class="box"><h4>Your stall</h4>${rows}<div class="hr"></div><div class="row"><b>One-time power</b>${powers}</div>${powExtra}<div class="row" style="margin-top:10px"><button class="btn red" id="st-go">Submit prices</button></div></div>`;
  } else if (!v.over) html += doneRow(ctx, v);
  if (v.checked !== null && v.checked !== undefined) html += `<div class="status idle"><span class="msg">🔍 Check: your total is ${won(v.checked)}.</span></div>`;
  html += histBox('Market results', v.history.length ? `<table class="t"><tr><th>#</th>${G.map(g => `<th>${GOOD_ICON[g]}</th>`).join('')}</tr>${v.history.map(h => `<tr><td>${h.round}</td>${h.goods.map(g => `<td class="small">${g.secret ? '🙈 hidden' : !g.sellers ? '—' : `₩${g.price},000 × ${g.sellers}<br>${g.winners.map(i => esc(ctx.name(i))).join(', ')}`}</td>`).join('')}</tr>`).join('')}</table>` : '');
  el.innerHTML = html;
  on(el, '[data-sell]', 'click', b => { const k = +b.dataset.sell; ui.sell = ui.sell.includes(k) ? ui.sell.filter(x => x !== k) : ui.sell.length < v.myTickets ? [...ui.sell, k] : ui.sell; ctx.rerender(); });
  on(el, '[data-pr]', 'click', b => { const [k, p] = b.dataset.pr.split(':').map(Number); ui.prices[k] = p; ctx.rerender(); });
  on(el, '[data-pow]', 'click', b => { ui.power = ui.power && ui.power.type === b.dataset.pow ? null : { type: b.dataset.pow }; ctx.rerender(); });
  on(el, '[data-pg]', 'click', b => { ui.power.good = +b.dataset.pg; ctx.rerender(); });
  on(el, '[data-pf]', 'click', b => { ui.power.from = +b.dataset.pf; ctx.rerender(); });
  on(el, '[data-pt]', 'click', b => { ui.power.to = +b.dataset.pt; ctx.rerender(); });
  const go = $('#st-go', el);
  if (go) go.addEventListener('click', () => {
    let sells = v.fish ? ui.sell : [...v.myRights];
    if (ui.power && ui.power.type === 'change') { if (ui.power.from === undefined || ui.power.to === undefined) return toast('Choose which fruit to give up and which to take'); sells = sells.map(x => x === ui.power.from ? ui.power.to : x); }
    if (ui.power && ui.power.type === 'secret' && ui.power.good === undefined) return toast('Choose what to hide');
    if (sells.some(k => !ui.prices[k])) return toast('Set a price for everything you sell');
    ctx.send({ sell: v.fish ? ui.sell : undefined, prices: ui.prices, power: ui.power || undefined });
  });
}
GameUI['fruit-stand'] = { render: stallUI };
GameUI['fish-shop'] = { render: stallUI };

/* ---------- King Game ---------- */
const GEST = { thumb: '👍', index: '☝️' };
GameUI['king-game'] = {
  render(el, v, ctx) {
    const me = ctx.seat, ui = ctx.ui;
    const gest = v.phase === 'gesture' && me >= 0 && me !== v.king && !v.done[me] && !v.over;
    const assign = v.phase === 'assign' && me === v.king && !v.over;
    const rebel = v.phase === 'rebel' && me >= 0 && me !== v.king && !v.done[me] && !v.over;
    if (ui.r !== v.round) { ui.r = v.round; ui.B = []; }
    let msg = v.over ? 'Game over' : gest ? 'Thumb or index finger? Be the minority in your zone.' : assign ? 'You are king — split your subjects into zones A and B (at least 2 each).' : rebel ? `You are in zone ${v.zone[me]}. Rebel to switch zones?` : v.phase === 'assign' ? `King ${esc(ctx.name(v.king))} is drawing the zones…` : 'Waiting…';
    let html = statusBar(msg, v.deadline, `<span class="tag">Reign ${v.round}/${ctx.players.length}</span><span class="tag">👑 ${esc(ctx.name(v.king))}</span>`, !(gest || assign || rebel));
    html += `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `<b>${v.pts[i]}</b> pts · 💎${v.garnets[i]}${v.zone && v.zone[i] ? ` · zone ${v.zone[i]}` : ''}`, i === v.king ? 'turn' : '')).join('')}</div>`;
    if (gest) html += `<div class="row" style="justify-content:center">${Object.keys(GEST).map(g => `<button class="btn lg" style="font-size:42px" data-g="${g}">${GEST[g]}</button>`).join('')}</div>`;
    if (v.myGesture && !gest && me !== v.king && !v.over) html += `<div class="muted small center">Your gesture: ${GEST[v.myGesture]}</div>`;
    if (assign) {
      const subs = ctx.players.map((p, i) => i).filter(i => i !== v.king);
      html += `<div class="box"><h4>Tap a player to move them between zones</h4><div class="row" style="align-items:flex-start;gap:20px"><div class="col"><b>Zone A</b>${subs.filter(i => !ui.B.includes(i)).map(i => `<button class="btn" data-z="${i}">${esc(ctx.name(i))} →</button>`).join('')}</div><div class="col"><b>Zone B</b>${subs.filter(i => ui.B.includes(i)).map(i => `<button class="btn" data-z="${i}">← ${esc(ctx.name(i))}</button>`).join('')}</div></div><div class="row" style="margin-top:10px"><button class="btn red" id="kg-assign">Decree zones</button></div></div>`;
    }
    if (rebel) html += `<div class="row" style="justify-content:center"><button class="btn red lg" data-rebel="1" ${v.rebelUsed[me] || v.garnets[me] < v.rebelCost ? 'disabled' : ''}>Rebel (${v.rebelCost} 💎)</button><button class="btn lg" data-rebel="0">Stay</button></div><div class="muted small center">Your gesture: ${GEST[v.myGesture]}. Each player may rebel once; every rebellion raises the price.</div>`;
    const h = v.history[v.history.length - 1];
    if (h) html += histBox(`Reign ${h.round} result`, ['A', 'B'].map(z => `<div class="row" style="margin:4px 0;flex-wrap:wrap"><b>Zone ${z}</b>${h.res[z].ppl.map(i => `<span class="tag ${h.res[z].scorers.includes(i) ? 'gold' : ''}">${esc(ctx.name(i))} ${GEST[h.gest[i]]}</span>`).join('')}</div>`).join(''));
    el.innerHTML = html;
    on(el, '[data-g]', 'click', b => ctx.send({ g: b.dataset.g }));
    on(el, '[data-z]', 'click', b => { const i = +b.dataset.z; ui.B = ui.B.includes(i) ? ui.B.filter(x => x !== i) : [...ui.B, i]; ctx.rerender(); });
    const as = $('#kg-assign', el); if (as) as.addEventListener('click', () => ctx.send({ zoneB: ui.B }));
    on(el, '[data-rebel]', 'click', b => ctx.send({ rebel: b.dataset.rebel === '1' }));
  },
};

/* ---------- Catch the Burglar ---------- */
GameUI['catch-the-burglar'] = {
  render(el, v, ctx) {
    const me = ctx.seat, can = v.phase === 'vote' && me >= 0 && !v.done[me] && !v.over && v.myVote === null;
    let html = statusBar(v.over ? 'Game over' : can ? `Day ${v.round}: vote to banish someone from the ${v.village[me]} village.` : 'The villages are voting…', v.deadline, `<span class="tag">Day ${v.round}/${v.rounds}</span>${v.myGold !== null ? `<span class="tag gold">${v.amThief ? '🦹 You are the BURGLAR · ' : ''}${v.myGold} gold</span>` : ''}`, !can);
    html += `<div class="row" style="align-items:flex-start;gap:16px;flex-wrap:wrap">${['big', 'small'].map(vg => `<div class="box" style="flex:1;min-width:220px"><h4>${vg === 'big' ? '🏘 Big village' : '🏠 Small village'}</h4>${ctx.players.map((p, i) => i).filter(i => v.village[i] === vg).map(i => `<div class="row" style="margin:5px 0">${nameChip(ctx, i, v.over ? `${v.gold[i]} gold${i === v.thief ? ' 🦹' : ''}` : v.done[i] ? '<span class="tag">voted</span>' : '')}${can && i !== me && v.village[i] === v.village[me] ? `<button class="btn sm red" data-t="${i}">Banish</button>` : ''}</div>`).join('')}</div>`).join('')}</div>`;
    html += `<div class="muted small" style="margin-top:6px">Each night the burglar robs 1 gold from everyone in their village. After day ${v.rounds}, the village hiding the burglar loses everything.</div>`;
    html += histBox('Banishments', v.history.length ? v.history.map(h => `<div class="small">Day ${h.round}: ${h.moves.map(m => `${esc(ctx.name(m.who))} → ${m.to}`).join(', ') || 'nobody'}</div>`).join('') : '');
    el.innerHTML = html;
    on(el, '[data-t]', 'click', b => ctx.send({ target: +b.dataset.t }));
  },
};

/* ---------- Horror Race ---------- */
const MON = ['🧛', '🧟‍♂️', '🦊', '🤕', '🧟'];
GameUI['horror-race'] = {
  render(el, v, ctx) {
    const me = ctx.seat, ui = ctx.ui;
    const sup = v.phase === 'support' && me >= 0 && !v.done[me] && !v.over, place = v.phase === 'place' && v.hand && !v.over;
    if (ui.key !== v.round + ':' + v.oi) { ui.key = v.round + ':' + v.oi; ui.z = []; }
    ui.pick = ui.pick || [];
    let msg = v.over ? 'Game over' : sup ? 'Secretly back TWO monsters.' : place ? 'Place your three coins: the monster with the most coins in a zone moves that many spaces.' : v.phase === 'place' ? `${esc(ctx.name(v.order[v.oi]))} is placing coins…` : 'Waiting for everyone to choose…';
    let html = statusBar(msg, v.deadline, `<span class="tag">Race ${v.round}</span>${v.mySupport ? `<span class="tag gold">You back ${v.mySupport.map(m => MON[m]).join(' ')}</span>` : ''}`, !(sup || place));
    html += `<div class="box"><h4>Track (finish at 12)</h4>${v.monsters.map((m, k) => `<div class="row" style="margin:4px 0;gap:6px;flex-wrap:nowrap"><span style="width:110px" class="small">${MON[k]} ${m}</span><div style="flex:1;height:22px;background:#222;border-radius:11px;position:relative"><div style="position:absolute;left:0;top:0;bottom:0;width:${v.pos[k] / 12 * 100}%;background:linear-gradient(90deg,#5a0006,#e50914);border-radius:11px"></div><span style="position:absolute;left:calc(${v.pos[k] / 12 * 100}% - 12px);top:-2px;font-size:18px">${MON[k]}</span></div><b style="width:24px;text-align:right">${v.pos[k]}</b></div>`).join('')}</div>`;
    if (sup) html += `<div class="row" style="justify-content:center;margin:10px 0">${v.monsters.map((m, k) => pill(`${MON[k]} ${m}`, ui.pick.includes(k), `data-pk="${k}"`)).join('')}<button class="btn red" id="hr-sup" ${ui.pick.length === 2 ? '' : 'disabled'}>Back these two</button></div>`;
    if (v.zones && v.phase === 'place') html += `<div class="row" style="gap:10px;flex-wrap:wrap">${[1, 2, 4].map(z => `<div class="box" style="flex:1;min-width:100px"><h4>Zone ${z} · +${z}</h4><div style="font-size:22px">${v.zones[z].map(m => MON[m]).join('') || '<span class="muted small">empty</span>'}</div></div>`).join('')}</div>`;
    if (place) html += `<div class="box"><h4>Your coins</h4>${v.hand.map((m, k) => `<div class="row" style="margin:5px 0"><span style="font-size:24px;width:40px">${MON[m]}</span>${[1, 2, 4].map(z => pill('Zone ' + z, ui.z[k] === z, `data-zc="${k}:${z}"`)).join('')}</div>`).join('')}<button class="btn red" id="hr-go" ${ui.z.filter(Boolean).length === v.hand.length ? '' : 'disabled'}>Place coins</button></div>`;
    if (v.support) html += histBox('Who backed whom', ctx.players.map((p, i) => `<div class="small">${esc(ctx.name(i))}: ${v.support[i].map(m => MON[m]).join(' ')} → ${v.garnets[i]} garnets</div>`).join(''));
    el.innerHTML = html;
    on(el, '[data-pk]', 'click', b => { const k = +b.dataset.pk; ui.pick = ui.pick.includes(k) ? ui.pick.filter(x => x !== k) : [...ui.pick, k].slice(-2); ctx.rerender(); });
    const hs = $('#hr-sup', el); if (hs) hs.addEventListener('click', () => ctx.send({ pick: ui.pick }));
    on(el, '[data-zc]', 'click', b => { const [k, z] = b.dataset.zc.split(':').map(Number); ui.z[k] = z; ctx.rerender(); });
    const hg = $('#hr-go', el); if (hg) hg.addEventListener('click', () => ctx.send({ zones: ui.z }));
  },
};

/* ---------- Big Deal ---------- */
const CDOT = ['#e5484d', '#4ea8de', '#5cc46b', '#f4d35e', '#9b6dff'];
GameUI['big-deal'] = {
  render(el, v, ctx) {
    const me = ctx.seat, ui = ctx.ui;
    const prop = v.phase === 'propose' && v.master === me && !v.over, vote = v.phase === 'vote' && me >= 0 && v.elig.includes(me) && me !== v.master && !v.done[me] && !v.over;
    const dot = c => `<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${CDOT[c]};vertical-align:middle"></span> ${v.colorNames[c]}`;
    if (ui.k !== v.turn + ':' + v.tries) { ui.k = v.turn + ':' + v.tries; ui.sp = {}; v.elig.forEach(i => ui.sp[i] = i === v.master ? v.pool - Math.floor(v.pool / v.elig.length) * (v.elig.length - 1) : Math.floor(v.pool / v.elig.length)); }
    let msg = v.over ? 'Game over' : prop ? `You are master: split ${v.pool} among the eligible players — everyone must agree.` : vote ? 'Accept this deal?' : v.phase === 'vote' ? 'The eligible players are voting…' : `${esc(ctx.name(v.master))} is drafting a deal…`;
    let html = statusBar(msg, v.deadline, `<span class="tag">Deal ${v.turn}/${v.total}</span>${v.myColors ? `<span class="tag">You hold ${v.myColors.map(dot).join(' ')}</span>` : ''}`, !(prop || vote));
    html += scoreChips(ctx, v.pts, { turn: v.master, label: 'pts' });
    if (!v.over) html += `<div class="box"><h4>Required colours · pool ${v.pool}</h4><div class="row">${v.req.map(dot).join(' &nbsp; ')}</div><div class="small" style="margin-top:6px">Eligible: ${v.elig.map(i => esc(ctx.name(i))).join(', ')}</div></div>`;
    if (prop) {
      const tot = v.elig.reduce((t, i) => t + (Number(ui.sp[i]) || 0), 0);
      html += `<div class="box"><h4>Your proposal (${tot}/${v.pool})</h4>${v.elig.map(i => `<div class="row" style="margin:4px 0"><span style="min-width:140px">${esc(ctx.name(i))}</span><button class="btn sm" data-d="${i}:-1">−</button><b style="min-width:30px;text-align:center">${ui.sp[i]}</b><button class="btn sm" data-d="${i}:1">+</button></div>`).join('')}
        <div class="row" style="margin-top:8px"><button class="btn red" id="bd-go" ${tot === v.pool ? '' : 'disabled'}>Propose</button><button class="btn ghost" id="bd-cancel">Cancel deal (keep 10)</button></div></div>`;
    }
    if (v.phase === 'vote' && v.split) html += `<div class="box"><h4>Proposal</h4>${Object.entries(v.split).map(([i, x]) => `<div class="small">${esc(ctx.name(+i))}: <b>${x}</b>${v.done[i] ? ' ✓ voted' : ''}</div>`).join('')}${vote ? `<div class="row" style="margin-top:8px"><button class="btn red" data-yes="1">Accept</button><button class="btn" data-yes="0">Reject</button></div>` : ''}</div>`;
    if (v.colors) html += histBox('Everyone\'s colours', ctx.players.map((p, i) => `<div class="small">${esc(ctx.name(i))}: ${v.colors[i].map(dot).join(' ')}</div>`).join(''));
    el.innerHTML = html;
    on(el, '[data-d]', 'click', b => { const [i, d] = b.dataset.d.split(':').map(Number); ui.sp[i] = Math.max(0, (Number(ui.sp[i]) || 0) + d); ctx.rerender(); });
    const go = $('#bd-go', el); if (go) go.addEventListener('click', () => ctx.send({ split: ui.sp }));
    const cn = $('#bd-cancel', el); if (cn) cn.addEventListener('click', () => ctx.send({ type: 'cancel' }));
    on(el, '[data-yes]', 'click', b => ctx.send({ yes: b.dataset.yes === '1' }));
  },
};

/* ---------- Rules ---------- */
Object.assign(RULES, {
  'minus-auction': { players: '3–8 players', blurb: 'Pay chips to dodge minus cubes — but runs of consecutive cubes only count their best number.', html: `<h4>Rules</h4><ul><li>33 cubes from −3 to −35 are auctioned one at a time. Everyone starts with 9 chips.</li><li>On your turn either <b>take</b> the cube (and every chip paid on it so far) or <b>pass</b> by paying 1 chip onto it. With no chips you must take it. The taker starts the next cube.</li><li>Score: in each run of consecutive numbers only the cube closest to zero counts (−13, −15, −16 scores −28; add −14 and it scores −13). Each chip left is +1.</li><li>The highest score (closest to zero) wins; the lowest faces the death match.</li><li><b>Minus Auction II</b>: two cubes are secretly removed before the auction.</li></ul>` },
  'abundance-famine': { players: '3–12 players', blurb: 'Travel to the land of plenty — unless everyone else does too.', html: `<h4>Rules</h4><ul><li>Five rounds. Each round, secretly travel to <b>Abundance</b> or <b>Famine</b>. You have 3 Abundance tickets and 2 Famine tickets, one used per trip.</li><li>Abundance bakes 2 bread per player at the table, Famine 1 per player. Each land's bread is split evenly between its visitors; leftovers are thrown away.</li><li>After every round you see how many people went where. The most bread wins; the least faces the death match.</li></ul>` },
  'investment-donation': { players: '3–8 players', blurb: 'Be the highest unique investor without becoming the stingiest donor.', html: `<h4>Rules</h4><ul><li>Everyone has ₩150,000 for nine rounds. Each round secretly put any amount toward investment and/or donation.</li><li><b>Top Investor</b>: the highest investment that nobody else matched earns a badge (tied amounts cancel out).</li><li><b>Miser</b>: the lowest donation earns a Miser badge — ties all get one. The round's Top Investor is immune.</li><li>Amounts are never shown, only badges. Most Top Investor badges wins; most Miser badges loses.</li></ul>` },
  'kongs-dilemma': { players: '4–8 players · two teams', blurb: 'Red vs White: win the bean jar rounds while keeping more beans than your teammates.', html: `<h4>Rules</h4><ul><li>Two teams. Everyone starts with the same number of beans.</li><li>Each round, every player secretly drops beans into their team's jar. The bigger jar wins the round; only the losing team's total is announced.</li><li>First team to 3 round wins takes the match.</li><li>On the winning team, whoever kept the most beans is the big winner. On the losing team, whoever kept the fewest faces the death match.</li></ul>` },
  'garnet-thief': { players: '4–10 players', blurb: 'Commit to a gang in secret, then claim one out loud — bluffers who back the wrong side pay.', html: `<h4>Rules</h4><ul><li>Eight rounds, each with a pot of 4 garnets. Everyone starts with 2.</li><li>First, secretly commit to <b>Mafia</b>, <b>Cartel</b>, <b>Police</b> or <b>Beggar</b>. Then, one by one, everyone announces a claim (it may be a lie).</li><li>Whichever of Mafia and Cartel has more claimants splits the 4 garnets between them. If they tie, the Police claimants split it. Beggars never win.</li><li>A player whose claim differed from their commitment and whose claimed side didn't win pays 1 garnet.</li><li>Most garnets after eight rounds wins.</li></ul>` },
  'fruit-stand': { players: '3–13 players', blurb: 'Undercut the other sellers of your fruits — the lowest price sells for everyone.', html: `<h4>Rules</h4><ul><li>Each player holds selling rights to two of six fruits. Four rounds.</li><li>Each round every seller secretly prices each of their fruits from ₩1,000 to ₩5,000. For each fruit, the lowest price wins: that seller earns price × number of sellers of that fruit. Ties split it. Everyone else earns nothing from that fruit.</li><li>Once per game: <b>Change</b> (swap one of your fruits for another) or <b>Secret</b> (hide one fruit's result this round).</li><li>Totals are secret until the end. The richest seller wins.</li></ul>` },
  'fish-shop': { players: '3–13 players', blurb: 'Fruit Stand at sea: spend six tickets selling three fish across four rounds.', html: `<h4>Rules</h4><ul><li>Three fish: hairtail, mackerel and squid. Everyone has 6 sales tickets for four rounds; selling one fish in a round uses one ticket (you may sell several).</li><li>Sellers of each fish secretly price it ₩1,000–₩5,000. The lowest price earns price × number of sellers; ties split.</li><li>Once per game: <b>Secret</b> (hide one fish's result this round) or <b>Check</b> (see your own running total).</li><li>The richest seller after four rounds wins.</li></ul>` },
  'king-game': { players: '6–11 players', blurb: 'Every player reigns once. Show the minority gesture in the zone the king puts you in.', html: `<h4>Rules</h4><ul><li>Each round one player is king; everyone is king exactly once.</li><li>Everyone else secretly shows 👍 or ☝️. The king, without seeing them, splits the subjects into zones A and B (at least two each).</li><li>Then each subject may <b>rebel</b> once per game to switch zones, paying garnets (2 for the first rebellion of the game, +1 for each one after). Everyone starts with 5 garnets.</li><li>In each zone, players showing the minority gesture score 1 point. Ties and unanimous zones score nothing.</li><li>Most points after every reign wins.</li></ul>` },
  'catch-the-burglar': { players: '5–8 players', blurb: 'A burglar hides in one of two villages. Banish wisely — or lose everything.', html: `<h4>Rules</h4><ul><li>Residents are split into a Big and a Small village. One secret player is the <b>Burglar</b>; everyone else starts with 10 gold, the Burglar with 0.</li><li>Ten days. Each day both villages vote to banish one of their own residents to the other village.</li><li>Each night everyone sharing a village with the Burglar loses 1 gold. The Burglar gains 3 gold in the Big village, 1 in the Small one.</li><li>After day 10, everyone in the village still hiding the Burglar loses all their gold. The richest player wins.</li></ul>` },
  'horror-race': { players: '3–12 players', blurb: 'Back two monsters in secret, then steer the race with coins everyone has to share.', html: `<h4>Rules</h4><ul><li>Five monsters race to space 12. Everyone secretly backs two of them; their other three coins go into a shared box.</li><li>Each race, players take turns in a random order drawing 3 coins from the box and placing each in zone 1, 2 or 4.</li><li>Zones resolve 1 → 2 → 4: the monster with the most coins in a zone moves that many spaces. A tie for most means nobody moves.</li><li>When a monster reaches 12 the race ends. Backing the 1st, 2nd and 3rd monsters pays 3, 2 and 1 garnets. Most garnets wins.</li></ul>` },
  'big-deal': { players: '4–8 players', blurb: 'Hidden colours decide who gets a seat at the table — then every deal needs a unanimous yes.', html: `<h4>Rules</h4><ul><li>Everyone secretly holds 2 of 5 colours. Each round, every player takes one turn as <b>master</b>.</li><li>The master draws 3–5 required colours. Anyone holding at least one of them is eligible. The pool is 10 × the number of required colours.</li><li>The master proposes how to split the pool among the eligible players. It pays out only if every eligible player accepts. After a rejection the master may try once more or cancel and keep 10 alone.</li><li>Most points wins.</li></ul>` },
});
Object.assign(ART, { 'minus-auction': 'number:−', 'abundance-famine': 'either', 'investment-donation': 'coins', 'kongs-dilemma': 'bars', 'garnet-thief': 'question', 'fruit-stand': 'grid:3', 'fish-shop': 'loop', 'king-game': 'target', 'catch-the-burglar': 'eye', 'horror-race': 'arrows', 'big-deal': 'link' });
})();
