(() => {
  const store = {
    get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { } },
  };
  let pid = store.get('dp_pid', null);
  if (!pid) { pid = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/[^a-zA-Z0-9-]/g, ''); store.set('dp_pid', pid); }
  const alias = ['Ace', 'Bishop', 'Cipher', 'Dealer', 'Echo', 'Falcon', 'Gambit', 'Hex', 'Joker', 'Knight', 'Lynx', 'Mirage', 'Nova', 'Onyx', 'Raven', 'Viper'];
  let myName = store.get('dp_name', '') || (alias[Math.floor(Math.random() * alias.length)] + Math.floor(Math.random() * 90 + 10));

  const app = $('#app');
  const socket = io({ transports: ['websocket', 'polling'] });
  let games = [], room = null, roomList = [], connected = false, clockOffset = 0;
  let ui = {}, uiKey = '', lastChatLen = 0;
  let route = parseRoute();
  const local = { seat: 0, curtain: null, shownFor: null };

  function parseRoute() {
    const m = location.hash.match(/^#\/room\/([A-Za-z0-9]{4})/);
    const q = new URLSearchParams(location.search).get('room');
    if (m) return { page: 'room', code: m[1].toUpperCase() };
    if (q) return { page: 'room', code: q.toUpperCase() };
    return { page: 'home', show: /^#\/genius/.test(location.hash) ? 'genius' : 'devils-plan' };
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
    games = w.games.sort((a, b) => a.season - b.season || (a.meta.day || 0) - (b.meta.day || 0) || a.order - b.order);
    if (w.pid !== pid) { pid = w.pid; store.set('dp_pid', pid); }
    if (route.page === 'room') socket.emit('join', { code: route.code }); else socket.emit('watchLobby');
    render();
  });
  socket.on('roomList', l => { roomList = l; if (route.page === 'home') renderRooms(); });
  socket.on('toast', t => toast(t.text, t.type));
  socket.on('noRoom', () => go('#/'));
  socket.on('room', r => {
    clockOffset = r.now - Date.now();
    const key = r.code + ':' + r.matches + ':' + r.phase;
    if (key !== uiKey) { ui = {}; uiKey = key; local.seat = 0; local.curtain = null; local.shownFor = null; }
    const firstLoad = !room || room.code !== r.code;
    room = r;
    if (r.local) syncLocalSeat();
    if (route.page !== 'room' || route.code !== r.code) { history.replaceState(null, '', '#/room/' + r.code); route = { page: 'room', code: r.code }; }
    if (firstLoad) render(); else renderRoom();
  });

  const serverNow = () => Date.now() + clockOffset;
  setInterval(() => {
    $$('[data-deadline]').forEach(el => {
      const ms = Number(el.dataset.deadline) - serverNow();
      const s = Math.max(0, Math.ceil(ms / 1000));
      el.textContent = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}s`;
      el.classList.toggle('low', s <= 10);
    });
  }, 200);
  window.addEventListener('scroll', () => { const t = $('.top'); if (t) t.classList.toggle('solid', window.scrollY > 30 || route.page === 'room'); });

  /* ---------------- local pass-and-play ---------------- */
  function syncLocalSeat() {
    if (room.phase !== 'playing' || !room.view || room.view.over) { local.curtain = null; return; }
    const act = room.active || [];
    if (!act.length || act.includes(local.seat)) {
      if (room.secret && local.shownFor !== local.seat && !local.curtain) local.curtain = local.seat;
      return;
    }
    const next = act[0];
    if (room.secret) local.curtain = next; else { local.seat = next; local.shownFor = next; }
  }
  function chooseSeat(i) {
    if (i === local.seat && !local.curtain) return;
    if (room.secret && !(room.view && room.view.over)) { local.curtain = i; }
    else { local.seat = i; local.shownFor = i; }
    renderStage();
  }

  /* ---------------- shell ---------------- */
  function header() {
    return `<header class="top ${route.page === 'room' ? 'solid' : ''}">
      <a class="brand" href="#/"><div class="logo"><span>THE</span> DEVIL'S PLAN</div></a>
      <nav class="navlinks"><a href="#/" class="${route.show !== 'genius' ? 'cur' : ''}">The Devil's Plan</a><a href="#/genius" class="${route.show === 'genius' ? 'cur' : ''}">The Genius</a><a data-jump="s1">Season 1</a><a data-jump="s2">Season 2</a><a data-jump="s3">Season 3</a>${route.show === 'genius' ? '<a data-jump="s4">Season 4</a>' : ''}<a data-jump="rooms">Open tables</a></nav>
      <div class="spacer"></div>
      <div class="who"><span class="conn ${connected ? 'on' : 'off'}" id="conn" title="${connected ? 'Connected' : 'Disconnected'}"></span>
        <input class="input" id="name" maxlength="18" value="${esc(myName)}" title="Your display name" style="width:140px"></div>
      <form class="row" id="joinform"><input class="input code" id="joincode" maxlength="4" placeholder="CODE"><button class="btn white sm" style="padding:8px 14px">Join</button></form>
    </header>`;
  }
  function bindHeader() {
    $('#name').addEventListener('change', e => { myName = e.target.value.trim().slice(0, 18) || myName; store.set('dp_name', myName); socket.emit('setName', myName); });
    $('#joinform').addEventListener('submit', e => {
      e.preventDefault();
      const c = $('#joincode').value.trim().toUpperCase();
      if (c.length === 4) go('#/room/' + c); else toast('Enter a 4-character room code');
    });
    on(app, '[data-jump]', 'click', a => {
      const go2 = () => { const t = document.getElementById('row-' + a.dataset.jump); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      if (route.page !== 'home') { go('#/'); setTimeout(go2, 150); } else go2();
    });
  }
  function renderConn() { const c = $('#conn'); if (c) { c.className = 'conn ' + (connected ? 'on' : 'off'); c.title = connected ? 'Connected' : 'Reconnecting…'; } }
  function render() {
    const cur = $('#curtain'); if (cur && route.page !== 'room') cur.remove();
    if (route.page === 'room') {
      if (!room) { app.innerHTML = header() + `<div class="roomwrap"><div class="center" style="padding:120px 20px"><h1 style="font-size:48px">Entering room ${esc(route.code)}…</h1></div></div>`; bindHeader(); return; }
      app.innerHTML = header() + `<div class="roomwrap"><div class="room" id="room"></div></div>`;
      bindHeader(); lastChatLen = 0; renderRoom();
      return;
    }
    renderHome();
  }

  /* ---------------- home ---------------- */
  const typeOf = g => (g.meta && g.meta.type) || 'Game';
  const metaLine = g => `${g.meta && g.meta.day ? 'Day ' + g.meta.day + ' · ' : ''}${typeOf(g)}`;
  const showOf = g => (g.meta && g.meta.show) || 'devils-plan';
  const artKey = g => showOf(g) === 'genius' ? 'g' + g.season : g.season;
  const matchPct = id => 90 + (id.split('').reduce((t, c) => t + c.charCodeAt(0), 0) % 10);
  const GENRES = { Final: ['Final', 'Head-to-head'], 'Prison match': ['Prison match', 'Survival'], 'Death match': ['Death match', 'Survival'], 'Exile match': ['Exile', 'Puzzle'], 'Main match': ['Main match', 'Strategy'], 'Prize match': ['Prize match', 'Puzzle'], 'Mini-game': ['Mini-game', 'Speed'], 'Hidden stage': ['Hidden stage', 'Puzzle'] };
  function posterHTML(g) {
    const R = RULES[g.id] || {};
    const genres = [...(GENRES[typeOf(g)] || [typeOf(g)]), (R.players || '').replace(' players', 'P')];
    return `<div class="poster" tabindex="0" data-open="${g.id}">
      ${posterSVG(g.id, artKey(g), ART[g.id] || R.art)}
      <div class="shade"></div>
      ${R.adapted ? '<span class="tag badge">ADAPTED</span>' : ''}
      <div class="ttl"><h3>${esc(g.name)}</h3></div>
      <div class="hovercard">
        <div class="circles"><button class="circ play" data-quick="${g.id}" title="Play vs bots">▶</button><button class="circ" data-quickonline="${g.id}" title="Create an online room">+</button><button class="circ more" data-open="${g.id}" title="More info">⌄</button></div>
        <div class="hm"><span class="match">${matchPct(g.id)}% Match</span><span class="box">${g.min === g.max ? g.min : g.min + '–' + g.max}P</span><span>S${g.season}${g.meta.day ? ':D' + g.meta.day : ''}</span></div>
        <div class="genres">${genres.filter(Boolean).map(x => `<span>${esc(x)}</span>`).join('')}</div>
      </div>
    </div>`;
  }
  function renderHome() {
    const show = route.show || 'devils-plan', S = SHOWS[show];
    const list = games.filter(g => showOf(g) === show);
    if (!list.length) { app.innerHTML = header() + '<div class="hero"><div class="copy"><h1><span class="l2">Loading…</span></h1></div></div>'; bindHeader(); return; }
    const feat = list.find(g => g.id === S.featured) || list[0];
    const top = S.top10.map(id => list.find(g => g.id === id)).filter(Boolean).slice(0, 10);
    const rows = S.seasons.map(se => {
      const sl = list.filter(g => g.season === se.n);
      if (!sl.length) return '';
      return `<section class="rowsec" id="row-s${se.n}"><div class="rowhead"><h2>${esc(se.sub)}: ${esc(se.title)}</h2><span class="sub">${se.year} · ${sl.length} games</span></div><div class="rail">${sl.map(posterHTML).join('')}</div></section>`;
    }).join('');
    const byType = (title, re) => { const l = list.filter(g => re.test(typeOf(g))); return l.length ? `<section class="rowsec"><div class="rowhead"><h2>${title}</h2></div><div class="rail">${l.map(posterHTML).join('')}</div></section>` : ''; };
    const toprow = top.length ? `<section class="rowsec toprow"><div class="rowhead"><h2>Top 10 Games Today</h2></div><div class="rail">${top.map((g, i) => `<div class="topcard" data-open="${g.id}"><div class="big">${i + 1}</div>${posterHTML(g)}</div>`).join('')}</div></section>` : '';
    const other = show === 'genius' ? 'devils-plan' : 'genius';
    app.innerHTML = header() + `
      <section class="hero">
        <div class="backdrop">${posterSVG('hero-' + show, show === 'genius' ? 'g3' : 2, S.heroArt, { big: true })}</div>
        <div class="copy">
          <div class="kicker">S E R I E S</div>
          <h1><span class="l1">THE</span><span class="l2">${S.titleHTML}</span></h1>
          <div class="meta"><span class="match">98% Match</span><span>${S.years}</span><span class="box">16+</span><span>${S.seasons.length} Seasons</span><span class="box">HD</span></div>
          <p>${esc(S.blurb)}</p>
          <div class="ctas"><button class="btn white" data-quick="${feat.id}">▶&nbsp; Play</button><button class="btn info" id="show-more">ⓘ&nbsp; More Info</button></div>
        </div>
        <div class="maturity">16+</div>
      </section>
      <div class="rows">
        <div class="rooms" id="row-rooms"><div id="rooms"></div></div>
        ${toprow}
        ${rows}
        ${byType('The Finals', /Final/)}
        ${byType(show === 'genius' ? 'Death Matches' : 'Prison & Exile Matches', /Prison|Exile|Death/)}
        <section class="rowsec"><div class="rowhead"><h2>Because you watched ${esc(S.name)}</h2></div><div class="rail">${games.filter(g => showOf(g) === other).slice(0, 12).map(posterHTML).join('')}</div></section>
        <div class="foot">A fan-made tribute. Not affiliated with Netflix or the shows' producers.<br>${esc(SOURCES)}</div>
      </div>`;
    bindHeader();
    renderRooms();
    on(app, '[data-open]', 'click', (el, e) => { e.stopPropagation(); showTitle(el.dataset.open); });
    on(app, '[data-quick]', 'click', (el, e) => { e.stopPropagation(); quickBots(el.dataset.quick); });
    on(app, '[data-quickonline]', 'click', (el, e) => { e.stopPropagation(); socket.emit('create', { gameId: el.dataset.quickonline }); });
    on(app, '.poster', 'keydown', (el, e) => { if (e.key === 'Enter') showTitle(el.dataset.open); });
    $('#show-more').addEventListener('click', () => showSeries(show));
  }
  function quickBots(id) {
    const g = games.find(x => x.id === id); if (!g) return;
    socket.emit('createLocal', { gameId: id, names: [myName] });
    const nb = Math.max(g.min - 1, Math.min(g.max - 1, 3));
    for (let i = 0; i < nb; i++) socket.emit('addBot', 2);
    socket.emit('start');
  }
  function showSeries(show) {
    const S = SHOWS[show], list = games.filter(g => showOf(g) === show);
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    let season = S.seasons[0].n;
    const eps = () => list.filter(g => g.season === season).map((g, i) => { const R = RULES[g.id] || {}; return `<div class="ep" data-ep="${g.id}"><div class="no">${i + 1}</div><div class="thumb">${posterSVG(g.id, artKey(g), ART[g.id] || R.art)}<div class="play"><span>▶</span></div></div><div><div class="t1">${esc(g.name)}<span>${esc(R.players || '')}</span></div><p>${esc(metaLine(g))} — ${esc(R.blurb || '')}</p></div></div>`; }).join('');
    bg.innerHTML = `<div class="modal"><button class="x">✕</button>
      <div class="banner-art">${posterSVG('hero-' + show, show === 'genius' ? 'g3' : 2, S.heroArt, { big: true })}<div class="t"><h2>${S.name}</h2><div class="acts"><button class="btn white" id="sm-play">▶&nbsp; Play</button><button class="circ" title="Online room" id="sm-online">+</button></div></div></div>
      <div class="body"><div class="twocol"><div><div class="metarow"><span class="match">98% Match</span><span>${S.years}</span><span class="box">16+</span><span>${S.seasons.length} Seasons</span><span class="box">HD</span></div><p style="font-size:15px;line-height:1.5">${esc(S.blurb)}</p></div>
        <div class="side"><div><span>Games:</span> <b>${list.length} playable</b></div><div><span>Modes:</span> <b>Online, on this device, vs bots</b></div><div><span>This show is:</span> <b>Cerebral, Suspenseful, Competitive</b></div></div></div>
        <div class="episodes"><h3>Games <select id="sm-season">${S.seasons.map(se => `<option value="${se.n}">${esc(se.sub)}</option>`).join('')}</select></h3><div id="sm-eps">${eps()}</div></div></div></div>`;
    document.body.appendChild(bg);
    const close = () => bg.remove();
    bg.addEventListener('click', e => { if (e.target === bg) close(); });
    $('.x', bg).addEventListener('click', close);
    $('#sm-season', bg).addEventListener('change', e => { season = Number(e.target.value); $('#sm-eps', bg).innerHTML = eps(); bindEps(); });
    const bindEps = () => on(bg, '[data-ep]', 'click', el => { close(); showTitle(el.dataset.ep); });
    bindEps();
    $('#sm-play', bg).addEventListener('click', () => { close(); quickBots(S.featured); });
    $('#sm-online', bg).addEventListener('click', () => { close(); socket.emit('create', { gameId: S.featured }); });
  }
  function renderRooms() {
    const el = $('#rooms');
    if (!el) return;
    const gname = id => (games.find(g => g.id === id) || {}).name || id;
    el.innerHTML = `<h3>Open tables</h3>` + (roomList.length ? roomList.map(r => `
      <div class="room-row"><span class="code">${esc(r.code)}</span><b>${esc(gname(r.gameId))}</b>
        <span class="muted small">host ${esc(r.host)} · ${r.players}/${r.max} players · ${r.phase === 'lobby' ? 'waiting' : 'in progress'}</span>
        <span style="flex:1"></span><button class="btn sm ${r.phase === 'lobby' ? 'gold' : ''}" data-join="${r.code}">${r.phase === 'lobby' ? 'Join' : 'Watch'}</button></div>`).join('')
      : `<div class="muted small">No public tables right now. Pick a game below and create one, or play on this device.</div>`);
    on(el, '[data-join]', 'click', b => go('#/room/' + b.dataset.join));
  }

  /* ---------------- title modal ---------------- */
  function showTitle(id, { rulesOnly } = {}) {
    const g = games.find(x => x.id === id);
    if (!g) return;
    const R = RULES[id] || {};
    const defaultN = Math.max(g.min, Math.min(g.max, Number(store.get('dp_localn_' + id, 0)) || Math.min(4, g.max)));
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal"><button class="x" aria-label="Close">✕</button>
      <div class="banner-art">${posterSVG(g.id, artKey(g), ART[g.id] || R.art, { big: true })}<div class="t"><h2>${esc(g.name)}</h2>
        ${rulesOnly ? '' : `<div class="acts"><button class="btn white lg" id="m-bots">▶&nbsp; Play vs bots</button><button class="btn info lg" id="m-online">Play online</button><button class="btn info lg" id="m-local">On this device</button></div>`}</div></div>
      <div class="body">
        <div class="metarow"><span class="match">${matchPct(g.id)}% Match</span><span>${showOf(g) === 'genius' ? 'The Genius' : "The Devil's Plan"} · Season ${g.season}</span><span>${esc(metaLine(g))}</span><span class="box">${esc(R.players || `${g.min}–${g.max} players`)}</span>${R.adapted ? '<span class="tag violet">Adapted</span>' : ''}</div>
        <p style="font-size:16px;margin:0 0 16px">${esc(R.blurb || '')}</p>
        ${rulesOnly ? '' : `
        <div class="localbox" id="m-botbox" hidden>
          <div class="row"><b>Opponents</b><span style="flex:1"></span><button class="btn sm" id="mb-minus">−</button><span id="mb-n" class="roomcode"></span><button class="btn sm" id="mb-plus">+</button></div>
          <div class="row" style="margin-top:10px"><b>Difficulty</b>${[[1, 'Easy'], [2, 'Medium'], [3, 'Hard']].map(([l, t]) => `<button class="btn sm ${l === 2 ? 'on' : ''}" data-lvl="${l}">${t}</button>`).join('')}<button class="btn sm" data-lvl="0">Mixed</button></div>
          <div class="row" style="margin-top:10px"><button class="btn gold" id="mb-go">Start vs bots</button><span class="muted small">Easy bots make mistakes; Hard bots look ahead and remember everything.</span></div>
        </div>
        <div class="localbox" id="m-localbox" hidden>
          <div class="row" style="margin-bottom:8px"><b>Players at this table</b><span class="muted small">${g.min}–${g.max}</span><span style="flex:1"></span>
            <button class="btn sm" id="m-minus">−</button><span id="m-n" class="roomcode">${defaultN}</span><button class="btn sm" id="m-plus">+</button></div>
          <div class="localnames" id="m-names"></div>
          <div class="row" style="margin-top:10px"><button class="btn gold" id="m-localgo">Set up local table</button><span class="muted small">One device, passed around. Secret information is hidden behind a hand-over screen.</span></div>
        </div>`}
        <div class="rules">${R.html || ''}${R.adapted ? `<div class="note">${esc(typeof R.adapted === 'string' ? R.adapted : 'The full rules were never published, so this is a close adaptation of what aired.')}</div>` : ''}<div class="src">${esc(SOURCES)}</div></div>
      </div></div>`;
    document.body.appendChild(bg);
    const close = () => { bg.remove(); document.removeEventListener('keydown', esc1); };
    const esc1 = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc1);
    bg.addEventListener('click', e => { if (e.target === bg) close(); });
    $('.x', bg).addEventListener('click', close);
    if (rulesOnly) return;
    let n = defaultN;
    const names = JSON.parse(store.get('dp_localnames', '[]') || '[]');
    const drawNames = () => {
      $('#m-n', bg).textContent = n;
      $('#m-names', bg).innerHTML = Array.from({ length: n }, (_, i) => `<div class="row"><span class="dot" style="width:10px;height:10px;border-radius:50%;background:${seatColor(i)}"></span><input class="input" data-ln="${i}" maxlength="18" value="${esc(names[i] || (i === 0 ? myName : 'Player ' + (i + 1)))}"></div>`).join('');
      on(bg, '[data-ln]', 'input', inp => { names[Number(inp.dataset.ln)] = inp.value; });
    };
    $('#m-online', bg).addEventListener('click', () => { close(); socket.emit('create', { gameId: id }); });
    let nb = Math.max(g.min - 1, Math.min(g.max - 1, 3)), lvl = 2;
    const drawBots = () => { $('#mb-n', bg).textContent = nb; };
    $('#m-bots', bg).addEventListener('click', () => { $('#m-botbox', bg).hidden = false; $('#m-localbox', bg).hidden = true; drawBots(); });
    $('#mb-minus', bg).addEventListener('click', () => { nb = Math.max(Math.max(0, g.min - 1), nb - 1); drawBots(); });
    $('#mb-plus', bg).addEventListener('click', () => { nb = Math.min(g.max - 1, nb + 1); drawBots(); });
    $$('[data-lvl]', bg).forEach(b => b.addEventListener('click', () => { lvl = Number(b.dataset.lvl); $$('[data-lvl]', bg).forEach(x => x.classList.toggle('on', x === b)); }));
    $('#mb-go', bg).addEventListener('click', () => {
      close();
      socket.emit('createLocal', { gameId: id, names: [myName] });
      for (let i = 0; i < nb; i++) socket.emit('addBot', lvl || 1 + (i % 3));
      socket.emit('start');
    });
    $('#m-local', bg).addEventListener('click', () => { $('#m-localbox', bg).hidden = false; $('#m-botbox', bg).hidden = true; drawNames(); });
    $('#m-minus', bg).addEventListener('click', () => { n = Math.max(g.min, n - 1); drawNames(); });
    $('#m-plus', bg).addEventListener('click', () => { n = Math.min(g.max, n + 1); drawNames(); });
    $('#m-localgo', bg).addEventListener('click', () => {
      const list = Array.from({ length: n }, (_, i) => (names[i] || (i === 0 ? myName : 'Player ' + (i + 1))).trim() || 'Player ' + (i + 1));
      store.set('dp_localnames', JSON.stringify(list)); store.set('dp_localn_' + id, String(n));
      close(); socket.emit('createLocal', { gameId: id, names: list });
    });
  }

  /* ---------------- room ---------------- */
  function makeCtx() {
    const seat = room.local ? local.seat : room.seat;
    return {
      seat, spectator: seat < 0, players: room.players, local: room.local,
      name: i => (room.players[i] || {}).name || `Player ${i + 1}`,
      send: a => socket.emit('act', room.local ? Object.assign({}, a, { seat: local.seat }) : a),
      sendAs: (seat, a) => socket.emit('act', Object.assign({}, a, { seat })),
      ui, now: serverNow, rerender: () => renderStage(),
    };
  }
  function renderRoom() {
    const el = $('#room');
    if (!el || !room) return render();
    const g = games.find(x => x.id === room.gameId) || { name: room.gameId, min: 1, max: 1, options: [], meta: {} };
    if (el.dataset.built !== room.code) {
      el.dataset.built = room.code;
      el.innerHTML = `
        <div class="col" style="min-width:0">
          <div class="panel stage">
            <div class="panel-h"><h2>${esc(g.name)}</h2><span class="tag gold">Season ${g.season} · ${esc(metaLine(g))}</span><span style="flex:1"></span>
              ${room.local ? '<span class="tag violet">Local table</span>' : `<span class="muted small">ROOM</span><span class="roomcode">${esc(room.code)}</span><button class="btn sm" id="copylink">Copy invite</button>`}
              <button class="btn sm ghost" id="rulesbtn">Rules</button><button class="btn sm ghost" id="leavebtn">Leave</button></div>
            <div class="stage-b" id="stage"></div>
          </div>
        </div>
        <aside class="side">
          <div class="panel"><div class="panel-h"><h3>PLAYERS</h3></div><div class="panel-b" id="players"></div></div>
          ${room.local ? '' : `<div class="panel chat"><div class="panel-h"><h3>CHAT</h3></div><div class="msgs" id="msgs"></div>
            <form id="chatform"><input class="input" id="chatin" maxlength="300" placeholder="Talk, bluff, negotiate…" autocomplete="off"><button class="btn sm">Send</button></form></div>`}
          <div class="panel"><div class="panel-h"><h3>GAME LOG</h3></div><div class="logbox" id="log"></div></div>
        </aside>`;
      const cl = $('#copylink');
      if (cl) cl.addEventListener('click', () => {
        const link = location.origin + location.pathname + '#/room/' + room.code;
        (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => toast('Invite link copied', 'info'), () => prompt('Copy this link', link));
      });
      $('#rulesbtn').addEventListener('click', () => showTitle(room.gameId, { rulesOnly: true }));
      $('#leavebtn').addEventListener('click', () => go('#/'));
      const cf = $('#chatform');
      if (cf) cf.addEventListener('submit', e => { e.preventDefault(); const v = $('#chatin').value.trim(); if (v) socket.emit('chat', v); $('#chatin').value = ''; });
    }
    renderPlayers();
    if (!room.local) renderChat();
    renderStage();
    const logEl = $('#log');
    const v = curView();
    const lines = v && v.log ? v.log : [];
    logEl.innerHTML = logHTML(lines) || '<div class="muted">The game log will appear here.</div>';
    logEl.scrollTop = logEl.scrollHeight;
  }
  const curView = () => room.local && room.views ? room.views[local.seat] || room.view : room.view;
  function renderPlayers() {
    const el = $('#players');
    const act = new Set(room.active || []);
    el.innerHTML = `<div class="plist">${room.players.map((p, i) => `
      <div class="pl ${p.connected ? '' : 'off'}"><span class="dot" style="background:${seatColor(i)}"></span>
        <span class="nm">${esc(p.name)}${p.you ? ' <span class="muted small">(you)</span>' : ''}</span>
        ${act.has(i) && room.phase === 'playing' ? '<span class="tag gold">to act</span>' : ''}
        ${p.host && !room.local ? '<span class="tag gold">host</span>' : ''}${p.connected ? '' : '<span class="tag">away</span>'}
        ${p.bot ? `<span class="tag violet">bot</span>` : ''}
        ${room.isHost && room.phase === 'lobby' && !p.you && (!room.local || p.bot) ? `<button class="btn sm ghost" data-kick="${i}" title="${p.bot ? 'Remove bot' : 'Move to spectators'}">✕</button>` : ''}
      </div>`).join('')}</div>
      ${room.spectators.length ? `<div class="muted small" style="margin-top:10px">Watching: ${room.spectators.map(esc).join(', ')}</div>` : ''}`;
    on(el, '[data-kick]', 'click', b => socket.emit('kick', Number(b.dataset.kick)));
  }
  function renderChat() {
    const el = $('#msgs');
    if (!el || (room.chat.length === lastChatLen && el.childElementCount)) return;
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
    const v = curView();
    const Game = GameUI[room.gameId];
    const ctx = makeCtx();
    let top = '';
    if (v && v.over) {
      top = `<div class="banner"><h2>${esc(v.result || 'Game over')}</h2>${room.isHost ? `<div class="row" style="justify-content:center"><button class="btn gold" id="rematch">Play again</button><button class="btn" id="tolobby">Back to lobby</button></div>` : '<div class="muted small">Waiting for the host to start another game.</div>'}</div>`;
    }
    if (room.local) {
      const act = new Set(room.active || []);
      top += `<div class="seatbar"><span class="lbl">PLAYING AS</span>${room.players.map((p, i) => p.bot ? `<span class="tag violet">🤖 ${esc(p.name)}</span>` : `<button class="btn ${i === local.seat && !local.curtain ? 'on' : 'ghost'}" data-seat="${i}"><span style="width:9px;height:9px;border-radius:50%;background:${seatColor(i)}"></span>${esc(p.name)}${act.has(i) ? '<span class="pulse"></span>' : ''}</button>`).join('')}
        <span class="muted small" style="margin-left:auto">${room.secret ? 'Hidden info: the screen hides between players.' : 'Switches automatically to whoever must act.'}</span></div>`;
    } else if (ctx.spectator) top += `<div class="status idle"><span class="msg">You are watching this game.</span></div>`;
    const act = document.activeElement;
    const focusId = act && act.id && el.contains(act) ? act.id : null;
    const selStart = focusId && 'selectionStart' in act ? act.selectionStart : null;
    const scrollY = window.scrollY;
    el.innerHTML = top + '<div id="gamearea"></div>';
    const area = $('#gamearea');
    if (!v) area.innerHTML = '<div class="muted">Loading…</div>';
    else if (!Game) area.innerHTML = '<div class="muted">This game has no interface yet.</div>';
    else {
      try { Game.render(area, v, ctx); }
      catch (e) { console.error(e); area.innerHTML = `<div class="status"><span class="msg">Display error: ${esc(e.message)}</span></div>`; }
    }
    if (focusId) { const f = document.getElementById(focusId); if (f) { f.focus(); try { if (selStart !== null) f.setSelectionRange(selStart, selStart); } catch { } } }
    if (Math.abs(window.scrollY - scrollY) > 2) window.scrollTo(0, scrollY);
    const rm = $('#rematch'); if (rm) rm.addEventListener('click', () => { socket.emit('toLobby'); socket.emit('start'); });
    const tl = $('#tolobby'); if (tl) tl.addEventListener('click', () => socket.emit('toLobby'));
    on(el, '[data-seat]', 'click', b => chooseSeat(Number(b.dataset.seat)));
    renderCurtain();
  }
  function renderCurtain() {
    let c = $('#curtain');
    if (local.curtain === null || !room || !room.local || room.phase !== 'playing') { if (c) c.remove(); return; }
    if (!c) { c = document.createElement('div'); c.id = 'curtain'; c.className = 'curtain'; document.body.appendChild(c); }
    const i = local.curtain;
    c.innerHTML = `<div class="k">PASS THE DEVICE TO</div><div class="who">${esc((room.players[i] || {}).name || '')}</div>
      <div class="muted">Everyone else, look away.</div><button class="btn white lg" id="reveal">I'm ${esc((room.players[i] || {}).name || '')} — show my screen</button>`;
    $('#reveal', c).addEventListener('click', () => { local.seat = i; local.shownFor = i; local.curtain = null; c.remove(); renderRoom(); });
  }

  function renderLobby(el, g) {
    const R = RULES[g.id] || {};
    const n = room.players.length;
    const link = location.origin + location.pathname + '#/room/' + room.code;
    const opts = (g.options || []).map(o => `<label>${esc(o.label)}
      <select class="input" data-opt="${o.key}" ${room.isHost ? '' : 'disabled'}>${o.choices.map(c => `<option value="${esc(c.value)}" ${String(room.options[o.key]) === String(c.value) ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></label>`).join('');
    const canStart = n >= g.min && n <= g.max;
    const localEditor = room.local ? `<div class="box"><h4>Players at this table (${n})</h4><div class="localnames">${room.players.map((p, i) => p.bot ? `<div class="row"><span class="dot" style="width:10px;height:10px;border-radius:50%;background:${seatColor(i)}"></span><span style="flex:1">🤖 ${esc(p.name)}</span><button class="btn sm ghost" data-kick="${i}">✕</button></div>` : `<div class="row"><span class="dot" style="width:10px;height:10px;border-radius:50%;background:${seatColor(i)}"></span><input class="input" id="lp${i}" data-lp="${i}" maxlength="18" value="${esc(p.name)}">${room.players.filter(x => !x.bot).length > 1 ? `<button class="btn sm ghost" data-lprm="${i}">✕</button>` : ''}</div>`).join('')}</div>
      ${n < g.max ? '<button class="btn sm" id="lpadd" style="margin-top:8px">+ Add player</button>' : ''}</div>` : '';
    el.innerHTML = `
      <div class="status idle"><span class="msg">${room.local ? 'Local table — one device, passed around.' : 'Waiting for players'} · ${n}/${g.max} seated · needs ${g.min === g.max ? g.min : g.min + '–' + g.max}</span></div>
      ${room.local ? localEditor : `<div class="invite"><span class="muted small">INVITE</span><code>${esc(link)}</code><span class="muted small">or code</span><span class="roomcode">${esc(room.code)}</span></div>`}
      ${room.isHost && n < g.max ? `<div class="row" style="margin-top:12px"><span class="muted small">Fill seats with computer players:</span>${[[1, 'Easy'], [2, 'Medium'], [3, 'Hard']].map(([l, t]) => `<button class="btn sm" data-addbot="${l}">+ ${t} bot</button>`).join('')}</div>` : ''}
      <div class="hr"></div>
      ${opts ? `<div class="lobby-opts">${opts}</div><div class="hr"></div>` : ''}
      <div class="row">
        ${room.isHost ? `<button class="btn gold lg" id="startbtn" ${canStart ? '' : 'disabled'}>Start game</button>${room.local ? '' : `<button class="btn" id="shufflebtn">Shuffle seats</button>
          <label class="row small muted"><input type="checkbox" id="privbox" ${room.isPrivate ? 'checked' : ''}> Hide from open tables</label>`}` : '<span class="muted">The host will start the game.</span>'}
        <span style="flex:1"></span>
        ${room.local ? '' : room.seat >= 0 ? '<button class="btn ghost" id="standbtn">Watch instead</button>' : `<button class="btn gold" id="sitbtn" ${n >= g.max ? 'disabled' : ''}>Take a seat</button>`}
      </div>
      <div class="hr"></div>
      <div class="rules">${R.html || ''}${R.adapted ? `<div class="note">${esc(typeof R.adapted === 'string' ? R.adapted : 'Adapted from what aired.')}</div>` : ''}</div>`;
    on(el, '[data-opt]', 'change', () => { const o = {}; $$('[data-opt]', el).forEach(s => o[s.dataset.opt] = s.value); socket.emit('options', o); });
    on(el, '[data-addbot]', 'click', b => socket.emit('addBot', Number(b.dataset.addbot)));
    const names = () => room.players.map((p, i) => p.bot ? null : ($('#lp' + i) ? $('#lp' + i).value : p.name)).filter(x => x !== null);
    on(el, '[data-lp]', 'change', () => socket.emit('localPlayers', names()));
    on(el, '[data-lprm]', 'click', b => { const i = Number(b.dataset.lprm); const l = room.players.map((p, k) => p.bot || k === i ? null : ($('#lp' + k) ? $('#lp' + k).value : p.name)).filter(x => x !== null); socket.emit('localPlayers', l); });
    on(el, '[data-kick]', 'click', b => socket.emit('kick', Number(b.dataset.kick)));
    const b = id => $('#' + id);
    if (b('lpadd')) b('lpadd').addEventListener('click', () => socket.emit('localPlayers', [...names(), 'Player ' + (n + 1)]));
    if (b('startbtn')) b('startbtn').addEventListener('click', () => { if (room.local) socket.emit('localPlayers', names()); socket.emit('start'); });
    if (b('shufflebtn')) b('shufflebtn').addEventListener('click', () => socket.emit('shuffleSeats'));
    if (b('privbox')) b('privbox').addEventListener('change', e => socket.emit('privacy', e.target.checked));
    if (b('standbtn')) b('standbtn').addEventListener('click', () => socket.emit('stand'));
    if (b('sitbtn')) b('sitbtn').addEventListener('click', () => socket.emit('sit'));
  }

  render();
})();
