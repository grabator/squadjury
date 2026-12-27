import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compute, autoSubs, topPercent, TYPES } from '../public/wrapped/stats.js';
import { LINES, write } from '../public/wrapped/copy.js';

// sačuvani odgovori API-ja za tim 15185, kola 1 do 16 (kolo 17 je u historiji, ali nije završeno i ne smije se računati)
const data = JSON.parse(readFileSync(new URL('./fixtures/wrapped-15185.json', import.meta.url)));
const s = compute(data.season, data);
const caps = Object.fromEntries(s.captains.map((c) => [c.n, c.count]));

test('wrapped: ukupno, prosjek i rang', () => {
  assert.deepEqual([s.total, s.average, s.rank, s.top, s.last], [992, 858, 748319, 7, 16]);
  assert.deepEqual(s.ranks.map((r) => r.rank), [344108, 44265, 12250, 383187, 274644, 1019654, 2485132, 1689670, 1571990, 2115643, 1751288, 1304283, 1163981, 1019398, 860006, 748319]);
});
test('wrapped: strelice', () => {
  assert.deepEqual([s.green, s.red, s.streak], [11, 4, 6]);
  assert.deepEqual(s.arrows.filter((a) => a.dir < 0).map((a) => a.gw), [4, 6, 7, 10]);
});
test('wrapped: najbolje i najgore kolo', () => {
  assert.deepEqual([s.best.gw, s.best.points, s.worst.gw, s.worst.points], [2, 118, 7, 39]);
  assert.equal(s.best.xi.reduce((a, p) => a + p.pts, 0), 118);
  assert.deepEqual(s.best.xi.find((p) => p.cap), { ...s.best.xi.find((p) => p.cap), n: 'Bruno', pts: 69, cap: 'TC' });
});
test('wrapped: kapiteni', () => {
  assert.deepEqual(caps, { Bruno: 4, Haaland: 4, Saka: 2, 'De Cuyper': 1, 'N.Jackson': 1, Barnes: 1, Palmer: 1, Elanga: 1, Evanilson: 1 });
  assert.deepEqual(s.perfect.map((p) => p.gw), [2, 14]);
});
test('wrapped: klupa', () => {
  assert.equal(s.bench, 118);
  assert.deepEqual(s.benchTop.map((b) => [b.n, b.pts, b.gw]), [['Haaland', 13, 16], ['Kinsky', 9, 8], ['Haaland', 9, 12], ['Isak', 8, 2], ['Barnes', 7, 11]]);
});
test('wrapped: transferi', () => {
  const m = (x) => [x.gw, x.out.n, x.out.pts, x.in.n, x.in.pts];
  assert.deepEqual(m(s.moves.best), [14, 'Rogers', 15, 'Bruno', 34]);
  assert.deepEqual(m(s.moves.worst), [11, 'Eze', 22, 'McGinn', 4]);
});
test('wrapped: netaknut tim', () => {
  assert.deepEqual(s.untouchedBy, [59, 98, 54, 43, 34, 59, 51, 48, 39, 49, 27, 19, 36, 83, 36, 73]);
  assert.deepEqual([s.untouched, s.gain], [808, 184]);
});
test('wrapped: igrač sezone i čipovi', () => {
  assert.deepEqual([s.star.n, s.star.pts, s.star.starts, s.star.caps, s.star.top], ['Bruno', 132, 7, 4, 69]);
  assert.deepEqual(s.runners.map((p) => [p.n, p.pts]), [['Barnes', 81], ['Haaland', 77]]);
  assert.deepEqual(s.chips.map((c) => [c.chip, c.gw]), [['bboost', 1], ['3xc', 2], ['freehit', 5], ['wildcard', 6]]);
});
test('wrapped: Top % i automatske izmjene', () => {
  assert.deepEqual([topPercent(1, 1e6), topPercent(3500, 1e6), topPercent(10000, 1e6), topPercent(10001, 1e6), topPercent(1e6, 1e6)], [0.1, 0.4, 1, 2, 100]);
  // 3-4-3, odbrambeni nije igrao: vezni sa klupe ne smije ući jer bi ostala dva odbrambena
  const pos = { 1: 1, 2: 2, 3: 2, 4: 2, 5: 3, 6: 3, 7: 3, 8: 3, 9: 4, 10: 4, 11: 4, 12: 1, 13: 3, 14: 2, 15: 2 };
  const xi = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], out = autoSubs(xi, [12, 13, 14, 15], (i) => pos[i], (i) => (i === 2 ? 0 : 90));
  assert.ok(out.includes(14) && !out.includes(13) && !out.includes(12));
  assert.ok(autoSubs(xi, [12, 13, 14, 15], (i) => pos[i], (i) => (i === 1 ? 0 : 90)).includes(12));
});
test('wrapped: bez završenog kola nema priče', () => {
  assert.equal(compute(data.season, { ...data, history: { current: [{ event: 17, points: 1, total_points: 1 }], chips: [] } }), null);
});

test('wrapped: tip i tekstovi za 15185', async () => {
  const { linesFor } = await import('../public/wrapped/copy.js');
  assert.equal(s.type, 'The Gambler');
  const c = write(s);
  assert.match(c.best.p, /Bruno got 69, the other ten got 49/);
  assert.match(c.worst.p, /Haaland scored 13\. You gave the armband to Saka, who scored 3/);
  assert.match(c.moves.p, /Eze Come Eze Go sold Eze/);
  assert.match(c.bench.p, /benched Haaland twice and he got 22/);
  assert.match(c.type.p2, /Nine captains, no chips left and a 2\.5 million place nosedive/);
  assert.deepEqual(c.star.h2, ['Bruno', 'Fernandes']);
  assert.deepEqual(write(s), c); // isti tim, isti tekst
  // fora o Ezeu vrijedi samo za ovaj tim
  assert.ok(!linesFor('moves', { ...s, id: 1 }).some((t) => /Eze Come/.test(t)));
  for (const [k, rows] of Object.entries(LINES)) { assert.ok(rows.length >= 4, k); for (const r of rows) assert.ok(!/[\u2014\u{1F300}-\u{1FAFF}]/u.test(String(r[2])), k); }
});

test('kapiteni po kolima: jedan za svako kolo, zbir kao u spisku, zaostatak 0 je pogodak', () => {
  assert.equal(s.armband.length, s.weeks);
  for (const c of s.captains) assert.equal(s.armband.filter((a) => a.id === c.id).length, c.count);
  assert.equal(s.shots.length, s.weeks);
  assert.deepEqual(s.shots.filter((x) => x.hit).map((x) => x.gw), s.perfect.map((x) => x.gw));
  assert.ok(s.shots.every((x) => x.gap >= 0 && x.hit === (x.gap === 0)));
});

test('tip menadžera: 12 tipova, svaki ima svoje fore, a pobjednik ispunjava svoj uslov', () => {
  assert.equal(Object.keys(TYPES).length, 12);
  for (const t of Object.keys(TYPES)) assert.ok(LINES[t]?.length >= 5, t);
  assert.deepEqual(Object.keys(TYPES).sort(), s.scores.map((x) => x.type).sort());
  assert.ok(s.scores[0].fits && TYPES[s.type].need(s.traits));
  for (const t of Object.keys(TYPES)) { const w = write({ ...s, type: t }).type; assert.ok(w.p2 && !/undefined|NaN/.test(w.p2), t); }
});
