/* Shared UI helpers */
window.GameUI = {};
const SEAT_COLORS = ['#e5383b', '#f1ede4', '#d4a73a', '#2ec4b6', '#9b6dff', '#4ea8de', '#ff8c42', '#9ad35a', '#ef6fa8', '#8ecae6', '#b08968', '#c0c0c0', '#ffd6a5', '#06d6a0', '#ff70a6', '#70d6ff'];
const SUIT_SYM = ['♠', '♥', '♦', '♣'];
const RANK_NAME = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };

function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function seatColor(i) { return SEAT_COLORS[i % SEAT_COLORS.length]; }
function $(sel, root = document) { return root.querySelector(sel); }
function $$(sel, root = document) { return [...root.querySelectorAll(sel)]; }
function on(root, sel, ev, fn) { $$(sel, root).forEach(el => el.addEventListener(ev, e => fn(el, e))); }
function rankName(r) { return RANK_NAME[r] || String(r); }

/* Standard playing card {r, s}. Aces may be 1 or 14. */
function cardHTML(c, extra = '', attrs = '') {
  if (!c) return `<span class="pcard back ${extra}" ${attrs}></span>`;
  const red = c.s === 1 || c.s === 2;
  return `<span class="pcard ${red ? 'red' : ''} ${extra}" ${attrs}><span>${rankName(c.r)}</span><span class="s">${SUIT_SYM[c.s]}</span><span style="text-align:right;transform:rotate(180deg)">${rankName(c.r)}</span></span>`;
}
function numCard(n, extra = '', attrs = '') { return `<span class="pcard num ${extra}" ${attrs}>${esc(n)}</span>`; }

function timerHTML(deadline) {
  if (!deadline) return '';
  return `<span class="timer" data-deadline="${deadline}">--</span>`;
}
function statusBar(msg, deadline, extraHTML = '', idle = false) {
  return `<div class="status ${idle ? 'idle' : ''}"><span class="msg">${msg}</span>${extraHTML}${timerHTML(deadline)}</div>`;
}
function nameChip(ctx, i, inner = '', cls = '') {
  return `<span class="chip ${cls} ${i === ctx.seat ? 'me' : ''}"><span class="dot" style="background:${seatColor(i)}"></span>${esc(ctx.name(i))}${i === ctx.seat ? ' <span class="muted small">(you)</span>' : ''}${inner ? ' ' + inner : ''}</span>`;
}
function scoreChips(ctx, values, { turn = null, label = '', fmt = v => v } = {}) {
  return `<div class="score-row">${values.map((v, i) => nameChip(ctx, i, `<b>${fmt(v, i)}</b>${label ? ' <span class="muted small">' + label + '</span>' : ''}`, i === turn ? 'turn' : '')).join('')}</div>`;
}
function logHTML(lines) {
  return (lines || []).map(l => `<div>${esc(l)}</div>`).join('');
}
function toast(text, type = 'error') {
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = text;
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), 3500);
}
const GEM_SVG = `<svg viewBox="0 0 64 64" class="gem"><defs><linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5d6c"/><stop offset="1" stop-color="#7a0a17"/></linearGradient></defs><polygon points="32,4 58,24 46,60 18,60 6,24" fill="url(#gg)"/><polygon points="32,4 42,24 32,60 22,24" fill="#ff8a95" opacity=".35"/><polygon points="6,24 58,24 32,4" fill="#fff" opacity=".12"/></svg>`;
