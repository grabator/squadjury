// FPL Wrapped: računanje sezone jednog tima. Čiste funkcije, bez DOM-a i bez mreže.
// season = public/wrapped/data/season.json, a podaci tima dolaze iz /api/entry/:id, history, transfers i picks.

const sum = (a) => a.reduce((x, y) => x + y, 0);
const by = (f) => (a, b) => f(b) - f(a);

// kola koja je tim odigrao, a završena su i nalaze se u season.json
export const playedGws = (season, history) => history.current.map((c) => c.event).filter((g) => season.gws.includes(g)).sort((a, b) => a - b);

// automatske izmjene na netaknutom timu: ko nije igrao izlazi, ulazi prvi sa klupe koji je igrao i smije ući
const MIN = { 1: 1, 2: 3, 3: 2, 4: 1 };
export function autoSubs(xi, bench, pos, mins) {
  const on = xi.slice(), left = bench.slice();
  for (const out of xi) {
    if (mins(out) > 0) continue;
    for (const b of left) {
      if (!(mins(b) > 0) || (pos(out) === 1) !== (pos(b) === 1)) continue;
      const next = on.map((i) => (i === out ? b : i));
      if (Object.keys(MIN).some((p) => next.filter((i) => pos(i) === +p).length < MIN[p])) continue;
      on[on.indexOf(out)] = b; left.splice(left.indexOf(b), 1); break;
    }
  }
  return on;
}

export function topPercent(rank, total) {
  const x = rank / total * 100;
  return x < 1 ? Math.max(0.1, Math.ceil(x * 10 - 1e-9) / 10) : Math.min(100, Math.ceil(x - 1e-9));
}

// tip menadžera: svaka osobina se poredi sa prosjekom stvarnih timova (NORM = [prosjek, odstupanje]), najviši zbir pobjeđuje.
// need je uslov da tip uopšte dolazi u obzir. mid, sd i plus poravnavaju tipove da nijedan ne preovlada
// (podešeno na 81 stvarnom timu, kola 1 do 16: svaki od 12 tipova dobije 5 do 8 timova)
export const NORM = { caps: [0.977, 0.578], early: [1.62, 1.275], jump: [0.537, 0.506], own: [24.779, 5.929], lm: [0.778, 0.431], hits: [0.635, 1.51], bench: [8.547, 3.542], left: [1.78, 1.616], zeros: [0.112, 0.205], same: [0.094, 0.096], perf: [0.211, 0.081], over: [4.493, 9.68], keep: [0.832, 0.11], waste: [0.244, 0.16], trend: [1.806, 3.46] };
export const TYPES = {
  'The Gambler': { w: { caps: 1, early: 0.7, jump: 0.5 }, need: (t) => t.caps > NORM.caps[0] || t.early > NORM.early[0], mid: -0.011, sd: 1.857, plus: 0.09 },
  'The Sheep': { w: { own: 1.2, caps: -0.25 }, need: (t) => t.own > NORM.own[0], mid: 0.022, sd: 1.131, plus: 0.07 },
  'The Tinkerer': { w: { lm: 1.1, hits: 0.4 }, need: (t) => t.moves > 1, mid: -0.076, sd: 1.181, plus: 0.33 },
  'The Hoarder': { w: { bench: 1.2, left: 0.35 }, need: (t) => t.bench > NORM.bench[0], mid: 0.012, sd: 1.098, plus: -0.15 },
  'The Ghost': { w: { lm: -1.1, zeros: 0.7, same: 0.5, early: -0.3 }, need: (t) => t.moves < 0.6 && t.hits === 0, mid: -0.018, sd: 1.752, plus: -0.02 },
  'The Accountant': { w: { jump: -0.7, hits: -0.8, caps: -0.4, zeros: -0.4 }, need: (t) => t.moves > 0 && t.hits < 0.5 && t.jump < NORM.jump[0], mid: 0.108, sd: 0.804, plus: -0.34 },
  'The Hipster': { w: { own: -1.2, perf: -0.1 }, need: (t) => t.own < NORM.own[0], mid: -0.019, sd: 1.204, plus: -0.17 },
  'The Professor': { w: { perf: 0.9, over: 0.8, bench: -0.3 }, need: (t) => t.over > 0 && t.perf > 0, mid: -0.012, sd: 1.28, plus: 0.22 },
  'The Loyalist': { w: { keep: 1, caps: -0.7 }, need: (t) => t.keep > NORM.keep[0] && t.moves > 0, mid: 0.006, sd: 1.502, plus: -0.15 },
  'The Panic Buyer': { w: { hits: 1, waste: 0.6, lm: 0.2 }, need: (t) => t.hits > 0 && t.waste > 0, mid: -0.104, sd: 1.199, plus: 0.21 },
  'The Late Bloomer': { w: { trend: 1.2 }, need: (t) => t.trend > 0.3, mid: -0.072, sd: 1.084, plus: -0.56 },
  'The August Hero': { w: { trend: -1.2 }, need: (t) => t.trend < -0.3 && t.first === 1, mid: 0.072, sd: 1.084, plus: 0.45 }
};
export function typeScores(t) {
  const v = { ...t, lm: Math.log2(1 + t.moves) }, z = (k) => Math.max(-2, Math.min(2, (v[k] - NORM[k][0]) / NORM[k][1]));
  return Object.entries(TYPES).map(([type, d]) => ({ type, fits: d.need(t), score: (Object.entries(d.w).reduce((a, [k, w]) => a + w * z(k), 0) - d.mid) / d.sd + d.plus })).sort((a, b) => b.fits - a.fits || b.score - a.score);
}

