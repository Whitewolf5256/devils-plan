/* The Genius — main matches (multiplayer). Rules follow the show as summarised by the community rule write-ups. */
const { assert, log, shuffle, range, rint, pick } = require('../../util');
const GM = (season, day, secret = true) => ({ season, secret, meta: { show: 'genius', type: 'Main match', day } });
const end = (s, msg) => { s.over = true; s.phase = 'over'; s.deadline = null; s.result = msg; log(s, msg); };
const timerOpt = (def = 45) => ({ key: 'timer', label: 'Decision timer', default: def, choices: [{ value: 0, label: 'None' }, { value: 30, label: '30s' }, { value: 45, label: '45s' }, { value: 90, label: '90s' }] });
const dl = (s, now, mult = 1) => s.timer ? now + s.timer * 1000 * mult : null;
const nm = (s, list) => list.map(i => s.names[i]).join(' & ');
function ranking(s, score, { high = true, label = 'points', fmt = x => x } = {}) {
  const best = high ? Math.max(...score) : Math.min(...score), worst = high ? Math.min(...score) : Math.max(...score);
  const w = range(s.n).filter(i => score[i] === best), l = range(s.n).filter(i => score[i] === worst);
  return `${nm(s, w)} win${w.length > 1 ? '' : 's'} with ${fmt(best)} ${label}. ${l.length < s.n ? `${nm(s, l)} would face the death match.` : ''}`.trim();
}
/* simultaneous decisions: s.sub[i] filled by each seat in s.who */
const pending = s => (s.who || []).filter(i => s.sub[i] === null || s.sub[i] === undefined);
function openSub(s, phase, who, now, mult = 1) { s.phase = phase; s.who = who; s.sub = Array(s.n).fill(null); s.deadline = dl(s, now, mult); }

/* ================= Minus Auction (S2 Ep8 / S4 Ep8) ================= */
function minusScore(cubes) {
  const c = [...cubes].sort((a, b) => b - a); let t = 0;
  c.forEach((x, k) => { if (k === 0 || c[k - 1] !== x + 1) t += x; });
  return t;
}
const minusAuction = {
  id: 'minus-auction', name: 'Minus Auction', ...GM(2, 8, false), min: 3, max: 8,
  options: [
    { key: 'variant', label: 'Version', default: 'one', choices: [{ value: 'one', label: 'Minus Auction (S2)' }, { value: 'two', label: 'Minus Auction II — 2 hidden cubes (S4)' }] },
    { key: 'timer', label: 'Decision timer', default: 20, choices: [{ value: 0, label: 'None' }, { value: 20, label: '20s' }, { value: 45, label: '45s' }] },
  ],
  active: s => s.phase === 'bid' ? [s.turn] : [],
  setup({ n, names, options, now }) {
    let deck = shuffle(range(33).map(i => -(i + 3)));
    const hidden = options.variant === 'two' ? deck.splice(0, 2) : [];
    const s = { n, names, timer: Number(options.timer) || 0, deck, hidden, chips: Array(n).fill(9), cubes: range(n).map(() => []), pot: 0, turn: rint(0, n - 1), over: false, result: '', log: [], last: null };
    log(s, `${deck.length} minus cubes from −3 to −35${hidden.length ? ' (two are hidden and never auctioned)' : ''}. Each player has 9 chips.`);
    maNext(s, now);
    return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'bid' && seat === s.turn, 'Not your turn');
    if (a.type === 'pass') {
      assert(s.chips[seat] > 0, 'No chips left — you must take the cube');
      s.chips[seat]--; s.pot++; s.last = { seat, act: 'pass' };
      s.turn = (s.turn + 1) % s.n; s.deadline = dl(s, now); return;
    }
    assert(a.type === 'take', 'Take or pass');
    s.cubes[seat].push(s.cube); s.chips[seat] += s.pot;
    log(s, `${s.names[seat]} takes ${s.cube}${s.pot ? ` and ${s.pot} chip${s.pot > 1 ? 's' : ''}` : ''}.`);
    s.last = { seat, act: 'take', cube: s.cube, pot: s.pot };
    maNext(s, now);
  },
  tick(s, now) {
    if (s.over || s.phase !== 'bid' || !s.deadline || now < s.deadline) return false;
    this.action(s, s.turn, { type: s.chips[s.turn] > 0 ? 'pass' : 'take' }, now); return true;
  },
  view(s, seat) {
    return { phase: s.phase, cube: s.cube, pot: s.pot, turn: s.turn, chips: s.chips, cubes: s.cubes, left: s.deck.length, hiddenCount: s.hidden.length, hidden: s.over ? s.hidden : null,
      scores: s.cubes.map((c, i) => minusScore(c) + s.chips[i]), last: s.last, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) };
  },
};
function maNext(s, now) {
  s.pot = 0;
  if (!s.deck.length) { const sc = s.cubes.map((c, i) => minusScore(c) + s.chips[i]); return end(s, ranking(s, sc)); }
  s.cube = s.deck.shift(); s.phase = 'bid'; s.deadline = dl(s, now);
}

