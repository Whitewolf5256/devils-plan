/* Generated poster artwork for each game: season-tinted backdrop + metallic line-art emblem. */
const SEASON_HUE = { 1: ['#7c5cff', '#1b1033'], 2: ['#d4af37', '#231a05'], 3: ['#4fc3d9', '#06232a'] };
function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

const G = {
  grid: (n = 5) => { let s = ''; for (let i = 0; i <= n; i++) { const p = -60 + i * 120 / n; s += `<line x1="-60" y1="${p}" x2="60" y2="${p}"/><line x1="${p}" y1="-60" x2="${p}" y2="60"/>`; } return s; },
  morris: () => [60, 40, 20].map(r => `<rect x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}"/>`).join('') + `<line x1="0" y1="-60" x2="0" y2="-20"/><line x1="0" y1="20" x2="0" y2="60"/><line x1="-60" y1="0" x2="-20" y2="0"/><line x1="20" y1="0" x2="60" y2="0"/>` + [[-60, -60], [0, -40], [40, 40], [-20, 20], [60, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" class="f"/>`).join(''),
  hex: () => { const h = (x, y) => `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 3 * k + Math.PI / 6; return `${x + 22 * Math.cos(a)},${y + 22 * Math.sin(a)}`; }).join(' ')}"/>`; return [[0, 0], [38, 0], [-38, 0], [19, 33], [-19, 33], [19, -33], [-19, -33]].map(([x, y]) => h(x, y)).join(''); },
  stones: () => G.grid(6) + [[-40, -20, 1], [-20, 0, 1], [0, 20, 1], [20, 40, 0], [40, -40, 0], [0, -20, 0], [-40, 40, 1]].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="9" class="${f ? 'f' : 'k'}"/>`).join(''),
  number: (t = '?') => `<text x="0" y="28" text-anchor="middle" font-size="90" class="tx">${t}</text>`,
  wall: () => G.grid(6) + `<path d="M-40 -60 V-20 H0 V20 H40 V60" class="w"/><path d="M-60 20 H-20 V60" class="w"/><path d="M20 -60 V-40 H60" class="w"/>`,
  tiger: () => G.grid(4) + `<line x1="-60" y1="-60" x2="60" y2="60"/><line x1="60" y1="-60" x2="-60" y2="60"/><line x1="0" y1="-60" x2="-60" y2="0"/><line x1="0" y1="-60" x2="60" y2="0"/><line x1="-60" y1="0" x2="0" y2="60"/><line x1="60" y1="0" x2="0" y2="60"/>` + [[-60, -60], [60, -60], [-60, 60], [60, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" class="f"/>`).join(''),
  arrows: () => `<path d="M0 -60 L30 -20 H10 V10 H-10 V-20 H-30 Z" class="f"/><path d="M0 60 L30 20 H10 V-5 H-10 V20 H-30 Z"/>`,
  question: () => `<text x="0" y="34" text-anchor="middle" font-size="110" class="tx">?</text>` + [-45, -15, 15, 45].map(x => `<rect x="${x - 10}" y="44" width="20" height="28" rx="2"/>`).join(''),
  target: () => [55, 38, 20].map(r => `<circle r="${r}"/>`).join('') + `<line x1="-70" y1="0" x2="70" y2="0"/><line x1="0" y1="-70" x2="0" y2="70"/><circle r="5" class="f"/>`,
  cards: () => [-30, 0, 30].map((a, i) => `<g transform="rotate(${a}) translate(0 -8)"><rect x="-24" y="-38" width="48" height="70" rx="5" class="${i === 1 ? 'f' : 'k'}"/></g>`).join(''),
  dice: () => `<rect x="-55" y="-30" width="50" height="50" rx="8"/><rect x="5" y="-10" width="50" height="50" rx="8" class="f"/>` + [[-42, -17], [-18, 7], [-30, -5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" class="f"/>`).join('') + [[18, 3], [42, 27]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" class="k"/>`).join(''),
  pyramid: () => { let s = ''; [[0], [-1, 1], [-2, 0, 2], [-3, -1, 1, 3]].forEach((row, r) => row.forEach(c => s += `<rect x="${c * 15 - 13}" y="${-58 + r * 30}" width="26" height="26" rx="3" class="${(r + c) % 3 ? 'k' : 'f'}"/>`)); return s; },
  link: () => `<path d="M-50 -40 H10 V0 H-30 V40 H50" class="w"/><path d="M-50 40 V10 H-10" class="w2"/>` + [[-50, -40], [50, 40], [-50, 40], [-10, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" class="f"/>`).join(''),
  chess: () => G.grid(5) + `<polygon points="0,-28 18,-18 18,8 0,18 -18,8 -18,-18" class="f"/><text x="0" y="5" text-anchor="middle" font-size="22" class="tx2">K</text>`,
  bars: () => [-45, -15, 15, 45].map((x, i) => `<rect x="${x - 10}" y="${50 - (i + 2) * 18}" width="20" height="${(i + 2) * 18}" class="${i % 2 ? 'f' : 'k'}"/>`).join('') + `<line x1="-65" y1="50" x2="65" y2="50"/>`,
  coins: () => [[-30, 20], [0, 0], [30, 20], [-15, -25], [15, -25]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="20" class="${i % 2 ? 'f' : 'k'}"/><circle cx="${x}" cy="${y}" r="12"/>`).join(''),
  scale: () => `<line x1="0" y1="-55" x2="0" y2="45"/><line x1="-55" y1="-35" x2="55" y2="-25"/><path d="M-55 -35 L-70 0 H-40 Z"/><path d="M55 -25 L40 10 H70 Z" class="f"/><line x1="-25" y1="45" x2="25" y2="45"/>`,
  face: () => `<circle r="46"/><circle cx="-16" cy="-10" r="6" class="f"/><circle cx="16" cy="-10" r="6" class="f"/><path d="M-20 18 Q0 34 20 18"/><path d="M-40 -30 Q0 -70 40 -30"/>`,
  map: () => { const p = [[-50, -40], [-10, -55], [35, -35], [55, 10], [20, 45], [-30, 40], [-55, 5], [0, 0]]; let s = ''; [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [7, 1], [7, 3], [7, 5]].forEach(([a, b]) => s += `<line x1="${p[a][0]}" y1="${p[a][1]}" x2="${p[b][0]}" y2="${p[b][1]}"/>`); return s + p.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" class="${i === 7 ? 'f' : 'k'}"/>`).join(''); },
  roulette: () => `<circle r="55"/><circle r="18" class="f"/>` + [0, 1, 2, 3, 4, 5].map(k => { const a = Math.PI / 3 * k; return `<line x1="${18 * Math.cos(a)}" y1="${18 * Math.sin(a)}" x2="${55 * Math.cos(a)}" y2="${55 * Math.sin(a)}"/><circle cx="${40 * Math.cos(a + .5)}" cy="${40 * Math.sin(a + .5)}" r="6" class="${k % 3 ? 'k' : 'f'}"/>`; }).join(''),
  tower: () => [-40, 0, 40].map((x, i) => [0, 1, 2].slice(0, 3 - (i % 2)).map(r => `<rect x="${x - 16}" y="${40 - (r + 1) * 26}" width="32" height="22" rx="3" class="${(r + i) % 2 ? 'f' : 'k'}"/>`).join('')).join('') + `<line x1="-65" y1="42" x2="65" y2="42"/>`,
  flag: () => `<line x1="-40" y1="-60" x2="-40" y2="60"/><path d="M-40 -55 Q-10 -70 20 -55 T60 -55 V-5 Q30 -20 0 -5 T-40 -5 Z" class="f"/>`,
  puzzle: () => `<path d="M-50 -50 H-5 V-35 A10 10 0 0 1 -5 -15 V0 H-50 Z" class="f"/><path d="M5 -50 H50 V0 H5 V-15 A10 10 0 0 0 5 -35 Z"/><path d="M-50 10 H50 V55 H-50 Z"/><line x1="0" y1="10" x2="0" y2="55"/>`,
  cube: () => { const c = (x, y) => `<path d="M${x} ${y} l20 -11 l20 11 l-20 11 z" class="f"/><path d="M${x} ${y} v24 l20 11 v-24 z"/><path d="M${x + 40} ${y} v24 l-20 11 v-24 z" class="k"/>`; return c(-40, -20) + c(0, -20) + c(-20, -42) + c(-20, 2) + c(20, 2); },
  virus: () => `<circle r="30" class="f"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const a = Math.PI / 4 * k; return `<line x1="${30 * Math.cos(a)}" y1="${30 * Math.sin(a)}" x2="${50 * Math.cos(a)}" y2="${50 * Math.sin(a)}"/><circle cx="${55 * Math.cos(a)}" cy="${55 * Math.sin(a)}" r="6"/>`; }).join(''),
  word: () => ['T', 'O', 'W', 'E', 'R'].map((ch, i) => `<rect x="-16" y="${-62 + i * 25}" width="32" height="22" rx="3" class="${i % 2 ? 'k' : 'f'}"/><text x="0" y="${-45 + i * 25}" text-anchor="middle" font-size="17" class="tx2">${ch}</text>`).join(''),
  clock: () => `<circle r="55"/><line x1="0" y1="0" x2="0" y2="-38"/><line x1="0" y1="0" x2="28" y2="10"/><circle r="5" class="f"/>` + [0, 1, 2, 3].map(k => `<line x1="${50 * Math.cos(k * Math.PI / 2)}" y1="${50 * Math.sin(k * Math.PI / 2)}" x2="${42 * Math.cos(k * Math.PI / 2)}" y2="${42 * Math.sin(k * Math.PI / 2)}"/>`).join(''),
  ring: () => `<circle r="52"/>` + Array.from({ length: 14 }, (_, k) => { const a = Math.PI * 2 / 14 * k - Math.PI / 2; return `<circle cx="${52 * Math.cos(a)}" cy="${52 * Math.sin(a)}" r="${k % 7 ? 7 : 11}" class="${k % 7 ? (k % 3 ? 'k' : 'f') : 'f'}"/>`; }).join(''),
  key: () => `<circle cx="-30" cy="0" r="22"/><circle cx="-30" cy="0" r="8" class="f"/><path d="M-8 0 H55 M35 0 V16 M48 0 V12"/>`,
  knight: () => G.grid(6) + `<path d="M-40 40 L-20 0 L20 -20 L40 -60" class="w2"/>` + [[-40, 40], [-20, 0], [20, -20], [40, -60]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" class="${i === 3 ? 'f' : 'k'}"/>`).join(''),
  magic: () => { let s = G.grid(4); const v = [16, 3, 2, 13, 5, 10, 11, 8, 9, 6, 7, 12, 4, 15, 14, 1]; v.forEach((n, i) => s += `<text x="${-45 + (i % 4) * 30}" y="${-38 + Math.floor(i / 4) * 30}" text-anchor="middle" font-size="16" class="tx">${n}</text>`); return s; },
  loop: () => { let s = ''; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) s += `<circle cx="${-48 + i * 24}" cy="${-48 + j * 24}" r="2.5" class="f"/>`; return s + `<path d="M-48 -48 H0 V-24 H48 V48 H-24 V0 H-48 Z" class="w"/>`; },
  eye: () => `<path d="M-60 0 Q0 -50 60 0 Q0 50 -60 0 Z"/><circle r="18" class="f"/><circle r="7" class="k"/>`,
  chart: () => `<path d="M-60 40 L-35 10 L-15 25 L10 -20 L30 -5 L60 -45" class="w"/><line x1="-65" y1="50" x2="65" y2="50"/><line x1="-65" y1="50" x2="-65" y2="-55"/>`,
  gem: () => `<polygon points="0,-50 40,-20 0,50 -40,-20" class="f"/><polygon points="-40,-20 40,-20 0,50"/><line x1="-20" y1="-35" x2="0" y2="-20"/><line x1="20" y1="-35" x2="0" y2="-20"/>`,
  bingo: () => G.grid(3) + `<circle cx="-40" cy="-40" r="12" class="f"/><polygon points="0,-12 12,12 -12,12" class="f"/><path d="M40 28 l4 9 10 1 -8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 10 -1 z" class="f"/><line x1="-55" y1="-55" x2="55" y2="55" class="w2"/>`,
  shade: () => ['#000', '#888', '#bbb', '#fff', '#bbb', '#888', '#000'].map((c, i) => `<rect x="${-63 + i * 18}" y="-25" width="16" height="50" rx="2" style="fill:${c};stroke:var(--st)"/>`).join(''),
  lights: () => [0, 1, 2, 3, 4].map(i => `<rect x="${-62 + i * 25}" y="-15" width="22" height="30" rx="3" style="fill:${['#46d39a', '#f2c14e', '#e5484d', '#46d39a', '#f2c14e'][i]};opacity:.9"/>`).join('') + `<text x="0" y="50" text-anchor="middle" font-size="18" class="tx">1+2=3</text>`,
  weights: () => [-40, 0, 40].map((x, i) => `<line x1="${x - 18}" y1="40" x2="${x + 18}" y2="40"/>` + [0, 1, 2].slice(0, i + 1).map(k => `<rect x="${x - 12}" y="${22 - k * 20}" width="24" height="18" rx="2" class="${k % 2 ? 'k' : 'f'}"/>`).join('')).join('') + `<text x="0" y="-40" text-anchor="middle" font-size="26" class="tx">13</text>`,
  treasure: () => `<rect x="-40" y="-10" width="80" height="45" rx="4" class="f"/><path d="M-40 -10 Q0 -45 40 -10"/><rect x="-8" y="0" width="16" height="14" class="k"/>`,
  monster: () => `<path d="M-45 50 V-10 Q-45 -55 0 -55 Q45 -55 45 -10 V50 L30 38 L15 50 L0 38 L-15 50 L-30 38 Z" class="f"/><circle cx="-15" cy="-15" r="8" class="k"/><circle cx="15" cy="-15" r="8" class="k"/>`,
  rect: () => G.grid(4) + `<rect x="-30" y="-30" width="60" height="30" class="w"/><rect x="0" y="0" width="60" height="30" class="w2"/>` + [[-45, -45, 3], [15, -15, 5], [-15, 15, 2]].map(([x, y, n]) => `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" class="tx">${n}</text>`).join(''),
  sym: () => `<line x1="0" y1="-65" x2="0" y2="65" style="stroke-dasharray:4 4"/><path d="M0 -50 L-40 -10 L-20 10 L-45 45 L0 30 Z" class="f"/><path d="M0 -50 L40 -10 L20 10 L45 45 L0 30 Z"/>`,
  people: () => [-40, 0, 40].map((x, i) => `<circle cx="${x}" cy="-20" r="14" class="${i === 1 ? 'f' : 'k'}"/><path d="M${x - 22} 40 Q${x} -5 ${x + 22} 40"/>`).join(''),
  either: () => `<rect x="-62" y="-35" width="54" height="70" rx="6" class="f"/><rect x="8" y="-35" width="54" height="70" rx="6"/><text x="-35" y="12" text-anchor="middle" font-size="40" class="tx2">A</text><text x="35" y="12" text-anchor="middle" font-size="40" class="tx">B</text>`,
};

