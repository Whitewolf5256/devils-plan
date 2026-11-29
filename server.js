const express = require('express');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { Server } = require('socket.io');
const GAMES = require('./server/games');
const BOTS = require('./server/bots');
const { createParties } = require('./server/party');

const PORT = process.env.PORT || 3000;
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' }, pingInterval: 20000, pingTimeout: 25000 });

app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.get('/health', (req, res) => res.send('ok'));
app.get('/api/games', (req, res) => res.json(gameCatalog()));

function gameCatalog() {
  return Object.values(GAMES).map(g => ({
    id: g.id, name: g.name, season: g.season, min: g.min, max: g.max, options: g.options || [], meta: g.meta || {}, order: g.order, secret: !!g.secret,
  }));
}

/* ---------------- Rooms ---------------- */
const rooms = new Map();
const PARTY = createParties(io);
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() {
  let c;
  do { c = Array.from({ length: 4 }, () => CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]).join(''); } while (rooms.has(c));
  return c;
}
function cleanName(n) {
  n = String(n || '').replace(/[<>]/g, '').trim().slice(0, 18);
  return n || 'Player';
}
function defaultOptions(game) {
  const o = {};
  (game.options || []).forEach(opt => { o[opt.key] = opt.default; });
  return o;
}
function sanitizeOptions(game, raw) {
  const o = defaultOptions(game);
  (game.options || []).forEach(opt => {
    if (!raw || raw[opt.key] === undefined) return;
    const v = raw[opt.key];
    if (opt.choices) {
      const found = opt.choices.find(ch => String(ch.value) === String(v));
      if (found) o[opt.key] = found.value;
    }
  });
  return o;
}

class Room {
  constructor(gameId, hostPid, isPrivate) {
    this.code = newCode();
    this.gameId = gameId;
    this.game = GAMES[gameId];
    this.hostPid = hostPid;
    this.players = []; // {pid, name, connected}
    this.spectators = new Map(); // pid -> name
    this.sockets = new Set();
    this.phase = 'lobby';
    this.state = null;
    this.options = defaultOptions(this.game);
    this.chat = [];
    this.isPrivate = !!isPrivate;
    this.lastActive = Date.now();
    this.matches = 0;
  }
  seatOf(pid) { return this.players.findIndex(p => p.pid === pid); }
  addChat(name, text, system) {
    this.chat.push({ name, text: String(text).slice(0, 300), system: !!system, t: Date.now() });
    if (this.chat.length > 80) this.chat.shift();
  }
  payloadFor(pid) {
    const owner = this.local && !this.demo && pid === this.hostPid;
    const seat = owner ? 0 : this.seatOf(pid);
    let view = null, views = null, active = null;
    if (this.state) {
      const now = Date.now();
      try {
        if (owner) views = this.players.map((_, i) => this.game.view(this.state, i, now));
        view = owner ? views[0] : this.game.view(this.state, seat, now);
        if (this.game.active && !this.state.over) active = this.game.active(this.state, now).filter(i => !(this.players[i] && this.players[i].bot));
      } catch (e) { console.error('view error', this.gameId, e); }
    }
    return {
      local: !!this.local, demo: !!this.demo, views, active, secret: !!this.game.secret,
      code: this.code,
      gameId: this.gameId,
      isHost: this.hostPid === pid,
      hostPid: this.hostPid,
      phase: this.phase,
      players: this.players.map(p => ({ name: p.name, connected: p.connected, you: p.pid === pid, host: p.pid === this.hostPid, bot: !!p.bot, level: p.level || 0 })),
      spectators: [...this.spectators.values()],
      seat,
      options: this.options,
      view,
      chat: this.chat.slice(-60),
      now: Date.now(),
      matches: this.matches,
      partyCode: this.partyCode || null,
    };
  }
  broadcast() {
    this.lastActive = Date.now();
    PARTY.onRoomUpdate(this, rooms);
    for (const sock of this.sockets) {
      sock.emit('room', this.payloadFor(sock.data.pid));
    }
  }
}

