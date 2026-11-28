/* ================= THE GENIUS — death matches and finals ================= */
Object.assign(RULES, {
  'indian-poker': { players: '2 players', blurb: 'Your card is on your forehead: you see your rival\'s card, never your own. Bet on what you can\'t see.', html: `<h4>Rules</h4><ul><li>20 cards: two each of 1–10. Each hand you ante 1 and get one card that only your opponent can see.</li><li>Bet in turns: check, bet/raise, call or fold. Higher card takes the pot; equal cards carry the pot to the next hand.</li><li>Folding while holding a 10 costs a 10-chip penalty.</li><li>Run out of chips and you lose.</li></ul>` },
  'indian-holdem': { players: '2 players', blurb: 'Indian Poker with two community cards: Three of a Kind > Straight > Pair > High Card.', html: `<h4>Rules</h4><ul><li>40 cards: four each of 1–10. You see your rival's card and the two community cards, but not your own card.</li><li>Your hand is your card plus the two community cards: Three of a Kind > Straight > Pair > High Card.</li><li>Folding with a Straight or better costs 10 chips. Run out of chips and you lose.</li></ul>` },
  'double-sided-poker': { players: '2 players', blurb: 'Every card has two numbers. Bet, then choose which side to play — or risk both.', adapted: 'The exact show rules were not published; this keeps the double-sided card and double bet.', html: `<h4>Rules</h4><ul><li>Each card has two different numbers (0–49), one odd and one even. You see both sides of your card; your rival sees only its front.</li><li>Bet as in poker, then secretly choose which side to play. Higher number wins the pot.</li><li>Or play <b>both</b>: you win only if both sides beat your rival — then the pot doubles and you take a 10-chip bonus.</li></ul>` },
  'black-and-white': { players: '2 players', blurb: 'Tiles 0–8: evens are black, odds white. Play blind, see only colours — and never the numbers.', html: `<h4>Rules</h4><ul><li>Each player has tiles 0–8. Even tiles are black, odd tiles are white.</li><li>The leader plays a tile face down; the follower sees only its colour and answers with a tile. The higher number scores a point — but the numbers are never revealed.</li><li>The round winner leads next; after a tie the same player leads. Most points after 9 rounds wins.</li></ul>` },
  'black-and-white-2': { players: '2 players', blurb: '99 points to bid across nine rounds. 0–9 shows black, 10+ shows white.', html: `<h4>Rules</h4><ul><li>Each player has 99 points. The leader bids first; bids of 0–9 show black, 10 or more show white.</li><li>The higher bid wins the round and leads the next. Spent points are gone. A five-light lamp shows roughly how many points each player has left.</li><li>First to 5 round wins takes the game.</li></ul>` },
  'betting-black-and-white': { players: '2 players', blurb: 'Order all ten tiles, spread 30 chips across them, then face off pair by pair.', html: `<h4>Rules</h4><ul><li>Each player orders tiles 0–9 and spreads 30 chips across them (at least 1 each).</li><li>Tiles face off in order. If the stakes differ, the lower bettor folds or matches (using chips from a later tile or chips already won).</li><li>Higher tile takes the pot; a tie returns the chips; a fold forfeits. Most chips wins.</li></ul>` },
  'winning-streak': { players: '1–6 players', blurb: 'Beat the machine at rock-paper-scissors as many times in a row as you can.', html: `<h4>Rules</h4><ul><li>Each player in turn plays rock-paper-scissors against the machine until they lose. Draws don't break a streak.</li><li>Each player gets two attempts. The longest winning streak survives.</li></ul>` },
  'betting-rps': { players: '2 players', blurb: 'One player duels the crowd at rock-paper-scissors while the other bets on the result.', html: `<h4>Rules</h4><ul><li>11 rounds. The player behind chooses who duels and who bets.</li><li>The duelist throws against a random spectator: a win earns the round's reward (1–4 chips), a loss costs it.</li><li>The bettor stakes chips on win, lose or draw: right pays 1× (draw pays 2×), wrong loses the stake.</li><li>More chips after 11 rounds wins.</li></ul>` },
  'sun-moon-star': { players: '2 players', blurb: 'Ten hidden players each choose a symbol. Bet on which is most common.', adapted: 'Adapted: the hidden players are simulated, and you get a peek at three of them.', html: `<h4>Rules</h4><ul><li>Each round ten hidden players pick sun, moon or star. You see three of them.</li><li>Both players secretly pick a symbol and stake up to half the opponent's chips. Correct: win twice the stake. Wrong: lose it.</li><li>Ten rounds, or until someone runs dry.</li></ul>` },
  'gyul-hap': { players: '1–6 players', blurb: 'Find sets of three where every feature is all the same or all different. Call Gyul when none remain.', html: `<h4>Rules</h4><ul><li>Nine cards, each with a shape, a shape colour and a background colour.</li><li>A <b>Hap</b> is three cards where each feature is all the same or all different. Call one on your turn: +1 if right, −1 if wrong or already called.</li><li>Call <b>Gyul!</b> when no Hap remains: +3 if right, −1 if wrong. Five passes in a row end the round.</li></ul>` },
  'same-picture-hunt': { players: '2 players', blurb: 'Open panels to find the picture on your conveyor belt. Remember where everything is.', html: `<h4>Rules</h4><ul><li>16 panels hide 16 pictures. Your belt shows the picture you need next.</li><li>Open a panel: if it matches, step forward and go again. If not, your belt rolls back one card and your turn ends. Panels close again — remember what you saw.</li><li>Reach the end of the belt to win; roll off the back and you lose.</li></ul>` },
  'same-number-hunt': { players: '2 players', blurb: 'Memorise 16 panels of numbers and signs, then buzz in with number · sign · number = target.', html: `<h4>Rules</h4><ul><li>16 panels hide 1–12 and + − × ÷. They're shown briefly, then hidden.</li><li>Each round shows a target. Buzz and call three panels: number, sign, number. Correct scores 1.</li><li>A wrong answer passes the chance to the opponent; panels from wrong answers stay revealed. First to the target score wins.</li></ul>` },
  'quattro': { players: '2 players', blurb: 'Trade blind with six virtual players to build four cards of different values and colours.', html: `<h4>Rules</h4><ul><li>26 cards: 1–6 in four colours plus two black 0s. You get four cards; open one face up.</li><li>Take turns trading a hidden card blind with one of six virtual players (each once), or pass.</li><li>A <b>Quattro</b> is four cards all different in value and colour (no black). Quattro beats no Quattro; otherwise the higher total wins.</li></ul>` },
  'truth-detector': { players: '2 players', blurb: 'Ask about your rival\'s 4-digit code — every answer must be a lie.', html: `<h4>Rules</h4><ul><li>Write a secret code of four different digits.</li><li>On your turn ask a question about your rival's code. They must answer with a lie (the game won't let them tell the truth).</li><li>Or guess the full code. A correct guess wins; a wrong one passes the turn.</li></ul>` },
  'mystery-sign': { players: '2 players', blurb: 'A secret operation hides behind a sign. Feed it numbers and crack the rule.', html: `<h4>Rules</h4><ul><li>Each round hides an operation, like "A ◆ B". For each hint one player names A and the other names B, and the result is shown.</li><li>To answer, give the results for three test pairs. Right +1; wrong −1 and you're out of that hint.</li><li>Most points after all rounds wins.</li></ul>` },
  'twelve-janggi': { players: '2 players', blurb: 'Korean mini-chess on a 3×4 board: capture pieces and drop them back as your own.', html: `<h4>Pieces</h4><ul><li><b>King</b>: one step any way. <b>General</b>: one step orthogonally. <b>Minister</b>: one step diagonally. <b>Man</b>: one step forward — it becomes a <b>Lord</b> (orthogonal + forward diagonals) on the far row.</li></ul><h4>Rules</h4><ul><li>Captured pieces join your hand. Instead of moving, drop one on any empty square outside the enemy's back row.</li><li>Win by capturing the king, or by surviving a full turn with your king on the enemy's back row.</li></ul>` },
  'memory-maze': { players: '2 players', blurb: 'A 7×7 maze of invisible walls. Hit one and you\'re back at the start.', html: `<h4>Rules</h4><ul><li>32 invisible walls hide between squares. Each turn move exactly 3 steps (twice per game you may move 6).</li><li>Cross a wall and your move fails — you return to the start. You must remember where the walls are, yours and your rival's.</li><li>First to reach the far corner wins.</li></ul>` },
  'monorail': { players: '2 players', blurb: 'Lay shared track tiles. Whoever closes the loop through both stations wins.', html: `<h4>Rules</h4><ul><li>Two stations sit side by side. Players share 16 track tiles (6 straight, 10 curved).</li><li>On your turn place 1–3 tiles in one straight row or column, at least one touching the track. The track doesn't need to connect as you go.</li><li>Whoever places the tile that completes one closed loop through every tile wins.</li><li>At the start of your turn you may declare the loop impossible: your rival must finish it alone, or you win.</li></ul>` },
  'number-janggi': { players: '2 players', blurb: 'Hidden numbers, mines and a king on a 6×9 board. Battles turn on the sum of ten.', html: `<h4>Rules</h4><ul><li>Each side has numbers 1–10, three mines and a king, hidden from the opponent.</li><li>Move one piece one square. Moving into an enemy starts a battle: if the two numbers add to 10 or more the higher wins, otherwise the lower wins; equal numbers both fall. Mines destroy attackers. A king that attacks dies.</li><li>Win by capturing the king, wiping out every enemy number, or walking your king to the far row.</li></ul>` },
  'laser-chess': { players: '2 players', blurb: 'Move or turn one piece, then fire your laser through a maze of mirrors.', html: `<h4>Pieces</h4><ul><li><b>Pyramids</b> have one mirrored corner; <b>scarabs</b> are mirrored on both sides and can swap places with a neighbour; <b>guards</b> block lasers from the front.</li></ul><h4>Rules</h4><ul><li>Each turn move one piece one square (any direction) or rotate it 90°. Then your laser fires.</li><li>Any piece hit on an unmirrored side is destroyed — even your own. Hit the enemy king to win.</li></ul>` },
  'tactical-yutnori': { players: '2 players', blurb: 'Korean yut with a twist: you choose how your two sticks land.', html: `<h4>Rules</h4><ul><li>Four sticks decide each move: you set your two, the other two fall at random. Flat sides: 0 = Mo (5), 1 = Back-do (−1), 2 = Gae (2), 3 = Geol (3), 4 = Yut (4).</li><li>Yut and Mo throw again. Landing on a rival captures it (and throws again); landing on your own piece stacks them.</li><li>Corners and the centre take shortcuts. Bring both pieces home to win.</li></ul>` },
});
Object.assign(ART, { 'indian-poker': 'cards', 'indian-holdem': 'cards', 'double-sided-poker': 'cards', 'black-and-white': 'shade', 'black-and-white-2': 'bars', 'betting-black-and-white': 'coins', 'winning-streak': 'arrows', 'betting-rps': 'target', 'sun-moon-star': 'either', 'gyul-hap': 'grid:3', 'same-picture-hunt': 'eye', 'same-number-hunt': 'magic', 'quattro': 'cards', 'truth-detector': 'question', 'mystery-sign': 'number:◆', 'twelve-janggi': 'chess', 'memory-maze': 'loop', 'monorail': 'link', 'number-janggi': 'chess', 'laser-chess': 'target', 'tactical-yutnori': 'dice' });

