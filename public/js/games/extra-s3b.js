/* ================= SEASON 3 — mini-games, exile matches, hidden stages, social games ================= */
const RACE_NOTE = '<h4>Scoring</h4><p>Everyone gets the same puzzle. Your time (plus penalties) is recorded; an unsolved round counts as the full time limit + 60s. Fastest total over all rounds wins. Solo play works too.</p>';
Object.assign(RULES, {
  'count-the-cubes': { players: '1–16 players', blurb: 'Count every cube in the pile — including the ones you can\'t see.', html: `<h4>Rules</h4><ul><li>Cubes are stacked in a pile you can turn to see every side.</li><li>Every column is solid down to the floor. No column is taller than the columns nearer the middle.</li><li>Enter the total number of cubes. A wrong answer locks you out for 20 seconds.</li></ul>${RACE_NOTE}` },
  'count-the-rectangles': { players: '1–16 players', blurb: 'How many rectangles in the grid add up to the target?', html: `<h4>Rules</h4><ul><li>Some cells hold a number; blank cells count as zero.</li><li>A rectangle is any block of whole cells, including a single cell. Rectangles covering different cells are different, even nested ones.</li><li>Count every rectangle whose numbers add up to the target. A wrong answer locks you out for 20 seconds.</li></ul>${RACE_NOTE}` },
  'loop-fence': { players: '1–16 players', blurb: 'Draw one closed fence so every number counts its fenced sides.', html: `<h4>Rules</h4><ul><li>Connect the dots into one continuous loop with no branches or crossings.</li><li>Each number tells how many of that cell's four sides are part of the fence. Blank cells can have any number.</li><li>Tap between two dots to add or remove a fence segment. A wrong submission costs 10 seconds.</li></ul>${RACE_NOTE}` },
  'secret-code': { players: '1–16 players', blurb: 'Four letters, a handful of clues. Only one code fits them all.', html: `<h4>Rules</h4><ul><li>The code is four different letters. Each letter has a value: A=1 … Z=26.</li><li>The clues together allow exactly one code. Clues talk about sums, gaps, products, order, vowels and letters that may be in the code.</li><li>Enter the code. A wrong code costs 15 seconds.</li></ul>${RACE_NOTE}` },
  'piece-puzzle': { players: '1–16 players', blurb: 'Fill the outline exactly using every piece.', html: `<h4>Rules</h4><ul><li>Fill the gold outline exactly, using every piece once.</li><li>Pieces may be rotated but not flipped. No overlaps, nothing outside the outline.</li><li>A wrong submission costs 10 seconds.</li></ul>${RACE_NOTE}` },
  'symmetrical-puzzle': { players: '1–16 players', blurb: 'Join a few pieces into one shape with matching halves — no picture to copy.', html: `<h4>Rules</h4><ul><li>Join all the pieces into one connected shape that is mirror-symmetric (left/right, top/bottom or along a diagonal).</li><li>There is no target picture: you must find the shape yourself. Pieces may be rotated; flipping is only allowed on the hard level.</li><li>A wrong submission costs 10 seconds.</li></ul>${RACE_NOTE}` },
  'flags-around-the-world': { players: '1–16 players', blurb: 'Flags flash by. Then pick out every one you saw from a crowd of look-alikes.', html: `<h4>Rules</h4><ul><li>Normal: 10 flags flash for 1 second each. Easy: 6 flags, 2 seconds each.</li><li>Then a grid of 25 (or 15) flags appears. Select exactly the ones that flashed.</li><li>A wrong selection costs 15 seconds.</li></ul>${RACE_NOTE}` },
  'spot-the-difference': { players: '1–16 players', blurb: 'Six differences hide between two pictures. Tap them on the right-hand image.', html: `<h4>Rules</h4><ul><li>The right picture differs from the left in six places: a colour, a size, a shape or a missing object.</li><li>Tap each difference on the right picture. A wrong tap costs 5 seconds.</li></ul>${RACE_NOTE}` },
  'divine-test': { players: '1–16 players', blurb: 'Complete the 7×7 magic square: every line totals 175.', html: `<h4>Rules</h4><ul><li>Fill the grid with the numbers 1 to 49, each exactly once, keeping the given numbers.</li><li>Every row, column and both main diagonals must total 175.</li><li>A wrong submission costs 15 seconds.</li></ul>${RACE_NOTE}` },
  'secret-vault': { players: '1–16 players', blurb: 'Crack a five-digit vault from "in place" and "elsewhere" feedback.', adapted: 'The show never published the Secret Vault mechanics, so this is a code-breaking adaptation.', html: `<h4>Rules</h4><ul><li>The vault code is five different digits.</li><li>Try any code: you're told how many digits are in the right place, and how many are in the code but elsewhere.</li><li>Open the vault as fast as you can. Guesses are free; only time counts.</li></ul>${RACE_NOTE}` },
  'hidden-word': { players: '3–10 players', blurb: 'Pick a secret word, then give clues good enough for some — but not all — to guess it.', adapted: 'Scoring for the clue-giver is adapted from what aired.', html: `<h4>Setup</h4><ul><li>Everyone opens an envelope of five words and secretly picks one as their hidden word.</li></ul>
<h4>Clues</h4><ul><li>Players take turns as clue-giver. The giver gives a short clue (it can't contain the word).</li><li>Everyone else submits one guess. Anyone who guesses it scores 1 and that word is finished.</li><li>If at least one player but not everyone found it, the giver also scores 1. If nobody finds it after the last clue, the giver scores 2.</li></ul>
<h4>End</h4><p>After every hidden word has been played, the most points wins and the lowest finishes last.</p>` },
  'mystery-stock-market': { players: '2–12 players', blurb: 'Seven stocks, seven secret rules. Trade to work out what moves the market.', adapted: 'The show\'s exact stock rules were never published; these seven rules recreate the format.', html: `<h4>Rules</h4><ul><li>Everyone starts with 1000 cash. Seven companies each move by a hidden rule (e.g. following the crowd, moving against it, rising when nobody trades it).</li><li>Each round, buy and sell at the current price, then press Done. When everyone is done (or time runs out), prices move.</li><li>After rounds 3, 5 and 7 one company's rule is revealed.</li><li>After the last round, the highest total assets (cash + shares) wins.</li></ul>` },
  'either-or': { players: '2–16 players', blurb: 'Day 1\'s opening match: a chain of choices and two counting races decide who reaches the living area.', adapted: 'Condensed for online play: team options in Count the Rectangles are played individually.', html: `<h4>Stages</h4><ul><li><b>Bonus or Insurance:</b> +1 piece if you reach the living area, or +2 pieces if you end in prison.</li><li><b>Count the Cubes:</b> race to the right total; wrong answers lock you out for 20s. Faster = more points.</li><li><b>Count the Rectangles:</b> one answer each. Right +7, wrong −3.</li><li><b>Challenge or Safety:</b> challengers race one more pile (winner +3, others −3); safety costs 1 point.</li><li><b>Greater Good or Personal Gain:</b> if 56%+ choose the greater good, everyone gets +2; personal gain gives +5.</li></ul>
<h4>Result</h4><p>The top ~43% reach the living area; everyone else goes to prison.</p>` },
  'lay-the-grass': { players: '2–16 players', blurb: 'Pick a tile, choose attack or defence, then lay it in a shared park before space runs out.', adapted: 'Condensed: one secret stance choice per round instead of three questions, and no pairing or manholes.', html: `<h4>Each round (3 rounds)</h4><ul><li>Everyone picks a tile from 3 to 9 cells; it scores its number when laid.</li><li>Secretly choose <b>Attack</b> (doubles the score, but failing costs 4) or <b>Defence</b> (you may cut up to 2 cells off your tile).</li><li>Players lay tiles in order: fewest points first. A tile must lie entirely on free park cells. It may be turned but not mirrored.</li><li>Giving up or timing out scores nothing (−4 when attacking).</li></ul>` },
});
Object.assign(ART, { 'count-the-cubes': 'cube', 'count-the-rectangles': 'rect', 'loop-fence': 'loop', 'secret-code': 'number:A?', 'piece-puzzle': 'puzzle', 'symmetrical-puzzle': 'sym', 'flags-around-the-world': 'flag', 'spot-the-difference': 'eye', 'divine-test': 'magic', 'secret-vault': 'key', 'hidden-word': 'word', 'mystery-stock-market': 'chart', 'either-or': 'either', 'lay-the-grass': 'puzzle' });

