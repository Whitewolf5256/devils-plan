(() => {
  const store = {
    get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { } },
  };
  let pid = store.get('dp_pid', null);
  if (!pid) { pid = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/[^a-zA-Z0-9-]/g, ''); store.set('dp_pid', pid); }
  const names = ['Hyunmoo', 'Jiyoon', 'Seokjin', 'Junbin', 'Dongmin', 'Sian', 'Eunsoo', 'Taehoon', 'Hayoung', 'Yeonseo'];
  let myName = store.get('dp_name', '') || (names[Math.floor(Math.random() * names.length)] + Math.floor(Math.random() * 90 + 10));

  const app = $('#app');
  const socket = io({ transports: ['websocket', 'polling'] });
  let games = [];
  let room = null;
  let roomList = [];
  let connected = false;
  let clockOffset = 0;
  let ui = {};
  let uiKey = '';
  let route = parseRoute();
  let lastChatLen = 0;

  function parseRoute() {
    const m = location.hash.match(/^#\/room\/([A-Za-z0-9]{4})/);
    const q = new URLSearchParams(location.search).get('room');
    if (m) return { page: 'room', code: m[1].toUpperCase() };
    if (q) return { page: 'room', code: q.toUpperCase() };
    return { page: 'home' };
  }
  function go(hash) { if (location.hash !== hash) location.hash = hash; else onRoute(); }
  window.addEventListener('hashchange', onRoute);
  function onRoute() {
    route = parseRoute();
    if (route.page === 'room') {
      if (!room || room.code !== route.code) { room = null; render(); socket.emit('join', { code: route.code }); }
      socket.emit('unwatchLobby');
    } else {
      if (room) socket.emit('leave');
      room = null;
      socket.emit('watchLobby');
      render();
    }
  }

  socket.on('connect', () => { connected = true; socket.emit('hello', { pid, name: myName }); renderConn(); });
  socket.on('disconnect', () => { connected = false; renderConn(); });
  socket.on('welcome', w => {
    games = w.games;
    if (w.pid !== pid) { pid = w.pid; store.set('dp_pid', pid); }
    if (route.page === 'room') socket.emit('join', { code: route.code });
    else socket.emit('watchLobby');
    render();
  });
  socket.on('roomList', l => { roomList = l; if (route.page === 'home') renderRooms(); });
  socket.on('toast', t => toast(t.text, t.type));
  socket.on('noRoom', () => { go('#/'); });
  socket.on('room', r => {
    clockOffset = r.now - Date.now();
    const key = r.code + ':' + r.matches + ':' + r.phase;
    if (key !== uiKey) { ui = {}; uiKey = key; }
    const firstLoad = !room || room.code !== r.code;
    room = r;
    if (route.page !== 'room' || route.code !== r.code) { history.replaceState(null, '', '#/room/' + r.code); route = { page: 'room', code: r.code }; }
    if (firstLoad) render(); else renderRoom();
  });

  const send = a => socket.emit('act', a);
  const serverNow = () => Date.now() + clockOffset;

  /* ------------ countdown updater ------------ */
  setInterval(() => {
    $$('[data-deadline]').forEach(el => {
      const ms = Number(el.dataset.deadline) - serverNow();
      const s = Math.max(0, Math.ceil(ms / 1000));
      el.textContent = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}s`;
      el.classList.toggle('low', s <= 10);
    });
  }, 200);

  /* ------------ rendering ------------ */
  function header() {
    return `<header class="top">
      <a class="brand" href="#/" id="home-link">${GEM_SVG.replace('class="gem"', 'width="30" height="30"')}<div><div class="logo">THE <b>DEVIL'S</b> PLAN</div><div class="sub">Game Room · 데블스 플랜</div></div></a>
      <div class="spacer"></div>
      <div class="who"><span class="conn ${connected ? 'on' : 'off'}" id="conn" title="${connected ? 'Connected' : 'Disconnected'}"></span>
        <input class="input" id="name" maxlength="18" value="${esc(myName)}" title="Your display name" style="width:150px">
      </div>
      <form class="row" id="joinform"><input class="input code" id="joincode" maxlength="4" placeholder="CODE"><button class="btn">Join</button></form>
    </header>`;
  }
  function bindHeader() {
    $('#name').addEventListener('change', e => {
      myName = e.target.value.trim().slice(0, 18) || myName; store.set('dp_name', myName); socket.emit('setName', myName);
    });
    $('#joinform').addEventListener('submit', e => {
      e.preventDefault();
      const c = $('#joincode').value.trim().toUpperCase();
      if (c.length === 4) go('#/room/' + c); else toast('Enter a 4-character room code');
    });
  }
  function renderConn() { const c = $('#conn'); if (c) { c.className = 'conn ' + (connected ? 'on' : 'off'); c.title = connected ? 'Connected' : 'Reconnecting…'; } }

  function render() {
    if (route.page === 'room') {
      if (!room) { app.innerHTML = header() + `<div class="wrap"><div class="hero"><div class="kicker">Entering room ${esc(route.code)}</div><h1 style="font-size:32px">Opening the door…</h1></div></div>`; bindHeader(); return; }
      app.innerHTML = header() + `<div class="room" id="room"></div>`;
      bindHeader();
      lastChatLen = 0;
      renderRoom();
      return;
    }
    renderHome();
  }

  function renderHome() {
    const bySeason = s => games.filter(g => g.season === s);
    let idx = 0;
    const seasons = SEASONS.map(se => `
      <section class="season">
        <div class="season-head"><span class="num">0${se.n}</span><div><div class="year">SEASON ${se.n} · ${se.year} · ${se.kr}</div><h2>${esc(se.title)}</h2></div></div>
        <div class="grid">${bySeason(se.n).map(g => {
          idx++;
          const R = RULES[g.id] || {};
          return `<article class="gcard">
            <div class="no">GAME ${String(idx).padStart(2, '0')}</div>
            <h3>${esc(g.name)}</h3>
            <p>${esc(R.blurb || '')}</p>
            <div class="meta"><span class="tag">${esc(R.players || '')}</span></div>
            <div class="actions"><button class="btn red sm" data-create="${g.id}">Create room</button><button class="btn ghost sm" data-rules="${g.id}">Rules</button></div>
          </article>`;
        }).join('')}</div>
      </section>`).join('');
    app.innerHTML = header() + `
      <div class="wrap">
        <section class="hero">
          ${GEM_SVG}
          <div class="kicker" style="margin-top:18px">17 games · 3 seasons · play online</div>
          <h1>THE <em>DEVIL'S</em> PLAN</h1>
          <div class="kr">데블스 플랜</div>
          <p>Every game from the show, rebuilt for the browser. Create a room, send the code to your rivals anywhere in the world, and find out who really has the sharpest mind.</p>
          <div class="quick"><a class="btn red lg" href="#games" onclick="document.querySelector('.season').scrollIntoView({behavior:'smooth'});return false;">Choose a game</a></div>
        </section>
        <div class="rooms" id="rooms"></div>
        ${seasons}
        <div class="foot">Fan-made tribute. Not affiliated with Netflix or the producers of The Devil's Plan.<br>${esc(SOURCES)}</div>
      </div>`;
    bindHeader();
    renderRooms();
    on(app, '[data-create]', 'click', el => socket.emit('create', { gameId: el.dataset.create }));
    on(app, '[data-rules]', 'click', el => showRules(el.dataset.rules));
  }

  function renderRooms() {
    const el = $('#rooms');
    if (!el) return;
    const gname = id => (games.find(g => g.id === id) || {}).name || id;
    el.innerHTML = `<h3>OPEN TABLES</h3>` + (roomList.length ? roomList.map(r => `
      <div class="room-row"><span class="code">${esc(r.code)}</span><b>${esc(gname(r.gameId))}</b>
        <span class="muted small">host ${esc(r.host)} · ${r.players}/${r.max} players · ${r.phase === 'lobby' ? 'waiting' : 'in progress'}</span>
        <span style="flex:1"></span><button class="btn sm ${r.phase === 'lobby' ? 'red' : ''}" data-join="${r.code}">${r.phase === 'lobby' ? 'Join' : 'Watch'}</button></div>`).join('')
      : `<div class="muted small">No public tables right now. Create one below and share the code.</div>`);
    on(el, '[data-join]', 'click', b => go('#/room/' + b.dataset.join));
  }

  function showRules(id) {
    const g = games.find(x => x.id === id) || { name: id };
    const R = RULES[id] || {};
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal"><button class="btn sm ghost x">✕</button>
      <div class="tag red">Season ${g.season || ''}</div><h2 style="margin-top:8px">${esc(g.name)}</h2><div class="muted">${esc(R.blurb || '')} · ${esc(R.players || '')}</div>
      <div class="rules">${R.html || ''}<div class="src">${esc(SOURCES)}</div></div></div>`;
    document.body.appendChild(bg);
    const close = () => bg.remove();
    bg.addEventListener('click', e => { if (e.target === bg) close(); });
    $('.x', bg).addEventListener('click', close);
  }

  function makeCtx() {
    return {
      seat: room.seat,
      spectator: room.seat < 0,
      players: room.players,
      name: i => (room.players[i] || {}).name || `Player ${i + 1}`,
      send, ui, now: serverNow,
      rerender: () => renderStage(),
    };
  }

  function renderRoom() {
    const el = $('#room');
    if (!el || !room) return render();
    const g = games.find(x => x.id === room.gameId) || { name: room.gameId, min: 1, max: 1, options: [] };
    if (!el.dataset.built || el.dataset.built !== room.code) {
      el.dataset.built = room.code;
      el.innerHTML = `
        <div class="col" style="min-width:0">
          <div class="panel stage">
            <div class="panel-h"><h2>${esc(g.name)}</h2><span class="tag red">Season ${g.season}</span><span style="flex:1"></span>
              <span class="muted small">ROOM</span><span class="roomcode">${esc(room.code)}</span>
              <button class="btn sm" id="copylink">Copy invite</button><button class="btn sm ghost" id="rulesbtn">Rules</button><button class="btn sm ghost" id="leavebtn">Leave</button></div>
            <div class="stage-b" id="stage"></div>
          </div>
        </div>
        <aside class="side">
          <div class="panel"><div class="panel-h"><h3>PLAYERS</h3></div><div class="panel-b" id="players"></div></div>
          <div class="panel chat"><div class="panel-h"><h3>CHAT</h3></div><div class="msgs" id="msgs"></div>
            <form id="chatform"><input class="input" id="chatin" maxlength="300" placeholder="Talk, bluff, negotiate…" autocomplete="off"><button class="btn sm">Send</button></form></div>
          <div class="panel"><div class="panel-h"><h3>GAME LOG</h3></div><div class="logbox" id="log"></div></div>
        </aside>`;
      $('#copylink').addEventListener('click', () => {
        const link = location.origin + location.pathname + '#/room/' + room.code;
        (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => toast('Invite link copied', 'info'), () => prompt('Copy this link', link));
      });
      $('#rulesbtn').addEventListener('click', () => showRules(room.gameId));
      $('#leavebtn').addEventListener('click', () => go('#/'));
      $('#chatform').addEventListener('submit', e => { e.preventDefault(); const v = $('#chatin').value.trim(); if (v) socket.emit('chat', v); $('#chatin').value = ''; });
    }
    renderPlayers();
    renderChat();
    renderStage();
    const logEl = $('#log');
    const lines = room.view && room.view.log ? room.view.log : [];
    logEl.innerHTML = logHTML(lines) || '<div class="muted">The game log will appear here.</div>';
    logEl.scrollTop = logEl.scrollHeight;
  }

  function renderPlayers() {
    const el = $('#players');
    el.innerHTML = `<div class="plist">${room.players.map((p, i) => `
      <div class="pl ${p.connected ? '' : 'off'}"><span class="dot" style="background:${seatColor(i)}"></span>
        <span class="nm">${esc(p.name)}${p.you ? ' <span class="muted small">(you)</span>' : ''}</span>
        ${p.host ? '<span class="tag gold">host</span>' : ''}${p.connected ? '' : '<span class="tag">away</span>'}
        ${room.isHost && room.phase === 'lobby' && !p.you ? `<button class="btn sm ghost" data-kick="${i}" title="Move to spectators">✕</button>` : ''}
      </div>`).join('')}</div>
      ${room.spectators.length ? `<div class="muted small" style="margin-top:10px">Watching: ${room.spectators.map(esc).join(', ')}</div>` : ''}`;
    on(el, '[data-kick]', 'click', b => socket.emit('kick', Number(b.dataset.kick)));
  }

  function renderChat() {
    const el = $('#msgs');
    if (room.chat.length === lastChatLen && el.childElementCount) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    el.innerHTML = room.chat.map(m => m.system ? `<div class="sys">${esc(m.text)}</div>` : `<div><b>${esc(m.name)}:</b> ${esc(m.text)}</div>`).join('');
    if (atBottom || lastChatLen === 0) el.scrollTop = el.scrollHeight;
    lastChatLen = room.chat.length;
  }

  function renderStage() {
    const el = $('#stage');
    if (!el || !room) return;
    const g = games.find(x => x.id === room.gameId) || { min: 1, max: 1, options: [] };
    if (room.phase === 'lobby') return renderLobby(el, g);
    const v = room.view;
    const Game = GameUI[room.gameId];
    const ctx = makeCtx();
    let top = '';
    if (v && v.over) {
      top = `<div class="banner"><h2>${esc(v.result || 'Game over')}</h2>${room.isHost ? `<div class="row" style="justify-content:center"><button class="btn red" id="rematch">Play again</button><button class="btn" id="tolobby">Back to lobby</button></div>` : '<div class="muted small">Waiting for the host to start another game.</div>'}</div>`;
    }
    if (ctx.spectator) top += `<div class="status idle"><span class="msg">You are watching this game.</span></div>`;
    const act = document.activeElement;
    const focusId = act && act.id && el.contains(act) ? act.id : null;
    const selStart = focusId && 'selectionStart' in act ? act.selectionStart : null;
    const scrollY = window.scrollY;
    el.innerHTML = top + '<div id="gamearea"></div>';
    const area = $('#gamearea');
    if (!v) { area.innerHTML = '<div class="muted">Loading…</div>'; }
    else if (!Game) area.innerHTML = '<div class="muted">This game has no interface yet.</div>';
    else {
      try { Game.render(area, v, ctx); }
      catch (e) { console.error(e); area.innerHTML = `<div class="status"><span class="msg">Display error: ${esc(e.message)}</span></div>`; }
    }
    if (focusId) {
      const f = document.getElementById(focusId);
      if (f) { f.focus(); try { if (selStart !== null) f.setSelectionRange(selStart, selStart); } catch { } }
    }
    if (Math.abs(window.scrollY - scrollY) > 2) window.scrollTo(0, scrollY);
    const rm = $('#rematch'); if (rm) rm.addEventListener('click', () => { socket.emit('toLobby'); socket.emit('start'); });
    const tl = $('#tolobby'); if (tl) tl.addEventListener('click', () => socket.emit('toLobby'));
  }

  function renderLobby(el, g) {
    const R = RULES[g.id] || {};
    const n = room.players.length;
    const inSeat = room.seat >= 0;
    const link = location.origin + location.pathname + '#/room/' + room.code;
    const opts = (g.options || []).map(o => `<label>${esc(o.label)}
      <select class="input" data-opt="${o.key}" ${room.isHost ? '' : 'disabled'}>${o.choices.map(c => `<option value="${esc(c.value)}" ${String(room.options[o.key]) === String(c.value) ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></label>`).join('');
    const canStart = n >= g.min && n <= g.max;
    el.innerHTML = `
      <div class="status idle"><span class="msg">Waiting for players · ${n}/${g.max} seated · needs ${g.min === g.max ? g.min : g.min + '–' + g.max}</span></div>
      <div class="invite"><span class="muted small">INVITE</span><code>${esc(link)}</code><span class="muted small">or code</span><span class="roomcode">${esc(room.code)}</span></div>
      <div class="hr"></div>
      ${opts ? `<div class="lobby-opts">${opts}</div><div class="hr"></div>` : ''}
      <div class="row">
        ${room.isHost ? `<button class="btn red lg" id="startbtn" ${canStart ? '' : 'disabled'}>Start game</button><button class="btn" id="shufflebtn">Shuffle seats</button>
          <label class="row small muted"><input type="checkbox" id="privbox" ${room.isPrivate ? 'checked' : ''}> Hide from open tables</label>` : '<span class="muted">The host will start the game.</span>'}
        <span style="flex:1"></span>
        ${inSeat ? '<button class="btn ghost" id="standbtn">Watch instead</button>' : `<button class="btn red" id="sitbtn" ${n >= g.max ? 'disabled' : ''}>Take a seat</button>`}
      </div>
      <div class="hr"></div>
      <div class="rules"><div class="tag red">How to play</div>${R.html || ''}</div>`;
    on(el, '[data-opt]', 'change', () => {
      const o = {}; $$('[data-opt]', el).forEach(s => o[s.dataset.opt] = s.value); socket.emit('options', o);
    });
    const b = id => $('#' + id);
    if (b('startbtn')) b('startbtn').addEventListener('click', () => socket.emit('start'));
    if (b('shufflebtn')) b('shufflebtn').addEventListener('click', () => socket.emit('shuffleSeats'));
    if (b('privbox')) b('privbox').addEventListener('change', e => socket.emit('privacy', e.target.checked));
    if (b('standbtn')) b('standbtn').addEventListener('click', () => socket.emit('stand'));
    if (b('sitbtn')) b('sitbtn').addEventListener('click', () => socket.emit('sit'));
  }

  render();
})();
