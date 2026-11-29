/* ================= SEASON 3 — finals, prison and main matches ================= */
Object.assign(RULES, {
  'equation-traffic-light': { art: 'lights', players: '2 players', blurb: 'Write a secret 9-cell formula, then crack your rival\'s with green, yellow and red lights.',
    html: `<h4>Your formula</h4><ul><li>Fill exactly 9 cells with digits 0–9 and the symbols + − × ÷ = ^ (power). It must be true, with exactly one "=" and a digit at both ends.</li><li>No two symbols side by side; numbers can't start with 0. Powers first, then × ÷, then + −. No division by 0.</li></ul>
<h4>Guessing</h4><ul><li>Each turn both players guess the other's formula at the same time (guesses don't need to be true).</li><li>🟩 right symbol, right cell · 🟨 in the formula, wrong cell · 🟥 not in the formula (or used too many times).</li><li>Both players see every guess and its lights. First to guess the exact formula wins; both on the same turn share the win. Three turns with no guesses ends with no winner.</li></ul>` },
  'gradation': { art: 'shade', players: '2–3 players', blurb: 'Hide seven numbers in shaded boxes, then duel box by box seeing only the shade.',
    html: `<h4>Your row</h4><ul><li>Seven boxes shaded black · silver · grey · white · grey · silver · black. You have two cubes of each number 0–9.</li><li>Place one cube per box: never decreasing left to right, total 30 at most.</li></ul>
<h4>The duel</h4><ul><li>Seven rounds. The leader plays a box face down — the rival sees only its shade — and the rival answers with an unplayed box. Both numbers are then shown.</li><li>Higher cube scores 1 point and leads next; equal cubes score nothing and the same player leads again.</li><li>More points after seven rounds wins the duel. A level duel is replayed with new rows.</li><li><b>2 players:</b> the duel winner wins. <b>3 players:</b> one waits; the winner stays on; first to win two duels in a row wins.</li></ul>` },
  'hit-stay': { art: 'cards', players: '2–6 players', blurb: 'Blackjack meets poker: a die sets the limit, then bet, hit or stay.',
    html: `<h4>Each round</h4><ul><li>35-card deck: seven 1s, six 2s, five 3s, four 4s, three 5s, two 6s, one 7 and seven −1s. Everyone starts with 30 chips and antes (1, rising every 10 rounds).</li><li>A die from 5 to 12 sets the limit. You get two face-down cards and one face-up.</li><li>Betting round (check/bet/call/raise/fold; capped by the shortest stack), then everyone in turn hits or stays (staying is final), then a second betting round.</li><li>Closest to the limit without going over wins the pot; ties go to more cards. Bust totals lose to any non-bust.</li></ul>
<h4>End</h4><p>Players with no chips are out. The game ends when one player holds everything (or at the host's round limit — most chips wins).</p>` },
  'tower-of-equations': { art: 'tower', players: '2–4 players', blurb: 'Six two-faced blocks, three towers. Declare how few moves you need to build the target — then do it exactly.',
    html: `<h4>Blocks & towers</h4><ul><li>Six blocks: one face shows a bare number, the other a sign and a number (+ − ×). Three towers.</li><li>Each round sets a target and a number of floors (2–4). Solved = one tower of exactly that height, read top-down: the top shows its bare number, every block below shows its sign. × before + and −.</li></ul>
<h4>Moves</h4><ul><li>Lift any number of blocks from the top of a tower, optionally flip any of them, and set them on another tower in the same order — one move.</li><li>Flipping one block in place anywhere is also one move.</li></ul>
<h4>Declaring</h4><ul><li>Anyone declares a number of moves; others have 15 seconds to declare fewer, once each.</li><li>The lowest declarer must solve it in exactly that many moves. First declarer: +1 / −1. A player who undercut: +2 / −2.</li><li>First to the target score wins. Three rounds without a declaration ends the game.</li></ul>` },
  'heavy-13': { art: 'weights', players: '3–7 players', blurb: 'Load weights onto three stands without being the one who tips a stand to 13.',
    html: `<h4>Setup</h4><ul><li>Each player has weight cards 0–6 and chips: 2 red, 2 green, 2 blue, 1 rainbow. Three shared stands. 14 rounds; cards and chips refill after round 7.</li></ul>
<h4>A round</h4><ul><li>Everyone secretly submits one card and one chip, then all are revealed.</li><li>Placement order: rainbow chips first, then higher cards first; ties clockwise from the first-player marker.</li><li>In order, place a cube of your card's weight on the stand of your chip's colour (rainbow chooses). Once per round you may pass — passed cubes go last, first passer placing last.</li><li>If your cube brings a stand to 13 or more, you take every cube already there as penalty points; your cube stays alone. You become first player.</li></ul>
<h4>End</h4><p>Fewest penalty points wins. The bottom two are out.</p>` },
  'russian-roulette': { art: 'roulette', players: '3–6 players', blurb: 'A wheel of slots, two marked tokens and secret credits. Don\'t be facing a mark when it opens.',
    html: `<h4>Setup</h4><ul><li>One slot faces each player. Two slots secretly hide a marked token (one with 3 players). Everyone has 16 secret credits.</li><li>Each round everyone acts once, clockwise from the opener; the opener moves one seat anticlockwise each round.</li></ul>
<h4>Actions</h4><ul><li><b>Public look</b> (1): check two adjacent slots — everyone sees the result.</li><li><b>Private look</b> (2): check two adjacent slots — only you see it.</li><li><b>Rotate</b> 1 place (3) or 2 places (4) clockwise.</li><li><b>Swap</b>: pay 1–3 credits per turn in secret instalments; when your total reaches 6, swap two adjacent slots.</li><li>You must act while you have credits. Timing out costs 1.</li></ul>
<h4>End</h4><p>When three players (n−3 with fewer players) are broke, the wheel opens. Whoever faces a marked token is eliminated.</p>` },
  'gem-black-market': { art: 'gem', players: '3–9 players', blurb: 'Swap face-down cards to hold the gem the buyer wants — and pass the bombs on.',
    html: `<h4>Cards</h4><ul><li>Diamonds 5, 6 · Golds 4, 5 · Silvers 2, 3, 4 · Bronzes 1, 1, 2, 2 · bombs −6 and −4 (fewer gems with fewer players).</li><li>Each round: one card each, three to the buyer, one to the bin.</li></ul>
<h4>Swapping</h4><ul><li>In order, then back in reverse, you must swap your card with a player, a buyer card or the bin, and you see what you take. If someone swaps with you, you don't see your new card until your turn.</li><li>A bomb can only be swapped with another player. If someone takes your bomb, you gain 3 at round end.</li><li>Once per game you may peek at one buyer card or the bin before swapping.</li></ul>
<h4>Scoring</h4><ul><li>A gem scores its number for each card of the same kind among the buyer's three. A bomb costs its number.</li><li>Each player is secretly linked to another in a ring. Final score = your points × your linked player's points. Highest wins.</li></ul>` },
  'piggy-bank': { art: 'coins', players: '3–6 players', blurb: 'Drop coins into jars, pass them on, and catch the liars who misreport what\'s inside.',
    html: `<h4>Jars</h4><ul><li>Every jar starts with one black and one white coin. Each player holds a jar; the player whose turn it is holds two.</li><li>On your turn drop 1–5 coins (any mix) into one jar — everyone sees what you drop — and pass it to anyone.</li></ul>
<h4>Answer & doubt</h4><ul><li>The receiver says how many coins of the asked colour the jar holds (black and white alternate).</li><li>Anyone may doubt within 10 seconds. Wrong answer: doubter +1, answerer −1. Right answer: doubter −1. The jar is opened and discarded; the loser gets a new jar and takes the next turn.</li><li>No doubt: the answerer takes the next turn.</li></ul>
<h4>Reset</h4><p>When three players press Reset, every jar is opened. First, everyone who didn't press may name all the counts: all right +3, any wrong −2. First to 5 points wins (after 40 drops, the highest score wins).</p>` },
  'auction-bingo': { art: 'bingo', players: '3–8 players', blurb: 'Name a shape in the open, bid for it in secret, and complete the most lines on your board.',
    html: `<h4>Setup</h4><ul><li>Each player has a 3×3 board of three stars, three circles and three triangles (different layouts) and ten coins: 1 1 1 2 2 2 3 3 5 10.</li></ul>
<h4>Seven rounds</h4><ul><li>Everyone names a shape; the names are revealed.</li><li>Everyone secretly bids one or more coins (spent win or lose). For each shape, the highest bidder wins one cell of that shape for every player who named it. Ties share the cells.</li><li>Only each shape's winning bid is shown — not who won. A player starting a round with no coins is out.</li></ul>
<h4>Scoring</h4><p>Won shapes are placed on matching cells to complete the most lines (rows, columns, diagonals). Most lines wins; then most filled cells; then most coins left.</p>` },
});
Object.assign(ART, { 'equation-traffic-light': 'lights', 'gradation': 'shade', 'hit-stay': 'cards', 'tower-of-equations': 'tower', 'heavy-13': 'weights', 'russian-roulette': 'roulette', 'gem-black-market': 'gem', 'piggy-bank': 'coins', 'auction-bingo': 'bingo' });