/* ================= Abundance and Famine (S1 Ep3) ================= */
const abundance = {
  id: 'abundance-famine', name: 'Abundance and Famine', ...GM(1, 3), min: 3, max: 12,
  options: [timerOpt(30)],
  active: s => s.phase === 'choose' ? pending(s) : [],
  setup({ n, names, options, now }) {
    const s = { n, names, timer: Number(options.timer) || 0, round: 0, rounds: 5, bread: Array(n).fill(0), tickets: range(n).map(() => ({ A: 3, F: 2 })), history: [], over: false, result: '', log: [] };
    s.yieldA = 2 * n; s.yieldF = n;
    log(s, `Abundance bakes ${s.yieldA} bread a round, Famine ${s.yieldF}. Each land's bread is split evenly among its visitors; leftovers are thrown away.`);
    afRound(s, now); return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'choose' && s.who.includes(seat) && s.sub[seat] === null, 'Already chosen');
    const land = a.land === 'F' ? 'F' : 'A'; assert(s.tickets[seat][land] > 0, 'No tickets left for that land');
    s.sub[seat] = land;
    if (!pending(s).length) afResolve(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    pending(s).forEach(i => { s.sub[i] = s.tickets[i].A > 0 ? 'A' : 'F'; }); afResolve(s, now); return true;
  },
  view(s, seat) { return { phase: s.phase, round: s.round, rounds: s.rounds, yieldA: s.yieldA, yieldF: s.yieldF, bread: s.bread, myTickets: seat >= 0 ? s.tickets[seat] : null, done: s.sub.map(x => x !== null), history: s.history, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function afRound(s, now) {
  if (s.round >= s.rounds) return end(s, ranking(s, s.bread, { label: 'bread' }));
  s.round++; openSub(s, 'choose', range(s.n), now);
}
function afResolve(s, now) {
  const A = range(s.n).filter(i => s.sub[i] === 'A'), F = range(s.n).filter(i => s.sub[i] === 'F');
  const eachA = A.length ? Math.floor(s.yieldA / A.length) : 0, eachF = F.length ? Math.floor(s.yieldF / F.length) : 0;
  A.forEach(i => { s.bread[i] += eachA; s.tickets[i].A--; }); F.forEach(i => { s.bread[i] += eachF; s.tickets[i].F--; });
  s.history.push({ round: s.round, A: A.length, F: F.length, eachA, eachF });
  log(s, `Round ${s.round}: ${A.length} went to Abundance (${eachA} each), ${F.length} to Famine (${eachF} each).`);
  afRound(s, now);
}

/* ================= Investment and Donation (S3 Ep8) ================= */
const investment = {
  id: 'investment-donation', name: 'Investment and Donation', ...GM(3, 8), min: 3, max: 8,
  options: [timerOpt(60)],
  active: s => s.phase === 'submit' ? pending(s) : [],
  setup({ n, names, options, now }) {
    const s = { n, names, timer: Number(options.timer) || 0, round: 0, rounds: 9, money: Array(n).fill(150), top: Array(n).fill(0), miser: Array(n).fill(0), history: [], over: false, result: '', log: ['Everyone has ₩150,000 for nine rounds. Amounts are never revealed — only the badges.'] };
    idRound(s, now); return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'submit' && s.sub[seat] === null, 'Already submitted');
    const inv = Math.floor(Number(a.invest) || 0), don = Math.floor(Number(a.donate) || 0);
    assert(inv >= 0 && don >= 0 && inv + don <= s.money[seat], `You have ₩${s.money[seat]},000 left`);
    s.sub[seat] = { inv, don };
    if (!pending(s).length) idResolve(s, now);
  },
  tick(s, now) { if (s.over || !s.deadline || now < s.deadline) return false; pending(s).forEach(i => { s.sub[i] = { inv: 0, don: 0 }; }); idResolve(s, now); return true; },
  view(s, seat) { return { phase: s.phase, round: s.round, rounds: s.rounds, myMoney: seat >= 0 ? s.money[seat] : null, money: s.over ? s.money : null, top: s.top, miser: s.miser, done: s.sub.map(x => x !== null), mySub: seat >= 0 ? s.sub[seat] : null, history: s.history, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function idRound(s, now) {
  if (s.round >= s.rounds) {
    const best = Math.max(...s.top), w = range(s.n).filter(i => s.top[i] === best);
    const worst = Math.max(...s.miser), l = range(s.n).filter(i => s.miser[i] === worst);
    return end(s, `${nm(s, w)} win${w.length > 1 ? '' : 's'} with ${best} Top Investor badge${best === 1 ? '' : 's'}. ${nm(s, l)} collected the most Miser badges (${worst}).`);
  }
  s.round++; openSub(s, 'submit', range(s.n), now);
}
function idResolve(s, now) {
  range(s.n).forEach(i => { s.money[i] -= s.sub[i].inv + s.sub[i].don; });
  const invs = range(s.n).map(i => s.sub[i].inv), cnt = {};
  invs.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const uniq = [...new Set(invs)].filter(x => cnt[x] === 1 && x > 0).sort((a, b) => b - a);
  const topSeat = uniq.length ? invs.indexOf(uniq[0]) : -1;
  if (topSeat >= 0) s.top[topSeat]++;
  const dons = range(s.n).filter(i => i !== topSeat).map(i => [i, s.sub[i].don]);
  const low = Math.min(...dons.map(d => d[1])), misers = dons.filter(d => d[1] === low).map(d => d[0]);
  misers.forEach(i => s.miser[i]++);
  s.history.push({ round: s.round, top: topSeat, misers });
  log(s, `Round ${s.round}: Top Investor — ${topSeat >= 0 ? s.names[topSeat] : 'nobody (every top amount was tied)'}; Miser — ${nm(s, misers)}.`);
  idRound(s, now);
}

/* ================= Kong's Dilemma (S1 Ep8) ================= */
const kong = {
  id: 'kongs-dilemma', name: "Kong's Dilemma", ...GM(1, 8), min: 4, max: 8,
  options: [{ key: 'beans', label: 'Beans each', default: 10, choices: [8, 10, 15].map(v => ({ value: v, label: String(v) })) }, timerOpt(45)],
  active: s => s.phase === 'jar' ? pending(s) : [],
  setup({ n, names, options, now }) {
    const order = shuffle(range(n)), team = Array(n);
    order.forEach((p, k) => team[p] = k % 2);
    const b = Number(options.beans) || 10;
    const s = { n, names, timer: Number(options.timer) || 0, team, beans: Array(n).fill(b), wins: [0, 0], round: 0, history: [], over: false, result: '', log: [] };
    log(s, `Red: ${nm(s, range(n).filter(i => team[i] === 0))}. White: ${nm(s, range(n).filter(i => team[i] === 1))}. First team to 3 round wins.`);
    kgRound(s, now); return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'jar' && s.sub[seat] === null, 'Already in the jar');
    const k = Math.floor(Number(a.beans)); assert(k >= 0 && k <= s.beans[seat], `You have ${s.beans[seat]} beans`);
    s.sub[seat] = k; if (!pending(s).length) kgResolve(s, now);
  },
  tick(s, now) { if (s.over || !s.deadline || now < s.deadline) return false; pending(s).forEach(i => { s.sub[i] = 0; }); kgResolve(s, now); return true; },
  view(s, seat) { return { phase: s.phase, team: s.team, round: s.round, wins: s.wins, myBeans: seat >= 0 ? s.beans[seat] : null, beans: s.over ? s.beans : null, done: s.sub.map(x => x !== null), history: s.history, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function kgRound(s, now) { s.round++; openSub(s, 'jar', range(s.n), now); }
function kgResolve(s, now) {
  const tot = [0, 1].map(t => range(s.n).filter(i => s.team[i] === t).reduce((x, i) => x + s.sub[i], 0));
  range(s.n).forEach(i => { s.beans[i] -= s.sub[i]; });
  const TN = ['Red', 'White'];
  if (tot[0] === tot[1]) { s.history.push({ round: s.round, w: null, loserTotal: tot[0] }); log(s, `Round ${s.round}: a tie at ${tot[0]} beans — nobody wins it.`); }
  else {
    const w = tot[0] > tot[1] ? 0 : 1; s.wins[w]++;
    s.history.push({ round: s.round, w, loserTotal: tot[1 - w] });
    log(s, `Round ${s.round}: ${TN[w]} wins. ${TN[1 - w]} put in ${tot[1 - w]} beans.`);
  }
  const done = s.wins.some(x => x >= 3) || s.round >= 9 || s.beans.every(b => b === 0);
  if (!done) return kgRound(s, now);
  const W = s.wins[0] === s.wins[1] ? null : s.wins[0] > s.wins[1] ? 0 : 1;
  if (W === null) return end(s, `The teams finish level ${s.wins[0]}–${s.wins[1]}.`);
  const wm = range(s.n).filter(i => s.team[i] === W), lm = range(s.n).filter(i => s.team[i] !== W);
  const best = Math.max(...wm.map(i => s.beans[i])), worst = Math.min(...lm.map(i => s.beans[i]));
  end(s, `${TN[W]} wins ${s.wins[W]}–${s.wins[1 - W]}! Big winner: ${nm(s, wm.filter(i => s.beans[i] === best))} (${best} beans left). ${nm(s, lm.filter(i => s.beans[i] === worst))} kept the fewest on the losing side.`);
}

/* ================= Garnet Thief (S4 Ep6) ================= */
const ROLES = ['mafia', 'cartel', 'police', 'beggar'];
const garnetThief = {
  id: 'garnet-thief', name: 'Garnet Thief', ...GM(4, 6), min: 4, max: 10,
  options: [timerOpt(30)],
  active: s => s.phase === 'commit' ? pending(s) : s.phase === 'claim' ? [s.order[s.ci]] : [],
  setup({ n, names, options, now }) {
    const s = { n, names, timer: Number(options.timer) || 0, round: 0, rounds: 8, garnets: Array(n).fill(2), history: [], over: false, result: '', log: ['Eight rounds, 4 garnets each. Commit a role in secret, then claim one out loud.'] };
    gtRound(s, now); return s;
  },
  action(s, seat, a, now) {
    const r = String(a.role || ''); assert(ROLES.includes(r), 'Pick a role');
    if (s.phase === 'commit') { assert(s.sub[seat] === null, 'Already committed'); s.sub[seat] = r; if (!pending(s).length) { s.phase = 'claim'; s.ci = 0; s.claims = Array(s.n).fill(null); s.deadline = dl(s, now); } return; }
    assert(s.phase === 'claim' && s.order[s.ci] === seat, 'Not your turn to claim');
    s.claims[seat] = r; s.ci++; s.deadline = dl(s, now);
    if (s.ci >= s.n) gtResolve(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'commit') { pending(s).forEach(i => { s.sub[i] = 'beggar'; }); s.phase = 'claim'; s.ci = 0; s.claims = Array(s.n).fill(null); s.deadline = dl(s, now); return true; }
    if (s.phase === 'claim') { const p = s.order[s.ci]; this.action(s, p, { role: s.sub[p] }, now); return true; }
    return false;
  },
  view(s, seat) { return { phase: s.phase, round: s.round, rounds: s.rounds, garnets: s.garnets, order: s.order, ci: s.ci, claims: s.claims, myRole: seat >= 0 && s.sub ? s.sub[seat] : null, done: (s.sub || []).map(x => x !== null), history: s.history, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) }; },
};
function gtRound(s, now) {
  if (s.round >= s.rounds) return end(s, ranking(s, s.garnets, { label: 'garnets' }));
  s.round++; s.order = range(s.n).map(i => (i + s.round - 1) % s.n); s.claims = Array(s.n).fill(null); openSub(s, 'commit', range(s.n), now);
}
function gtResolve(s, now) {
  const by = r => range(s.n).filter(i => s.claims[i] === r);
  const m = by('mafia'), c = by('cartel');
  let win = m.length > c.length ? 'mafia' : c.length > m.length ? 'cartel' : 'police';
  const takers = by(win);
  const each = takers.length ? Math.floor(4 / takers.length) : 0;
  takers.forEach(i => s.garnets[i] += each);
  const liars = range(s.n).filter(i => s.claims[i] !== s.sub[i] && s.claims[i] !== win);
  liars.forEach(i => s.garnets[i]--);
  s.history.push({ round: s.round, claims: [...s.claims], truth: [...s.sub], win, each, liars });
  log(s, `Round ${s.round}: Mafia ${m.length}, Cartel ${c.length} → ${win.toUpperCase()} ${takers.length ? `split the pot (${each} each)` : 'had no claimants'}.${liars.length ? ` Caught bluffing: ${nm(s, liars)} (−1).` : ''}`);
  gtRound(s, now);
}

/* ================= Fruit Stand (S3 Ep1) & Fish Shop (S4 Ep4) ================= */
const FRUITS = ['apple', 'grape', 'melon', 'tangerine', 'strawberry', 'watermelon'];
const FISH = ['hairtail', 'mackerel', 'squid'];
function stallGame(id, name, season, day, fish) {
  const GOODS = fish ? FISH : FRUITS;
  return {
    id, name, ...GM(season, day), min: 3, max: 13,
    options: [timerOpt(60)],
    active: s => s.phase === 'price' ? pending(s) : [],
    setup({ n, names, options, now }) {
      const s = { n, names, fish, goods: GOODS, timer: Number(options.timer) || 0, round: 0, rounds: 4, money: Array(n).fill(0), used: Array(n).fill(false), history: [], over: false, result: '', log: [] };
      if (fish) { s.tickets = Array(n).fill(6); log(s, 'Six sales tickets each for four rounds. Lowest price on a fish sells for everyone who offered it.'); }
      else {
        // deal selling rights so every fruit has sellers
        const pool = []; for (let k = 0; pool.length < 2 * n; k++) pool.push(k % 6);
        let rights; do { const p = shuffle([...pool]); rights = range(n).map(i => [p[2 * i], p[2 * i + 1]]); } while (rights.some(r => r[0] === r[1]));
        s.rights = rights; log(s, 'Each player holds selling rights to two fruits. The lowest price for a fruit takes the whole market.');
      }
      stRound(s, now); return s;
    },
    action(s, seat, a, now) {
      assert(s.phase === 'price' && s.sub[seat] === null, 'Already submitted');
      const prices = {}; let sells;
      let power = a.power && !s.used[seat] ? a.power : null;
      if (fish) {
        sells = [...new Set((a.sell || []).map(Number))].filter(k => k >= 0 && k < 3);
        assert(sells.length <= s.tickets[seat], `You have ${s.tickets[seat]} ticket${s.tickets[seat] === 1 ? '' : 's'} left`);
      } else {
        sells = [...s.rights[seat]];
        if (power && power.type === 'change') {
          const from = Number(power.from), to = Number(power.to);
          assert(sells.includes(from) && !sells.includes(to) && to >= 0 && to < 6, 'Change: swap one of your fruits for one you do not sell');
          s.rights[seat] = sells = sells.map(x => x === from ? to : x);
        }
      }
      if (power) assert(fish ? ['secret', 'check'].includes(power.type) : ['secret', 'change'].includes(power.type), 'Unknown power');
      if (power && power.type === 'secret') { const g = Number(power.good); assert(g >= 0 && g < GOODS.length, 'Choose what to hide'); power = { type: 'secret', good: g }; }
      for (const g of sells) { const p = Math.round(Number((a.prices || {})[g])); assert(p >= 1 && p <= 5, `Price each ${fish ? 'fish' : 'fruit'} from ₩1,000 to ₩5,000`); prices[g] = p; }
      s.sub[seat] = { sells, prices, power };
      if (power) s.used[seat] = true;
      if (!pending(s).length) stResolve(s, now);
    },
    tick(s, now) {
      if (s.over || !s.deadline || now < s.deadline) return false;
      pending(s).forEach(i => { const sells = fish ? [] : s.rights[i]; const prices = {}; sells.forEach(g => prices[g] = 5); s.sub[i] = { sells, prices, power: null }; });
      stResolve(s, now); return true;
    },
    view(s, seat) {
      const me = seat >= 0;
      return { phase: s.phase, goods: GOODS, fish, round: s.round, rounds: s.rounds, myRights: !fish && me ? s.rights[seat] : null, myTickets: fish && me ? s.tickets[seat] : null,
        myMoney: me ? s.money[seat] : null, checked: me && s.checked && s.checked[seat] !== undefined ? s.checked[seat] : null, money: s.over ? s.money : null,
        powerUsed: me ? s.used[seat] : true, done: s.sub.map(x => x !== null), history: s.history, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) };
    },
  };
}
function stRound(s, now) {
  if (s.round >= s.rounds) return end(s, ranking(s, s.money, { label: '', fmt: x => '₩' + x.toLocaleString('en-US') }).replace(' .', '.'));
  s.round++; openSub(s, 'price', range(s.n), now, 1.5);
}
function stResolve(s, now) {
  const hidden = new Set(range(s.n).map(i => s.sub[i].power).filter(p => p && p.type === 'secret').map(p => p.good));
  const row = { round: s.round, goods: [] };
  s.goods.forEach((g, k) => {
    const sellers = range(s.n).filter(i => s.sub[i].sells.includes(k));
    if (!sellers.length) { row.goods.push({ k, sellers: 0 }); return; }
    const low = Math.min(...sellers.map(i => s.sub[i].prices[k])), winners = sellers.filter(i => s.sub[i].prices[k] === low);
    const pot = low * 1000 * sellers.length, each = Math.floor(pot / winners.length);
    winners.forEach(i => s.money[i] += each);
    row.goods.push(hidden.has(k) ? { k, secret: true } : { k, sellers: sellers.length, price: low, winners, each });
  });
  if (s.fish) range(s.n).forEach(i => { s.tickets[i] -= s.sub[i].sells.length; });
  s.checked = {}; range(s.n).forEach(i => { if (s.sub[i].power && s.sub[i].power.type === 'check') s.checked[i] = s.money[i]; });
  s.history.push(row);
  log(s, `Round ${s.round}: ` + row.goods.map(g => g.secret ? `${s.goods[g.k]} — hidden` : !g.sellers ? `${s.goods[g.k]} — no sellers` : `${s.goods[g.k]} ₩${g.price},000 × ${g.sellers} → ${nm(s, g.winners)}`).join('; ') + '.');
  stRound(s, now);
}
const fruitStand = stallGame('fruit-stand', 'Fruit Stand', 3, 1, false);
const fishShop = stallGame('fish-shop', 'Fish Shop', 4, 4, true);

/* ================= King Game (S2 Ep3) ================= */
const kingGame = {
  id: 'king-game', name: 'King Game', ...GM(2, 3), min: 6, max: 11,
  options: [timerOpt(45)],
  active: s => s.phase === 'gesture' || s.phase === 'rebel' ? pending(s) : s.phase === 'assign' ? [s.king] : [],
  setup({ n, names, options, now }) {
    const s = { n, names, timer: Number(options.timer) || 0, kings: shuffle(range(n)), round: 0, pts: Array(n).fill(0), garnets: Array(n).fill(5), rebelUsed: Array(n).fill(false), rebelCost: 2, history: [], over: false, result: '', log: ['Every player is king once. Show the minority gesture in your zone to score.'] };
    kgNext(s, now); return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'gesture') {
      assert(s.who.includes(seat) && s.sub[seat] === null, 'Already chosen');
      s.sub[seat] = a.g === 'index' ? 'index' : 'thumb';
      if (!pending(s).length) { s.gest = s.sub; s.phase = 'assign'; s.deadline = dl(s, now); }
      return;
    }
    if (s.phase === 'assign') {
      assert(seat === s.king, 'The king assigns the zones');
      const B = new Set((a.zoneB || []).map(Number)), subjects = range(s.n).filter(i => i !== s.king);
      const zone = {}; subjects.forEach(i => zone[i] = B.has(i) ? 'B' : 'A');
      const nA = subjects.filter(i => zone[i] === 'A').length;
      assert(nA >= 2 && subjects.length - nA >= 2, 'Each zone needs at least 2 people');
      s.zone = zone; openSub(s, 'rebel', subjects, now); return;
    }
    if (s.phase === 'rebel') {
      assert(s.who.includes(seat) && s.sub[seat] === null, 'Already decided');
      if (a.rebel) { assert(!s.rebelUsed[seat], 'You already rebelled'); assert(s.garnets[seat] >= s.rebelCost, `Rebellion costs ${s.rebelCost} garnets`); }
      s.sub[seat] = a.rebel ? 'rebel' : 'stay';
      if (a.rebel) { s.garnets[seat] -= s.rebelCost; s.rebelUsed[seat] = true; s.rebelCost++; }
      if (!pending(s).length) kgScore(s, now);
      return;
    }
    throw new Error('Not now');
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'gesture') { pending(s).forEach(i => { s.sub[i] = pick(['thumb', 'index']); }); s.gest = s.sub; s.phase = 'assign'; s.deadline = dl(s, now); return true; }
    if (s.phase === 'assign') { const sub = shuffle(range(s.n).filter(i => i !== s.king)); this.action(s, s.king, { zoneB: sub.slice(0, Math.floor(sub.length / 2)) }, now); return true; }
    if (s.phase === 'rebel') { pending(s).forEach(i => { s.sub[i] = 'stay'; }); kgScore(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return { phase: s.phase, round: s.round, king: s.king, pts: s.pts, garnets: s.garnets, rebelUsed: s.rebelUsed, rebelCost: s.rebelCost, zone: s.phase === 'rebel' ? s.zone : null,
      myGesture: s.phase !== 'gesture' && s.gest && seat >= 0 ? s.gest[seat] : s.sub && seat >= 0 ? s.sub[seat] : null, done: (s.sub || []).map(x => x !== null), history: s.history, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) };
  },
};
function kgNext(s, now) {
  if (s.round >= s.n) return end(s, ranking(s, s.pts));
  s.king = s.kings[s.round]; s.round++; s.zone = null; s.gest = null;
  openSub(s, 'gesture', range(s.n).filter(i => i !== s.king), now);
  log(s, `Round ${s.round}: ${s.names[s.king]} is king.`);
}
function kgScore(s, now) {
  const zone = { ...s.zone }; const reb = range(s.n).filter(i => s.sub[i] === 'rebel');
  reb.forEach(i => zone[i] = zone[i] === 'A' ? 'B' : 'A');
  const res = {};
  ['A', 'B'].forEach(z => {
    const ppl = Object.keys(zone).map(Number).filter(i => zone[i] === z);
    const th = ppl.filter(i => s.gest[i] === 'thumb'), ix = ppl.filter(i => s.gest[i] === 'index');
    const minority = th.length === ix.length || !th.length || !ix.length ? [] : th.length < ix.length ? th : ix;
    minority.forEach(i => s.pts[i]++);
    res[z] = { ppl, thumbs: th.length, index: ix.length, scorers: minority };
  });
  s.history.push({ round: s.round, king: s.king, res, rebels: reb, gest: { ...s.gest } });
  log(s, `Zone A: ${res.A.thumbs} 👍 / ${res.A.index} ☝ · Zone B: ${res.B.thumbs} 👍 / ${res.B.index} ☝.${reb.length ? ` Rebels: ${nm(s, reb)}.` : ''} Scoring: ${nm(s, [...res.A.scorers, ...res.B.scorers]) || 'nobody'}.`);
  kgNext(s, now);
}

/* ================= Catch the Burglar (S1 Ep6) ================= */
const burglar = {
  id: 'catch-the-burglar', name: 'Catch the Burglar', ...GM(1, 6), min: 5, max: 8,
  options: [timerOpt(60)],
  active: s => s.phase === 'vote' ? pending(s) : [],
  setup({ n, names, options, now }) {
    const order = shuffle(range(n)), big = Math.ceil(n * 5 / 8);
    const village = Array(n); order.forEach((p, k) => village[p] = k < big ? 'big' : 'small');
    const thief = pick(range(n));
    const s = { n, names, timer: Number(options.timer) || 0, village, thief, gold: range(n).map(i => i === thief ? 0 : 10), round: 0, rounds: 10, history: [], over: false, result: '', log: ['A burglar hides among you. Each day both villages banish one resident to the other village.'] };
    cbRound(s, now); return s;
  },
  action(s, seat, a, now) {
    assert(s.phase === 'vote' && s.who.includes(seat) && s.sub[seat] === null, 'You cannot vote now');
    const t = Number(a.target); assert(t !== seat && s.village[t] === s.village[seat], 'Vote for someone in your own village');
    s.sub[seat] = t; if (!pending(s).length) cbResolve(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    pending(s).forEach(i => { s.sub[i] = pick(range(s.n).filter(j => j !== i && s.village[j] === s.village[i])); });
    cbResolve(s, now); return true;
  },
  view(s, seat) {
    return { phase: s.phase, round: s.round, rounds: s.rounds, village: s.village, amThief: seat >= 0 && seat === s.thief, myGold: seat >= 0 ? s.gold[seat] : null, thief: s.over ? s.thief : null, gold: s.over ? s.gold : null,
      done: s.sub.map(x => x !== null), myVote: seat >= 0 ? s.sub[seat] : null, history: s.history, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) };
  },
};
function cbRound(s, now) {
  if (s.round >= s.rounds) {
    const lose = s.village[s.thief];
    range(s.n).forEach(i => { if (i !== s.thief && s.village[i] === lose) s.gold[i] = 0; });
    log(s, `The burglar was ${s.names[s.thief]}, hiding in the ${lose} village — its residents lose all their gold.`);
    return end(s, ranking(s, s.gold, { label: 'gold' }));
  }
  s.round++;
  const voters = range(s.n).filter(i => range(s.n).some(j => j !== i && s.village[j] === s.village[i]));
  openSub(s, 'vote', voters, now);
}
function cbResolve(s, now) {
  const out = [];
  ['big', 'small'].forEach(vg => {
    const vs = range(s.n).filter(i => s.village[i] === vg && s.sub[i] !== null);
    if (!vs.length) return;
    const tally = {}; vs.forEach(i => tally[s.sub[i]] = (tally[s.sub[i]] || 0) + 1);
    const top = Math.max(...Object.values(tally)), cands = Object.keys(tally).filter(k => tally[k] === top).map(Number);
    out.push({ from: vg, who: pick(cands), votes: top });
  });
  out.forEach(o => { s.village[o.who] = o.from === 'big' ? 'small' : 'big'; });
  // night
  const tv = s.village[s.thief], victims = range(s.n).filter(i => i !== s.thief && s.village[i] === tv && s.gold[i] > 0);
  victims.forEach(i => s.gold[i]--);
  const gain = Math.min(victims.length, tv === 'big' ? 3 : 1); s.gold[s.thief] += gain;
  s.history.push({ round: s.round, moves: out.map(o => ({ who: o.who, to: s.village[o.who] })) });
  log(s, `Day ${s.round}: ` + (out.map(o => `${s.names[o.who]} banished to the ${s.village[o.who]} village`).join(', ') || 'nobody banished') + '. Night falls…');
  cbRound(s, now);
}

/* ================= Horror Race (S4 Ep2) ================= */
const MONSTERS = ['vampire', 'jiangshi', 'gumiho', 'mummy', 'zombie'];
const horror = {
  id: 'horror-race', name: 'Horror Race', ...GM(4, 2), min: 3, max: 12,
  options: [timerOpt(45)],
  active: s => s.phase === 'support' ? pending(s) : s.phase === 'place' ? [s.order[s.oi]] : [],
  setup({ n, names, options, now }) {
    const s = { n, names, timer: Number(options.timer) || 0, pos: Array(5).fill(0), round: 0, garnets: Array(n).fill(0), history: [], finish: [], over: false, result: '', log: ['Secretly back two monsters. Your other three coins go in the box.'] };
    openSub(s, 'support', range(s.n), now); return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'support') {
      assert(s.sub[seat] === null, 'Already chosen');
      const p = [...new Set((a.pick || []).map(Number))]; assert(p.length === 2 && p.every(x => x >= 0 && x < 5), 'Back exactly two monsters');
      s.sub[seat] = p;
      if (!pending(s).length) { s.support = s.sub; s.box = []; range(s.n).forEach(i => range(5).forEach(m => { if (!s.support[i].includes(m)) s.box.push(m); })); hrRound(s, now); }
      return;
    }
    assert(s.phase === 'place' && s.order[s.oi] === seat, 'Not your turn');
    const z = (a.zones || []).map(Number); assert(z.length === s.hand.length && z.every(x => [1, 2, 4].includes(x)), 'Put each coin in zone 1, 2 or 4');
    s.hand.forEach((m, k) => s.zones[z[k]].push(m));
    s.placed.push({ seat, coins: s.hand.map((m, k) => ({ m, z: z[k] })) });
    s.oi++; hrDraw(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'support') { pending(s).forEach(i => { s.sub[i] = shuffle(range(5)).slice(0, 2); }); horror.action(s, -1, {}, now); return true; }
    if (s.phase === 'place') { this.action(s, s.order[s.oi], { zones: s.hand.map(() => pick([1, 2, 4])) }, now); return true; }
    return false;
  },
  view(s, seat) {
    return { phase: s.phase, round: s.round, pos: s.pos, monsters: MONSTERS, order: s.order, oi: s.oi, hand: s.phase === 'place' && s.order[s.oi] === seat ? s.hand : null, handSize: s.hand ? s.hand.length : 0,
      zones: s.zones, mySupport: seat >= 0 && s.support ? s.support[seat] : seat >= 0 && s.sub ? s.sub[seat] : null, support: s.over ? s.support : null, garnets: s.over ? s.garnets : null,
      done: (s.sub || []).map(x => x !== null), history: s.history, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) };
  },
};
// patch: support action is completed by tick with seat -1 — handle that path
horror.action = (orig => (s, seat, a, now) => {
  if (s.phase === 'support' && seat === -1) { s.support = s.sub; s.box = []; range(s.n).forEach(i => range(5).forEach(m => { if (!s.support[i].includes(m)) s.box.push(m); })); return hrRound(s, now); }
  return orig(s, seat, a, now);
})(horror.action);
function hrRound(s, now) {
  s.round++; s.order = shuffle(range(s.n)); s.oi = 0; s.zones = { 1: [], 2: [], 4: [] }; s.placed = []; s.bag = shuffle([...s.box]); s.phase = 'place';
  hrDraw(s, now);
}
function hrDraw(s, now) {
  if (s.oi >= s.n || !s.bag.length) return hrResolve(s, now);
  s.hand = s.bag.splice(0, 3); s.deadline = dl(s, now);
}
function hrResolve(s, now) {
  const moves = [];
  [1, 2, 4].forEach(z => {
    const cnt = Array(5).fill(0); s.zones[z].forEach(m => cnt[m]++);
    const top = Math.max(...cnt), lead = range(5).filter(m => cnt[m] === top);
    if (top > 0 && lead.length === 1) { const m = lead[0]; if (s.pos[m] < 12) { s.pos[m] = Math.min(12, s.pos[m] + z); moves.push({ z, m }); if (s.pos[m] >= 12 && !s.finish.includes(m)) s.finish.push(m); } }
    else moves.push({ z, m: null });
  });
  s.history.push({ round: s.round, moves, zones: s.zones });
  log(s, `Race ${s.round}: ` + moves.map(x => `zone ${x.z} → ${x.m === null ? 'tie, nobody moves' : MONSTERS[x.m] + ' +' + x.z}`).join(' · ') + '.');
  if (s.finish.length || s.round >= 15) {
    const rank = [...s.finish, ...range(5).filter(m => !s.finish.includes(m)).sort((a, b) => s.pos[b] - s.pos[a])];
    const pay = {}; [3, 2, 1].forEach((g, k) => { if (rank[k] !== undefined) pay[rank[k]] = g; });
    range(s.n).forEach(i => { s.garnets[i] = s.support[i].reduce((t, m) => t + (pay[m] || 0), 0); });
    log(s, `Finish: ${rank.slice(0, 3).map((m, k) => `${k + 1}. ${MONSTERS[m]}`).join(', ')}.`);
    return end(s, ranking(s, s.garnets, { label: 'garnets' }));
  }
  hrRound(s, now);
}

/* ================= Big Deal (S2 Ep10) ================= */
const COLORS5 = ['red', 'blue', 'green', 'yellow', 'purple'];
const bigDeal = {
  id: 'big-deal', name: 'Big Deal', ...GM(2, 10), min: 4, max: 8,
  options: [{ key: 'rounds', label: 'Rounds (everyone is master once per round)', default: 2, choices: [1, 2, 3].map(v => ({ value: v, label: String(v) })) }, timerOpt(60)],
  active: s => s.phase === 'propose' ? [s.master] : s.phase === 'vote' ? pending(s) : [],
  setup({ n, names, options, now }) {
    const s = { n, names, timer: Number(options.timer) || 0, rounds: Number(options.rounds) || 2, colors: range(n).map(() => shuffle(range(5)).slice(0, 2)), pts: Array(n).fill(0), turn: 0, order: shuffle(range(n)), history: [], over: false, result: '', log: ['Everyone holds two secret colours. The master proposes how to split each deal — every eligible player must agree.'] };
    bdNext(s, now); return s;
  },
  action(s, seat, a, now) {
    if (s.phase === 'propose') {
      assert(seat === s.master, 'The master proposes');
      if (a.type === 'cancel') return bdSettle(s, false, now);
      const sp = {}; let tot = 0;
      s.elig.forEach(i => { const v = Math.max(0, Math.floor(Number((a.split || {})[i]) || 0)); sp[i] = v; tot += v; });
      assert(tot === s.pool, `The split must add up to ${s.pool}`);
      s.split = sp; s.tries++;
      const voters = s.elig.filter(i => i !== s.master);
      if (!voters.length) return bdSettle(s, true, now);
      openSub(s, 'vote', voters, now); return;
    }
    assert(s.phase === 'vote' && s.who.includes(seat) && s.sub[seat] === null, 'You do not vote on this deal');
    s.sub[seat] = a.yes ? 'yes' : 'no';
    if (!pending(s).length) bdVotes(s, now);
  },
  tick(s, now) {
    if (s.over || !s.deadline || now < s.deadline) return false;
    if (s.phase === 'propose') { bdSettle(s, false, now); return true; }
    if (s.phase === 'vote') { pending(s).forEach(i => { s.sub[i] = 'no'; }); bdVotes(s, now); return true; }
    return false;
  },
  view(s, seat) {
    return { phase: s.phase, master: s.master, req: s.req, pool: s.pool, elig: s.elig, split: s.split, tries: s.tries, colorNames: COLORS5, myColors: seat >= 0 ? s.colors[seat] : null, colors: s.over ? s.colors : null,
      pts: s.pts, turn: s.turn, total: s.n * s.rounds, done: (s.sub || []).map(x => x !== null), history: s.history, deadline: s.deadline, over: s.over, result: s.result, log: s.log.slice(-30) };
  },
};
function bdNext(s, now) {
  if (s.turn >= s.n * s.rounds) return end(s, ranking(s, s.pts));
  s.master = s.order[s.turn % s.n]; s.turn++;
  const k = rint(3, 5); s.req = shuffle(range(5)).slice(0, k).sort();
  s.pool = 10 * k; s.elig = range(s.n).filter(i => i === s.master || s.colors[i].some(c => s.req.includes(c)));
  s.split = null; s.tries = 0; s.sub = Array(s.n).fill(null); s.who = []; s.phase = 'propose'; s.deadline = dl(s, now);
  log(s, `Deal ${s.turn}: ${s.names[s.master]} is master. Required colours: ${s.req.map(c => COLORS5[c]).join(', ')} — pool ${s.pool}. Eligible: ${nm(s, s.elig)}.`);
}
function bdVotes(s, now) {
  if (s.who.every(i => s.sub[i] === 'yes')) return bdSettle(s, true, now);
  log(s, `Rejected by ${nm(s, s.who.filter(i => s.sub[i] === 'no'))}.`);
  if (s.tries >= 2) return bdSettle(s, false, now);
  s.phase = 'propose'; s.deadline = dl(s, now);
}
function bdSettle(s, ok, now) {
  if (ok) { Object.entries(s.split).forEach(([i, v]) => s.pts[i] += v); log(s, 'Deal accepted: ' + Object.entries(s.split).map(([i, v]) => `${s.names[i]} +${v}`).join(', ') + '.'); }
  else { s.pts[s.master] += 10; log(s, `No deal — ${s.names[s.master]} cancels and keeps the base 10.`); }
  s.history.push({ turn: s.turn, master: s.master, pool: s.pool, ok, split: ok ? s.split : null });
  bdNext(s, now);
}

module.exports = [minusAuction, abundance, investment, kong, garnetThief, fruitStand, fishShop, kingGame, burglar, horror, bigDeal];
module.exports._x = { minusScore, MONSTERS };