const G_SYM = { sun: '☀', moon: '☾', star: '★' };
function headsUpUI(el, v, ctx, opts = {}) {
  const ui = ctx.ui, me = ctx.seat, h = v.hand;
  const myTurn = h && h.toAct === me && v.phase === 'bet' && !v.over;
  let html = statusBar(v.over ? 'Game over' : v.phase === 'between' ? 'Next hand…' : v.phase === 'side' ? 'Choose which side to play.' : myTurn ? 'Your bet.' : 'Opponent to act…', v.deadline, `<span class="tag">Hand ${v.handNo}</span>${v.carry ? `<span class="tag">Carry ${v.carry}</span>` : ''}`, !myTurn);
  html += scoreChips(ctx, v.chips, { label: 'chips', turn: h ? h.toAct : null });
  if (h && v.seen) html += `<div class="row" style="justify-content:center;gap:40px;margin:14px 0">${opts.table(v, ctx)}<div class="col" style="align-items:center"><div class="muted small">POT</div><div class="big-num">${h.pot}</div></div></div>`;
  if (myTurn) { const toCall = h.bet - h.committed[me]; ui.r = Math.max(h.bet + 1, Math.min(h.cap, ui.r || h.bet + 1)); html += `<div class="box"><div class="row">${toCall ? `<button class="btn gold" data-a="call">Call ${toCall}</button>` : '<button class="btn" data-a="check">Check</button>'}${h.bet < h.cap ? `Raise to <input class="input num" id="hu-r" value="${ui.r}"><button class="btn gold" data-a="raise">Raise</button>` : ''}<button class="btn ghost" data-a="fold">Fold</button></div></div>`; }
  if (v.phase === 'side' && h.side && !h.side[me] && opts.sides) html += opts.sides(v, ctx);
  if (v.last && v.phase === 'between') html += `<div class="box" style="margin-top:12px"><h4>Last hand</h4>${opts.last ? opts.last(v.last, ctx) : ''}${v.last.winner === null ? ' · tie' : ` · <b>${esc(ctx.name(v.last.winner))}</b> wins`}</div>`;
  el.innerHTML = html;
  const r = $('#hu-r', el); if (r) r.addEventListener('input', () => ui.r = Number(r.value) || 0);
  on(el, '[data-a]', 'click', b => ctx.send(b.dataset.a === 'raise' ? { type: 'raise', to: ui.r } : { type: b.dataset.a }));
  on(el, '[data-side]', 'click', b => ctx.send({ type: 'side', side: b.dataset.side }));
}
const bigCard = (n, label, back) => `<div class="col" style="align-items:center"><div class="muted small">${label}</div>${back ? '<span class="pcard back lg"></span>' : numCard(n, 'lg')}</div>`;
GameUI['indian-poker'] = { render: (el, v, ctx) => headsUpUI(el, v, ctx, { table: v => bigCard(v.seen.opp, `${ctx.name(1 - ctx.seat)}'S CARD`) + bigCard(null, 'YOUR CARD (hidden)', true), last: l => l.cards ? `Cards: ${l.cards.map((c, i) => `${esc(ctx.name(i))} ${c}`).join(' vs ')}` : 'Folded' }) };
GameUI['indian-holdem'] = { render: (el, v, ctx) => headsUpUI(el, v, ctx, { table: v => bigCard(v.seen.opp, `${ctx.name(1 - ctx.seat)}'S CARD`) + `<div class="col" style="align-items:center"><div class="muted small">COMMUNITY</div><div class="cards">${v.hand.board.map(c => numCard(c, 'lg')).join('')}</div><div class="small">Their hand: <b>${esc(v.seen.oppHand)}</b></div></div>` + bigCard(null, 'YOUR CARD', true), last: l => l.cards ? `${l.cards.map((c, i) => `${esc(ctx.name(i))} ${c} (${l.hands[i]})`).join(' vs ')}` : 'Folded' }) };
GameUI['double-sided-poker'] = { render: (el, v, ctx) => headsUpUI(el, v, ctx, { table: v => `<div class="col" style="align-items:center"><div class="muted small">YOUR CARD</div><div class="cards">${numCard(v.seen.mine.a, 'lg')}${numCard(v.seen.mine.b, 'lg dim')}</div><div class="small muted">front · back</div></div>` + bigCard(v.seen.opp.shown, 'THEIR FRONT'), sides: v => `<div class="row"><button class="btn gold" data-side="a">Play front (${v.seen.mine.a})</button><button class="btn gold" data-side="b">Play back (${v.seen.mine.b})</button><button class="btn" data-side="both">Both sides (double or nothing)</button></div>`, last: l => l.cards ? l.cards.map((c, i) => `${esc(ctx.name(i))} ${c.a}/${c.b} → ${l.sides[i]}`).join(' vs ') : 'Folded' }) };