/* ---------- Equation Traffic Light ---------- */
GameUI['equation-traffic-light'] = {
  render(el, v, ctx) {
    const me = ctx.seat, opp = 1 - me;
    const LC = { g: '#2fbf71', y: '#e8b923', r: '#d6363f' };
    const rowHTML = (f, l) => `<div class="row" style="gap:4px">${[...f].map((ch, i) => `<span style="width:34px;height:38px;display:inline-flex;align-items:center;justify-content:center;border-radius:4px;font-family:var(--mono);font-weight:700;font-size:17px;background:${l ? LC[l[i]] : '#222'};color:#fff">${esc(ch)}</span>`).join('')}</div>`;
    let body = '', msg;
    if (v.over) msg = 'Game over';
    else if (v.phase === 'write') msg = v.written[me] ? 'Formula locked — waiting for your rival…' : 'Write your secret formula (9 cells, must be true).';
    else msg = v.guessed[me] ? 'Guess locked — waiting…' : `Turn ${v.turn}: guess ${ctx.name(opp)}'s formula.`;
    let ed = null;
    if (me >= 0 && !v.over && ((v.phase === 'write' && !v.written[me]) || (v.phase === 'guess' && !v.guessed[me]))) {
      ed = KIT.formula(ctx, v.phase === 'write' ? 'fw' + v.turn : 'fg' + v.turn, v.syms, 9);
      body += `<div class="box"><h4>${v.phase === 'write' ? 'Your secret formula' : 'Your guess'}</h4>${ed.html}<div class="row" style="margin-top:10px"><button class="btn gold" id="etl-go">${v.phase === 'write' ? 'Lock formula' : 'Submit guess'}</button>${v.phase === 'write' ? '<button class="btn" id="etl-rand">Random formula</button>' : ''}</div></div>`;
    }
    if (v.mySecret) body += `<div class="box" style="margin-top:12px"><h4>Your formula (secret)</h4>${rowHTML(v.mySecret)}</div>`;
    const hist = [0, 1].map(p => `<div class="box"><h4>${esc(ctx.name(p))} guessing ${esc(ctx.name(1 - p))}'s formula</h4><div class="col" style="gap:6px">${v.history.filter(h => h.guesses[p]).map(h => rowHTML(h.guesses[p].f, h.guesses[p].l)).join('') || '<span class="muted small">No guesses yet</span>'}</div></div>`).join('');
    const reveal = v.secrets ? `<div class="box" style="margin-top:12px"><h4>The formulas</h4>${[0, 1].map(i => `<div class="small muted">${esc(ctx.name(i))}</div>${rowHTML(v.secrets[i])}`).join('')}</div>` : '';
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Turn ${v.turn}</span>`, !ed) + `<div class="score-row">${[0, 1].map(i => nameChip(ctx, i, v.phase === 'write' ? (v.written[i] ? '✓' : '') : v.guessed[i] ? '✓' : '')).join('')}</div>` + body + `<div class="subgrid" style="margin-top:14px">${hist}</div>` + reveal;
    if (ed) {
      ed.bind(el);
      $('#etl-go', el).addEventListener('click', () => { if (!ed.full()) return toast('Fill all 9 cells'); ctx.send({ type: v.phase === 'write' ? 'write' : 'guess', formula: ed.value() }); });
      const r = $('#etl-rand', el); if (r) r.addEventListener('click', () => ctx.send({ type: 'random' }));
    }
  },
};

/* ---------- Gradation ---------- */
GameUI['gradation'] = {
  render(el, v, ctx) {
    const me = ctx.seat, ui = ctx.ui;
    const SH = { black: '#0b0b0b', silver: '#9fa3ad', grey: '#5d6068', white: '#f2f0ea' };
    const inDuel = v.duel.includes(me), opp = v.duel.find(i => i !== me);
    const box = (shade, val, attrs = '', cls = '') => `<div ${attrs} class="${cls}" style="width:min(54px,10vw);height:min(64px,12vw);border-radius:6px;background:${SH[shade]};border:2px solid ${cls.includes('sel') ? 'var(--gold)' : 'rgba(255,255,255,.2)'};display:inline-flex;align-items:center;justify-content:center;font-family:var(--display);font-size:min(30px,6vw);color:${shade === 'white' || shade === 'silver' ? '#111' : '#fff'};cursor:${attrs ? 'pointer' : 'default'}">${val ?? ''}</div>`;
    let body = '', msg;
    if (v.over) msg = 'Game over';
    else if (!inDuel) msg = `${ctx.name(v.duel[0])} vs ${ctx.name(v.duel[1])} — you wait for the winner.`;
    else if (v.phase === 'rows') msg = v.myRow ? 'Row locked — waiting…' : 'Place your seven cubes (never decreasing, total ≤ 30).';
    else if (v.phase === 'lead') msg = v.leader === me ? 'You lead — play a box face down.' : `${ctx.name(v.leader)} is choosing a box…`;
    else if (v.phase === 'answer') msg = v.leader === me ? 'Waiting for the answer…' : `${ctx.name(v.leader)} played a ${v.leadShade.toUpperCase()} box. Answer with one of yours.`;
    else msg = 'Duel over.';
    if (inDuel && v.phase === 'rows' && !v.myRow && !v.over) {
      ui.row = ui.row || [0, 0, 1, 1, 2, 2, 3];
      const total = ui.row.reduce((t, x) => t + x, 0);
      body += `<div class="box"><h4>Your row · total ${total}/30</h4><div class="row" style="gap:4px;flex-wrap:nowrap">${v.shades.map((sh, i) => `<div class="col" style="align-items:center;gap:4px;min-width:0"><button class="btn sm" style="padding:6px 0;width:min(54px,10vw);justify-content:center" data-up="${i}">▲</button>${box(sh, ui.row[i])}<button class="btn sm" style="padding:6px 0;width:min(54px,10vw);justify-content:center" data-dn="${i}">▼</button></div>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="btn gold" id="g-lock">Lock row</button><span class="muted small">Two cubes of each number 0–9.</span></div></div>`;
    }
    if (inDuel && v.myRow) {
      const canPlay = !v.over && ((v.phase === 'lead' && v.leader === me) || (v.phase === 'answer' && v.leader !== me));
      body += `<div class="box"><h4>Your boxes${canPlay ? ' — tap one to play it' : ''}</h4><div class="row" style="gap:4px;flex-wrap:nowrap">${v.shades.map((sh, i) => v.myPlayed[i] ? `<div style="opacity:.15">${box(sh, v.myRow[i])}</div>` : box(sh, v.myRow[i], canPlay ? `data-box="${i}"` : '', v.myLead === i ? 'sel' : '')).join('')}</div></div>`;
      const ol = v.shadeLeft[opp] || {};
      body += `<div class="box" style="margin-top:10px"><h4>${esc(ctx.name(opp))} still holds</h4><div class="row" style="gap:12px">${['black', 'silver', 'grey', 'white'].map(sh => `<div class="col" style="align-items:center;gap:4px;opacity:${ol[sh] ? 1 : .25}">${box(sh, '?')}<span class="small">×${ol[sh] || 0}</span></div>`).join('')}</div><div class="muted small" style="margin-top:6px">You only see shades — which box of a pair they used, and every number, stays hidden until the duel ends.</div></div>`;
    }
    const hist = v.history && v.history.length ? `<div class="box" style="margin-top:12px"><h4>Duel ${v.duelNo}</h4><table class="t"><tr><th>#</th><th>Leader</th><th>Lead</th><th>Answer</th><th>Point</th></tr>${v.history.map(h => `<tr><td>${h.round}</td><td>${esc(ctx.name(h.leader))}</td><td>${h.lshade}${h.lv != null ? ` <b>${h.lv}</b>` : ''}</td><td>${h.ashade}${h.av != null ? ` <b>${h.av}</b>` : ''}</td><td>${h.w === null ? '—' : esc(ctx.name(h.w))}</td></tr>`).join('')}</table></div>` : '';
    const rows = v.rows ? `<div class="box" style="margin-top:12px"><h4>Rows revealed</h4>${Object.entries(v.rows).map(([i, r]) => `<div class="small muted">${esc(ctx.name(+i))}</div><div class="row" style="gap:6px">${r.map((x, k) => box(v.shades[k], x)).join('')}</div>`).join('')}</div>` : '';
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Duel ${v.duelNo} · round ${v.round}/7</span>`, !body) +
      `<div class="score-row">${v.duel.map(i => nameChip(ctx, i, `<b>${v.points[i] ?? 0}</b> pts · ${v.duelWins[i]} duel${v.duelWins[i] === 1 ? '' : 's'}`, v.leader === i ? 'turn' : '')).join('')}${v.waiting !== null ? nameChip(ctx, v.waiting, `waiting · ${v.duelWins[v.waiting]} duels`) : ''}</div>` + body + hist + rows;
    on(el, '[data-up]', 'click', b => { const i = +b.dataset.up; ui.row[i] = Math.min(9, ui.row[i] + 1); for (let k = i + 1; k < 7; k++) ui.row[k] = Math.max(ui.row[k], ui.row[i]); ctx.rerender(); });
    on(el, '[data-dn]', 'click', b => { const i = +b.dataset.dn; ui.row[i] = Math.max(0, ui.row[i] - 1); for (let k = i - 1; k >= 0; k--) ui.row[k] = Math.min(ui.row[k], ui.row[i]); ctx.rerender(); });
    const lk = $('#g-lock', el); if (lk) lk.addEventListener('click', () => ctx.send({ type: 'row', row: ui.row }));
    on(el, '[data-box]', 'click', b => ctx.send({ type: 'box', box: +b.dataset.box }));
  },
};

/* ---------- Hit, Stay ---------- */
GameUI['hit-stay'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, h = v.hand;
    const myTurn = h && h.toAct === me && !v.over;
    const card = x => numCard(x === -1 ? '−1' : x, x === -1 ? 'dim' : '');
    let msg = v.over ? 'Game over' : v.phase === 'between' ? 'Next round starting…' : v.phase === 'draw' ? (myTurn ? 'HIT or STAY?' : `${ctx.name(h.toAct)} is drawing…`) : myTurn ? 'Your bet.' : `${ctx.name(h.toAct)} to act…`;
    let html = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}${v.maxRounds < 999 ? '/' + v.maxRounds : ''}</span>`, !myTurn);
    html += `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `<b>${v.chips[i]}</b>${v.out[i] ? ' <span class="tag">out</span>' : ''}${h && h.dealt[i] ? (h.folded[i] ? ' <span class="tag">fold</span>' : h.stayed[i] ? ' <span class="tag gold">stay</span>' : '') : ''}`, h && h.toAct === i ? 'turn' : '')).join('')}</div>`;
    if (h) {
      html += `<div class="row" style="justify-content:center;gap:30px;margin:10px 0 16px"><div class="col" style="align-items:center"><div class="muted small">LIMIT</div><div class="big-num">${h.limit}</div></div><div class="col" style="align-items:center"><div class="muted small">POT</div><div class="big-num">${h.pot}</div><div class="muted small">bet ${h.bet} · cap ${h.cap}</div></div></div>`;
      html += `<div class="subgrid">${ctx.players.map((p, i) => !h.dealt[i] ? '' : `<div class="box" style="${h.toAct === i ? 'border-color:var(--gold)' : ''}"><h4>${esc(p.name)}${i === me ? ' (you)' : ''}</h4><div class="cards">${i === me && v.myDown ? v.myDown.map(x => card(x)).join('') : '<span class="pcard back num"></span><span class="pcard back num"></span>'}${h.up[i].map(card).join('')}</div>
        ${i === me && v.myDown ? `<div class="small" style="margin-top:6px;color:var(--gold)">Your total: ${[...v.myDown, ...h.up[i]].reduce((t, x) => t + x, 0)}</div>` : ''}</div>`).join('')}</div>`;
    }
    if (myTurn && v.phase === 'draw') html += `<div class="row" style="margin-top:14px"><button class="btn gold lg" data-a="hit">HIT</button><button class="btn lg" data-a="stay">STAY</button><span class="muted small">${h.deckLeft} cards left</span></div>`;
    if (myTurn && (v.phase === 'bet1' || v.phase === 'bet2')) {
      const toCall = h.bet - h.committed[me]; ui.raise = Math.max(h.bet + 1, Math.min(h.cap, ui.raise || h.bet + 1));
      html += `<div class="box" style="margin-top:14px"><h4>Bet</h4><div class="row">${toCall === 0 ? '<button class="btn" data-a="check">Check</button>' : `<button class="btn gold" data-a="call">Call ${toCall}</button>`}
        ${h.bet < h.cap ? `<span class="muted small">Raise to</span><input class="input num" id="hs-r" value="${ui.raise}"><button class="btn gold" data-a="raise">Raise</button>` : ''}<button class="btn ghost" data-a="fold">Fold</button></div></div>`;
    }
    if (v.last && v.phase === 'between') html += `<div class="box" style="margin-top:14px"><h4>Last round · limit ${v.last.limit} · pot ${v.last.pot}</h4>${v.last.hands.map(x => `<div class="small"><b style="color:${seatColor(x.seat)}">${esc(ctx.name(x.seat))}</b> ${x.cards.join(' ')} = ${x.total}${x.bust ? ' <span class="tag">bust</span>' : ''}${v.last.winners.includes(x.seat) ? ' <span class="tag gold">wins</span>' : ''}</div>`).join('') || `<div class="small">${v.last.winners.map(i => esc(ctx.name(i))).join(', ')} took the pot.</div>`}</div>`;
    el.innerHTML = html;
    const r = $('#hs-r', el); if (r) r.addEventListener('input', () => ui.raise = Number(r.value) || 0);
    on(el, '[data-a]', 'click', b => { const a = b.dataset.a; ctx.send(a === 'raise' ? { type: 'raise', to: ui.raise } : { type: a }); });
  },
};