GameUI['count-the-cubes'] = {
  render(el, v, ctx) {
    ctx.ui.rot = ctx.ui.rot || 0;
    KIT.race(el, v, ctx, {
      title: 'How many cubes are in the pile?',
      body: (v, ctx, st) => `<div class="col" style="align-items:center">${KIT.cubes(v.pub.heights, ctx.ui.rot)}<div class="row"><button class="btn sm" id="cc-l">⟲ Turn</button><button class="btn sm" id="cc-r">Turn ⟳</button></div>${st.reveal ? `<div class="big-num" style="margin-top:8px">${v.solution}</div>` : ''}</div>`,
      answerBox: KIT.numAnswer('Total cubes'),
      bind(el, v, ctx) { KIT.bindNum(el, ctx); const l = $('#cc-l', el), r = $('#cc-r', el); if (l) l.addEventListener('click', () => { ctx.ui.rot = (ctx.ui.rot + 3) % 4; ctx.rerender(); }); if (r) r.addEventListener('click', () => { ctx.ui.rot = (ctx.ui.rot + 1) % 4; ctx.rerender(); }); },
    });
  },
};
GameUI['count-the-rectangles'] = {
  render(el, v, ctx) {
    KIT.race(el, v, ctx, {
      title: 'Count the rectangles that sum to the target.',
      body: (v, ctx, st) => `<div class="row" style="justify-content:center;gap:30px;align-items:center"><div class="col" style="align-items:center"><div class="muted small">TARGET</div><div class="big-num">${v.pub.target}</div></div>
        <div style="display:grid;grid-template-columns:repeat(${v.pub.grid[0].length},52px);gap:3px">${v.pub.grid.flat().map(x => `<div style="height:52px;background:${x ? '#1d1d24' : '#101014'};border:1px solid #2c2c36;display:flex;align-items:center;justify-content:center;font-family:var(--display);font-size:28px">${x || ''}</div>`).join('')}</div>
        ${st.reveal ? `<div class="col" style="align-items:center"><div class="muted small">ANSWER</div><div class="big-num">${v.solution}</div></div>` : ''}</div>`,
      answerBox: KIT.numAnswer('Number of rectangles'), bind: (el, v, ctx) => KIT.bindNum(el, ctx),
    });
  },
};
GameUI['loop-fence'] = {
  render(el, v, ctx) {
    const ui = ctx.ui; if (ui.r !== v.round) { ui.r = v.round; ui.edges = []; }
    KIT.race(el, v, ctx, {
      title: 'Draw one closed fence.',
      body(v, ctx, st) {
        const { R, C, clues } = v.pub, S = 52, M = 14, E = new Set(st.reveal ? v.solution : ui.edges);
        let svg = `<svg class="board" viewBox="0 0 ${C * S + 2 * M} ${R * S + 2 * M}" width="${C * S + 2 * M}">`;
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (clues[r][c] !== null) svg += `<text x="${M + c * S + S / 2}" y="${M + r * S + S / 2 + 10}" text-anchor="middle" font-family="Bebas Neue" font-size="30" fill="#f6e3a1">${clues[r][c]}</text>`;
        for (let r = 0; r <= R; r++) for (let c = 0; c < C; c++) { const k = `h,${r},${c}`; svg += `<line x1="${M + c * S}" y1="${M + r * S}" x2="${M + (c + 1) * S}" y2="${M + r * S}" stroke="${E.has(k) ? '#d4af37' : 'transparent'}" stroke-width="6" stroke-linecap="round"/><rect x="${M + c * S + 6}" y="${M + r * S - 9}" width="${S - 12}" height="18" fill="transparent" class="hl" data-e="${k}"/>`; }
        for (let r = 0; r < R; r++) for (let c = 0; c <= C; c++) { const k = `v,${r},${c}`; svg += `<line x1="${M + c * S}" y1="${M + r * S}" x2="${M + c * S}" y2="${M + (r + 1) * S}" stroke="${E.has(k) ? '#d4af37' : 'transparent'}" stroke-width="6" stroke-linecap="round"/><rect x="${M + c * S - 9}" y="${M + r * S + 6}" width="18" height="${S - 12}" fill="transparent" class="hl" data-e="${k}"/>`; }
        for (let r = 0; r <= R; r++) for (let c = 0; c <= C; c++) svg += `<circle cx="${M + c * S}" cy="${M + r * S}" r="3.5" fill="#cfcdc6"/>`;
        return `<div class="boardwrap">${svg}</div>` + (!st.done && !st.reveal ? `<div class="row center" style="margin-top:10px"><button class="btn gold" id="lf-go">Submit fence</button><button class="btn ghost" id="lf-clr">Clear</button></div>` : '');
      },
      bind(el, v, ctx, st) {
        if (st.done || v.phase !== 'play') return;
        on(el, '[data-e]', 'click', b => { const k = b.dataset.e; ui.edges = ui.edges.includes(k) ? ui.edges.filter(x => x !== k) : [...ui.edges, k]; ctx.rerender(); });
        const g = $('#lf-go', el); if (g) g.addEventListener('click', () => ctx.send({ type: 'answer', answer: ui.edges }));
        const c = $('#lf-clr', el); if (c) c.addEventListener('click', () => { ui.edges = []; ctx.rerender(); });
      },
    });
  },
};
GameUI['secret-code'] = {
  render(el, v, ctx) {
    KIT.race(el, v, ctx, {
      title: 'Find the four-letter code (A=1 … Z=26).',
      body: (v, ctx, st) => `<div class="box"><h4>Clues</h4><ol style="margin:0;padding-left:20px">${v.pub.clues.map(c => `<li style="margin:4px 0">${esc(c)}</li>`).join('')}</ol></div>${st.reveal ? `<div class="center" style="margin-top:10px"><div class="big-num">${v.solution}</div></div>` : ''}
        <div class="muted small" style="margin-top:8px">${'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((ch, i) => `${ch}${i + 1}`).join(' · ')}</div>`,
      answerBox: (v, ctx, locked) => `<div class="box" style="margin-top:14px"><h4>Your code</h4><form class="row" id="k-form"><input class="input code" id="k-ans" maxlength="4" ${locked ? 'disabled' : ''}><button class="btn gold" ${locked ? 'disabled' : ''}>Submit</button></form></div>`,
      bind: (el, v, ctx) => KIT.bindNum(el, ctx, x => x.toUpperCase()),
    });
  },
};
function polyRace(id, title) {
  GameUI[id] = {
    render(el, v, ctx) {
      if (ctx.ui.r !== v.round) { Object.keys(ctx.ui).forEach(k => delete ctx.ui[k]); ctx.ui.r = v.round; }
      let board = null;
      KIT.race(el, v, ctx, {
        title,
        body(v, ctx, st) {
          if (st.reveal && id === 'symmetrical-puzzle' && v.solution) {
            const cells = v.solution, R = Math.max(...cells.map(x => x[0])) + 1, C = Math.max(...cells.map(x => x[1])) + 1;
            return `<div class="center"><div><div class="muted small">One possible shape</div><svg width="${C * 26}" height="${R * 26}">${cells.map(([r, c]) => `<rect x="${c * 26}" y="${r * 26}" width="24" height="24" fill="#d4af37"/>`).join('')}</svg></div></div>`;
          }
          const outline = v.pub.outline || null;
          const R = outline ? Math.max(...outline.map(x => x[0])) + 1 : 10, C = outline ? Math.max(...outline.map(x => x[1])) + 1 : 10;
          board = KIT.poly(ctx, { R, C, outline, pieces: v.pub.pieces, flip: v.pub.flip });
          return board.html + (!st.done && v.phase === 'play' ? `<div class="row center" style="margin-top:12px"><button class="btn gold" id="pz-go">Submit</button></div>` : '');
        },
        bind(el, v, ctx, st) {
          if (!board || st.done || v.phase !== 'play') return;
          board.bind(el);
          const g = $('#pz-go', el); if (g) g.addEventListener('click', () => { if (!board.allPlaced()) return toast('Place every piece first'); ctx.send({ type: 'answer', answer: board.answer() }); });
        },
      });
    },
  };
}
polyRace('piece-puzzle', 'Fill the outline exactly with every piece.');
polyRace('symmetrical-puzzle', 'Join all the pieces into one shape with matching halves.');