function bwTile(t) { return `<span class="pcard num ${t % 2 ? '' : 'back'}" style="${t % 2 ? 'background:#f2f2f2;color:#111' : 'background:#111;color:#fff;border-color:#444'}">${t}</span>`; }
GameUI['black-and-white'] = {
  render(el, v, ctx) {
    const me = ctx.seat, can = !v.over && ((v.phase === 'lead' && v.leader === me) || (v.phase === 'follow' && v.leader !== me));
    el.innerHTML = statusBar(v.over ? 'Game over' : can ? (v.phase === 'lead' ? 'You lead — play a tile face down.' : `Your rival played a ${v.leadColor.toUpperCase()} tile. Answer.`) : 'Waiting…', null, `<span class="tag">Round ${v.round}</span>`, !can) + scoreChips(ctx, v.pts, { label: 'pts', turn: v.phase === 'lead' ? v.leader : 1 - v.leader }) +
      (v.leadColor ? `<div class="center" style="margin:10px"><span class="pcard lg" style="background:${v.leadColor === 'white' ? '#f2f2f2' : '#111'};border-color:#555"></span></div>` : '') +
      (v.myHand ? `<div class="box"><h4>Your tiles${can ? ' — tap to play' : ''}</h4><div class="cards">${v.myHand.map(t => `<span ${can ? `data-t="${t}" style="cursor:pointer"` : ''}>${bwTile(t)}</span>`).join('')}</div><div class="small muted" style="margin-top:8px">Rival has left: ${v.oppLeft.map(c => c === 'white' ? '⚪' : '⚫').join(' ')}</div></div>` : '') +
      `<div class="box" style="margin-top:10px"><h4>History (numbers stay secret)</h4>${v.hist.map(h => `<div class="small">R${h.round}: ${esc(ctx.name(h.leader))} led ${h.colors[0] === 'white' ? '⚪' : '⚫'} vs ${h.colors[1] === 'white' ? '⚪' : '⚫'} — ${h.winner === null ? 'tie' : esc(ctx.name(h.winner))}</div>`).join('') || '—'}</div>`;
    on(el, '[data-t]', 'click', b => ctx.send({ tile: Number(b.dataset.t) }));
  },
};
GameUI['black-and-white-2'] = {
  render(el, v, ctx) {
    const me = ctx.seat, can = !v.over && ((v.phase === 'lead' && v.leader === me) || (v.phase === 'follow' && v.leader !== me));
    const lamp = n => '●'.repeat(n) + '○'.repeat(5 - n);
    el.innerHTML = statusBar(v.over ? 'Game over' : can ? (v.phase === 'lead' ? 'You lead — bid points.' : `Your rival bid ${v.leadColor === 'white' ? 'WHITE (10+)' : 'BLACK (0–9)'}.`) : 'Waiting…', null, `<span class="tag">Round ${v.round}</span>`, !can) +
      `<div class="score-row">${[0, 1].map(i => nameChip(ctx, i, `<b>${v.wins[i]}</b> wins · <span style="color:#e50914;letter-spacing:2px">${lamp(v.lamps[i])}</span>`)).join('')}</div>` +
      (v.myPts !== null ? `<div class="box"><h4>You have ${v.myPts} points</h4>${can ? `<form class="row" id="bw2"><input class="input num" id="bw2b" value="0"><button class="btn gold">Bid</button></form>` : ''}</div>` : '') +
      `<div class="box" style="margin-top:10px"><h4>History</h4>${v.hist.map(h => `<div class="small">R${h.round}: ${h.colors.map(c => c === 'white' ? '⚪' : '⚫').join(' vs ')} — ${h.winner === null ? 'tie' : esc(ctx.name(h.winner))}</div>`).join('') || '—'}</div>`;
    const f = $('#bw2', el); if (f) f.addEventListener('submit', e => { e.preventDefault(); ctx.send({ bid: Number($('#bw2b', el).value) }); });
  },
};
GameUI['betting-black-and-white'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    let html = statusBar(v.over ? 'Game over' : v.phase === 'arrange' ? (v.done[me] ? 'Locked — waiting…' : 'Order your tiles and spread 30 chips.') : v.lower === me ? 'Your stake is lower: match or fold.' : `Pair ${v.idx + 1}…`, v.deadline, '', false) + scoreChips(ctx, v.chips, { label: 'chips won' });
    if (v.phase === 'arrange' && me >= 0 && !v.done[me]) {
      ui.order = ui.order || [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; ui.bets = ui.bets || Array(10).fill(3);
      const tot = ui.bets.reduce((t, x) => t + x, 0);
      html += `<div class="box"><h4>Your order · chips ${tot}/30 (tap ◀ to move a tile left)</h4><div class="row" style="gap:6px">${ui.order.map((t, i) => `<div class="col" style="align-items:center;gap:3px"><button class="btn sm" data-mv="${i}">◀</button>${bwTile(t)}<button class="btn sm" data-bu="${i}">+</button><b>${ui.bets[i]}</b><button class="btn sm" data-bd="${i}">−</button></div>`).join('')}</div><button class="btn gold" id="bbw-go" style="margin-top:10px" ${tot === 30 ? '' : 'disabled'}>Lock in</button></div>`;
    }
    if (v.phase === 'match' && v.myPlan) {
      html += `<div class="box"><h4>Pair ${v.idx + 1}: your tile ${v.myPlan.order[v.idx]} (${v.myPlan.bets[v.idx]} chips) vs a ${v.oppColor} tile (${v.oppBet} chips)</h4>${v.lower === me ? `<div class="row"><button class="btn gold" data-match="-1">Match with won chips</button>${v.myPlan.bets.map((b, j) => j > v.idx && b > 1 ? `<button class="btn sm" data-match="${j}">From tile #${j + 1} (${b})</button>` : '').join('')}<button class="btn ghost" id="bbw-fold">Fold</button></div>` : ''}</div>`;
    }
    html += `<div class="box" style="margin-top:10px"><h4>Results</h4>${v.hist.map(h => `<div class="small">#${h.i + 1}: ${h.fold !== undefined ? esc(ctx.name(h.fold)) + ' folded' : `${h.tiles[0]} vs ${h.tiles[1]} → ${h.winner === null ? 'tie' : esc(ctx.name(h.winner)) + ' +' + h.pot}`}</div>`).join('') || '—'}</div>`;
    el.innerHTML = html;
    on(el, '[data-mv]', 'click', b => { const i = +b.dataset.mv; if (i > 0) { [ui.order[i - 1], ui.order[i]] = [ui.order[i], ui.order[i - 1]]; [ui.bets[i - 1], ui.bets[i]] = [ui.bets[i], ui.bets[i - 1]]; } ctx.rerender(); });
    on(el, '[data-bu]', 'click', b => { ui.bets[+b.dataset.bu]++; ctx.rerender(); });
    on(el, '[data-bd]', 'click', b => { const i = +b.dataset.bd; ui.bets[i] = Math.max(1, ui.bets[i] - 1); ctx.rerender(); });
    const go = $('#bbw-go', el); if (go) go.addEventListener('click', () => ctx.send({ type: 'arrange', order: ui.order, bets: ui.bets }));
    on(el, '[data-match]', 'click', b => ctx.send({ type: 'match', from: Number(b.dataset.match) }));
    const fo = $('#bbw-fold', el); if (fo) fo.addEventListener('click', () => ctx.send({ type: 'fold' }));
  },
};
const RPS = { rock: '✊', paper: '✋', scissors: '✌' };
GameUI['winning-streak'] = {
  render(el, v, ctx) {
    const cur = v.order[v.turn], mine = cur === ctx.seat && !v.over;
    el.innerHTML = statusBar(v.over ? 'Game over' : mine ? `Your streak: ${v.cur[ctx.seat]}. Throw!` : `${ctx.name(cur)} is playing…`, null, '', !mine) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, `best <b>${v.best[i]}</b> · try ${Math.min(v.attempt[i] + 1, v.tries)}/${v.tries}`, i === cur ? 'turn' : '')).join('')}</div>` +
      (v.last ? `<div class="center" style="font-size:60px;gap:30px;display:flex;margin:10px">${RPS[v.last.hand]}<span style="font-size:24px;align-self:center">${v.last.res.toUpperCase()}</span>${RPS[v.last.machine]}</div>` : '') +
      (mine ? `<div class="row" style="justify-content:center">${Object.keys(RPS).map(k => `<button class="btn lg" data-h="${k}" style="font-size:40px">${RPS[k]}</button>`).join('')}</div>` : '');
    on(el, '[data-h]', 'click', b => ctx.send({ hand: b.dataset.h }));
  },
};
GameUI['betting-rps'] = {
  render(el, v, ctx) {
    const me = ctx.seat, ui = ctx.ui; ui.stake = ui.stake ?? 1;
    let html = statusBar(v.over ? 'Game over' : v.phase === 'choose' ? (v.leader === me ? 'You lead: duel or bet?' : 'The leader is choosing…') : (v.subDone[me] ? 'Waiting…' : v.duelist === me ? 'Throw against the crowd!' : 'Bet on the duel.'), null, `<span class="tag">Round ${v.round}/11 · reward ${v.reward}</span>`, false) + scoreChips(ctx, v.chips, { label: 'chips' });
    if (v.phase === 'choose' && v.leader === me) html += `<div class="row"><button class="btn gold lg" data-role="duel">Duel</button><button class="btn lg" data-role="bet">Bet</button></div>`;
    if (v.phase === 'play' && !v.subDone[me]) html += v.duelist === me ? `<div class="row">${Object.keys(RPS).map(k => `<button class="btn lg" data-h="${k}" style="font-size:40px">${RPS[k]}</button>`).join('')}</div>` : `<div class="box"><div class="row">Stake <input class="input num" id="brs" value="${ui.stake}">${['win', 'lose', 'draw'].map(c => `<button class="btn gold" data-call="${c}">${c.toUpperCase()}</button>`).join('')}</div></div>`;
    html += `<div class="box" style="margin-top:10px"><h4>History</h4>${v.hist.map(h => `<div class="small">R${h.round}: ${esc(ctx.name(h.d))} ${RPS[h.hand]} vs ${RPS[h.crowd]} → ${h.res}; bet ${h.call} ${h.gain >= 0 ? '+' : ''}${h.gain}</div>`).join('') || '—'}</div>`;
    el.innerHTML = html;
    on(el, '[data-role]', 'click', b => ctx.send({ role: b.dataset.role }));
    on(el, '[data-h]', 'click', b => ctx.send({ hand: b.dataset.h }));
    const st = $('#brs', el); if (st) st.addEventListener('input', () => ui.stake = Number(st.value) || 0);
    on(el, '[data-call]', 'click', b => ctx.send({ call: b.dataset.call, stake: ui.stake }));
  },
};
GameUI['sun-moon-star'] = {
  render(el, v, ctx) {
    const me = ctx.seat, ui = ctx.ui; ui.stake = ui.stake || 1;
    el.innerHTML = statusBar(v.over ? 'Game over' : v.subDone[me] ? 'Waiting…' : 'Pick the most common symbol and stake chips.', null, `<span class="tag">Round ${v.round}/10</span>`, v.subDone[me]) + scoreChips(ctx, v.chips, { label: 'chips' }) +
      `<div class="box"><h4>Your peek at three hidden players</h4><div style="font-size:44px">${(v.hint || []).map(x => G_SYM[x]).join(' ')}</div></div>` +
      (!v.subDone[me] && !v.over ? `<div class="row" style="margin-top:10px">Stake <input class="input num" id="sms" value="${ui.stake}">${Object.keys(G_SYM).map(k => `<button class="btn gold lg" data-sym="${k}" style="font-size:26px">${G_SYM[k]} ${k}</button>`).join('')}</div>` : '') +
      `<div class="box" style="margin-top:10px"><h4>History</h4>${v.hist.map(h => `<div class="small">R${h.round}: ☀ ${h.tally.sun} ☾ ${h.tally.moon} ★ ${h.tally.star} · picks ${h.picks.map(p => G_SYM[p]).join(' / ')}</div>`).join('') || '—'}</div>`;
    const st = $('#sms', el); if (st) st.addEventListener('input', () => ui.stake = Number(st.value) || 1);
    on(el, '[data-sym]', 'click', b => ctx.send({ sym: b.dataset.sym, stake: ui.stake }));
  },
};
GameUI['gyul-hap'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, mine = v.turn === ctx.seat && !v.over; if (!mine) ui.p = []; ui.p = ui.p || [];
    const SH = ['circle', 'square', 'triangle'], FC = ['#e50914', '#f5c518', '#2f7bff'], BG = ['#111', '#f2f2f2', '#7d7d7d'];
    const card = (c, i) => { const [s, f, b] = c; const shape = s === 0 ? `<circle cx="40" cy="40" r="24" fill="${FC[f]}"/>` : s === 1 ? `<rect x="16" y="16" width="48" height="48" fill="${FC[f]}"/>` : `<polygon points="40,12 68,64 12,64" fill="${FC[f]}"/>`; return `<div data-c="${i}" style="cursor:${mine ? 'pointer' : 'default'};border-radius:8px;outline:${ui.p.includes(i) ? '4px solid #e50914' : '1px solid #333'}"><svg viewBox="0 0 80 80" width="96" height="96" style="display:block;border-radius:8px;background:${BG[b]}">${shape}</svg><div class="center small muted">${i + 1}</div></div>`; };
    el.innerHTML = statusBar(v.over ? 'Game over' : mine ? 'Your turn: pick 3 cards for HAP, call GYUL, or pass.' : `${ctx.name(v.turn)} is thinking…`, v.deadline, `<span class="tag">Round ${v.round}/${v.rounds}</span><span class="tag">Passes ${v.passes}/5</span>`, !mine) + scoreChips(ctx, v.pts, { label: 'pts', turn: v.turn }) +
      `<div style="display:grid;grid-template-columns:repeat(3,auto);gap:10px;justify-content:center">${v.cards.map(card).join('')}</div>` +
      (mine ? `<div class="row center" style="margin-top:12px"><button class="btn gold lg" id="gh-hap" ${ui.p.length === 3 ? '' : 'disabled'}>HAP!</button><button class="btn lg" id="gh-gyul">GYUL!</button><button class="btn ghost lg" id="gh-pass">Pass</button></div>` : '') +
      `<div class="box" style="margin-top:12px"><h4>Haps found</h4>${v.found.map(k => k.split(',').map(x => +x + 1).join('-')).join(' · ') || '—'}${v.remaining ? `<div class="small muted">Missed: ${v.remaining.map(k => k.split(',').map(x => +x + 1).join('-')).join(' · ') || 'none'}</div>` : ''}</div>`;
    on(el, '[data-c]', 'click', b => { if (!mine) return; const i = +b.dataset.c; ui.p = ui.p.includes(i) ? ui.p.filter(x => x !== i) : ui.p.length < 3 ? [...ui.p, i] : ui.p; ctx.rerender(); });
    const h = $('#gh-hap', el); if (h) h.addEventListener('click', () => { ctx.send({ type: 'hap', picks: ui.p }); ui.p = []; });
    const g = $('#gh-gyul', el); if (g) g.addEventListener('click', () => ctx.send({ type: 'gyul' }));
    const p = $('#gh-pass', el); if (p) p.addEventListener('click', () => ctx.send({ type: 'pass' }));
  },
};
GameUI['same-picture-hunt'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, mine = v.turn === ctx.seat && !v.over; clearTimeout(ui.t);
    const belt = i => `<div class="row" style="gap:6px;align-items:center"><b style="width:120px">${esc(ctx.name(i))}</b><span class="muted small">card ${v.pos[i]}/20</span>${v.targets[i].map((p, k) => `<span style="font-size:${k ? 22 : 40}px;opacity:${k ? .45 : 1}">${v.pics[p]}</span>`).join('')}</div>`;
    el.innerHTML = statusBar(v.over ? 'Game over' : mine ? 'Open the panel that hides your next picture.' : `${ctx.name(v.turn)} is searching…`, v.deadline, '', !mine) + `<div class="box">${belt(0)}${belt(1)}</div>` +
      `<div style="display:grid;grid-template-columns:repeat(4,84px);gap:8px;justify-content:center;margin-top:14px">${Array.from({ length: 16 }, (_, k) => { const open = (v.open && v.open.k === k) || v.panels; const pic = v.panels ? v.panels[k] : v.open && v.open.k === k ? v.open.pic : null; return `<div data-k="${k}" style="height:84px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:${open ? 46 : 22}px;cursor:${mine ? 'pointer' : 'default'};background:${open ? '#f2f2f2' : 'linear-gradient(180deg,#2b2b2b,#1b1b1b)'};border:1px solid #333;color:#777">${open ? v.pics[pic] : String.fromCharCode(65 + k)}</div>`; }).join('')}</div>`;
    on(el, '[data-k]', 'click', b => { if (mine) ctx.send({ panel: +b.dataset.k }); });
    if (v.open) ui.t = setTimeout(() => ctx.rerender(), 2600);
  },
};
GameUI['same-number-hunt'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, floor = v.floor === me && !v.over; if (!floor) ui.p = []; ui.p = ui.p || [];
    el.innerHTML = statusBar(v.over ? 'Game over' : v.phase === 'memo' ? 'MEMORISE the panels!' : floor ? `Call number · sign · number = ${v.target}` : v.floor !== null ? `${ctx.name(v.floor)} has the floor…` : 'Buzz when you know it!', v.deadline, '', false) + scoreChips(ctx, v.pts, { label: `/ ${v.goal}`, turn: v.floor }) +
      (v.target ? `<div class="center"><div class="col" style="align-items:center"><div class="muted small">TARGET</div><div class="big-num">${v.target}</div></div></div>` : '') +
      `<div style="display:grid;grid-template-columns:repeat(4,80px);gap:8px;justify-content:center;margin:12px 0">${v.panels.map((p, k) => `<div data-k="${k}" style="height:70px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-family:var(--logo);font-size:34px;cursor:${floor ? 'pointer' : 'default'};background:${p !== null ? '#f2f2f2' : ui.p.includes(k) ? '#e50914' : '#222'};color:${p !== null ? '#111' : '#777'};border:1px solid #333">${p !== null ? p : ui.p.includes(k) ? ui.p.indexOf(k) + 1 : String.fromCharCode(65 + k)}</div>`).join('')}</div>` +
      (v.phase === 'play' && v.floor === null && !v.lockout.includes(me) && me >= 0 ? '<div class="center"><button class="buzzer" id="sn-b">BUZZ</button></div>' : '');
    const b = $('#sn-b', el); if (b) b.addEventListener('click', () => ctx.send({ type: 'buzz' }));
    on(el, '[data-k]', 'click', x => { if (!floor) return; ui.p.push(+x.dataset.k); if (ui.p.length === 3) { ctx.send({ type: 'answer', picks: ui.p }); ui.p = []; } ctx.rerender(); });
  },
};
GameUI['quattro'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, mine = v.phase === 'trade' && v.turn === me && !v.over;
    const QCOL = { red: '#e5484d', yellow: '#f5c518', green: '#46d369', blue: '#2f7bff', black: '#111' };
    const qc = (c, attrs = '', sel) => c ? `<span class="pcard num lg" ${attrs} style="background:${QCOL[c.c]};color:${c.c === 'yellow' ? '#111' : '#fff'};border-color:${sel ? '#fff' : 'transparent'};cursor:pointer">${c.v}</span>` : '<span class="pcard back lg"></span>';
    let html = statusBar(v.over ? 'Game over' : v.phase === 'open' ? 'Choose one card to open face up.' : mine ? 'Trade a hidden card with a virtual player, or pass.' : 'Opponent\'s turn…', null, '', !mine && v.phase !== 'open');
    if (v.myHand) html += `<div class="box"><h4>Your cards ${v.opened[me] !== null ? '(opened card cannot be traded)' : ''}</h4><div class="cards">${v.myHand.map((c, i) => qc(c, `data-card="${i}"`, ui.card === i || v.opened[me] === i)).join('')}</div></div>`;
    html += `<div class="box" style="margin-top:10px"><h4>Open cards</h4>${[0, 1].map(i => `<span class="tag">${esc(ctx.name(i))}: ${v.openCards[i] ? v.openCards[i].c + ' ' + v.openCards[i].v : '—'} · traded ${v.traded[i].length}/6</span>`).join(' ')}</div>`;
    if (mine) html += `<div class="row" style="margin-top:10px">${Array.from({ length: 6 }, (_, k) => `<button class="btn ${v.traded[me].includes(k) ? '' : 'gold'}" data-vp="${k}" ${v.traded[me].includes(k) || ui.card === undefined ? 'disabled' : ''}>Trade with #${k + 1}</button>`).join('')}<button class="btn ghost" id="q-pass">Pass</button></div>`;
    if (v.hands) html += `<div class="box" style="margin-top:10px"><h4>Final hands</h4>${v.hands.map((h, i) => `<div class="row small">${esc(ctx.name(i))}: ${h.map(c => qc(c)).join('')}</div>`).join('')}</div>`;
    el.innerHTML = html;
    on(el, '[data-card]', 'click', b => { const i = +b.dataset.card; if (v.phase === 'open' && v.opened[me] === null) return ctx.send({ card: i }); if (i !== v.opened[me]) { ui.card = i; ctx.rerender(); } });
    on(el, '[data-vp]', 'click', b => { ctx.send({ type: 'trade', card: ui.card, virtual: +b.dataset.vp }); ui.card = undefined; });
    const p = $('#q-pass', el); if (p) p.addEventListener('click', () => ctx.send({ type: 'pass' }));
  },
};
GameUI['truth-detector'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    let html = statusBar(v.over ? 'Game over' : v.phase === 'write' ? 'Write your secret code.' : v.phase === 'answer' ? (v.pending ? 'Answer — and you MUST lie.' : 'Your rival is answering…') : v.turn === me ? 'Ask a question or guess the code.' : 'Your rival is asking…', null, v.myCode ? `<span class="tag">Your code: ${v.myCode}</span>` : '', false);
    if (v.phase === 'write' && !v.written[me]) html += `<form class="box row" id="td-w"><input class="input code" id="td-c" maxlength="4" placeholder="1234"><button class="btn gold">Lock code</button></form>`;
    if (v.phase === 'ask' && v.turn === me) html += `<div class="box"><h4>Ask</h4><div class="opt-grid"><button class="btn" data-q="digit">What is digit #</button><select class="input" id="td-k">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(k => `<option value="${k}">${k}</option>`).join('')}</select><button class="btn" data-q="has">Is this digit in it?</button><button class="btn" data-q="sum">Sum of digits</button><button class="btn" data-q="evens">How many even</button><button class="btn" data-q="max">Where is the largest</button></div>
      <form class="row" id="td-g" style="margin-top:10px"><input class="input code" id="td-gc" maxlength="4"><button class="btn gold">Guess the code</button></form></div>`;
    if (v.pending) html += `<div class="box"><h4>${esc(v.pending.q)}</h4><div class="opt-grid">${v.pending.opts.map(o => `<button class="btn sm" data-ans="${o}">${o}</button>`).join('')}</div></div>`;
    html += `<div class="box" style="margin-top:10px"><h4>Questions (every answer is a lie)</h4><div class="qa">${v.qa.map(x => `<div class="${x.by === me ? 'mine' : 'theirs'}">${esc(ctx.name(x.by))}: ${esc(x.q)} → <b>${esc(x.a)}</b></div>`).join('') || '—'}</div></div>`;
    if (v.codes) html += `<div class="box"><h4>Codes</h4>${v.codes.map((c, i) => `${esc(ctx.name(i))}: <b>${c}</b>`).join(' · ')}</div>`;
    el.innerHTML = html;
    const w = $('#td-w', el); if (w) w.addEventListener('submit', e => { e.preventDefault(); ctx.send({ code: $('#td-c', el).value }); });
    on(el, '[data-q]', 'click', b => ctx.send({ kind: b.dataset.q, k: Number(($('#td-k', el) || {}).value) - (b.dataset.q === 'digit' ? 1 : 0) }));
    const g = $('#td-g', el); if (g) g.addEventListener('submit', e => { e.preventDefault(); ctx.send({ type: 'guess', code: $('#td-gc', el).value }); });
    on(el, '[data-ans]', 'click', b => ctx.send({ answer: b.dataset.ans }));
  },
};
GameUI['mystery-sign'] = {
  render(el, v, ctx) {
    const me = ctx.seat;
    let html = statusBar(v.over ? 'Game over' : v.phase === 'hint' ? (v.hintDone[me] ? 'Waiting for the other number…' : `Name a number for ${(v.aFirst ? me === 0 : me === 1) ? 'A' : 'B'}.`) : v.out.includes(me) ? 'You are out for this hint.' : 'Buzz in with the three results when you know the rule.', v.deadline, `<span class="tag">Round ${v.round}/${v.rounds}</span>`, false) + scoreChips(ctx, v.pts, { label: 'pts' });
    html += `<div class="box"><h4>A ◆ B = ?</h4>${v.hints.map(h => `<div style="font-size:20px">${h.A} ◆ ${h.B} = <b>${h.r}</b></div>`).join('') || '<span class="muted">No hints yet</span>'}</div>`;
    if (v.phase === 'hint' && !v.hintDone[me]) html += `<form class="row" id="ms-h" style="margin-top:10px"><input class="input num" id="ms-n" value="${1 + Math.floor(Math.random() * 9)}"><button class="btn gold">Give number</button></form>`;
    if (v.phase === 'buzz' && !v.out.includes(me) && me >= 0) html += `<div class="box" style="margin-top:10px"><h4>Your answer</h4><div class="row">${v.tests.map(([a, b], i) => `${a} ◆ ${b} = <input class="input num" id="ms-a${i}" style="width:70px">`).join(' ')}<button class="btn gold" id="ms-go">Answer</button></div></div>`;
    if (v.answer) html += `<div class="muted small" style="margin-top:8px">Last rule: ${esc(v.answer)}</div>`;
    el.innerHTML = html;
    const h = $('#ms-h', el); if (h) h.addEventListener('submit', e => { e.preventDefault(); ctx.send({ num: Number($('#ms-n', el).value) }); });
    const g = $('#ms-go', el); if (g) g.addEventListener('click', () => ctx.send({ answers: v.tests.map((_, i) => Number($('#ms-a' + i, el).value)) }));
  },
};
GameUI['twelve-janggi'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, mine = v.turn === me && !v.over; if (!mine) ui.sel = null;
    const flip = me === 1, R = r => flip ? 3 - r : r, Cc = c => flip ? 2 - c : c;
    const ICON = { K: '王', G: '將', M: '相', C: '子', H: '侯' };
    const S = 96, dests = mine && ui.sel ? v.moves.filter(m => ui.sel.type === 'move' ? m.type === 'move' && m.from === ui.sel.from : m.type === 'drop' && m.piece === ui.sel.piece).map(m => m.to) : [];
    let svg = `<svg class="board" viewBox="0 0 ${3 * S} ${4 * S}" width="${3 * S}">`;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const i = r * 3 + c, x = Cc(c) * S, y = R(r) * S, p = v.board[i], d = dests.includes(i);
      svg += `<rect x="${x + 2}" y="${y + 2}" width="${S - 4}" height="${S - 4}" rx="6" fill="${r === 0 ? '#2a1d1d' : r === 3 ? '#1d222a' : '#1c1c1c'}" stroke="${d ? '#e50914' : '#333'}" stroke-width="${d ? 4 : 1}" ${d ? `class="hl" data-to="${i}"` : p && p.o === me && mine ? `class="hl" data-from="${i}"` : ''}/>`;
      if (p) svg += `<g pointer-events="none" transform="translate(${x + S / 2} ${y + S / 2}) rotate(${(p.o === 1) !== flip ? 180 : 0})"><polygon points="0,-36 30,-24 34,34 -34,34 -30,-24" fill="${p.o === 0 ? '#e9e1cf' : '#3b3f46'}" stroke="${ui.sel && ui.sel.from === i ? '#e50914' : '#000'}" stroke-width="3"/><text y="14" text-anchor="middle" font-size="34" fill="${p.o === 0 ? '#9a1b1b' : '#9fd3ff'}">${ICON[p.t]}</text></g>`;
    }
    svg += '</svg>';
    const hand = i => v.hand[i].map((t, k) => `<button class="btn sm ${ui.sel && ui.sel.piece === t && i === me ? 'on' : ''}" ${i === me && mine ? `data-drop="${t}"` : 'disabled'}>${ICON[t]}</button>`).join('') || '<span class="muted small">empty</span>';
    el.innerHTML = statusBar(v.over ? 'Game over' : mine ? 'Move a piece or drop a captured one.' : `${ctx.name(v.turn)} is thinking…`, v.deadline, '', !mine) +
      `<div class="row" style="justify-content:center;align-items:flex-start;gap:24px"><div class="boardwrap">${svg}</div><div class="col"><div class="box"><h4>${esc(ctx.name(1 - Math.max(0, me)))}'s hand</h4>${hand(1 - Math.max(0, me))}</div><div class="box"><h4>Your hand</h4>${me >= 0 ? hand(me) : ''}</div><div class="box small">王 King · 將 General · 相 Minister · 子 Man · 侯 Lord</div></div></div>`;
    on(el, '[data-from]', 'click', b => { ui.sel = { type: 'move', from: +b.dataset.from }; ctx.rerender(); });
    on(el, '[data-drop]', 'click', b => { ui.sel = { type: 'drop', piece: b.dataset.drop }; ctx.rerender(); });
    on(el, '[data-to]', 'click', b => { const to = +b.dataset.to; ctx.send(ui.sel.type === 'move' ? { type: 'move', from: ui.sel.from, to } : { type: 'drop', piece: ui.sel.piece, to }); ui.sel = null; });
  },
};
GameUI['memory-maze'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, mine = v.turn === me && !v.over; if (!mine) ui.path = []; ui.path = ui.path || [];
    const N = v.N, S = 64, last = ui.path.length ? ui.path[ui.path.length - 1] : v.pos[Math.max(0, me)], want = ui.dbl ? 6 : 3;
    const nb = x => [x - N, x + N, x % N ? x - 1 : -1, x % N < N - 1 ? x + 1 : -1].filter(y => y >= 0 && y < N * N);
    let svg = `<svg class="board" viewBox="0 0 ${N * S} ${N * S}" width="${N * S}"><rect width="${N * S}" height="${N * S}" fill="#101010"/>`;
    for (let i = 0; i < N * N; i++) { const r = Math.floor(i / N), c = i % N, can = mine && ui.path.length < want && nb(last).includes(i); svg += `<rect x="${c * S + 2}" y="${r * S + 2}" width="${S - 4}" height="${S - 4}" rx="6" fill="${v.goals.includes(i) ? '#3a0a0c' : '#1e1e1e'}" stroke="${can ? '#e50914' : '#2a2a2a'}" stroke-width="${can ? 3 : 1}" ${can ? `class="hl" data-c="${i}"` : ''}/>`; const k = ui.path.indexOf(i); if (k >= 0) svg += `<text x="${c * S + S / 2}" y="${r * S + S / 2 + 8}" text-anchor="middle" font-size="22" fill="#e50914" pointer-events="none">${k + 1}</text>`; }
    if (v.walls) v.walls.forEach(k => { const [a, b] = k.split('-').map(Number); const ra = Math.floor(a / N), ca = a % N, rb = Math.floor(b / N), cb = b % N; if (ra === rb) svg += `<line x1="${Math.max(ca, cb) * S}" y1="${ra * S}" x2="${Math.max(ca, cb) * S}" y2="${ra * S + S}" stroke="#e50914" stroke-width="5"/>`; else svg += `<line x1="${ca * S}" y1="${Math.max(ra, rb) * S}" x2="${ca * S + S}" y2="${Math.max(ra, rb) * S}" stroke="#e50914" stroke-width="5"/>`; });
    v.pos.forEach((p, i) => { const r = Math.floor(p / N), c = p % N; svg += `<circle cx="${c * S + S / 2 + (i ? 9 : -9)}" cy="${r * S + S / 2}" r="14" fill="${seatColor(i)}" stroke="#000" stroke-width="2" pointer-events="none"/>`; });
    svg += '</svg>';
    el.innerHTML = statusBar(v.over ? 'Game over' : mine ? `Plan exactly ${want} steps (${ui.path.length}/${want}).` : `${ctx.name(v.turn)} is moving…`, v.deadline, `<span class="tag">Doubles: ${v.doubles.join(' / ')}</span>`, !mine) +
      (v.lastHit ? `<div class="box" style="margin-bottom:10px;border-color:#e50914">💥 ${esc(ctx.name(v.lastHit.seat))} hit a wall between squares ${v.lastHit.from + 1} and ${v.lastHit.to + 1}. Remember it!</div>` : '') +
      `<div class="boardwrap">${svg}</div>` + (mine ? `<div class="row center" style="margin-top:10px"><button class="btn gold" id="mm-go" ${ui.path.length === want ? '' : 'disabled'}>Move</button><button class="btn" id="mm-undo">Undo step</button>${v.doubles[me] > 0 ? `<button class="btn ${ui.dbl ? 'on' : 'ghost'}" id="mm-dbl">Double move (6)</button>` : ''}</div>` : '');
    on(el, '[data-c]', 'click', b => { ui.path.push(+b.dataset.c); ctx.rerender(); });
    const go = $('#mm-go', el); if (go) go.addEventListener('click', () => { ctx.send({ path: ui.path }); ui.path = []; ui.dbl = false; });
    const un = $('#mm-undo', el); if (un) un.addEventListener('click', () => { ui.path.pop(); ctx.rerender(); });
    const db = $('#mm-dbl', el); if (db) db.addEventListener('click', () => { ui.dbl = !ui.dbl; ui.path = []; ctx.rerender(); });
  },
};
GameUI['monorail'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, mine = v.turn === me && !v.over; if (!mine) ui.items = []; ui.items = ui.items || []; ui.t = ui.t || 'H';
    const N = v.N, S = 44, ARC = { H: 'M0 22 H44', V: 'M22 0 V44', NE: 'M22 0 Q22 22 44 22', NW: 'M22 0 Q22 22 0 22', SE: 'M22 44 Q22 22 44 22', SW: 'M22 44 Q22 22 0 22' };
    let svg = `<svg class="board" viewBox="0 0 ${N * S} ${N * S}" width="${N * S}"><rect width="${N * S}" height="${N * S}" fill="#101010"/>`;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const k = r + ',' + c, t = v.tiles[k], st = ui.items.find(x => x.r === r && x.c === c);
      svg += `<rect x="${c * S + 1}" y="${r * S + 1}" width="${S - 2}" height="${S - 2}" fill="${v.stations.includes(k) ? '#3a0a0c' : t ? '#2a2a2a' : '#171717'}" ${mine && !t ? `class="hl" data-cell="${r},${c}"` : ''}/>`;
      const tt = t || (st && st.t); if (tt) svg += `<path d="${ARC[tt]}" transform="translate(${c * S} ${r * S})" stroke="${st ? '#e50914' : v.last.includes(k) ? '#ff7a80' : '#e5e5e5'}" stroke-width="6" fill="none" pointer-events="none"/>`;
    }
    svg += '</svg>';
    el.innerHTML = statusBar(v.over ? 'Game over' : v.prover !== null ? `${ctx.name(v.prover)} must complete the loop alone.` : mine ? 'Place 1–3 tiles in one straight line.' : `${ctx.name(v.turn)} is laying track…`, null, `<span class="tag">Straight ${v.pool.straight} · Curve ${v.pool.curve}</span>`, !mine) +
      (mine ? `<div class="row" style="margin-bottom:10px">${Object.keys(ARC).map(t => `<button class="btn sm ${ui.t === t ? 'on' : ''}" data-t="${t}"><svg width="22" height="22" viewBox="0 0 44 44"><path d="${ARC[t]}" stroke="#fff" stroke-width="6" fill="none"/></svg></button>`).join('')}<button class="btn gold" id="mr-go" ${ui.items.length ? '' : 'disabled'}>Place ${ui.items.length}</button><button class="btn ghost" id="mr-clr">Clear</button>${v.prover === null ? '<button class="btn ghost" id="mr-imp">Declare impossible</button>' : v.prover === me ? '<button class="btn ghost" id="mr-give">Give up</button>' : ''}</div>` : '') +
      `<div class="boardwrap">${svg}</div>`;
    on(el, '[data-t]', 'click', b => { ui.t = b.dataset.t; ctx.rerender(); });
    on(el, '[data-cell]', 'click', b => { const [r, c] = b.dataset.cell.split(',').map(Number); const i = ui.items.findIndex(x => x.r === r && x.c === c); if (i >= 0) ui.items.splice(i, 1); else if (ui.items.length < 3) ui.items.push({ r, c, t: ui.t }); ctx.rerender(); });
    const go = $('#mr-go', el); if (go) go.addEventListener('click', () => { ctx.send({ type: 'place', items: ui.items }); ui.items = []; });
    const cl = $('#mr-clr', el); if (cl) cl.addEventListener('click', () => { ui.items = []; ctx.rerender(); });
    const im = $('#mr-imp', el); if (im) im.addEventListener('click', () => ctx.send({ type: 'impossible' }));
    const gv = $('#mr-give', el); if (gv) gv.addEventListener('click', () => ctx.send({ type: 'giveup' }));
  },
};
GameUI['number-janggi'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, mine = v.phase === 'play' && v.turn === me && !v.over;
    const W = v.W, H = v.H, S = 58, flip = me === 1, R = r => flip ? H - 1 - r : r, C = c => flip ? W - 1 - c : c;
    let svg = `<svg class="board" viewBox="0 0 ${W * S} ${H * S}" width="${W * S}">`;
    for (let i = 0; i < W * H; i++) {
      const r = Math.floor(i / W), c = i % W, x = C(c) * S, y = R(r) * S, p = v.board[i];
      const tgt = mine && ui.sel !== undefined && ui.sel !== null && [ui.sel - W, ui.sel + W, ui.sel % W ? ui.sel - 1 : -9, ui.sel % W < W - 1 ? ui.sel + 1 : -9].includes(i) && !(p && p.o === me);
      svg += `<rect x="${x + 1}" y="${y + 1}" width="${S - 2}" height="${S - 2}" fill="${(r + c) % 2 ? '#1b1b1b' : '#222'}" stroke="${tgt ? '#e50914' : '#2c2c2c'}" stroke-width="${tgt ? 3 : 1}" ${tgt ? `class="hl" data-to="${i}"` : p && p.o === me && mine && p.t !== 'mine' ? `class="hl" data-sel="${i}"` : ''}/>`;
      if (p) svg += `<g pointer-events="none"><rect x="${x + 7}" y="${y + 7}" width="${S - 14}" height="${S - 14}" rx="6" fill="${p.o === 0 ? '#e9e1cf' : '#3b3f46'}" stroke="${ui.sel === i ? '#e50914' : '#000'}" stroke-width="3"/><text x="${x + S / 2}" y="${y + S / 2 + 8}" text-anchor="middle" font-size="22" font-weight="800" fill="${p.o === 0 ? '#111' : '#fff'}">${p.hidden ? '?' : p.t === 'num' ? p.v : p.t === 'mine' ? '💣' : '♚'}</text></g>`;
    }
    svg += '</svg>';
    el.innerHTML = statusBar(v.over ? 'Game over' : v.phase === 'setup' ? (v.ready[me] ? 'Locked — waiting…' : 'Shuffle until you like your setup, then lock in.') : mine ? 'Select a piece, then a neighbouring square.' : `${ctx.name(v.turn)} is moving…`, v.deadline, '', !mine) +
      (v.phase === 'setup' && me >= 0 && !v.ready[me] ? '<div class="row" style="margin-bottom:10px"><button class="btn" id="nj-sh">Shuffle</button><button class="btn gold" id="nj-ok">Lock in</button></div>' : '') + `<div class="boardwrap">${svg}</div>`;
    on(el, '[data-sel]', 'click', b => { ui.sel = +b.dataset.sel; ctx.rerender(); });
    on(el, '[data-to]', 'click', b => { ctx.send({ from: ui.sel, to: +b.dataset.to }); ui.sel = null; });
    const sh = $('#nj-sh', el); if (sh) sh.addEventListener('click', () => ctx.send({ type: 'shuffle' }));
    const ok = $('#nj-ok', el); if (ok) ok.addEventListener('click', () => ctx.send({ type: 'ready' }));
  },
};
GameUI['laser-chess'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat, mine = v.turn === me && !v.over; if (!mine) ui.sel = null;
    const S = 62, col = o => o === 0 ? '#e9e1cf' : '#e50914';
    const piece = (p, x, y) => {
      const rot = p.d * 90, c = col(p.o);
      if (p.t === 'K') return `<circle cx="${x}" cy="${y}" r="20" fill="${c}" stroke="#000" stroke-width="3"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20">♚</text>`;
      if (p.t === 'L') return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-16" y="-16" width="32" height="32" rx="4" fill="#333" stroke="${c}" stroke-width="3"/><polygon points="0,-24 6,-12 -6,-12" fill="${c}"/></g>`;
      if (p.t === 'P') return `<g transform="translate(${x} ${y}) rotate(${rot})"><polygon points="-20,-20 20,-20 20,20" fill="${c}" stroke="#000" stroke-width="2"/><line x1="-20" y1="-20" x2="20" y2="20" stroke="#9fe7ff" stroke-width="5"/></g>`;
      if (p.t === 'S') return `<g transform="translate(${x} ${y}) rotate(${p.d ? 90 : 0})"><rect x="-18" y="-18" width="36" height="36" rx="5" fill="${c}" stroke="#000" stroke-width="2"/><line x1="-18" y1="18" x2="18" y2="-18" stroke="#9fe7ff" stroke-width="6"/></g>`;
      return `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-18" y="-18" width="36" height="36" rx="5" fill="${c}" stroke="#000" stroke-width="2"/><rect x="-18" y="-22" width="36" height="8" fill="#9fe7ff"/></g>`;
    };
    const dests = mine && ui.sel !== null && ui.sel !== undefined ? v.moves.filter(m => m.type === 'move' && m.from === ui.sel).map(m => m.to) : [];
    let svg = `<svg class="board" viewBox="0 0 ${8 * S} ${8 * S}" width="${8 * S}">`;
    for (let i = 0; i < 64; i++) { const r = Math.floor(i / 8), c = i % 8, x = c * S, y = r * S, p = v.board[i], d = dests.includes(i); svg += `<rect x="${x}" y="${y}" width="${S}" height="${S}" fill="${(r + c) % 2 ? '#1a1a1a' : '#232323'}" stroke="${d ? '#e50914' : ui.sel === i ? '#fff' : 'none'}" stroke-width="3" ${d ? `class="hl" data-to="${i}"` : p && p.o === me && mine ? `class="hl" data-sel="${i}"` : ''}/>`; if (p) svg += `<g pointer-events="none">${piece(p, x + S / 2, y + S / 2)}</g>`; }
    if (v.beam && v.beam.path.length > 1) svg += `<polyline points="${v.beam.path.map(i => `${(i % 8) * S + S / 2},${Math.floor(i / 8) * S + S / 2}`).join(' ')}" fill="none" stroke="#ff2d3f" stroke-width="4" opacity=".85" pointer-events="none"/>`;
    svg += '</svg>';
    el.innerHTML = statusBar(v.over ? 'Game over' : mine ? (ui.sel !== null && ui.sel !== undefined ? 'Move to a highlighted square or rotate.' : 'Select one of your pieces.') : `${ctx.name(v.turn)} is thinking…`, v.deadline, `<span class="tag">You are ${me === 0 ? 'ivory' : 'red'}</span>`, !mine) +
      (mine && ui.sel !== null && ui.sel !== undefined ? `<div class="row" style="margin-bottom:10px"><button class="btn" data-rot="-1">⟲ Rotate left</button><button class="btn" data-rot="1">Rotate right ⟳</button></div>` : '') + `<div class="boardwrap">${svg}</div><div class="legend center" style="margin-top:6px"><span>Blue edges are mirrors. The red line shows the last laser shot.</span></div>`;
    on(el, '[data-sel]', 'click', b => { ui.sel = +b.dataset.sel; ctx.rerender(); });
    on(el, '[data-to]', 'click', b => { ctx.send({ type: 'move', from: ui.sel, to: +b.dataset.to }); ui.sel = null; });
    on(el, '[data-rot]', 'click', b => { ctx.send({ type: 'rotate', at: ui.sel, dir: +b.dataset.rot }); ui.sel = null; });
  },
};
GameUI['tactical-yutnori'] = {
  render(el, v, ctx) {
    const me = ctx.seat, mine = v.turn === me && !v.over;
    const P = {}; const S = 300, pt = (x, y) => [40 + x * S, 40 + y * S];
    for (let i = 0; i <= 5; i++) { P[i] = pt(1, 1 - i / 5); P[5 + i] = pt(1 - i / 5, 0); P[10 + i] = pt(0, i / 5); P[15 + i] = pt(i / 5, 1); }
    P[20] = pt(1 - 1 / 3, 1 / 3); P[21] = pt(1 - 2 / 3 * .75, 2 / 3 * .75 - .25 + .0); P[20] = pt(.833, .167); P[21] = pt(.667, .333); P[22] = pt(.5, .5); P[23] = pt(.333, .667); P[24] = pt(.167, .833); P[25] = pt(.167, .167); P[26] = pt(.333, .333); P[27] = pt(.667, .667); P[28] = pt(.833, .833);
    let svg = `<svg class="board" viewBox="0 0 380 380" width="380"><rect width="380" height="380" rx="12" fill="#2a1f14"/><rect x="40" y="40" width="300" height="300" fill="none" stroke="#a08560" stroke-width="2"/><line x1="40" y1="40" x2="340" y2="340" stroke="#a08560" stroke-width="2"/><line x1="340" y1="40" x2="40" y2="340" stroke="#a08560" stroke-width="2"/>`;
    Object.entries(P).forEach(([k, [x, y]]) => { if (k === '20' && false) return; svg += `<circle cx="${x}" cy="${y}" r="${[0, 5, 10, 15, 22].includes(+k) ? 13 : 8}" fill="#e9e1cf"/>`; });
    v.mal.forEach((ms, o) => ms.forEach((m, k) => { if (m.pos === -1 || m.pos === 'H') return; const [x, y] = P[m.pos]; svg += `<circle cx="${x + (o ? 7 : -7)}" cy="${y + (k ? 5 : -5)}" r="9" fill="${seatColor(o)}" stroke="#000" stroke-width="2"/>`; }));
    svg += '</svg>';
    const status = o => v.mal[o].map(m => m.pos === -1 ? 'waiting' : m.pos === 'H' ? 'HOME' : 'on board').join(', ');
    el.innerHTML = statusBar(v.over ? 'Game over' : mine ? (v.phase === 'throw' ? 'Set your two sticks, then throw.' : `Move a piece ${v.pending[0] > 0 ? v.pending[0] : 'back 1'} step${v.pending[0] === 1 ? '' : 's'}.`) : `${ctx.name(v.turn)} is playing…`, null, v.last ? `<span class="tag">Last throw: ${v.last.nm}</span>` : '', !mine) +
      `<div class="score-row">${[0, 1].map(o => nameChip(ctx, o, status(o), v.turn === o ? 'turn' : '')).join('')}</div>` +
      (mine && v.phase === 'throw' ? `<div class="row">${[0, 1, 2].map(f => `<button class="btn gold" data-f="${f}">${f} flat side${f === 1 ? '' : 's'} up</button>`).join('')}</div>` : '') +
      (mine && v.phase === 'move' ? `<div class="row">${[0, 1].map(k => v.mal[me][k].pos !== 'H' ? `<button class="btn gold" data-p="${k}">Move piece ${k + 1}</button>` : '').join('')}<span class="muted small">Moves left: ${v.pending.map(x => x > 0 ? x : '−1').join(', ')}</span></div>` : '') +
      `<div class="boardwrap" style="margin-top:12px">${svg}</div>`;
    on(el, '[data-f]', 'click', b => ctx.send({ flats: +b.dataset.f }));
    on(el, '[data-p]', 'click', b => ctx.send({ piece: +b.dataset.p }));
  },
};