/* ---------- Tower of Equations ---------- */
GameUI['tower-of-equations'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const attempting = v.phase === 'attempt' && v.attempter === me && !v.over;
    if (!attempting) { ui.lift = null; ui.flips = []; }
    ui.flips = ui.flips || [];
    const face = (b, id) => { const up = ui.lift && ui.lift.ids.includes(id) && ui.flips.includes(id) ? !b.up : b.up; return up ? `${b.n}` : `${b.op}${b.m}`; };
    const towers = v.towers.map((t, ti) => `<div class="col" style="align-items:center;gap:4px;min-width:110px">
      <div class="col" style="flex-direction:column-reverse;gap:4px;min-height:200px;justify-content:flex-start">${t.map((id, k) => {
        const b = v.blocks[id], lifted = ui.lift && ui.lift.from === ti && k >= t.length - ui.lift.count;
        return `<div ${attempting ? `data-blk="${ti}:${k}"` : ''} style="width:96px;height:40px;border-radius:5px;display:flex;align-items:center;justify-content:center;gap:8px;font-family:var(--display);font-size:24px;cursor:${attempting ? 'pointer' : 'default'};
          background:${(ui.lift && ui.lift.ids.includes(id) && ui.flips.includes(id) ? !b.up : b.up) ? 'linear-gradient(180deg,#f6e3a1,#c9a227)' : 'linear-gradient(180deg,#3a3a46,#24242c)'};color:${(ui.lift && ui.lift.ids.includes(id) && ui.flips.includes(id) ? !b.up : b.up) ? '#1a1405' : '#fff'};border:2px solid ${lifted ? 'var(--violet)' : 'transparent'}">
          ${face(b, id)}<span style="font-size:12px;opacity:.6;font-family:var(--body)">${b.up ? b.op + b.m : b.n}</span></div>`;
      }).join('')}</div>
      <div style="width:110px;height:6px;background:var(--gold);border-radius:3px"></div><div class="muted small">Tower ${ti + 1}</div>
      ${attempting && ui.lift && ui.lift.from !== ti ? `<button class="btn sm gold" data-to="${ti}">Move here</button>` : ''}</div>`).join('');
    let msg;
    if (v.over) msg = 'Game over';
    else if (v.phase === 'declare') msg = v.first === null ? 'Declare how many moves you need — first to declare starts a 15-second clock.' : `${ctx.name(v.best.seat)} declared ${v.best.moves}. Undercut or pass.`;
    else if (v.phase === 'attempt') msg = attempting ? `Solve it in exactly ${v.best.moves} moves (${v.used} used).` : `${ctx.name(v.attempter)} is attempting (${v.used}/${v.best.moves} moves)…`;
    else msg = 'Next round…';
    let controls = '';
    if (v.phase === 'declare' && me >= 0 && v.decl[me] === undefined && !v.over) controls = `<div class="box"><h4>Declare</h4><div class="row"><input class="input num" id="toe-m" value="${ui.m || 3}"><button class="btn gold" id="toe-d">Declare</button>${v.first !== null ? '<button class="btn ghost" id="toe-p">Pass</button>' : ''}</div></div>`;
    if (attempting) controls = `<div class="box"><h4>Your move</h4><div class="small muted">Tap a block to lift it and everything above. Tap a lifted block to flip it. Then "Move here" on another tower. Or flip a single block in place.</div>
      <div class="row" style="margin-top:8px">${ui.lift ? '<button class="btn sm ghost" id="toe-cancel">Put down</button>' : ''}${ui.single ? `<button class="btn sm gold" id="toe-flip1">Flip block in place (1 move)</button>` : ''}<button class="btn sm ghost" id="toe-give">Give up</button></div></div>`;
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.roundNo}</span>`, !controls) + scoreChips(ctx, v.scores, { label: `/ ${v.goal}` }) +
      `<div class="row" style="justify-content:center;gap:36px;margin:10px 0"><div class="col" style="align-items:center"><div class="muted small">TARGET</div><div class="big-num">${v.target}</div></div><div class="col" style="align-items:center"><div class="muted small">FLOORS</div><div class="big-num">${v.floors}</div></div></div>` +
      `<div class="row" style="justify-content:center;gap:28px;align-items:flex-end">${towers}</div>` + controls;
    const d = $('#toe-d', el); if (d) { const m = $('#toe-m', el); m.addEventListener('input', () => ui.m = m.value); d.addEventListener('click', () => ctx.send({ type: 'declare', moves: Number(m.value) })); }
    const p = $('#toe-p', el); if (p) p.addEventListener('click', () => ctx.send({ type: 'pass' }));
    on(el, '[data-blk]', 'click', b => {
      const [ti, k] = b.dataset.blk.split(':').map(Number), t = v.towers[ti], id = t[k];
      if (ui.lift && ui.lift.from === ti && ui.lift.ids.includes(id)) { ui.flips = ui.flips.includes(id) ? ui.flips.filter(x => x !== id) : [...ui.flips, id]; }
      else { ui.lift = { from: ti, count: t.length - k, ids: t.slice(k) }; ui.flips = []; ui.single = { tower: ti, idx: k }; }
      ctx.rerender();
    });
    on(el, '[data-to]', 'click', b => { ctx.send({ type: 'move', from: ui.lift.from, to: +b.dataset.to, count: ui.lift.count, flips: ui.flips }); ui.lift = null; ui.flips = []; ui.single = null; });
    const c = $('#toe-cancel', el); if (c) c.addEventListener('click', () => { ui.lift = null; ui.flips = []; ui.single = null; ctx.rerender(); });
    const f1 = $('#toe-flip1', el); if (f1) f1.addEventListener('click', () => { ctx.send({ type: 'flip', tower: ui.single.tower, idx: ui.single.idx }); ui.lift = null; ui.single = null; });
    const g = $('#toe-give', el); if (g) g.addEventListener('click', () => ctx.send({ type: 'giveup' }));
  },
};

/* ---------- Heavy 13 ---------- */
GameUI['heavy-13'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const COL = { r: '#e5484d', g: '#46d39a', b: '#4ea8de', w: 'conic-gradient(#e5484d,#f2c14e,#46d39a,#4ea8de,#9b6dff,#e5484d)' };
    const NAME = { r: 'Red', g: 'Green', b: 'Blue', w: 'Rainbow' };
    const sum = a => a.reduce((t, x) => t + x, 0);
    const stands = ['r', 'g', 'b'].map(k => `<div class="box" style="text-align:center;min-width:150px"><h4 style="color:${COL[k]}">${NAME[k]} stand</h4><div class="big-num">${sum(v.stands[k])}<span class="muted" style="font-size:20px"> / 13</span></div>
      <div class="row" style="justify-content:center;gap:4px;margin-top:6px">${v.stands[k].map(w => `<span class="die" style="width:30px;height:30px;font-size:14px;background:${COL[k]};color:#111">${w}</span>`).join('') || '<span class="muted small">empty</span>'}</div></div>`).join('');
    const myTurnPlace = v.phase === 'place' && v.queue[0] === me && !v.over;
    let msg = v.over ? 'Game over' : v.phase === 'submit' ? (v.mySub ? 'Submitted — waiting…' : 'Secretly choose a weight card and a chip.') : v.phase === 'place' ? (myTurnPlace ? 'Place your cube — or pass once.' : `${ctx.name(v.queue[0])} is placing…`) : 'Round over';
    let controls = '';
    if (v.phase === 'submit' && me >= 0 && !v.mySub && !v.over) {
      controls = `<div class="box"><h4>Weight card</h4><div class="cards">${v.myCards.map(c => numCard(c, `click ${ui.card === c ? 'sel' : ''}`, `data-card="${c}"`)).join('')}</div>
        <h4 style="margin-top:10px">Chip</h4><div class="row">${[...new Set(v.myChips)].map(c => `<button class="btn ${ui.chip === c ? 'on' : ''}" data-chip="${c}"><span style="width:14px;height:14px;border-radius:50%;background:${COL[c]}"></span>${NAME[c]} ×${v.myChips.filter(x => x === c).length}</button>`).join('')}</div>
        <button class="btn gold" id="h-sub" style="margin-top:10px" ${ui.card !== undefined && ui.chip ? '' : 'disabled'}>Submit</button></div>`;
    }
    if (myTurnPlace) {
      const sub = v.reveal[me];
      controls = `<div class="box"><h4>Your cube: weight ${sub.card} · ${NAME[sub.chip]} chip</h4><div class="row">${sub.chip === 'w' ? ['r', 'g', 'b'].map(k => `<button class="btn" data-place="${k}">Place on ${NAME[k]} (${sum(v.stands[k]) + sub.card})</button>`).join('') : `<button class="btn gold" data-place="${sub.chip}">Place on ${NAME[sub.chip]} (→ ${sum(v.stands[sub.chip]) + sub.card})</button>`}
        ${!v.passed[me] ? '<button class="btn ghost" id="h-pass">Pass (once per round)</button>' : ''}</div></div>`;
    }
    const rev = v.reveal ? `<div class="box" style="margin-top:12px"><h4>Revealed · placement order</h4><div class="row">${v.queue.map(i => `<span class="tag ${i === v.queue[0] ? 'gold' : ''}">${esc(ctx.name(i))} ${v.reveal[i].card} ${NAME[v.reveal[i].chip]}</span>`).join('')}</div></div>` : '';
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}/14</span>`, !controls) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `<b>${v.pen[i]}</b> penalty${v.marker === i ? ' <span class="tag gold">first</span>' : ''}${v.phase === 'submit' && v.subDone[i] ? ' ✓' : ''}`)).join('')}</div>` +
      `<div class="row" style="justify-content:center;gap:14px;margin-bottom:14px">${stands}</div>` + controls + rev;
    on(el, '[data-card]', 'click', b => { ui.card = +b.dataset.card; ctx.rerender(); });
    on(el, '[data-chip]', 'click', b => { ui.chip = b.dataset.chip; ctx.rerender(); });
    const s = $('#h-sub', el); if (s) s.addEventListener('click', () => { ctx.send({ type: 'submit', card: ui.card, chip: ui.chip }); ui.card = undefined; ui.chip = undefined; });
    on(el, '[data-place]', 'click', b => ctx.send({ type: 'place', stand: b.dataset.place }));
    const p = $('#h-pass', el); if (p) p.addEventListener('click', () => ctx.send({ type: 'pass' }));
  },
};

/* ---------- Russian Roulette ---------- */
GameUI['russian-roulette'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, n = v.n, L = i => String.fromCharCode(65 + i);
    const myTurn = v.phase === 'act' && v.order[v.turn] === me && !v.over;
    const R = 150, cx = 190, cy = 190;
    let svg = `<svg class="board" viewBox="0 0 380 380" width="380"><circle cx="${cx}" cy="${cy}" r="${R + 20}" fill="#121217" stroke="#d4af37" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="40" fill="url(#rrg)"/><defs><radialGradient id="rrg"><stop offset="0" stop-color="#f6e3a1"/><stop offset="1" stop-color="#6b500b"/></radialGradient></defs>`;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / n, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      const sel = ui.pair === i || ui.pair === (i - 1 + n) % n;
      const mk = v.marked ? v.marked[i] : null;
      svg += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#2a2a33"/><circle cx="${x}" cy="${y}" r="30" fill="${mk ? '#e50914' : '#1d1d24'}" stroke="${sel ? '#d4af37' : '#444'}" stroke-width="${sel ? 4 : 2}" ${myTurn ? `class="hl" data-slot="${i}"` : ''}/>
        <text x="${x}" y="${y + 8}" text-anchor="middle" font-family="Bebas Neue" font-size="26" fill="#fff" pointer-events="none">${L(i)}</text>
        <text x="${cx + (R + 48) * Math.cos(a)}" y="${cy + (R + 48) * Math.sin(a) + 4}" text-anchor="middle" font-size="12" fill="${seatColor(i)}" pointer-events="none">${esc(ctx.name(i))}</text>`;
    }
    svg += '</svg>';
    const pairTxt = ui.pair !== undefined ? `${L(ui.pair)}–${L((ui.pair + 1) % n)}` : 'pick two adjacent slots';
    let controls = '';
    if (myTurn) controls = `<div class="box"><h4>Your action · ${v.myCredits} credits · tap a slot to choose the pair (${pairTxt})</h4><div class="opt-grid">
      <button class="btn" data-a="public" ${v.myCredits < 1 ? 'disabled' : ''}>Public look (1)</button><button class="btn" data-a="private" ${v.myCredits < 2 ? 'disabled' : ''}>Private look (2)</button>
      <button class="btn" data-a="rot1" ${v.myCredits < 3 ? 'disabled' : ''}>Rotate 1 (3)</button><button class="btn" data-a="rot2" ${v.myCredits < 4 ? 'disabled' : ''}>Rotate 2 (4)</button>
      ${[1, 2, 3].map(c => `<button class="btn ghost" data-pay="${c}" ${v.myCredits < c ? 'disabled' : ''}>Swap instalment ${c}</button>`).join('')}</div>
      <div class="muted small" style="margin-top:6px">Swap savings: ${v.myInst}/6 — when a payment reaches 6, the selected pair is swapped.</div></div>`;
    el.innerHTML = statusBar(v.over ? 'The wheel opens' : myTurn ? 'Your turn.' : `${ctx.name(v.order[v.turn])} is acting…`, v.deadline, `<span class="tag">Round ${v.round}</span>`, !myTurn) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, v.broke[i] ? '<span class="tag">broke</span>' : '', v.order[v.turn] === i ? 'turn' : '')).join('')}</div>` +
      `<div class="row" style="align-items:flex-start;justify-content:center;gap:20px"><div class="boardwrap">${svg}</div><div class="col" style="min-width:260px;max-width:420px;flex:1">${controls}
      <div class="box"><h4>Your private info</h4>${v.priv.map(x => `<div class="small">R${x.round}: ${esc(x.text)}</div>`).join('') || '<span class="muted small">None yet</span>'}</div>
      <div class="box"><h4>Public record</h4>${v.pub.map(x => `<div class="small">R${x.round} ${esc(ctx.name(x.by))}: ${esc(x.text)}</div>`).join('') || '<span class="muted small">Nothing yet</span>'}</div></div></div>`;
    on(el, '[data-slot]', 'click', b => { ui.pair = +b.dataset.slot; ctx.rerender(); });
    on(el, '[data-a]', 'click', b => {
      const a = b.dataset.a;
      if (a.startsWith('rot')) return ctx.send({ type: 'rotate', steps: +a.slice(3) });
      if (ui.pair === undefined) return toast('Tap a slot to choose the pair first', 'info');
      ctx.send({ type: a, slot: ui.pair });
    });
    on(el, '[data-pay]', 'click', b => ctx.send({ type: 'pay', amount: +b.dataset.pay, slot: ui.pair }));
  },
};

/* ---------- Gem Black Market ---------- */
GameUI['gem-black-market'] = {
  render(el, v, ctx) {
    const me = ctx.seat;
    const KIND = { D: ['Diamond', '#b9f2ff'], G: ['Gold', '#f2c14e'], S: ['Silver', '#c9ccd4'], B: ['Bronze', '#cd7f32'], X: ['Bomb', '#e50914'] };
    const gem = (c, big) => c ? `<span class="pcard ${big ? 'lg' : ''}" style="align-items:center;justify-content:center;gap:2px;background:${c.k === 'X' ? '#2a0a0c' : '#f8f5ee'};color:${c.k === 'X' ? '#fff' : '#111'}"><span style="font-size:${big ? 30 : 20}px;color:${KIND[c.k][1]}">${c.k === 'X' ? '💣' : '◆'}</span><span style="font-size:11px">${KIND[c.k][0]}</span><b>${c.v}</b></span>` : `<span class="pcard back ${big ? 'lg' : ''}"></span>`;
    const myTurn = v.phase === 'swap' && v.seq[v.step] === me && !v.over;
    let msg = v.over ? 'Game over' : v.phase === 'result' ? `Round ${v.round} scored` : myTurn ? 'Your swap — choose a player, a buyer card or the bin.' : `${ctx.name(v.seq[v.step])} is swapping…`;
    const others = v.order.filter(i => i !== me);
    let html = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}/3</span>`, !myTurn);
    html += `<div class="score-row">${v.order.map(i => nameChip(ctx, i, `<b>${v.pts[i]}</b>${v.roundPts ? ` (${v.roundPts[i] >= 0 ? '+' : ''}${v.roundPts[i]})` : ''}`, v.seq[v.step] === i && v.phase === 'swap' ? 'turn' : '')).join('')}</div>`;
    if (me >= 0) html += `<div class="row" style="gap:24px;align-items:flex-start;flex-wrap:wrap">
      <div class="box"><h4>Your card</h4>${v.known ? gem(v.known, true) : '<span class="pcard back lg"></span><div class="muted small">Someone swapped with you — you\'ll see it on your turn</div>'}</div>
      <div class="box"><h4>Buyer</h4><div class="cards">${[0, 1, 2].map(i => `<div ${myTurn ? `data-sw="buyer:${i}" style="cursor:pointer"` : ''}>${gem(v.buyer ? v.buyer[i] : null)}</div>`).join('')}</div>${!v.peekUsed && myTurn ? '<div class="row" style="margin-top:6px">' + [0, 1, 2].map(i => `<button class="btn sm ghost" data-peek="buyer:${i}">Peek ${i + 1}</button>`).join('') + '<button class="btn sm ghost" data-peek="bin:0">Peek bin</button></div>' : ''}</div>
      <div class="box"><h4>Bin</h4><div ${myTurn ? 'data-sw="bin:0" style="cursor:pointer"' : ''}>${gem(v.bin)}</div></div>
      <div class="box"><h4>Linked to</h4><b>${esc(ctx.name(v.myLink))}</b><div class="muted small">Your final score multiplies by theirs</div></div></div>`;
    if (myTurn) html += `<div class="box" style="margin-top:12px"><h4>Swap with a player</h4><div class="row">${others.map(i => `<button class="btn" data-sw="player:${i}">${esc(ctx.name(i))}</button>`).join('')}</div>${v.known && v.known.k === 'X' ? '<div class="small" style="color:var(--red2);margin-top:6px">You hold a bomb — you can only swap with a player.</div>' : ''}</div>`;
    if (v.peeks.length) html += `<div class="box" style="margin-top:12px"><h4>Your peek</h4>${v.peeks.map(p => `<div class="small">${esc(p.what)}: ${KIND[p.card.k][0]} ${p.card.v}</div>`).join('')}</div>`;
    html += `<div class="box" style="margin-top:12px"><h4>Swaps this round</h4><div class="small">${v.swaps.map(esc).join('<br>') || '—'}</div></div>`;
    if (v.hands) html += `<div class="box" style="margin-top:12px"><h4>Revealed</h4><div class="row">${v.order.map(i => `<div class="col" style="align-items:center"><span class="small">${esc(ctx.name(i))}</span>${gem(v.hands[i])}</div>`).join('')}</div></div>`;
    if (v.finals) html += `<div class="box" style="margin-top:12px"><h4>Final scores (points × linked player's points)</h4>${v.order.map(i => `<div class="small">${esc(ctx.name(i))}: ${v.pts[i]} × ${v.pts[v.links[i]]} (${esc(ctx.name(v.links[i]))}) = <b>${v.finals[i]}</b></div>`).join('')}</div>`;
    el.innerHTML = html;
    on(el, '[data-sw]', 'click', b => { const [t, i] = b.dataset.sw.split(':'); ctx.send({ type: 'swap', target: t, idx: +i }); });
    on(el, '[data-peek]', 'click', b => { const [t, i] = b.dataset.peek.split(':'); ctx.send({ type: 'peek', target: t, idx: +i }); });
  },
};

