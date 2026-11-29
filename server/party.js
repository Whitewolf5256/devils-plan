/* Parties: a group of players who move from game to game together, with a running scoreboard. */
const crypto = require('crypto');

const reEsc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/* Who won a finished game, as seat indices. Games may define winners(state); otherwise the result sentence is read,
   because every game names its winners there while structured winner fields differ from game to game. */
function winnersOf(game, s, seatNames) {
  const names = seatNames || s.names || [];
  if (typeof game.winners === 'function') {
    try { const w = game.winners(s); if (Array.isArray(w)) return [...new Set(w)].filter(i => i >= 0 && i < names.length); } catch { }
  }
  const text = String(s.result || '');
  if (!text || !names.length) return [];
  const byLen = names.map((n, i) => ({ n: String(n), i })).filter(x => x.n).sort((a, b) => b.n.length - a.n.length);
  const NAME = `(?<![\\w])(?:${byLen.map(x => reEsc(x.n)).join('|')})(?![\\w])`;
  const LIST = `${NAME}(?:\\s*(?:&|,|and)\\s*${NAME})*`;
  const seatsIn = str => {
    const out = [];
    for (const m of str.matchAll(new RegExp(NAME, 'g'))) {
      const hit = byLen.filter(x => x.n === m[0]).map(x => x.i);
      out.push(...hit);
    }
    return [...new Set(out)];
  };
  const others = list => names.map((_, i) => i).filter(i => !list.includes(i));
  const patterns = [
    { re: new RegExp(`(${LIST})\\s+(?:wins?|won|takes|finish(?:es)?|captures?|completes?|cracks?|escapes?|brings?|reaches?)\\b`), win: true },
    { re: new RegExp(`(${LIST})[^.!]{0,60}?\\b(?:wins?|victory)\\b`), win: true },
    { re: new RegExp(`winners?:\\s*(${LIST})`, 'i'), win: true },
    { re: new RegExp(`(${LIST})\\s+(?:is|are)\\s+the\\s+last[^.!]*\\bloses?\\b`), win: false },
    { re: new RegExp(`(${LIST})[^.!]{0,60}?\\b(?:is|are)\\s+eliminated`), win: false },
  ];
  let best = null;
  for (const p of patterns) {
    const m = p.re.exec(text);
    if (m && (!best || m.index < best.m.index)) best = { m, p };
  }
  if (!best) return [];
  const seats = seatsIn(best.m[1]);
  return best.p.win ? seats : others(seats);
}

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function createParties(io) {
  const parties = new Map();
  const newCode = () => {
    let c;
    do { c = Array.from({ length: 5 }, () => CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]).join(''); } while (parties.has(c));
    return c;
  };
  const channel = code => 'party:' + code;
  const socketsOf = party => {
    const ids = io.sockets.adapter.rooms.get(channel(party.code)) || new Set();
    return [...ids].map(id => io.sockets.sockets.get(id)).filter(Boolean);
  };
  const onlinePids = party => new Set(socketsOf(party).map(s => s.data.pid));

  function payloadFor(party, pid, rooms) {
    const online = onlinePids(party);
    const r = party.roomCode && rooms.get(party.roomCode);
    const members = [...party.members.values()].map(m => ({
      id: m.id, name: m.name, wins: m.wins, played: m.played, online: online.has(m.pid), you: m.pid === pid, host: m.pid === party.hostPid,
    })).sort((a, b) => b.wins - a.wins || a.played - b.played || a.name.localeCompare(b.name));
    return {
      code: party.code, isHost: party.hostPid === pid, members,
      history: party.history.slice(-40).reverse(),
      room: r ? { code: r.code, gameId: r.gameId, name: r.game.name, phase: r.phase } : null,
    };
  }
  function broadcast(party, rooms) {
    party.lastActive = Date.now();
    for (const s of socketsOf(party)) s.emit('party', payloadFor(party, s.data.pid, rooms));
  }

  // Names on the scoreboard must be unique, or the board can't tell two players apart.
  function uniqueName(party, name, pid) {
    const taken = new Set([...party.members.values()].filter(m => m.pid !== pid).map(m => m.name));
    let nm = name, k = 2;
    while (taken.has(nm)) nm = `${name.slice(0, 15)} ${k++}`;
    return nm;
  }
  function attach(socket, party, rooms) {
    const pid = socket.data.pid;
    if (socket.data.party && socket.data.party !== party.code) detach(socket, rooms, false);
    socket.join(channel(party.code));
    socket.data.party = party.code;
    const m = party.members.get(pid);
    if (m) m.name = uniqueName(party, socket.data.name, pid);
    else party.members.set(pid, { pid, id: crypto.randomBytes(4).toString('hex'), name: uniqueName(party, socket.data.name, pid), wins: 0, played: 0 });
    if (!party.members.has(party.hostPid)) party.hostPid = pid;
    broadcast(party, rooms);
  }
  // explicit: the player chose to leave the party (not just a closed tab)
  function detach(socket, rooms, explicit = true) {
    const code = socket.data.party;
    if (!code) return;
    socket.leave(channel(code));
    socket.data.party = null;
    if (explicit) socket.emit('party', null);
    const party = parties.get(code);
    if (!party) return;
    if (explicit) {
      for (const s of socketsOf(party)) if (s.data.pid === socket.data.pid) { s.leave(channel(code)); s.data.party = null; s.emit('party', null); }
      party.members.delete(socket.data.pid);
      if (!party.members.size) { parties.delete(code); return; }
      if (party.hostPid === socket.data.pid) {
        const online = onlinePids(party);
        party.hostPid = ([...party.members.keys()].find(p => online.has(p))) || [...party.members.keys()][0];
      }
    }
    broadcast(party, rooms);
  }

  /* Called whenever a room changes: tells the party when its table changes phase, records finished games. */
  function onRoomUpdate(room, rooms) {
    const party = room.partyCode && parties.get(room.partyCode);
    if (!party) return;
    if (party.roomCode === room.code && room.partySeenPhase !== room.phase) { room.partySeenPhase = room.phase; broadcast(party, rooms); }
    if (!room.state || !room.state.over || room.partyRecorded === room.matches) return;
    room.partyRecorded = room.matches;
    let winSeats = [];
    try { winSeats = winnersOf(room.game, room.state, room.players.map(p => p.name)); } catch (e) { console.error('winnersOf', room.gameId, e); }
    room.players.forEach((p, i) => {
      const m = party.members.get(p.pid);
      if (!m) return;
      m.name = uniqueName(party, p.name, p.pid);
      m.played++;
      if (winSeats.includes(i)) m.wins++;
    });
    party.history.push({
      game: room.game.name, result: String(room.state.result || 'Game over'), t: Date.now(),
      players: room.players.map(p => p.name), winners: winSeats.map(i => room.players[i] && room.players[i].name).filter(Boolean),
    });
    if (party.history.length > 200) party.history.shift();
    broadcast(party, rooms);
  }

  function linkRoom(socket, room, rooms) {
    const party = socket.data.party && parties.get(socket.data.party);
    if (!party || room.local) return;
    room.partyCode = party.code;
    party.roomCode = room.code;
    broadcast(party, rooms);
  }

  /* Seated players in a party's room who are in no party join it when the game starts. */
  function onGameStart(room, rooms) {
    const party = room.partyCode && parties.get(room.partyCode);
    if (!party) return;
    const seated = new Set(room.players.filter(p => !p.bot).map(p => p.pid));
    for (const s of room.sockets) if (seated.has(s.data.pid) && !s.data.party) attach(s, party, rooms);
  }

  function handlers(socket, rooms) {
    const need = () => {
      const party = socket.data.party && parties.get(socket.data.party);
      if (!party) throw new Error('You are not in a party');
      return party;
    };
    const hostOnly = party => { if (party.hostPid !== socket.data.pid) throw new Error('Only the party host can do that'); };
    return {
      partyCreate() {
        if (!socket.data.pid) throw new Error('Not connected yet');
        const party = { code: newCode(), hostPid: socket.data.pid, members: new Map(), history: [], roomCode: null, lastActive: Date.now() };
        parties.set(party.code, party);
        attach(socket, party, rooms);
        const r = rooms.get(socket.data.room);
        if (r && !r.local && !r.partyCode && r.hostPid === socket.data.pid) { r.partyCode = party.code; party.roomCode = r.code; broadcast(party, rooms); r.broadcast(); }
      },
      partyJoin({ code, quiet } = {}) {
        if (!socket.data.pid) throw new Error('Not connected yet');
        const party = parties.get(String(code || '').toUpperCase().trim());
        if (!party) { socket.emit('party', null); if (quiet) return; throw new Error('Party not found. Check the code.'); }
        if (quiet && !party.members.has(socket.data.pid)) { socket.emit('party', null); return; }
        attach(socket, party, rooms);
      },
      partyLeave() { detach(socket, rooms, true); },
      partyReset() {
        const party = need(); hostOnly(party);
        for (const m of party.members.values()) { m.wins = 0; m.played = 0; }
        party.history = [];
        broadcast(party, rooms);
      },
      partyKick(id) {
        const party = need(); hostOnly(party);
        const m = [...party.members.values()].find(x => x.id === id && x.pid !== socket.data.pid);
        if (!m) return;
        party.members.delete(m.pid);
        for (const s of socketsOf(party)) if (s.data.pid === m.pid) { s.leave(channel(party.code)); s.data.party = null; s.emit('party', null); s.emit('toast', { type: 'info', text: 'You were removed from the party.' }); }
        broadcast(party, rooms);
      },
      rename() {
        const party = socket.data.party && parties.get(socket.data.party);
        const m = party && party.members.get(socket.data.pid);
        if (m) { m.name = uniqueName(party, socket.data.name, m.pid); broadcast(party, rooms); }
      },
    };
  }

  // Forget parties nobody has touched for 12 hours.
  setInterval(() => {
    const now = Date.now();
    for (const [code, p] of parties) if (!socketsOf(p).length && now - p.lastActive > 12 * 3600 * 1000) parties.delete(code);
  }, 10 * 60 * 1000).unref();

  return { parties, onRoomUpdate, linkRoom, onGameStart, handlers, broadcast, detach };
}

module.exports = { winnersOf, createParties };