function publicRoomList() {
  return [...rooms.values()].filter(r => !r.isPrivate && r.players.some(p => p.connected && !p.bot)).map(r => ({
    code: r.code, gameId: r.gameId, name: r.game.name, phase: r.phase,
    players: r.players.length, max: r.game.max, host: (r.players.find(p => p.pid === r.hostPid) || {}).name || '',
  }));
}
function pushRoomList() { io.to('lobby').emit('roomList', publicRoomList()); }

function leaveCurrent(socket, explicit = true) {
  const code = socket.data.room;
  if (!code) return;
  const room = rooms.get(code);
  socket.leave(code);
  socket.data.room = null;
  if (!room) return;
  room.sockets.delete(socket);
  const pid = socket.data.pid;
  const stillHere = [...room.sockets].some(s => s.data.pid === pid);
  if (!stillHere) {
    const seat = room.seatOf(pid);
    if (seat >= 0) {
      if (room.phase === 'lobby' && explicit) {
        room.players.splice(seat, 1);
        room.addChat('', `${socket.data.name} left.`, true);
      } else if (room.phase === 'lobby') {
        // Phones drop the connection when you switch apps: keep the seat for a while.
        room.players[seat].connected = false;
        room.addChat('', `${socket.data.name} lost connection.`, true);
        setTimeout(() => {
          const i = room.seatOf(pid);
          if (i >= 0 && room.phase === 'lobby' && !room.players[i].connected) {
            room.players.splice(i, 1); room.broadcast(); pushRoomList();
          }
        }, 120 * 1000);
      } else {
        room.players[seat].connected = false;
        room.addChat('', `${socket.data.name} disconnected.`, true);
      }
    }
    room.spectators.delete(pid);
    if (room.hostPid === pid && !room.local) {
      const next = room.players.find(p => p.connected && !p.bot);
      if (next) { room.hostPid = next.pid; room.addChat('', `${next.name} is now the host.`, true); }
    }
  }
  if (room.demo && room.sockets.size === 0) { rooms.delete(room.code); return; }
  room.broadcast();
  pushRoomList();
}

function joinRoom(socket, room) {
  if (socket.data.room && socket.data.room !== room.code) leaveCurrent(socket);
  const pid = socket.data.pid;
  socket.join(room.code);
  socket.data.room = room.code;
  room.sockets.add(socket);
  const seat = room.seatOf(pid);
  if (room.local) {
    if (pid !== room.hostPid) room.spectators.set(pid, socket.data.name);
    room.broadcast();
    return;
  }
  if (seat >= 0) {
    if (!room.players[seat].connected) room.addChat('', `${socket.data.name} reconnected.`, true);
    room.players[seat].connected = true;
    room.players[seat].name = socket.data.name;
  } else if (room.phase === 'lobby' && room.players.length < room.game.max) {
    room.players.push({ pid, name: socket.data.name, connected: true });
    room.spectators.delete(pid);
    room.addChat('', `${socket.data.name} joined.`, true);
  } else {
    room.spectators.set(pid, socket.data.name);
  }
  if (!room.players.some(p => p.pid === room.hostPid && p.connected)) {
    const next = room.players.find(p => p.connected && !p.bot);
    if (next) room.hostPid = next.pid;
  }
  room.broadcast();
  pushRoomList();
}

function setLocalPlayers(room, names) {
  const g = room.game;
  const bots = room.players.filter(p => p.bot);
  let list = (Array.isArray(names) ? names : []).map(cleanName).slice(0, Math.max(0, g.max - bots.length));
  if (!list.length) list = ['Player 1'];
  room.players = [...list.map((name, i) => ({ pid: `${room.hostPid}#${i}`, name, connected: true })), ...bots];
}