/* ---------- Piggy Bank ---------- */
GameUI['piggy-bank'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    ui.b = ui.b ?? 1; ui.w = ui.w ?? 0;
    const jar = (id, hl) => `<span class="tag ${hl ? 'gold' : ''}" style="font-size:13px;padding:6px 10px">🫙 #${id}</span>`;
    let msg = v.over ? 'Game over' : v.phase === 'drop' ? (v.cur === me ? 'Drop 1–5 coins into one of your jars and pass it.' : `${ctx.name(v.cur)} is dropping coins…`) :
      v.phase === 'answer' ? (v.recv === me ? `How many ${v.color.toUpperCase()} coins are in jar #${v.jarInPlay}?` : `${ctx.name(v.recv)} must count the ${v.color} coins…`) :
      v.phase === 'doubt' ? `${ctx.name(v.recv)} says ${v.claim} ${v.color}. Doubt it?` : v.phase === 'declare' ? 'RESET — name every jar\'s contents, or skip.' : '';
    let controls = '';
    if (v.phase === 'drop' && v.cur === me) {
      ui.jar = v.hold[me].includes(ui.jar) ? ui.jar : v.hold[me][0];
      controls = `<div class="box"><h4>Drop & pass</h4><div class="row">Jar ${v.hold[me].map(id => `<button class="btn sm ${ui.jar === id ? 'on' : ''}" data-jar="${id}">#${id}</button>`).join('')}</div>
        <div class="row" style="margin-top:8px">● black <button class="btn sm" data-bd="-1">−</button><b>${ui.b}</b><button class="btn sm" data-bd="1">+</button> ○ white <button class="btn sm" data-wd="-1">−</button><b>${ui.w}</b><button class="btn sm" data-wd="1">+</button></div>
        <div class="row" style="margin-top:8px">Pass to ${ctx.players.map((p, i) => i === me ? '' : `<button class="btn gold sm" data-to="${i}">${esc(p.name)}</button>`).join('')}</div></div>`;
    }
    if (v.phase === 'answer' && v.recv === me) controls = `<div class="box"><h4>Your answer</h4><form class="row" id="pb-f"><input class="input num" id="pb-c" value="${ui.c ?? ''}"><button class="btn gold">Answer</button></form></div>`;
    if (v.phase === 'doubt' && me !== v.recv && me >= 0) controls = `<div class="row"><button class="btn gold lg" id="pb-doubt">DOUBT!</button></div>`;
    if (v.phase === 'declare' && me >= 0 && !v.reset.includes(me)) controls = `<div class="box"><h4>Name every jar (all right +3, any wrong −2)</h4>${v.jarIds.map(id => `<div class="row small">#${id} ● <input class="input num" data-dj="${id}:b" style="width:56px"> ○ <input class="input num" data-dj="${id}:w" style="width:56px"></div>`).join('')}
      <div class="row" style="margin-top:8px"><button class="btn gold" id="pb-decl">Declare</button><button class="btn ghost" id="pb-skip">Skip</button></div></div>`;
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Reset ${v.reset.length}/${v.need}</span>${me >= 0 && !v.over && !v.reset.includes(me) && ['drop', 'answer', 'doubt'].includes(v.phase) ? '<button class="btn sm ghost" id="pb-reset">Press reset</button>' : ''}`, !controls) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `<b>${v.pts[i]}</b> pts · ${v.hold[i].map(id => '#' + id).join(' ')}`, i === v.cur || i === v.recv ? 'turn' : '')).join('')}</div>` + controls +
      `<div class="subgrid" style="margin-top:12px"><div class="box"><h4>Drops so far</h4><div class="small">${v.history.map(esc).join('<br>') || '—'}</div></div><div class="box"><h4>Opened jars</h4><div class="small">${v.openings.map(esc).join('<br>') || '—'}</div></div></div>`;
    on(el, '[data-jar]', 'click', b => { ui.jar = +b.dataset.jar; ctx.rerender(); });
    on(el, '[data-bd]', 'click', b => { ui.b = Math.max(0, Math.min(5 - ui.w, ui.b + +b.dataset.bd)); ctx.rerender(); });
    on(el, '[data-wd]', 'click', b => { ui.w = Math.max(0, Math.min(5 - ui.b, ui.w + +b.dataset.wd)); ctx.rerender(); });
    on(el, '[data-to]', 'click', b => { ctx.send({ type: 'drop', b: ui.b, w: ui.w, to: +b.dataset.to, jar: ui.jar }); ui.b = 1; ui.w = 0; });
    const f = $('#pb-f', el); if (f) f.addEventListener('submit', e => { e.preventDefault(); ctx.send({ type: 'answer', count: Number($('#pb-c', el).value) }); });
    const d = $('#pb-doubt', el); if (d) d.addEventListener('click', () => ctx.send({ type: 'doubt' }));
    const r = $('#pb-reset', el); if (r) r.addEventListener('click', () => ctx.send({ type: 'reset' }));
    const dc = $('#pb-decl', el); if (dc) dc.addEventListener('click', () => { const counts = {}; $$('[data-dj]', el).forEach(i => { const [id, k] = i.dataset.dj.split(':'); (counts[id] = counts[id] || {})[k] = Number(i.value); }); ctx.send({ type: 'declare', counts }); });
    const sk = $('#pb-skip', el); if (sk) sk.addEventListener('click', () => ctx.send({ type: 'skip' }));
  },
};

/* ---------- Auction Bingo ---------- */
GameUI['auction-bingo'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const ICON = { star: '★', circle: '●', triangle: '▲' };
    if (ui.round !== v.round) { ui.round = v.round; ui.coins = []; }
    const board = (b, filled = []) => `<div style="display:grid;grid-template-columns:repeat(3,44px);gap:4px">${b.map((sh, i) => `<div style="height:44px;border-radius:5px;display:flex;align-items:center;justify-content:center;font-size:22px;background:${filled.includes(i) ? 'var(--metal)' : '#1b1b22'};color:${filled.includes(i) ? '#1a1405' : '#d4af37'}">${ICON[sh]}</div>`).join('')}</div>`;
    const alive = v.alive.includes(me);
    let msg = v.over ? 'Game over' : v.phase === 'name' ? 'Name a shape.' : v.phase === 'bid' ? 'Secretly bid coins for your shape.' : 'Round result';
    let controls = '';
    if (alive && v.phase === 'name' && !v.named[me] && !v.over) controls = `<div class="row">${Object.keys(ICON).map(sh => `<button class="btn gold lg" data-shape="${sh}">${ICON[sh]} ${sh}</button>`).join('')}</div>`;
    if (alive && v.phase === 'bid' && !v.myBid && !v.over) controls = `<div class="box"><h4>Your coins — select your bid (${ui.coins.reduce((t, k) => t + v.myCoins[k], 0)})</h4><div class="row">${v.myCoins.map((c, k) => `<button class="btn ${ui.coins.includes(k) ? 'on' : ''}" data-coin="${k}" style="border-radius:50%;width:46px;height:46px;padding:0">${c}</button>`).join('')}</div><button class="btn gold" id="ab-bid" style="margin-top:8px" ${ui.coins.length ? '' : 'disabled'}>Bid</button></div>`;
    const names = v.phase !== 'name' && v.named ? `<div class="box"><h4>Names this round</h4><div class="row">${v.alive.map(i => `<span class="tag">${esc(ctx.name(i))} ${ICON[v.named[i]] || '?'}</span>`).join('')}</div></div>` : '';
    const res = v.results.length ? `<div class="box"><h4>Winning bids</h4><table class="t"><tr><th>Round</th>${Object.keys(ICON).map(k => `<th>${ICON[k]}</th>`).join('')}</tr>${v.results.map(r => `<tr><td>${r.round}</td>${Object.keys(ICON).map(k => `<td>${r.shapes[k] ?? '—'}</td>`).join('')}</tr>`).join('')}</table></div>` : '';
    const mine = v.myBoard ? `<div class="box"><h4>Your board · won ${Object.entries(v.myWon).map(([k, n]) => `${ICON[k]}×${n}`).join(' ')}</h4>${board(v.myBoard)}<div class="small muted" style="margin-top:6px">Coins left: ${v.myCoins.join(' ') || 'none'}</div></div>` : '';
    const fin = v.final ? `<div class="subgrid" style="margin-top:12px">${ctx.players.map((p, i) => `<div class="box"><h4>${esc(p.name)} · ${v.final[i].lines} line${v.final[i].lines === 1 ? '' : 's'}</h4>${board(v.boards[i], v.final[i].filled)}</div>`).join('')}</div>` : '';
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}/7</span>`, !controls) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, !v.alive.includes(i) ? '<span class="tag">out</span>' : (v.phase === 'name' ? v.named[i] : v.bidDone[i]) ? '✓' : '')).join('')}</div>` + controls +
      `<div class="subgrid" style="margin-top:12px">${mine}${names}${res}</div>` + fin;
    on(el, '[data-shape]', 'click', b => ctx.send({ type: 'name', shape: b.dataset.shape }));
    on(el, '[data-coin]', 'click', b => { const k = +b.dataset.coin; ui.coins = ui.coins.includes(k) ? ui.coins.filter(x => x !== k) : [...ui.coins, k]; ctx.rerender(); });
    const bb = $('#ab-bid', el); if (bb) bb.addEventListener('click', () => ctx.send({ type: 'bid', coins: ui.coins }));
  },
};