GameUI['flags-around-the-world'] = {
  render(el, v, ctx) {
    const ui = ctx.ui; if (ui.r !== v.round) { ui.r = v.round; ui.sel = []; }
    clearInterval(ui.timer);
    KIT.race(el, v, ctx, {
      title: `Select the ${v.pub.pick} flags you saw.`,
      memo: v => `<div class="col" style="align-items:center;gap:12px;min-height:260px;justify-content:center"><div id="fl-show"></div><div class="muted small" id="fl-n"></div></div>`,
      body: (v, ctx, st) => `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px">${v.pub.choices.map((f, i) => {
        const sel = ui.sel.includes(i), right = st.reveal && v.solution.includes(i);
        return `<div data-fl="${i}" class="box" style="padding:8px;text-align:center;cursor:pointer;border-color:${right ? 'var(--ok)' : sel ? 'var(--gold)' : 'var(--line)'};${sel ? 'background:rgba(212,175,55,.12)' : ''}">${KIT.flag(f, 90)}<div class="small" style="margin-top:4px">${st.reveal ? esc(f.name) : ''}</div></div>`;
      }).join('')}</div>${!st.done && !st.reveal ? `<div class="row center" style="margin-top:12px"><button class="btn gold" id="fl-go">Submit ${ui.sel.length}/${v.pub.pick}</button></div>` : ''}`,
      bind(el, v, ctx, st) {
        if (v.phase === 'memo' && v.memo) {
          const total = v.memo.seq.length * v.memo.ms + 1500, start = v.deadline - total;
          const tick = () => { const k = Math.floor((ctx.now() - start) / v.memo.ms); const box = $('#fl-show', el); if (!box) return clearInterval(ui.timer); const f = v.memo.seq[k]; box.innerHTML = f ? KIT.flag(f, 260) : '<div class="big-num">…</div>'; $('#fl-n', el).textContent = f ? `${k + 1} / ${v.memo.seq.length}` : ''; };
          tick(); ui.timer = setInterval(tick, 100); return;
        }
        if (st.done || v.phase !== 'play') return;
        on(el, '[data-fl]', 'click', b => { const i = +b.dataset.fl; ui.sel = ui.sel.includes(i) ? ui.sel.filter(x => x !== i) : [...ui.sel, i]; ctx.rerender(); });
        const g = $('#fl-go', el); if (g) g.addEventListener('click', () => ctx.send({ type: 'answer', answer: ui.sel }));
      },
    });
  },
};
GameUI['spot-the-difference'] = {
  render(el, v, ctx) {
    const shape = o => {
      if (o.gone) return '';
      const t = `transform="rotate(${o.rot} ${o.x} ${o.y})"`;
      if (o.k === 'c') return `<circle cx="${o.x}" cy="${o.y}" r="${o.z}" fill="${o.col}"/>`;
      if (o.k === 'r') return `<rect x="${o.x - o.z}" y="${o.y - o.z * .7}" width="${o.z * 2}" height="${o.z * 1.4}" rx="3" fill="${o.col}" ${t}/>`;
      if (o.k === 't') return `<polygon points="${o.x},${o.y - o.z} ${o.x + o.z},${o.y + o.z * .8} ${o.x - o.z},${o.y + o.z * .8}" fill="${o.col}" ${t}/>`;
      if (o.k === 'd') return `<polygon points="${o.x},${o.y - o.z} ${o.x + o.z * .8},${o.y} ${o.x},${o.y + o.z} ${o.x - o.z * .8},${o.y}" fill="${o.col}"/>`;
      const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? o.z * .45 : o.z; p.push(`${o.x + r * Math.cos(a)},${o.y + r * Math.sin(a)}`); } return `<polygon points="${p.join(' ')}" fill="${o.col}"/>`;
    };
    const pic = (items, attrs, marks) => `<svg viewBox="0 0 400 300" style="width:100%;max-width:440px;border-radius:8px;background:#20202a" ${attrs}><rect width="400" height="300" fill="#1c1c24"/>${items.map(shape).join('')}${marks}</svg>`;
    KIT.race(el, v, ctx, {
      title: `Find the ${v.pub.total} differences — tap them on the right picture.`,
      body(v, ctx, st) {
        const found = st.reveal ? v.solution : (v.mine || []);
        const marks = found.map(d => `<circle cx="${d.x}" cy="${d.y}" r="${d.r}" fill="none" stroke="#46d39a" stroke-width="3"/>`).join('');
        return `<div class="row" style="gap:14px;justify-content:center;align-items:flex-start"><div style="flex:1;min-width:260px;max-width:440px">${pic(v.pub.left, '', '')}</div><div style="flex:1;min-width:260px;max-width:440px">${pic(v.pub.right, 'id="sd-right" style="cursor:crosshair"', marks)}</div></div><div class="center muted small" style="margin-top:6px">Found ${(v.mine || []).length}/${v.pub.total}</div>`;
      },
      bind(el, v, ctx, st) {
        if (st.done || v.phase !== 'play') return;
        const svg = $('#sd-right', el); if (!svg) return;
        svg.addEventListener('click', e => { const r = svg.getBoundingClientRect(); ctx.send({ type: 'answer', answer: { x: (e.clientX - r.left) * 400 / r.width, y: (e.clientY - r.top) * 300 / r.height } }); });
      },
    });
  },
};
GameUI['divine-test'] = {
  render(el, v, ctx) {
    const ui = ctx.ui; if (ui.r !== v.round) { ui.r = v.round; ui.g = v.pub.grid.map(r => r.map(x => x === null ? '' : String(x))); }
    KIT.race(el, v, ctx, {
      title: 'Complete the magic square — every line totals 175.',
      body(v, ctx, st) {
        const g = st.reveal ? v.solution.map(r => r.map(String)) : ui.g;
        const num = x => Number(x) || 0;
        const rows = g.map(r => r.reduce((t, x) => t + num(x), 0)), cols = [0, 1, 2, 3, 4, 5, 6].map(c => g.reduce((t, r) => t + num(r[c]), 0));
        const cell = (r, c) => v.pub.grid[r][c] !== null ? `<div style="height:44px;display:flex;align-items:center;justify-content:center;background:#2a230d;color:#f6e3a1;font-family:var(--display);font-size:24px;border-radius:4px">${v.pub.grid[r][c]}</div>`
          : `<input class="input" id="dt${r}_${c}" data-dt="${r},${c}" value="${esc(g[r][c])}" inputmode="numeric" maxlength="2" style="height:44px;width:100%;text-align:center;font-family:var(--mono);font-size:16px;padding:0" ${st.done || st.reveal ? 'disabled' : ''}>`;
        const col = s => `color:${s === 175 ? 'var(--ok)' : 'var(--muted)'}`;
        return `<div class="center"><div style="display:grid;grid-template-columns:repeat(7,48px) 48px;gap:4px;align-items:center">${g.map((row, r) => row.map((_, c) => cell(r, c)).join('') + `<div class="small" style="${col(rows[r])}">${rows[r]}</div>`).join('')}${cols.map(s => `<div class="small center" style="${col(s)}">${s}</div>`).join('')}</div></div>
          ${!st.done && !st.reveal ? '<div class="row center" style="margin-top:12px"><button class="btn gold" id="dt-go">Submit square</button></div>' : ''}`;
      },
      bind(el, v, ctx, st) {
        on(el, '[data-dt]', 'input', i => { const [r, c] = i.dataset.dt.split(',').map(Number); ui.g[r][c] = i.value.replace(/\D/g, ''); });
        on(el, '[data-dt]', 'change', () => ctx.rerender());
        const g = $('#dt-go', el); if (g) g.addEventListener('click', () => ctx.send({ type: 'answer', answer: ui.g.map(r => r.map(Number)) }));
      },
    });
  },
};
GameUI['secret-vault'] = {
  render(el, v, ctx) {
    KIT.race(el, v, ctx, {
      title: 'Crack the five-digit vault (all digits different).',
      body: (v, ctx, st) => `<div class="box"><h4>Your attempts</h4><table class="t"><tr><th>Code</th><th>In place</th><th>Elsewhere</th></tr>${(v.mine || []).map(h => `<tr><td style="font-family:var(--mono);letter-spacing:.3em">${h.g}</td><td>${'🟩'.repeat(h.exact)}</td><td>${'🟨'.repeat(h.near)}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">No attempts yet</td></tr>'}</table></div>${st.reveal ? `<div class="center"><div class="big-num" style="letter-spacing:.2em">${v.solution}</div></div>` : ''}`,
      answerBox: (v, ctx) => `<div class="box" style="margin-top:14px"><h4>Try a code</h4><form class="row" id="k-form"><input class="input code" id="k-ans" maxlength="5" inputmode="numeric" style="width:140px"><button class="btn gold">Try</button></form></div>`,
      bind: (el, v, ctx) => KIT.bindNum(el, ctx, x => x),
    });
  },
};