const BOT_NAMES = ['Mephisto', 'Lilith', 'Asmodeus', 'Belial', 'Mammon', 'Azazel', 'Baal', 'Moloch', 'Samael', 'Abaddon', 'Astaroth', 'Leviathan', 'Beelzebub', 'Dagon', 'Lucifer', 'Paimon'];
const LEVEL_NAMES = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
function addBot(room, level) {
  const g = room.game;
  if (room.phase !== 'lobby') throw new Error('Add bots in the lobby');
  if (room.players.length >= g.max) throw new Error('The table is full');
  const lvl = [1, 2, 3].includes(Number(level)) ? Number(level) : 2;
  const used = new Set(room.players.map(p => p.name.split(' ')[0]));
  const nm = BOT_NAMES.find(n => !used.has(n)) || 'Bot';
  room.players.push({ pid: 'bot:' + crypto.randomUUID(), name: `${nm} (${LEVEL_NAMES[lvl]})`, connected: true, bot: true, level: lvl });
}

function startGame(room) {
  const g = room.game;
  const n = room.players.length;
  if (n < g.min) throw new Error(`${g.name} needs at least ${g.min} player${g.min > 1 ? 's' : ''}.`);
  if (n > g.max) throw new Error(`${g.name} allows at most ${g.max} players.`);
  const seen = new Set(room.players.filter(p => p.bot).map(p => p.name));
  room.players.forEach(p => { if (p.bot) return; let nm = p.name, k = 2; while (seen.has(nm)) nm = `${p.name.slice(0, 15)} ${k++}`; p.name = nm; seen.add(nm); });
  const bots = {}; room.players.forEach((p, i) => { if (p.bot) bots[i] = p.level; });
  room.state = g.setup({ n, names: room.players.map(p => p.name), options: room.options, now: Date.now(), bots });
  room.state.__bots = bots; room.botNext = {};
  room.phase = 'playing';
  room.matches++;
  room.addChat('', `The game has begun: ${g.name}.`, true);
  PARTY.onGameStart(room, rooms);
}

