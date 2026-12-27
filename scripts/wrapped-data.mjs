// FPL Wrapped: snima public/wrapped/data/season.json sa svim završenim kolima.
// Pokretanje poslije svakog kola: npm run wrapped:data
// Prvo ide direktno na FPL, a ako FPL odbije, iste podatke uzima preko sajta (ili adrese iz WRAPPED_API).
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const OUT = new URL('../public/wrapped/data/season.json', import.meta.url);
const FPL = { name: 'FPL', base: 'https://fantasy.premierleague.com/api', boot: '/bootstrap-static/', live: (g) => `/event/${g}/live/`, entry: '/entry/1/' };
const SITE = { name: 'sajt', base: (process.env.WRAPPED_API || 'https://squadjury.com').replace(/\/$/, '') + '/api', boot: '/bootstrap', live: (g) => `/live/${g}`, entry: '/entry/1' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(src, path) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(src.base + path, { headers: { accept: 'application/json', 'user-agent': 'FPL-Manager/0.1' }, signal: AbortSignal.timeout(30000) });
      if (!r.ok) throw new Error(`${r.status} ${path}`);
      return await r.json();
    } catch (e) { if (i === 2) throw e; await sleep(1000 * 2 ** i); }
  }
}

// kako se igrač zove na ekranu, kad web_name nije ono što svi kažu
const NICK = { 'B.Fernandes': 'Bruno' };

export function season(boot, lives, total) {
  const gws = lives.map((l) => l.gw);
  const pts = new Map(), min = new Map();
  lives.forEach((l, i) => l.data.elements.forEach((e) => {
    if (!pts.has(e.id)) { pts.set(e.id, gws.map(() => 0)); min.set(e.id, gws.map(() => 0)); }
    pts.get(e.id)[i] = e.stats.total_points; min.get(e.id)[i] = e.stats.minutes;
  }));
  const club = Object.fromEntries(boot.teams.map((t) => [t.id, t.short_name]));
  const players = {};
  for (const e of [...boot.elements].sort((a, b) => a.id - b.id)) players[e.id] = {
    n: NICK[e.web_name] || e.web_name, w: e.web_name, f: e.first_name, l: e.second_name, t: club[e.team], p: e.element_type,
    o: +e.selected_by_percent || 0, s: pts.get(e.id) || gws.map(() => 0), m: min.get(e.id) || gws.map(() => 0)
  };
  return { gws, avg: gws.map((g) => boot.events.find((e) => e.id === g).average_entry_score), total, players };
}

async function build(src) {
  const boot = await get(src, src.boot);
  const done = boot.events.filter((e) => e.finished && e.data_checked !== false).map((e) => e.id);
  if (!done.length) throw new Error('nijedno kolo nije završeno');
  const lives = [];
  for (const gw of done) lives.push({ gw, data: await get(src, src.live(gw)) });
  // ukupan broj menadžera: iz bootstrapa, a preko sajta iz ukupne lige
  const total = boot.total_players || (await get(src, src.entry)).leagues.classic.find((l) => l.short_name === 'overall')?.rank_count;
  if (!total) throw new Error('nema ukupnog broja menadžera');
  return season(boot, lives, total);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let s;
  for (const src of process.env.WRAPPED_API ? [SITE] : [FPL, SITE]) {
    try { s = await build(src); console.log('Izvor: ' + src.name); break; } catch (e) { console.log(`${src.name} ne radi: ${e.message}`); }
  }
  if (!s) { console.error('Podaci nisu preuzeti, stari season.json je ostao.'); process.exit(1); }
  const old = await readFile(OUT, 'utf8').then(JSON.parse).catch(() => null);
  if (old && old.gws.length > s.gws.length) { console.error('Novi podaci imaju manje kola od starih, ništa nije promijenjeno.'); process.exit(1); }
  await mkdir(new URL('.', OUT), { recursive: true });
  const text = JSON.stringify(s);
  await writeFile(OUT, text);
  console.log(`season.json: kola ${s.gws[0]} do ${s.gws.at(-1)}, ${Object.keys(s.players).length} igrača, ${s.total} menadžera, ${Math.round(text.length / 1024)} KB`);
}