/* ---------- Hidden Word ---------- */
GameUI['hidden-word'] = {
  render(el, v, ctx) {
    const me = ctx.seat;
    let msg = v.over ? 'Game over' : v.phase === 'choose' ? (v.myWord ? 'Word chosen — waiting…' : 'Pick your hidden word from your envelope.') : v.phase === 'clue' ? (v.giver === me ? `Give a clue for "${v.myWord}".` : `${ctx.name(v.giver)} is thinking of a clue…`) : v.phase === 'guess' ? (v.giver === me ? 'Others are guessing your word…' : v.solvedMine ? 'You already found it.' : v.guessed[me] ? 'Guess locked — waiting…' : `Guess ${ctx.name(v.giver)}'s word.`) : 'Next…';
    let controls = '';
    if (v.phase === 'choose' && !v.myWord && v.env) controls = `<div class="box"><h4>Your envelope</h4><div class="row">${v.env.map(w => `<button class="btn gold" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div></div>`;
    if (v.phase === 'clue' && v.giver === me) controls = `<form class="box row" id="hw-c"><input class="input" id="hw-ci" maxlength="40" placeholder="Your clue" style="flex:1"><button class="btn gold">Give clue</button></form>`;
    if (v.phase === 'guess' && v.giver !== me && me >= 0 && !v.solvedMine && !v.guessed[me]) controls = `<form class="box row" id="hw-g"><input class="input" id="hw-gi" maxlength="30" placeholder="Your guess" style="flex:1"><button class="btn gold">Guess</button><button class="btn ghost" type="button" id="hw-pass">Pass</button></form>`;
    const board = v.board.map(b => `<div class="${b.giver === me ? 'mine' : 'theirs'}"><b style="color:${seatColor(b.giver)}">${esc(ctx.name(b.giver))}</b> clue #${b.n}: "${esc(b.clue)}"${b.hits && b.hits.length ? ` — found by ${b.hits.map(i => esc(ctx.name(i))).join(', ')}` : ''}${b.misses && b.misses.length ? ` <span class="muted small">(${b.misses.map(m => `${esc(ctx.name(m.seat))}: ${esc(m.g)}`).join(', ')})</span>` : ''}</div>`).reverse().join('');
    el.innerHTML = statusBar(msg, v.deadline, v.myWord ? `<span class="tag gold">Your word: ${esc(v.myWord)}</span>` : '', !controls) + scoreChips(ctx, v.pts, { label: 'pts', turn: v.giver }) + controls +
      `<div class="box" style="margin-top:12px"><h4>Clues</h4><div class="qa">${board || '<span class="muted small">No clues yet</span>'}</div></div>` +
      (Object.keys(v.words || {}).length ? `<div class="box" style="margin-top:12px"><h4>Revealed words</h4>${Object.entries(v.words).filter(([, w]) => w).map(([i, w]) => `<span class="tag">${esc(ctx.name(+i))}: ${esc(w)}</span>`).join(' ')}</div>` : '');
    on(el, '[data-w]', 'click', b => ctx.send({ type: 'choose', word: b.dataset.w }));
    const c = $('#hw-c', el); if (c) c.addEventListener('submit', e => { e.preventDefault(); ctx.send({ type: 'clue', clue: $('#hw-ci', el).value }); });
    const g = $('#hw-g', el); if (g) g.addEventListener('submit', e => { e.preventDefault(); ctx.send({ type: 'guess', guess: $('#hw-gi', el).value }); });
    const p = $('#hw-pass', el); if (p) p.addEventListener('click', () => ctx.send({ type: 'guess', pass: true }));
  },
};

