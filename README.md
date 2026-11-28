# Game Collections

A Netflix-style collection of game-show games you can play in a web browser: **75 games** from two series, with more series to come. Pick a series from the dropdown in the top bar.

- **The Devil's Plan** (45 games from seasons 1–3): main matches, prison and exile matches, mini-games, hidden stages and every final
- **The Genius** (30 games from seasons 1–4): main matches, death matches and finals

You can play three ways:

- **Online:** create a room, then share its 4-letter code or invite link. Players on any network can join.
- **Against bots:** every game has computer opponents at three levels: Easy, Medium and Hard. Play them solo, or fill empty seats in any room.
- **On this device:** pass one phone, tablet or laptop around the table. When the next player has to act, a "pass the device" screen hides the previous player's secret cards, bids or numbers.

Every title also has **Watch demo**: computer players play a full game while you watch, with the rules alongside.

The server enforces the rules, so hidden information is never sent to the other players' browsers.

## Finding games

- **Search** by title, type or show.
- **Filter by player count** (Solo, 2, 3–4, 5+) with the chips above the rows.
- **Continue Playing** on the home page takes you back to any table you left. Your seat is kept.

## On phones

- If you switch apps and come back, the page reconnects you to your table by itself.
- **Confirm taps** (on by default on phones) makes the main action buttons ask for a second tap, so a stray touch never submits. Toggle it in the room's top bar.
- On boards, you can drag a piece onto a square instead of tapping both.

## The games

| Series · Season | Games |
|---|---|
| **The Devil's Plan 1 (2023)** | Nine Men's Morris · Hexagon · Blind Gomoku · Secret Number · Zoo · Equation High-Low · Four Player Three in a Row · Fragments of Memory · Word Tower · Scale Game · Montage |
| **The Devil's Plan 2 (2025)** | Wall Go · Bagh-Chal · Big or Small · Question and Truth · Sniper Hold'em · Remove One · Triple Dice · Equation Pyramid · Time Auction · Balance Mancala · Doubt and Bet · Knight's Tour |
| **The Devil's Plan 3 (2026)** | Wall Go II · Point Omok · Card Chess · Color Link · Memory Poker · Equation Traffic Light · Gradation · Hit, Stay · Tower of Equations · Heavy 13 · Russian Roulette · Gem Black Market · Piggy Bank · Count the Cubes · Count the Rectangles · Loop Fence · Secret Code · Piece Puzzle · Symmetrical Puzzle · Flags Around the World · Spot the Difference · Divine Test |
| **The Genius 1 (2013)** | Indian Poker · Winning Streak · Gyul! Hap! · Same Picture Hunt · Tactical Yutnori · Abundance and Famine · Kong's Dilemma · Catch the Burglar |
| **The Genius 2 (2014)** | Indian Hold'em · Black and White · Quattro · Truth Detector · Laser Chess · Minus Auction · King Game · Big Deal |
| **The Genius 3 (2014)** | Black and White II · Betting Black and White · Betting Rock-Paper-Scissors · Same Number Hunt · Twelve Janggi · Memory Maze · Monorail · Investment and Donation · Fruit Stand |
| **The Genius 4 (2015)** | Mystery Sign · Number Janggi · Garnet Thief · Fish Shop · Horror Race |

Games whose rules were never fully published, cooperative games and stock-market games are not included.

## How to play

1. Open the site and pick a game. Its title card shows the rules, the player count and where it appeared on the show.
2. Choose **Play vs bots**, **Play online**, **On this device** or **Watch demo**.
3. The host adjusts the options (rounds, timers, board size and so on) and presses **Start game**.

Online rooms have chat for alliances, bluffing and negotiation, plus a game log.

---

## Putting it online so people on other networks can join

### Option A: From this PC (quickest)

Double-click **`START-ONLINE.bat`**. If port 3000 is busy it picks the next free port. It downloads cloudflared once and checks the download works; a damaged download is fetched again.

It starts the server, opens a free Cloudflare tunnel and prints a public `https://….trycloudflare.com` link to share. The site is only online while that window stays open. You get a new link each time you run it.

### Option B: Permanent free hosting on Render

1. Push this folder to a GitHub repository:
   ```powershell
   git push
   ```
2. On <https://render.com>, choose **New → Blueprint**, then pick the repository. `render.yaml` configures everything. Once it's connected, every `git push` redeploys the site.

On the free plan, the server sleeps when nobody is using it. The first visit after that takes about 30 seconds to wake it up.

### Option C: Anything else that runs Node.js or Docker

Railway, Fly.io or a VPS all work. The start command is `npm start`, and the server reads its port from `PORT`. A `Dockerfile` is included.

Static-only hosts such as GitHub Pages or Netlify won't work, because the games need a live server.

## Run locally

```powershell
npm install
npm start      # http://localhost:3000
npm test       # random play and all-bot games through every engine
```

You can also double-click **`START-LOCAL.bat`**.

## Project layout

```
server.js                     Rooms, seats, local tables, demos, chat, timers (Express + Socket.IO)
server/games/                 One rules engine per game: s1/, s2/, s3/ (Devil's Plan), genius/ (The Genius)
server/bots/                  Computer opponents for every game
public/js/app.js              Home page, series, search, title cards, rooms, pass-and-play, phone helpers
public/js/shows.js            The series list (add a new show here)
public/js/games/              The screen for every game
public/css/                   The Netflix-style look
test/                         Random-play and all-bot tests for every engine
```

## About the rules

The rules come from the shows and from fan rule references: [devilstable.app](https://devilstable.app), [genius-home-game](https://genius-home-game.vercel.app), episode transcripts, and the [Point Gomoku](https://github.com/phucvin/point-gomoku) project. Where a write-up left a detail open (for example, starting amounts in Kong's Dilemma or Big Deal's base value), the game's rules page states the choice made.

This is a fan-made tribute and is not affiliated with Netflix or the shows' producers.