function posterSVG(id, season, art, opts = {}) {
  const [hue, deep] = SEASON_HUE[season] || SEASON_HUE[1];
  const r = rng(hashStr(id));
  const [kind, arg] = String(art || 'grid').split(':');
  const glyph = (G[kind] || G.grid)(arg);
  const gid = 'p' + hashStr(id + (opts.big ? 'b' : ''));
  const ox = 66 + r() * 8, rot = (r() - .5) * 18;
  let specks = '';
  for (let i = 0; i < 26; i++) specks += `<circle cx="${r() * 320}" cy="${r() * 190}" r="${r() * 1.4 + .3}" fill="${hue}" opacity="${r() * .5 + .1}"/>`;
  return `<svg class="art" viewBox="0 0 320 190" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="${gid}a" cx="${ox}%" cy="40%" r="75%"><stop offset="0" stop-color="${hue}" stop-opacity=".55"/><stop offset=".45" stop-color="${deep}" stop-opacity=".9"/><stop offset="1" stop-color="#050506"/></radialGradient>
      <linearGradient id="${gid}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe9"/><stop offset=".35" stop-color="#f0d98c"/><stop offset=".6" stop-color="#c9a227"/><stop offset="1" stop-color="#7a5c10"/></linearGradient>
      <linearGradient id="${gid}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="${hue}"/><stop offset="1" stop-color="#2b2b33"/></linearGradient>
    </defs>
    <rect width="320" height="190" fill="url(#${gid}a)"/>
    <g opacity=".07" stroke="#fff" stroke-width=".6">${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 40}" y1="0" x2="${i * 40 - 120}" y2="190"/>`).join('')}</g>
    ${specks}
    <g transform="translate(${ox * 3.2} 92) rotate(${rot}) scale(.95)" style="--st:url(#${gid}m)" fill="none" stroke="url(#${gid}m)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <style>.f{fill:url(#${gid}m);stroke:url(#${gid}m)}.k{fill:rgba(0,0,0,.55)}.w{stroke-width:6}.w2{stroke-width:4;stroke:url(#${gid}c)}.tx{fill:url(#${gid}m);stroke:none;font-family:'Bebas Neue',Impact,sans-serif}.tx2{fill:#111;stroke:none;font-family:'Bebas Neue',Impact,sans-serif}</style>
      ${glyph}
    </g>
  </svg>`;
}

/* Large emblem for the home hero: the "D" mark ringed by orbiting pieces */
function heroEmblem() {
  return `<svg class="emblem" viewBox="0 0 600 600" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="hm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe9"/><stop offset=".3" stop-color="#f0d98c"/><stop offset=".55" stop-color="#c9a227"/><stop offset=".8" stop-color="#6b500b"/><stop offset="1" stop-color="#e9cf7a"/></linearGradient>
      <linearGradient id="hc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#9a9aa4"/><stop offset="1" stop-color="#2a2a30"/></linearGradient>
      <radialGradient id="hg" r=".5"><stop offset="0" stop-color="#7c5cff" stop-opacity=".45"/><stop offset="1" stop-color="#7c5cff" stop-opacity="0"/></radialGradient>
      <filter id="hb"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>
    <circle cx="300" cy="300" r="290" fill="url(#hg)"/>
    <g fill="none" stroke="url(#hc)" stroke-width="1" opacity=".5">
      <circle cx="300" cy="300" r="250"/><circle cx="300" cy="300" r="205" stroke-dasharray="2 8"/><circle cx="300" cy="300" r="160"/>
    </g>
    <g>
      <animateTransform attributeName="transform" type="rotate" from="0 300 300" to="360 300 300" dur="90s" repeatCount="indefinite"/>
      ${Array.from({ length: 12 }, (_, k) => { const a = Math.PI * 2 / 12 * k; const x = 300 + 250 * Math.cos(a), y = 300 + 250 * Math.sin(a); return `<polygon points="${x},${y - 11} ${x + 10},${y} ${x},${y + 11} ${x - 10},${y}" fill="url(#hm)" opacity="${k % 3 ? .55 : 1}"/>`; }).join('')}
    </g>
    <g filter="url(#hb)" opacity=".55"><path d="M215 165 H330 Q440 165 440 300 Q440 435 330 435 H215 Z M265 210 V390 H325 Q385 390 385 300 Q385 210 325 210 Z" fill="#d4af37"/></g>
    <path d="M215 165 H330 Q440 165 440 300 Q440 435 330 435 H215 Z M265 210 V390 H325 Q385 390 385 300 Q385 210 325 210 Z" fill="url(#hm)" stroke="#fff4c7" stroke-width="1.5"/>
    <path d="M232 150 L250 112 L262 160 Z M398 160 L414 112 L428 154 Z" fill="url(#hm)"/>
    <path d="M300 440 L292 470 L300 500 L308 470 Z" fill="url(#hm)"/>
  </svg>`;
}