io.on('connection', socket => {
  socket.data.pid = null;
  socket.data.name = 'Player';
  const fail = msg => socket.emit('toast', { type: 'error', text: msg });
  const guard = fn => (...args) => {
    try { fn(...args); }
    catch (e) {
      if (!(e instanceof Error) || /TypeError|ReferenceError/.test(e.name)) console.error(e);
      fail(e.message || 'Something went wrong');
    }
  };

  socket.on('hello', guard(({ pid, name } = {}) => {
    socket.data.pid = /^[a-zA-Z0-9_-]{8,40}$/.test(pid || '') ? pid : crypto.randomUUID();
    socket.data.name = cleanName(name);
    socket.emit('welcome', { pid: socket.data.pid, games: gameCatalog() });
  }));

  socket.on('setName', guard(name => {
    socket.data.name = cleanName(name);
    const room = rooms.get(socket.data.room);
    if (room) {
      const seat = room.seatOf(socket.data.pid);
      if (seat >= 0 && room.phase === 'lobby') room.players[seat].name = socket.data.name;
      if (room.spectators.has(socket.data.pid)) room.spectators.set(socket.data.pid, socket.data.name);
      room.broadcast();
    }
    partyH.rename();
  }));

  const partyH = PARTY.handlers(socket, rooms);
  for (const [ev, fn] of Object.entries(partyH)) if (ev.startsWith('party')) socket.on(ev, guard(fn));

  socket.on('watchLobby', guard(() => { socket.join('lobby'); socket.emit('roomList', publicRoomList()); }));
  socket.on('unwatchLobby', guard(() => socket.leave('lobby')));

  socket.on('create', guard(({ gameId, isPrivate } = {}) => {
    if (!socket.data.pid) throw new Error('Not connected yet');
    if (!GAMES[gameId]) throw new Error('Unknown game');
    const room = new Room(gameId, socket.data.pid, isPrivate);
    rooms.set(room.code, room);
    PARTY.linkRoom(socket, room, rooms);
    joinRoom(socket, room);
  }));

  socket.on('createLocal', guard(({ gameId, names } = {}) => {
    if (!socket.data.pid) throw new Error('Not connected yet');
    const g = GAMES[gameId];
    if (!g) throw new Error('Unknown game');
    const room = new Room(gameId, socket.data.pid, true);
    room.local = true;
    rooms.set(room.code, room);
    setLocalPlayers(room, names);
    joinRoom(socket, room);
  }));

  // Demo: computer players only, you watch (the "explanation video")
  socket.on('createDemo', guard(({ gameId } = {}) => {
    if (!socket.data.pid) throw new Error('Not connected yet');
    const g = GAMES[gameId];
    if (!g) throw new Error('Unknown game');
    const room = new Room(gameId, socket.data.pid, true);
    room.local = true; room.demo = true; room.isPrivate = true;
    rooms.set(room.code, room);
    room.players = [];
    const n = Math.max(g.min, Math.min(g.max, 4));
    for (let i = 0; i < n; i++) addBot(room, [3, 2, 3, 1][i % 4]);
    startGame(room);
    joinRoom(socket, room);
  }));

  socket.on('addBot', guard(level => {
    const room = myRoom(); hostOnly(room);
    addBot(room, level);
    room.broadcast(); pushRoomList();
  }));

  socket.on('localPlayers', guard(names => {
    const room = myRoom(); hostOnly(room);
    if (!room.local || room.phase !== 'lobby') throw new Error('Not available');
    setLocalPlayers(room, names);
    room.broadcast();
  }));

  socket.on('join', guard(({ code } = {}) => {
    if (!socket.data.pid) throw new Error('Not connected yet');
    const room = rooms.get(String(code || '').toUpperCase().trim());
    if (!room) { socket.emit('noRoom'); throw new Error('Room not found. Check the code.'); }
    joinRoom(socket, room);
  }));

  socket.on('leave', guard(() => leaveCurrent(socket)));

  // Which of these rooms can I go back to?
  socket.on('myRooms', guard(codes => {
    const out = [];
    for (const c of (Array.isArray(codes) ? codes : []).slice(0, 12)) {
      const r = rooms.get(String(c).toUpperCase());
      if (!r) continue;
      if (r.demo) continue;
      const mine = r.local ? r.hostPid === socket.data.pid : r.seatOf(socket.data.pid) >= 0;
      if (mine) out.push({ code: r.code, gameId: r.gameId, name: r.game.name, phase: r.phase, local: !!r.local, players: r.players.length });
    }
    socket.emit('myRooms', out);
  }));

  const myRoom = () => {
    const room = rooms.get(socket.data.room);
    if (!room) throw new Error('You are not in a room');
    return room;
  };
  const hostOnly = room => { if (room.hostPid !== socket.data.pid) throw new Error('Only the host can do that'); };

  socket.on('options', guard(opts => {
    const room = myRoom(); hostOnly(room);
    if (room.phase !== 'lobby') throw new Error('Game already running');
    room.options = sanitizeOptions(room.game, opts);
    room.broadcast(); pushRoomList();
  }));

  socket.on('privacy', guard(isPrivate => {
    const room = myRoom(); hostOnly(room);
    room.isPrivate = !!isPrivate; room.broadcast(); pushRoomList();
  }));

  socket.on('sit', guard(() => {
    const room = myRoom();
    if (room.local) throw new Error('This is a local table');
    if (room.phase !== 'lobby') throw new Error('Wait until the game ends to take a seat');
    if (room.seatOf(socket.data.pid) >= 0) return;
    if (room.players.length >= room.game.max) throw new Error('Table is full');
    room.spectators.delete(socket.data.pid);
    room.players.push({ pid: socket.data.pid, name: socket.data.name, connected: true });
    room.broadcast(); pushRoomList();
  }));

  socket.on('stand', guard(() => {
    const room = myRoom();
    if (room.phase !== 'lobby') throw new Error('Cannot leave your seat mid-game');
    const seat = room.seatOf(socket.data.pid);
    if (seat < 0) return;
    room.players.splice(seat, 1);
    room.spectators.set(socket.data.pid, socket.data.name);
    room.broadcast(); pushRoomList();
  }));

  socket.on('kick', guard(idx => {
    const room = myRoom(); hostOnly(room);
    if (room.phase !== 'lobby') throw new Error('Can only remove players in the lobby');
    const p = room.players[idx];
    if (!p || p.pid === socket.data.pid) return;
    if (room.local && !p.bot) throw new Error('Edit the names instead');
    room.players.splice(idx, 1);
    if (!p.bot) room.spectators.set(p.pid, p.name);
    room.addChat('', `${p.name} was moved to spectators.`, true);
    room.broadcast(); pushRoomList();
  }));

  socket.on('shuffleSeats', guard(() => {
    const room = myRoom(); hostOnly(room);
    if (room.phase !== 'lobby') return;
    for (let i = room.players.length - 1; i > 0; i--) {
      const j = crypto.randomInt(i + 1);
      [room.players[i], room.players[j]] = [room.players[j], room.players[i]];
    }
    room.broadcast();
  }));

  socket.on('start', guard(() => {
    const room = myRoom(); hostOnly(room);
    if (room.phase !== 'lobby') throw new Error('Game already running');
    startGame(room);
    room.broadcast(); pushRoomList();
  }));

  socket.on('toLobby', guard(() => {
    const room = myRoom(); hostOnly(room);
    room.phase = 'lobby';
    room.state = null;
    room.players = room.players.filter(p => p.connected || p.bot);
    room.addChat('', 'Back to the lobby.', true);
    room.broadcast(); pushRoomList();
  }));

  socket.on('act', guard(action => {
    const room = myRoom();
    if (room.phase !== 'playing' || !room.state) throw new Error('No game in progress');
    let seat = room.seatOf(socket.data.pid);
    if (room.local && socket.data.pid === room.hostPid) {
      seat = Number(action && action.seat);
      if (!(seat >= 0 && seat < room.players.length)) throw new Error('Pick a player');
    }
    if (seat < 0) throw new Error('Spectators cannot play');
    if (room.state.over) throw new Error('The game is over');
    if (!action || typeof action !== 'object' || Array.isArray(action) || (action.type !== undefined && typeof action.type !== 'string')) throw new Error('Bad action');
    room.game.action(room.state, seat, action, Date.now());
    room.broadcast();
  }));

  socket.on('chat', guard(text => {
    const room = myRoom();
    text = String(text || '').trim();
    if (!text) return;
    room.addChat(socket.data.name, text);
    room.broadcast();
  }));

  socket.on('disconnect', () => { leaveCurrent(socket, false); PARTY.detach(socket, rooms, false); });
});

/* Timers: games with a tick() function get called regularly */
setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) {
    if (room.phase === 'playing' && room.state && !room.state.over && (room.game.tick || room.players.some(p => p.bot))) {
      try {
        let ch = room.game.tick ? room.game.tick(room.state, now) : false;
        if (!room.state.over && BOTS.run(room, now)) ch = true;
        if (ch) room.broadcast();
      } catch (e) { console.error('tick error', room.gameId, e); }
    }
  }
}, 250);

/* Clean up abandoned rooms */
setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    if (room.sockets.size === 0 && now - room.lastActive > 30 * 60 * 1000) rooms.delete(code);
  }
}, 60 * 1000);

server.listen(PORT, () => {
  console.log(`\n  GAME COLLECTIONS`);
  console.log(`  Listening on http://localhost:${PORT}\n`);
});