export function compute(season, { entry, history, transfers = [], picks }) {
  const gws = playedGws(season, history).filter((g) => picks[g]?.picks?.length);
  if (!gws.length) return null;
  const at = Object.fromEntries(season.gws.map((g, i) => [g, i]));
  const NONE = { n: '?', w: '?', f: '', l: '?', t: '', p: 3, o: 0, s: [], m: [] };
  const pl = (id) => season.players[id] || NONE;
  const P = (id, g) => pl(id).s[at[g]] ?? 0, M = (id, g) => pl(id).m[at[g]] ?? 0;
  const cur = Object.fromEntries(history.current.map((c) => [c.event, c]));
  const net = (g) => cur[g].points - (cur[g].event_transfers_cost || 0);
  const last = gws.at(-1);
  // čipovi: kolo i ime, samo u odigranim kolima
  const chips = (history.chips || []).filter((c) => gws.includes(c.event)).map((c) => ({ chip: c.name, gw: c.event })).sort((a, b) => a.gw - b.gw);
  const chipAt = Object.fromEntries(chips.map((c) => [c.gw, c.chip]));

  // 1. ukupno i prosjek
  const total = cur[last].total_points;
  const average = sum(gws.map((g) => season.avg[at[g]]));

  // 2. rang i strelice
  const ranks = gws.filter((g) => cur[g].overall_rank > 0).map((g) => ({ gw: g, rank: cur[g].overall_rank }));
  const arrows = ranks.slice(1).map((r, i) => ({ gw: r.gw, dir: Math.sign(ranks[i].rank - r.rank) }));
  let run = 0, streak = 0;
  for (const a of arrows) { run = a.dir > 0 ? run + 1 : 0; streak = Math.max(streak, run); }
  const green = arrows.filter((a) => a.dir > 0).length, red = arrows.filter((a) => a.dir < 0).length;
  const rank = ranks.length ? ranks.at(-1).rank : null;

  // 3. najbolje i najgore kolo, sa postavom
  const line = (g) => {
    const xi = picks[g].picks.filter((p) => p.position <= 11).map((p) => ({ id: p.element, n: pl(p.element).n, t: pl(p.element).t, pos: pl(p.element).p, pts: P(p.element, g) * p.multiplier, base: P(p.element, g), cap: p.multiplier >= 3 ? 'TC' : p.multiplier === 2 ? 'C' : '' }));
    const capt = picks[g].picks.find((p) => p.is_captain);
    return { gw: g, points: net(g), hit: cur[g].event_transfers_cost || 0, avg: season.avg[at[g]], chip: chipAt[g] || null, rows: [1, 2, 3, 4].map((k) => xi.filter((p) => p.pos === k)).filter((r) => r.length), xi, captain: capt && { id: capt.element, n: pl(capt.element).n, base: P(capt.element, g), m: capt.multiplier } };
  };
  let bestGw = gws[0], worstGw = gws[0];
  for (const g of gws) { if (net(g) > net(bestGw)) bestGw = g; if (net(g) < net(worstGw)) worstGw = g; }

  // 4. kapiteni, redom po broju pa po prvom kolu
  const caps = new Map();
  for (const g of gws) for (const p of picks[g].picks) if (p.is_captain) { const c = caps.get(p.element) || { id: p.element, n: pl(p.element).n, count: 0, first: g }; c.count++; caps.set(p.element, c); }
  const captains = [...caps.values()].sort((a, b) => b.count - a.count || a.first - b.first);
  const armband = gws.flatMap((g) => picks[g].picks.filter((p) => p.is_captain).map((p) => ({ gw: g, id: p.element, n: pl(p.element).n })));

  // 5. pogođen kapiten
  const perfect = [];
  for (const g of gws) {
    const on = picks[g].picks.filter((p) => p.multiplier > 0), c = on.find((p) => p.multiplier >= 2);
    if (c && P(c.element, g) >= Math.max(...on.map((p) => P(p.element, g)))) perfect.push({ gw: g, id: c.element, n: pl(c.element).n });
  }

  // svako kolo: koliko je kapiten zaostao za najboljim u timu (0 je pogodak)
  const shots = gws.map((g) => {
    const on = picks[g].picks.filter((p) => p.multiplier > 0), c = on.find((p) => p.multiplier >= 2), own = c || picks[g].picks.find((p) => p.is_captain);
    const best = on.reduce((a, p) => (P(p.element, g) > P(a.element, g) ? p : a), c || on[0]), pts = c ? P(c.element, g) : 0;
    return { gw: g, n: own ? pl(own.element).n : '?', pts, best: pl(best.element).n, top: P(best.element, g), gap: P(best.element, g) - pts, hit: perfect.some((x) => x.gw === g) };
  });

  // 6. klupa
  const bench = sum(gws.map((g) => cur[g].points_on_bench || 0));
  const sat = gws.flatMap((g) => picks[g].picks.filter((p) => p.multiplier === 0).map((p) => ({ id: p.element, n: pl(p.element).n, t: pl(p.element).t, gw: g, pts: P(p.element, g) })));
  const benchTop = sat.filter((b) => b.pts > 0).sort((a, b) => b.pts - a.pts || a.gw - b.gw).slice(0, 5);
  const again = new Map(); for (const b of sat) { const x = again.get(b.id) || { n: b.n, count: 0, pts: 0 }; x.count++; x.pts += b.pts; again.set(b.id, x); }
  const benchTwice = [...again.values()].filter((x) => x.count > 1).sort(by((x) => x.pts))[0] || null;

  // 7. transferi: kolo transfera i naredna dva
  const moves = transfers.filter((t) => gws.includes(t.event)).map((t) => {
    const w = [t.event, t.event + 1, t.event + 2].filter((g) => g in at), side = (id) => ({ id, t: pl(id).t, s: w.map((g) => P(id, g)), n: pl(id).n, l: pl(id).l, w: pl(id).w, pts: sum(w.map((g) => P(id, g))) });
    const o = side(t.element_out), i = side(t.element_in);
    return { gw: t.event, out: o, in: i, diff: i.pts - o.pts, weeks: w.length, free: ['wildcard', 'freehit'].includes(chipAt[t.event]) };
  }).sort((a, b) => a.gw - b.gw);
  const paid = moves.filter((m) => !m.free);
  let bestMove = null, worstMove = null;
  for (const m of paid) { if (m.diff > 0 && (!bestMove || m.diff > bestMove.diff)) bestMove = m; if (m.diff < 0 && (!worstMove || m.diff < worstMove.diff)) worstMove = m; }
  const hits = sum(gws.map((g) => cur[g].event_transfers_cost || 0));

  // 8. netaknut tim iz prvog kola: vrati automatske izmjene tog kola, pa odigraj svako kolo istom ekipom
  const f = picks[gws[0]], order = f.picks.slice().sort((a, b) => a.position - b.position).map((p) => p.element);
  for (const s of (f.automatic_subs || []).slice().reverse()) { const a = order.indexOf(s.element_in), b = order.indexOf(s.element_out); if (a >= 0 && b >= 0) [order[a], order[b]] = [order[b], order[a]]; }
  const cap = f.picks.find((p) => p.is_captain)?.element, vice = f.picks.find((p) => p.is_vice_captain)?.element;
  const untouchedBy = gws.map((g) => {
    const on = autoSubs(order.slice(0, 11), order.slice(11), (i) => pl(i).p, (i) => M(i, g));
    const c = M(cap, g) > 0 ? cap : vice;
    return sum(on.map((i) => P(i, g))) + (on.includes(c) ? P(c, g) : 0);
  });
  const untouched = sum(untouchedBy);

  // 9. igrač sezone
  const tot = new Map();
  for (const g of gws) for (const p of picks[g].picks) {
    const x = tot.get(p.element) || { id: p.element, pts: 0, starts: 0, owned: 0, caps: 0, top: 0 }; tot.set(p.element, x);
    x.owned++; if (p.is_captain) x.caps++;
    if (p.multiplier > 0) { const v = P(p.element, g) * p.multiplier; x.pts += v; x.starts++; x.top = Math.max(x.top, v); }
  }
  const players = [...tot.values()].sort((a, b) => b.pts - a.pts || a.starts - b.starts || a.id - b.id).map((x) => ({ ...x, n: pl(x.id).n, w: pl(x.id).w, t: pl(x.id).t, p: pl(x.id).p, f: pl(x.id).f, l: pl(x.id).l }));

  // podaci za tip menadžera
  const xiOwn = gws.map((g) => { const xi = picks[g].picks.filter((p) => p.position <= 11); return sum(xi.map((p) => pl(p.element).o)) / xi.length; });
  const zeros = sum(gws.map((g) => picks[g].picks.filter((p) => p.position <= 11 && M(p.element, g) === 0).length));
  const jumps = ranks.slice(1).map((r, i) => Math.abs(Math.log2(r.rank / ranks[i].rank)));
  const same = gws.slice(1).filter((g, i) => { const a = new Set(picks[gws[i]].picks.filter((p) => p.position <= 11).map((p) => p.element)); return picks[g].picks.filter((p) => p.position <= 11).every((p) => a.has(p.element)); }).length;

  // koliko dugo ostaju: prosječan dio sezone koji je u timu provelo 11 najdužih
  const long = players.map((x) => x.owned).sort((a, b) => b - a).slice(0, 11);
  // smjer: rang na trećini sezone prema sadašnjem (plus je napredak)
  const third = ranks[Math.floor((ranks.length - 1) / 3)];

  const traits = {
    first: gws[0], perf: perfect.length / gws.length, over: (total - average) / gws.length, keep: sum(long) / long.length / gws.length,
    waste: paid.length ? paid.filter((m) => m.diff < 0).length / paid.length : 0, trend: ranks.length > 3 ? Math.log2(third.rank / rank) : 0,
    own: sum(xiOwn) / xiOwn.length, zeros: zeros / gws.length, jump: jumps.length ? sum(jumps) / jumps.length : 0,
    same: gws.length > 1 ? same / (gws.length - 1) : 0, moves: paid.length / gws.length, hits: hits / gws.length,
    caps: captains.length / Math.sqrt(gws.length), bench: bench / gws.length,
    early: sum(chips.filter((c) => c.gw < 20).map((c) => (20 - c.gw) / 19)), left: Math.max(0, 4 - chips.filter((c) => (last < 20 ? c.gw < 20 : c.gw >= 20)).length)
  };
  const scores = typeScores(traits);
  return {
    id: entry.id, team: entry.name, name: entry.player_first_name || entry.name,
    gws, first: gws[0], last, weeks: gws.length, total, average, diff: total - average,
    weekly: gws.map((g) => ({ gw: g, points: net(g), avg: season.avg[at[g]], dir: arrows.find((x) => x.gw === g)?.dir ?? 0 })),
    ranks, arrows, green, red, streak, rank, top: rank ? topPercent(rank, season.total) : null,
    best: line(bestGw), worst: line(worstGw), captains, armband, perfect, shots, bench, benchTop, benchTwice,
    moves: { all: moves.length, paid: paid.length, hits, best: bestMove, worst: worstMove },
    untouched, untouchedBy, untouchedCaptain: pl(cap).n, gain: total - untouched,
    star: players[0], runners: players.slice(1, 3), chips,
    owned: Object.fromEntries([...tot.values()].map((x) => [x.id, x.owned])), traits, scores, type: scores[0].type
  };
}
