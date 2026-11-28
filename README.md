# The Devil's Plan: Game Room

This site lets you play all **17 games from The Devil's Plan** (Seasons 1–3) online in a web browser. Each game has its own room code, and players on different networks can join the same room. The server enforces the rules, so hidden cards, bids and numbers are never sent to the other players' browsers.

| Season | Games |
|---|---|
| **1 — The Devil's Plan (2023)** | Nine Men's Morris · Hexagon · Blind Gomoku · Secret Number |
| **2 — Death Room (2025)** | Wall Go · Bagh-Chal · Big or Small · Question and Truth · Sniper Hold'em · Remove One · Triple Dice · Equation Pyramid |
| **3 — Dead Again (2026)** | Wall Go II · Point Omok · Card Janggi · Color Link · Memory Poker |

## How to play

1. Open the site and type your name in the top bar.
2. Click **Create room** on any game. Send the **4-letter code** or the **Copy invite** link to your friends.
3. Your friends open the link, or type the code into the **Join** box.
4. The host picks the options and presses **Start game**. Anyone who joins after the game has started watches as a spectator.

The game screen has a chat panel and a game log. Each game's **Rules** button opens its full rules. If someone loses their connection, they can reopen the same link and they get their seat back, because the browser remembers them.

Hexagon, Equation Pyramid and Memory Poker can be played solo. Blind Gomoku with one player is a match against the Dealer bot.

---

## Putting it online so people on other networks can join

### Option A: Run it from this PC with a free Cloudflare tunnel (quickest)

Double-click **`START-ONLINE.bat`**.

The script does the following:
- It installs the dependencies the first time it runs.
- It downloads Cloudflare's free `cloudflared` tool into `tools\`.
- It starts the server and prints a public link like `https://something.trycloudflare.com`, which it also copies to your clipboard.

Send that link to your friends. The site is only online while that window stays open and the PC stays awake. You get a new link each time you run the script.

### Option B: Permanent free hosting on Render (recommended)

1. Create a GitHub repository and push this folder to it:
   ```powershell
   cd "C:\Users\timcw\Desktop\Devils Plan"
   git remote add origin https://github.com/<you>/devils-plan.git
   git push -u origin main
   ```
2. Go to <https://render.com>, sign in with GitHub, and choose **New → Blueprint**. Pick the repository. Render reads `render.yaml` and deploys automatically.
3. You'll get a permanent link like `https://devils-plan-game-room.onrender.com`.

On Render's free plan, the server goes to sleep after about 15 minutes without visitors. The next visit then takes about 30 seconds to wake it up.

### Option C: Other hosts

- **Railway** or **Fly.io**: any host that supports Node.js and WebSockets works. The start command is `npm start`, and the server listens on `PORT`.
- **Docker**: a `Dockerfile` is included.
  ```bash
  docker build -t devils-plan .
  docker run -p 3000:3000 devils-plan
  ```

Static-only hosts such as GitHub Pages or Netlify **will not work**, because the games need a live server.

---

## Run locally

You need Node.js 18 or newer.

```powershell
npm install
npm start          # http://localhost:3000
npm test           # plays thousands of random moves through every game engine
```

You can also double-click **`START-LOCAL.bat`**. Other devices on the same Wi-Fi can join at `http://<this-PC's-IP>:3000`.

## Project layout

```
server.js                 Express + Socket.IO server: rooms, seats, chat, timers
server/games/*.js         One rules engine per game (authoritative, hides secret info)
public/index.html         Single-page app shell
public/css/style.css      Devil's Plan look: black, crimson and garnet
public/js/app.js          Lobby, rooms, chat, routing
public/js/rules.js        Rules text for every game
public/js/games/season*.js   The game screens
test/smoke.js             Random-play test for all 17 engines
```

## Notes on the rules

The rules come from the show and from fan rule write-ups: [devilstable.app](https://devilstable.app), episode transcripts, and the [Point Gomoku](https://github.com/phucvin/point-gomoku) fan project. In a few places the show left details out, so this version had to choose:

- **Wall Go (2 players):** the fixed starting squares are B2/F6 and B6/F2.
- **Point Omok:** a line only counts if it is exactly five stones long (six or more does not count).
- **Card Janggi:** the second player orders only 4 cards for their first cycle. After that, both players order all 5.
- **Secret Number:** the pre-game prison bets are not included. The contact phase is shortened, and the host can change its length.
- **Remove One, Triple Dice and Sniper Hold'em:** these were scaled so they also work with fewer players than on the show.
- **Sniper Hold'em:** when a player escapes, their spare chips are split evenly among the remaining players.

This is a fan-made tribute and is not affiliated with Netflix or the show's producers.