/* ---------- Mystery Stock Market ---------- */
GameUI['mystery-stock-market'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat; ui.q = ui.q || {};
    const spark = h => { const mx = Math.max(...h), mn = Math.min(...h), w = 120, ht = 34; return `<svg width="${w}" height="${ht}"><polyline points="${h.map((p, i) => `${(i / Math.max(1, h.length - 1)) * w},${ht - 2 - ((p - mn) / Math.max(1, mx - mn)) * (ht - 4)}`).join(' ')}" fill="none" stroke="#d4af37" stroke-width="2"/></svg>`; };
    const trading = v.phase === 'trade' && me >= 0 && !v.done[me] && !v.over;
    const rows = v.stocks.map((st, k) => { const ch = st.hist.length > 1 ? st.price - st.hist[st.hist.length - 2] : 0; return `<tr><td><b>${st.t}</b>${st.text ? `<div class="small" style="color:#b9a8ff">${esc(st.text)}</div>` : ''}</td><td>${spark(st.hist)}</td><td style="font-family:var(--mono)">${st.price} <span style="color:${ch > 0 ? 'var(--ok)' : ch < 0 ? 'var(--red2)' : 'var(--muted)'}">${ch > 0 ? '+' : ''}${ch || ''}</span></td>
      <td>${v.myHold ? v.myHold[k] : ''}</td><td>${trading ? `<input class="input num" id="sq${k}" data-q="${k}" value="${ui.q[k] || ''}" style="width:64px" placeholder="qty"> <button class="btn sm gold" data-buy="${k}">Buy</button> <button class="btn sm" data-sell="${k}">Sell</button>` : ''}</td></tr>`; }).join('');
    el.innerHTML = statusBar(v.over ? 'Market closed' : trading ? 'Trade, then press Done.' : 'Waiting for the other traders…', v.deadline, `<span class="tag">Round ${v.round}/${v.rounds}</span>${trading ? '<button class="btn sm gold" id="sm-done">Done</button>' : ''}`, !trading) +
      `<div class="score-row">${ctx.players.map((p, i) => nameChip(ctx, i, v.worths ? `<b>${v.worths[i]}</b>` : v.done[i] ? '✓' : '')).join('')}</div>` +
      (v.myCash !== null ? `<div class="row" style="gap:24px;margin-bottom:12px"><div><div class="muted small">CASH</div><div class="big-num">${v.myCash}</div></div><div><div class="muted small">TOTAL ASSETS</div><div class="big-num">${v.myWorth}</div></div></div>` : '') +
      `<div class="tablewrap"><table class="t"><tr><th>Company</th><th>History</th><th>Price</th><th>You hold</th><th></th></tr>${rows}</table></div>`;
    on(el, '[data-q]', 'input', i => ui.q[i.dataset.q] = i.value);
    const qty = k => Math.max(1, Number(ui.q[k]) || 1);
    on(el, '[data-buy]', 'click', b => ctx.send({ type: 'order', stock: +b.dataset.buy, qty: qty(b.dataset.buy) }));
    on(el, '[data-sell]', 'click', b => ctx.send({ type: 'order', stock: +b.dataset.sell, qty: -qty(b.dataset.sell) }));
    const d = $('#sm-done', el); if (d) d.addEventListener('click', () => ctx.send({ type: 'done' }));
  },
};

