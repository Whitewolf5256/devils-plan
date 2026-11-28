# The Devil's Plan & The Genius: Game Room

This site lets you play **60 games from all three seasons of The Devil's Plan** in a web browser:

- **Main matches**
- **Prison, death-room and exile matches**
- **Prize matches**
- **Mini-games**
- **Hidden stages**
- **Every final**

You can play three ways:

- **Online:** create a room, then share its 4-letter code or invite link. Players on any network can join.
- **Against bots:** every game has computer opponents at three levels: Easy, Medium and Hard. Play them solo, or fill empty seats in any room.
- **On this device:** pass one phone, tablet or laptop around the table. When the next player has to act, a "pass the device" screen hides the previous player's secret cards, bids or numbers.

The server enforces the rules, so hidden information is never sent to the other players' browsers.

## The Genius (2013–2015)

21 death matches and finals so far: Indian Poker · Indian Hold'em · Double-sided Poker · Black and White · Black and White II · Betting Black and White · Winning Streak · Betting Rock-Paper-Scissors · Sun, Moon, Star · Gyul! Hap! · Same Picture Hunt · Same Number Hunt · Quattro · Truth Detector · Mystery Sign · Twelve Janggi · Memory Maze · Monorail · Number Janggi · Laser Chess · Tactical Yutnori. Switch shows with **The Genius** in the top bar.

## The games

| Season | Games |
|---|---|
| **1 â€” The Devil's Plan (2023)** | The Virus Game Â· Cooperative Puzzle Â· Rules Race Â· Fragments of Memory Â· Secret Number Â· Word Tower Â· Zoo Â· Scale Game Â· Laying Grass Â· Montage Â· Blind Gomoku Â· Equation High-Low Â· Four Player Three in a Row Â· Nine Men's Morris Â· Hexagon |
| **2 â€” Death Room (2025)** | Crooked Cops Â· Remove One Â· Unknown Â· Time Auction Â· Halloween Monster Â· Sniper Hold'em Â· Treasure Island Â· Triple Dice Â· Knight's Tour Â· Find the Key Â· Balance Mancala Â· Wall Go Â· Doubt and Bet Â· Equation Pyramid Â· Big or Small Â· Bagh-Chal Â· Question and Truth |
| **3 â€” Dead Again (2026)** | Either Or Â· Count the Cubes Â· Count the Rectangles Â· Memory Poker Â· Lay the Grass Â· Heavy 13 Â· Mystery Stock Market Â· Russian Roulette Â· Gem Black Market Â· Piggy Bank Â· Auction Bingo Â· Wall Go II Â· Hidden Word Â· Tower of Equations Â· Hit, Stay Â· Gradation Â· Point Omok Â· Card Chess Â· Color Link Â· Equation Traffic Light Â· Piece Puzzle Â· Spot the Difference Â· Secret Code Â· Loop Fence Â· Symmetrical Puzzle Â· Flags Around the World Â· Divine Test Â· Secret Vault |

The single-player puzzles also work solo: Hexagon, Count the Cubes, Knight's Tour, Loop Fence and others.

## How to play

1. Open the site and pick a game. Its title card shows the rules, the player count and where it appeared on the show.
2. Choose how to play:
   - **Play online:** you get a room code and an invite link. Friends join with the link, or by typing the code in the **Join** box.
   - **Play on this device:** type everyone's names and pass the device. The site switches to whoever has to act next.
3. The host adjusts the options (rounds, timers and so on) and presses **Start game**.

Online rooms have chat for alliances, bluffing and negotiation, plus a game log. If someone disconnects, they can reopen the link and get their seat back.

---

## Putting it online so people on other networks can join

### Option A: From this PC (quickest)

Double-click **`START-ONLINE.bat`**. If port 3000 is busy it picks the next free port. It downloads cloudflared once and checks the download works; a damaged download is fetched again.

It starts the server, opens a free Cloudflare tunnel and prints a public `https://â€¦.trycloudflare.com` link to share. The site is only online while that window stays open. You get a new link each time you run it.

### Option B: Permanent free hosting on Render

1. Push this folder to a GitHub repository. It's already a git repo, so you only need to add the remote:
   ```powershell
   git remote add origin https://github.com/<you>/devils-plan.git
   git push -u origin main
   ```
2. On <https://render.com>, choose **New â†’ Blueprint**, then pick the repository. `render.yaml` configures everything.

On the free plan, the server sleeps when nobody is using it. The first visit after that takes about 30 seconds to wake it up.

### Option C: Anything else that runs Node.js or Docker

Railway, Fly.io or a VPS all work. The start command is `npm start`, and the server reads its port from `PORT`. A `Dockerfile` is included.

Static-only hosts such as GitHub Pages or Netlify won't work, because the games need a live server.

## Run locally

```powershell
npm install
npm start      # http://localhost:3000
npm test       # plays thousands of random moves through every game engine
```

You can also double-click **`START-LOCAL.bat`**.

## Project layout

```
server.js                     Rooms, seats, local tables, chat, timers (Express + Socket.IO)
server/games/                 One rules engine per game, grouped by season (s1/, s2/, s3/)
  race.js, betting.js, poly.js   Shared engines: puzzle races, poker betting, polyomino pieces
public/js/app.js              Home page, title cards, rooms, local pass-and-play
public/js/games/              The screen for every game
public/js/art.js              Generated poster artwork
public/css/style.css          The show's black, gold and violet look
test/                         Random-play tests for every engine
```

## About the rules

The rules come from the show and from fan rule references: [devilstable.app](https://devilstable.app), [quoridorgame.com](https://quoridorgame.com), episode transcripts, and the [Point Gomoku](https://github.com/phucvin/point-gomoku) project.

Several games never had their full rules published. They are marked **Adapted** in the app, and each one's rules page explains what was reconstructed:

- Unknown
- Halloween Monster
- Treasure Island
- Mystery Stock Market
- Hidden Word
- Secret Vault
- Rules Race
- Find the Key (the riddles)

The 12â€“16-player games scale to smaller groups:

- The Virus Game
- Crooked Cops
- Laying Grass
- Lay the Grass
- Either Or

A few other choices in brief:

- Card Janggi is listed as **Card Chess**.
- Point Omok only counts lines of exactly five.
- Piggy Bank ends after 40 drops if nobody has reached 5 points.

This is a fan-made tribute and is not affiliated with Netflix or the show's producers.

