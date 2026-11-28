/* Rules and blurbs for each game. Researched from show transcripts and fan rule references (see sources). */
const SEASONS = [
  { n: 1, title: "The Devil's Plan", year: '2023', sub: 'Season 1' },
  { n: 2, title: 'Death Room', year: '2025', sub: 'Season 2' },
  { n: 3, title: 'Dead Again', year: '2026', sub: 'Season 3' },
];
const ART = {
  'nine-mens-morris': 'morris', 'hexagon': 'hex', 'blind-gomoku': 'stones', 'secret-number': 'number:?', 'wall-go': 'wall', 'bagh-chal': 'tiger',
  'big-or-small': 'arrows', 'question-and-truth': 'question', 'sniper-holdem': 'target', 'remove-one': 'cards', 'triple-dice': 'dice',
  'equation-pyramid': 'pyramid', 'wall-go-2': 'wall', 'point-omok': 'stones', 'card-janggi': 'chess', 'color-link': 'link', 'memory-poker': 'cards',
};
const SOURCES = `Rules adapted from the show and from community rule write-ups at devilstable.app, episode transcripts (scrapsfromtheloft.com) and the Point Gomoku fan project. Where the show left details unclear, this site picks a sensible interpretation.`;

const RULES = {
  'nine-mens-morris': {
    blurb: 'The classic mill game. Form lines of three to remove your rival\'s pieces.',
    icon: 'grid', players: '2 players',
    html: `<h4>Goal</h4><p>Reduce your opponent to two pieces, or leave them with no legal move.</p>
<h4>Phase 1 — Placing</h4><ul><li>Each player has 9 pieces. Red places first (randomly assigned).</li><li>Take turns placing one piece on any empty point.</li></ul>
<h4>Phase 2 — Moving</h4><ul><li>Once all pieces are placed, move one piece along a line to an adjacent empty point.</li><li><b>Flying:</b> a player with exactly 3 pieces left may move a piece to any empty point.</li></ul>
<h4>Mills</h4><ul><li>Forming three in a row (a <b>mill</b>) lets you remove one opponent piece.</li><li>Pieces inside a mill are protected unless every opponent piece is in a mill.</li></ul>
<h4>Draw</h4><p>100 moves without a mill is a draw.</p>`,
  },
  'hexagon': {
    blurb: 'Memorise a hexagon of numbers, then race to buzz in lines of three that add up to the target.',
    icon: 'hex', players: '1–16 players',
    html: `<h4>Board</h4><ul><li>19 hexagonal cells, each with a number from 1 to 15.</li><li>Everyone sees the numbers during the memorise phase. Tap <b>Ready</b> to hide them early (when everyone is ready).</li></ul>
<h4>Hidden phase</h4><ul><li>The numbers flip to letters A–S and a <b>target</b> is announced.</li><li>A <b>line of three</b> is three neighbouring cells in a straight line (along any of the three hex directions) whose numbers add up to the target.</li></ul>
<h4>Buzzing</h4><ul><li>Hit the buzzer to take the floor, then tap the three cells within 12 seconds.</li><li>Correct new line: <b>+1</b>. Wrong line, repeated line, or no answer in time: <b>−1</b>.</li><li>Found lines are shown in the answer list, not marked on the board. You are not told how many lines exist.</li></ul>
<h4>Round end</h4><ul><li>When all lines are found, after 60 seconds without a buzz, or when everyone declares they are done.</li><li>The highest total after all rounds wins. A tie for first plays up to 3 extra boards.</li></ul>`,
  },
  'blind-gomoku': {
    blurb: 'Five in a row — but every stone looks the same. Remember which ones are yours.',
    icon: 'stones', players: '1–2 players',
    html: `<h4>Board</h4><ul><li>13 × 13 board. Players alternate placing one stone.</li><li>You pick one of seven colours for each stone — but colour does <b>not</b> show the owner. Use colours as your own memory code.</li><li>Only the newest stone is ringed.</li></ul>
<h4>Winning</h4><ul><li>Five or more stones of one owner in a row (any direction) wins instantly — the game detects it, you don't have to claim it.</li><li>Your score is the number of stones you placed. Fewer is better.</li></ul>
<h4>Solo</h4><p>Start with one player to face the Dealer bot, which always answers with the colour you chose.</p>
<h4>Option</h4><p>The host can allow players to see their own stones for an easier game.</p>`,
  },
  'secret-number': {
    blurb: 'Everyone holds a hidden number 1–100 — even you don\'t know yours. Trade clues to work it out.',
    icon: 'number', players: '2–11 players',
    html: `<h4>Setup</h4><ul><li>Each player is secretly assigned a different number from 1 to 100. Nobody knows any number, including their own.</li><li>Everyone starts with 3 pieces and one ticket set: <b>Plus, Multiply, Divide, Zero</b>. Extra sets cost 1 piece.</li></ul>
<h4>Contact</h4><ul><li>Request a contact with another player and choose a ticket. If they accept, both spend that ticket and both privately learn the result about your two numbers:</li>
<li><b>Plus:</b> the sum (20 or less shows as "3–20", 180+ as "180–199").</li><li><b>Multiply:</b> the last digit of the product.</li><li><b>Divide:</b> larger ÷ smaller, rounded down.</li><li><b>Zero:</b> how many zero digits appear in all whole numbers strictly between the two.</li>
<li>Everyone sees <i>who</i> made contact, not which ticket. Talk and negotiate in chat freely.</li></ul>
<h4>Guessing (3 minutes)</h4><ul><li>Fill a sheet guessing any players' numbers, including your own.</li><li>Own number: +5 correct / −5 wrong. Others: +1 / −1. Blank: 0. Perfect sheet: +5 bonus. −1 for each other player who guessed <i>your</i> number.</li></ul>
<h4>Pieces</h4><p>Points convert to pieces: 16+ → +3, 11–15 → +2, 6–10 → +1, 5 → 0, 0–4 → −1, below 0 → −2. Lowest scorer loses 3 more. Ranking is by pieces, then points; the bottom players go to prison.</p>`,
  },
  'wall-go': {
    blurb: 'Move, then build a wall. Fence off the largest territory on a 7×7 board.',
    icon: 'wall', players: '2–3 players',
    html: `<h4>Setup</h4><ul><li>7 × 7 board, no walls. Turn order is random.</li><li><b>2 players:</b> 4 pieces each — two start on fixed squares, the other two are placed in order 1st, 2nd, 2nd, 1st.</li><li><b>3 players:</b> 2 pieces each, placed 1st, 2nd, 3rd, 3rd, 2nd, 1st.</li></ul>
<h4>Your turn</h4><ul><li>Move one piece 0, 1 or 2 steps orthogonally (it may turn a corner). No passing through walls or pieces.</li><li>Then build a wall on any open side of that piece's square. Walls never go on the outer border.</li><li>You can't end on a square with no open side.</li><li><b>3 players only:</b> once per game you may smash through one wall while moving; it is removed.</li></ul>
<h4>End & scoring</h4><ul><li>The game ends as soon as no walled-off region contains pieces of two different players.</li><li>You score every square of the regions containing your pieces. Most squares wins; ties go to the largest single region.</li><li>A player with no legal move is skipped. If nobody can move, the game is scored as it stands.</li></ul>`,
  },
  'bagh-chal': {
    blurb: 'Nepal\'s hunting game. Four tigers against twenty goats — capture or trap.',
    icon: 'tiger', players: '2 players',
    html: `<h4>Board</h4><ul><li>A 5 × 5 grid of points with diagonal lines. Four tigers start on the corners.</li><li>One player commands the tigers, the other the 20 goats. Goats move first.</li></ul>
<h4>Goats</h4><ul><li>Until all 20 are on the board, each goat turn places one goat on an empty point.</li><li>After that, move a goat one step along a line.</li></ul>
<h4>Tigers</h4><ul><li>Move one step along a line, or jump over an adjacent goat in a straight line to the empty point beyond — capturing it.</li></ul>
<h4>Winning</h4><ul><li>Tigers win by capturing 5 goats.</li><li>Goats win by trapping every tiger so none can move.</li><li>300 total moves is a draw.</li></ul>`,
  },
  'big-or-small': {
    blurb: 'Answer the dealer\'s card face-down; your rival bets BIG or SMALL on what you played.',
    icon: 'arrows', players: '2 players',
    html: `<h4>Setup</h4><ul><li>Each player holds cards 0–10 and starts with 10 chips.</li><li>Each player also has a dealer deck of 1–9. Remaining dealer cards are visible to both.</li></ul>
<h4>Each round (18 rounds, roles swap every round)</h4><ul><li>A dealer card is turned up from the <b>duelist's</b> dealer deck.</li><li>The duelist answers with one of their cards, face down.</li><li>The <b>bettor</b> stakes 1 or more chips on <b>BIG</b> (hidden card higher than the dealer card) or <b>SMALL</b> (lower).</li></ul>
<h4>Payouts</h4><ul><li>Correct call: win the stake. Wrong call: lose the stake. Equal cards: stake returned.</li><li>If the duelist's card is higher than the dealer card, the duelist gains the difference.</li><li>Optional <b>EQUAL</b> bet pays 2× if the cards match.</li></ul>
<h4>Winning</h4><p>Reaching 0 chips loses instantly. Otherwise, most chips after round 18 wins. Timeouts: duelist plays a random card; bettor forfeits 1 chip.</p>`,
  },
  'question-and-truth': {
    blurb: 'Hide a row of eight cards. Bid tokens for the right to question your rival\'s row — then declare the truth.',
    icon: 'question', players: '2 players',
    html: `<h4>Your row</h4><ul><li>Pick 8 cards from a 52-card deck and lay them in positions 1–8.</li><li>Cards of the same suit must increase in rank from left to right (they need not be adjacent). A=1, J=11, Q=12, K=13.</li></ul>
<h4>Bidding</h4><ul><li>You start with 10 tokens and gain 2 each round from round 2.</li><li>Both secretly bid (0 allowed). The higher bid wins one action; all bid tokens are spent. Equal bids: nobody acts.</li><li>You only learn who won — not the amounts. A warning light shows when a player has fewer than 5 tokens.</li></ul>
<h4>Actions</h4><ul><li><b>Sum:</b> of three positions, one suit, letter cards (A J Q K), or number cards (2–10).</li><li><b>Count:</b> letter cards, number cards, or cards of one rank.</li><li><b>Positions:</b> of a suit; of cards sharing a rank; of cards exactly one rank from another; of the highest; of the lowest.</li><li>All answers are visible to both players.</li></ul>
<h4>Declaring</h4><p>Name the rank at all 8 positions (suits ignored). All correct wins immediately; otherwise you just hear "wrong". 60 rounds without a winner is a draw.</p>`,
  },
  'sniper-holdem': {
    blurb: 'Suitless poker with a twist: name the hand you fear and shoot it down. Escape with 75 chips.',
    icon: 'target', players: '2–8 players',
    html: `<h4>Deck & chips</h4><ul><li>40 suitless cards: four each of 1–10. Everyone starts with 60 chips.</li></ul>
<h4>A hand</h4><ul><li>Ante 1, receive 2 private cards. Two shared cards are revealed → betting. Two more → betting.</li><li>Check, bet, call, raise or fold. Nobody can bet more than the shortest stack in the hand can match (no side pots).</li><li>Hands (best 5 of your 6 cards): Four of a Kind &gt; Full House &gt; Straight &gt; Triple &gt; Two Pair &gt; Pair &gt; High Card. 1 is low only.</li></ul>
<h4>Sniping</h4><ul><li>After betting, each remaining player in turn names one exact hand (e.g. "Straight (8)", "Pair (5)") or passes.</li><li>A hand matching any snipe ranks below every hand that wasn't sniped. You can snipe your own hand by mistake!</li><li>If every hand is sniped, the pot is split.</li></ul>
<h4>Escape</h4><ul><li>Between hands, a player with 75+ chips may pay 75 to escape. Their extra chips are shared out among the remaining players.</li><li>The last player left at the table loses.</li></ul>`,
  },
  'remove-one': {
    blurb: 'Show two cards, keep one. The lowest number that nobody else kept wins.',
    icon: 'cards', players: '2–7 players',
    html: `<h4>Each round</h4><ul><li>Everyone holds cards 1–8. Secretly place two cards.</li><li>All pairs are revealed. Each player then secretly keeps one and withdraws the other.</li><li>Kept numbers held by more than one player cancel. The <b>lowest unique</b> number wins: its owner scores that many points and takes 1 token.</li></ul>
<h4>Card reuse</h4><ul><li>A kept card is discarded. A withdrawn card sits out the next round, then returns.</li><li>Every 6 rounds all eight cards return. In rounds 6, 12, 18 your two cards are forced.</li></ul>
<h4>Settlements</h4><ul><li>Every 3 rounds (while more than 3 players remain): everyone adds 1 point per token. The leader is <b>safe</b> and leaves; everyone else resets to 0 points but keeps tokens.</li><li>The final three play 6 more rounds, then a final settlement: the top scorer wins the prize and the last player is eliminated.</li><li>Ties: more tokens, then most recent round win, then a secret lot.</li></ul>`,
  },
  'triple-dice': {
    blurb: 'Predict your haul in secret, then win or dodge three dice tricks.',
    icon: 'dice', players: '2–6 players',
    html: `<h4>Each round (4 rounds)</h4><ul><li>Everyone rolls 9 white dice (public) plus a red and a blue die (only you see them).</li><li>Secretly predict your trick points: <b>ZERO</b> (exactly 0), <b>MIN</b> (above 0, below 7), <b>MORE</b> (7–10), <b>MAX</b> (above 10).</li></ul>
<h4>Tricks</h4><ul><li>Three submissions per round. In turn from the leader, each player commits 3 dice. White dice are shown at once; red/blue show only their colour until everyone has committed.</li><li>Sets: <b>Triple</b> &gt; <b>Straight</b> (three in a row, 6-1 doesn't wrap) &gt; <b>Double</b> &gt; <b>Single</b>. Higher numbers break ties, then leftover dice.</li><li>Points (4 players): best 6, second 3, third 1, worst 0. Identical sets split the points of the places they occupy.</li><li>The best set leads the next submission. 2 of your 11 dice are discarded unseen.</li></ul>
<h4>Scoring</h4><ul><li>Correct MIN / MORE / MAX doubles your trick points. Correct ZERO scores 40. Wrong: trick points only.</li><li>Highest total after 4 rounds wins.</li></ul>`,
  },
  'equation-pyramid': {
    blurb: 'Ten tiles of operators and numbers. Race to find every 3-tile equation that hits the target.',
    icon: 'pyramid', players: '1–16 players',
    html: `<h4>Board</h4><ul><li>A pyramid of ten tiles (A–J), each showing an operator (+ − × ÷) and a number. A new target each round.</li></ul>
<h4>Answers</h4><ul><li>Choose three different tiles in order. The first tile contributes only its number; the second and third contribute operator and number.</li><li>× and ÷ are worked out before + and −; otherwise left to right. Fractions along the way are fine (7 + 9 ÷ 3 = 10).</li><li>The same tiles in a different order count as a different answer.</li></ul>
<h4>Buzzing</h4><ul><li>Buzz to take the floor, then tap three tiles in order within 15 seconds.</li><li>Correct new answer +1. Wrong, repeated, or no answer: −1.</li><li>A round ends when time runs out, every answer is found, or everyone declares they are done.</li></ul>`,
  },
  'wall-go-2': {
    blurb: 'Wall Go with two kinds of pieces: squares charge in straight lines, rounds turn corners.',
    icon: 'wall', players: '2–3 players',
    html: `<h4>Pieces</h4><ul><li><b>Square piece ■:</b> moves 1 or 2 squares in a straight line.</li><li><b>Round piece ●:</b> moves 1 square orthogonally, then may move 1 more square turning left or right (never straight ahead).</li><li>A piece <b>must</b> move — it can't stay put. No passing through walls or pieces; you can't stop on a square with no open side.</li></ul>
<h4>Setup</h4><ul><li><b>Duel:</b> 2 squares + 2 rounds each. The rounds start on fixed squares; squares are placed 1st, 2nd, 2nd, 1st.</li><li><b>3 players:</b> 1 square + 1 round each, placed 1st, 2nd, 3rd, 3rd, 2nd, 1st. Each player may break one wall once.</li></ul>
<h4>Turn, end & scoring</h4><ul><li>Move a piece, then build a wall on an open side of its square.</li><li>The game ends once no walled-off area holds pieces of two different players. Score every square of your areas; ties go to the largest single area.</li></ul>`,
  },
  'point-omok': {
    blurb: 'Gomoku where every stone is bought. Bid secret points on three marked spots.',
    icon: 'stones', players: '2 players',
    html: `<h4>Each round</h4><ul><li>The <b>selector</b> (alternates each round) marks three consecutive empty points in a row, column or diagonal.</li><li>Both players get 10 points and secretly split them over the three spots — at least 1 whole point on each.</li><li>The higher bid on each spot places their stone there. Tied spots go to the <b>non-selector</b>.</li><li>Half of your unspent points (rounded down) carry over to the next round. Bids and balances are hidden.</li></ul>
<h4>Winning</h4><ul><li>The first to make exactly five in a row wins (six or more doesn't count).</li><li>If both complete lines in the same round, the player with more five-lines wins; if equal, play continues.</li></ul>`,
  },
  'card-janggi': {
    blurb: 'A tiny chess war. Arrange five movement cards in secret; your next card is always on show.',
    icon: 'chess', players: '2 players',
    html: `<h4>Board & pieces</h4><ul><li>5 wide × 6 deep. Each player has one <b>great piece</b> (middle of the back row) and three small pieces in front of it.</li></ul>
<h4>Movement cards (shared by all pieces)</h4><ul><li><b>Mouse:</b> 1 square orthogonally.</li><li><b>Monkey:</b> 1 square in any direction.</li><li><b>Giraffe:</b> exactly 2 squares orthogonally; the middle square must be empty.</li><li><b>Elephant:</b> any distance diagonally, stopping before the first piece in its path.</li><li><b>Horse:</b> knight's L-shape; the only card that jumps.</li></ul>
<h4>Card order</h4><ul><li>At the start of a round you secretly order your cards. The first mover orders all 5; the second chooses 4 of the 5.</li><li>Only your top card is revealed — your opponent always sees your next card.</li><li>On your turn you must move any one piece with the revealed card (skipped if impossible). After your last card, re-order all 5 again.</li></ul>
<h4>Winning</h4><ul><li>Capture the enemy great piece, or move your great piece onto the square where the enemy great piece started.</li><li>Best of 3 rounds; the first mover alternates. 60 cards without a winner draws the round.</li></ul>`,
  },
  'color-link': {
    blurb: 'Place coloured pairs so every pair can still be linked. Call "impossible" when your rival breaks it.',
    icon: 'link', players: '2 players',
    html: `<h4>Board</h4><ul><li>10 × 10 board shared by both players, with 28 pieces: two each of 14 colours (A–N).</li><li>The first player opens with one piece. After that, each turn places two pieces of different colours (just one when only one colour is left).</li></ul>
<h4>Linking rules</h4><ul><li>Paths run up, down, left and right and can't pass through pieces.</li><li>No two paths may share a square. Each path covers at least <b>6 squares</b>, counting both ends.</li><li>A piece whose partner is not yet placed needs a path to an empty square where that partner could go.</li><li>You're allowed to place pieces that make the board unlinkable — catching it is your rival's job.</li></ul>
<h4>Impossible!</h4><ul><li>At the start of your turn you may call <b>IMPOSSIBLE</b> instead of placing. The player who placed last must then draw a valid path for every colour.</li><li>A sound proof wins the round for the drawer; a flaw, giving up or running out of time wins it for the caller.</li><li>If all pieces are placed with no call, the last placer must prove the board immediately.</li></ul>
<h4>Match</h4><p>Each round is worth 1 point; first to 3 wins. The loser of a round chooses who places first next.</p>`,
  },
  'memory-poker': {
    blurb: 'Memorise sixteen cards, then secretly pick the two that make the best hand with the board.',
    icon: 'cards', players: '1–16 players',
    html: `<h4>A deal</h4><ul><li>Sixteen cards are laid face up on a 4 × 4 grid for a short time, then turned face down. Tap <b>Ready</b> to hide them early.</li><li>Three community cards are revealed.</li><li>Within 30 seconds, secretly choose two grid positions. Several players may choose the same cards.</li></ul>
<h4>Scoring</h4><ul><li>Your hand = the three community cards + your two picks, ranked by standard poker hands (aces high; A-2-3-4-5 is a straight).</li><li>The single best hand wins the deal (+1). If several share the best hand, nobody scores.</li><li>Most points after all deals wins; ties play extra deals (up to 5).</li><li>Solo practice: you score your hand rank (pair = 1 … straight flush = 8).</li></ul>`,
  },
};