/* ---------- Either Or ---------- */
GameUI['either-or'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat; ui.rot = ui.rot || 0;
    let msg, body = '';
    if (v.over) { msg = 'Final standings'; body = `<div class="tablewrap"><table class="t"><tr><th>#</th><th>Player</th><th>Points</th><th>Result</th><th>Pieces</th></tr>${v.ranking.map((r, k) => `<tr><td>${k + 1}</td><td>${esc(ctx.name(r.seat))}</td><td>${r.pts}</td><td>${r.living ? '<span class="tag ok">Living area</span>' : '<span class="tag">Prison</span>'}</td><td>${r.pieces ? '+' + r.pieces : ''}</td></tr>`).join('')}</table></div>`; }
    else if (v.phase.startsWith('sel')) {
      msg = v.prompt;
      body = me >= 0 && !v.myChoice ? `<div class="subgrid">${v.opts.map(o => `<button class="btn gold lg" data-c="${o}" style="white-space:normal;text-align:left;justify-content:flex-start;min-height:80px">${esc(v.labels[o])}</button>`).join('')}</div>` : `<div class="muted">${v.myChoice ? 'You chose ' + esc(v.myChoice.toUpperCase()) + '. Waiting…' : 'Waiting…'}</div>`;
    } else if (v.phase === 'pause') {
      msg = v.answer !== null ? `Answer: ${v.answer}` : 'Choices revealed';
      if (v.choices) body = `<div class="row">${v.choices.map((c, i) => `<span class="tag">${esc(ctx.name(i))}: ${esc(c)}</span>`).join('')}</div>`;
    } else {
      const inIt = v.inGame[me], solved = v.solvedAt[me] !== null, failed = v.failed[me];
      msg = !inIt ? 'You sat this one out.' : solved ? 'Correct! Waiting for others…' : failed ? 'Wrong — you are out of this mini-game.' : v.kind === 'rects' ? `Count the rectangles that sum to ${v.puzzle.target}.` : 'How many cubes?';
      body = v.kind === 'rects' ? `<div class="center"><div style="display:grid;grid-template-columns:repeat(5,52px);gap:3px">${v.puzzle.grid.flat().map(x => `<div style="height:52px;background:${x ? '#1d1d24' : '#101014'};border:1px solid #2c2c36;display:flex;align-items:center;justify-content:center;font-family:var(--display);font-size:28px">${x || ''}</div>`).join('')}</div></div>`
        : `<div class="col" style="align-items:center">${KIT.cubes(v.puzzle.heights, ui.rot)}<div class="row"><button class="btn sm" id="eo-rot">Turn ⟳</button></div></div>`;
      if (inIt && !solved && !failed) body += `<form class="row center" id="eo-f" style="margin-top:12px"><input class="input num" id="eo-a" inputmode="numeric" ${v.lockUntil > ctx.now() ? 'disabled' : ''}><button class="btn gold">Submit</button>${v.lockUntil > ctx.now() ? ` locked <span data-deadline="${v.lockUntil}"></span>` : ''}</form>`;
    }
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Stage ${v.stage}/6</span>`, false) + scoreChips(ctx, v.pts, { label: 'pts', fmt: (p, i) => p + (v.chosen && v.chosen[i] && v.phase.startsWith('sel') ? ' ✓' : '') + (v.solvedAt && v.solvedAt[i] !== null && !v.phase.startsWith('sel') && v.phase !== 'pause' ? ' ✓' : '') }) + body;
    on(el, '[data-c]', 'click', b => ctx.send({ type: 'choose', choice: b.dataset.c }));
    const r = $('#eo-rot', el); if (r) r.addEventListener('click', () => { ui.rot = (ui.rot + 1) % 4; ctx.rerender(); });
    const f = $('#eo-f', el); if (f) f.addEventListener('submit', e => { e.preventDefault(); ctx.send({ type: 'answer', answer: Number($('#eo-a', el).value) }); });
  },
};

/* ---------- Lay the Grass ---------- */
GameUI['lay-the-grass'] = {
  render(el, v, ctx) {
    const ui = ctx.ui, me = ctx.seat;
    const myLay = v.phase === 'lay' && v.queue[0] === me && !v.over;
    if (!myLay) { ui.rot = 0; ui.cut = []; }
    ui.rot = ui.rot || 0; ui.cut = ui.cut || [];
    const tileCells = () => { let c = v.tiles[v.tile[me]]; for (let k = 0; k < ui.rot; k++) c = c.map(([r, q]) => [q, -r]); const mr = Math.min(...c.map(x => x[0])), mq = Math.min(...c.map(x => x[1])); return c.map(([r, q]) => [r - mr, q - mq]); };
    const S = 30;
    let svg = `<svg class="board" viewBox="0 0 ${v.W * S} ${v.H * S}" width="${v.W * S}">`;
    for (let r = 0; r < v.H; r++) for (let c = 0; c < v.W; c++) {
      const o = v.owner[r][c];
      svg += `<rect x="${c * S + 1}" y="${r * S + 1}" width="${S - 2}" height="${S - 2}" rx="3" fill="${!v.park[r][c] ? '#08080a' : o >= 0 ? seatColor(o) : '#16301b'}" stroke="#0d1f10" ${myLay && v.park[r][c] && o < 0 ? `class="hl" data-cell="${r},${c}"` : ''}/>`;
    }
    svg += '</svg>';
    let msg = v.over ? 'Game over' : v.phase === 'pick' ? 'Pick a tile size.' : v.phase === 'stance' ? 'Attack or defence?' : myLay ? 'Lay your tile: rotate it, then tap the park where its top-left goes.' : `${ctx.name(v.queue[0])} is laying a tile…`;
    let controls = '';
    if (v.phase === 'pick' && me >= 0 && !v.tile[me]) controls = `<div class="row">${[3, 4, 5, 6, 7, 8, 9].map(k => `<button class="btn gold" data-size="${k}">${k}</button>`).join('')}</div>`;
    if (v.phase === 'stance' && me >= 0 && !v.stance[me]) controls = `<div class="row"><button class="btn gold lg" data-st="attack">⚔ Attack (×2, fail −4)</button><button class="btn lg" data-st="defence">🛡 Defence (cut up to 2 cells)</button></div>`;
    if (myLay) {
      const cells = tileCells();
      controls = `<div class="box"><h4>Your tile: ${v.tile[me]} · ${v.stance[me]}</h4><svg width="${(Math.max(...cells.map(x => x[1])) + 1) * 22}" height="${(Math.max(...cells.map(x => x[0])) + 1) * 22}">${cells.map(([r, c], i) => `<rect x="${c * 22}" y="${r * 22}" width="20" height="20" fill="${ui.cut.includes(i) ? '#333' : '#d4af37'}" ${v.stance[me] === 'defence' ? `class="hl" data-cut="${i}"` : ''}/>`).join('')}</svg>
        <div class="row" style="margin-top:6px"><button class="btn sm" id="lg-rot">⟳ Rotate</button>${v.stance[me] === 'defence' ? '<span class="muted small">Tap tile cells to cut (max 2).</span>' : ''}<button class="btn sm ghost" id="lg-give">Give up</button></div></div>`;
    }
    el.innerHTML = statusBar(msg, v.deadline, `<span class="tag">Round ${v.round}/3</span>`, !controls) + scoreChips(ctx, v.pts, { label: 'pts', turn: v.phase === 'lay' ? v.queue[0] : null }) + controls + `<div class="boardwrap" style="margin-top:12px">${svg}</div>`;
    on(el, '[data-size]', 'click', b => ctx.send({ type: 'pick', size: +b.dataset.size }));
    on(el, '[data-st]', 'click', b => ctx.send({ type: 'stance', stance: b.dataset.st }));
    const rt = $('#lg-rot', el); if (rt) rt.addEventListener('click', () => { ui.rot = (ui.rot + 1) % 4; ui.cut = []; ctx.rerender(); });
    const gv = $('#lg-give', el); if (gv) gv.addEventListener('click', () => ctx.send({ type: 'giveup' }));
    on(el, '[data-cut]', 'click', b => { const i = +b.dataset.cut; ui.cut = ui.cut.includes(i) ? ui.cut.filter(x => x !== i) : ui.cut.length < 2 ? [...ui.cut, i] : ui.cut; ctx.rerender(); });
    on(el, '[data-cell]', 'click', b => { const [r, c] = b.dataset.cell.split(',').map(Number); const cells = tileCells().filter((_, i) => !ui.cut.includes(i)).map(([a, q]) => [a + r, q + c]); ctx.send({ type: 'lay', cells }); });
  },
};
