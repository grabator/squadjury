// FPL Wrapped: početni ekran, svlačionica. Kamera polako kruži od mjesta do mjesta i na svakom dresu je upitnik.
// Kad se upiše ID, kamera uspori i stane na dresu tog menadžera, svjetlo se upali, a cifre se okrenu na leđima.
const TAU = Math.PI * 2, W = 76, TOP = -64, BOT = 114; // širina jednog mjesta i visina crteža (prostor ekrana je širok 100)
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, x) => a + (b - a) * x;
const GR = '#00e68a', PU = '#2c073a';

/* ---------- crtanje predmeta: g je platno, sve je u jedinicama ekrana ---------- */
const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(Array.isArray(c) ? c[0] : i / (s.length - 1), Array.isArray(c) ? c[1] : c)); return q; };
const rad = (g, x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
const box = (g, x, y, w, h, r, f) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } };
const put = (g, x, y, s, r, f) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, Math.abs(s)); f(); g.restore(); };
const shade = (g, x, y, rx, ry, a) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); g.fillStyle = rad(g, 0, 0, rx, `rgba(6,0,12,${a})`, 'rgba(6,0,12,0)'); g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); };
const GOLD = ['#6b4308', '#d9992a', '#fff0b0', '#f2c14e', '#a86d14', '#ffdf86', '#7a4d0a'], SILVER = ['#4a5060', '#a9b2c2', '#ffffff', '#ccd4e0', '#717b8e', '#eef2f8', '#565e6e'];

/* kopačka, prsti desno; dno krampona je na y = 0, dužina oko 100 */
const BOOT = new Path2D('M9 -13C5 -22 3 -36 7 -50C8 -56 13 -57 17 -54C23 -49 30 -49 36 -55C40 -58 45 -55 47 -51C54 -39 66 -33 79 -29C90 -26 98 -21 98 -14C98 -9 93 -8 86 -8C70 -8 52 -11 38 -11C28 -11 18 -9 9 -13Z');
function boot(g, a, b, sole, metal) {
  // kramponi
  for (const [x, w, h] of [[15, 7, 8], [27, 6, 7], [55, 6, 8], [66, 6, 8.5], [77, 6, 8], [87, 5, 7]]) { g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, '#00000090', metal || sole, '#ffffffb0', metal || sole); g.beginPath(); g.moveTo(x - w / 2 - 1, -9.5); g.lineTo(x + w / 2 + 1, -9.5); g.lineTo(x + w / 2 - 1.2, -9.5 + h); g.quadraticCurveTo(x, -8 + h, x - w / 2 + 1.2, -9.5 + h); g.fill(); }
  // unutrašnjost
  g.fillStyle = '#0b0210'; g.beginPath(); g.ellipse(26, -52, 16, 5, 0, 0, TAU); g.fill();
  g.fillStyle = lin(g, 0, -56, 0, -8, a, a, b); g.fill(BOOT);
  g.save(); g.clip(BOOT);
  // tkanje, peta, linije i prsti
  g.strokeStyle = 'rgba(255,255,255,.10)'; g.lineWidth = 0.8; for (let i = -6; i < 26; i++) { g.beginPath(); g.moveTo(i * 5, -60); g.quadraticCurveTo(i * 5 + 16, -30, i * 5 + 8, -4); g.stroke(); }
  g.fillStyle = b; g.beginPath(); g.moveTo(0, -60); g.quadraticCurveTo(18, -46, 17, -26); g.quadraticCurveTo(17, -14, 26, -6); g.lineTo(-4, -6); g.fill();
  g.strokeStyle = b; g.lineCap = 'round'; for (const [i, w] of [[0, 5], [1, 3.6], [2, 2.4]]) { g.lineWidth = w; g.beginPath(); g.moveTo(34 + i * 10, -10); g.quadraticCurveTo(42 + i * 10, -22, 56 + i * 9, -33 + i * 3); g.stroke(); }
  g.fillStyle = lin(g, 80, -30, 100, -8, '#ffffff00', '#ffffff38', '#00000040'); g.fillRect(76, -34, 26, 30);
  // sjaj i sjena
  g.fillStyle = lin(g, 0, -58, 0, -8, 'rgba(255,255,255,.30)', [0.35, 'rgba(255,255,255,.04)'], [0.7, 'rgba(0,0,0,0)'], 'rgba(0,0,0,.45)'); g.fillRect(0, -60, 100, 56);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(50, -45); g.quadraticCurveTo(62, -33, 82, -26); g.stroke();
  g.restore();
  // rub oko članka
  g.strokeStyle = b; g.lineWidth = 3; g.beginPath(); g.moveTo(8, -53); g.bezierCurveTo(14, -58, 20, -48, 28, -50); g.quadraticCurveTo(36, -53, 41, -56); g.stroke();
  // pertle
  g.strokeStyle = '#fff'; g.lineWidth = 1.9; for (let i = 0; i < 5; i++) { const x = 45 + i * 6.2, y = -47 + i * 4.4; g.beginPath(); g.moveTo(x - 5, y + 5.5); g.lineTo(x + 3, y - 1); g.stroke(); }
  g.lineWidth = 1.6; g.beginPath(); g.moveTo(43, -49); g.bezierCurveTo(34, -62, 50, -64, 45, -50); g.bezierCurveTo(56, -62, 60, -52, 46, -48); g.stroke();
  // đon
  g.fillStyle = lin(g, 0, -14, 0, -6, '#ffffff70', sole, '#00000080'); g.beginPath(); g.moveTo(8, -13.5); g.bezierCurveTo(20, -9.5, 28, -12, 38, -12); g.bezierCurveTo(52, -12, 70, -9, 86, -9); g.quadraticCurveTo(97, -9, 98, -14); g.quadraticCurveTo(99, -6, 88, -5.8); g.lineTo(14, -7); g.quadraticCurveTo(9, -8, 8, -13.5); g.fill();
}
const pair = (g, x, y, w, a, b, sole, flip = 1) => { const s = w / 118; shade(g, x, y + 0.2, w * 0.62, 1.5, 0.75); put(g, x - 41 * s * flip, y - 1.2, s * flip, 0, () => { g.filter = 'none'; g.globalAlpha *= 0.92; boot(g, a, b, sole); g.fillStyle = 'rgba(8,0,14,.34)'; g.fill(BOOT); }); put(g, x - 59 * s * flip, y, s * flip, 0, () => boot(g, a, b, sole)); };

/* pehar sa dvije drške, visina oko 100 */
function cup(g, m, tag) {
  const G = () => lin(g, -26, 0, 26, 0, ...m);
  g.lineCap = 'round'; for (const s of [-1, 1]) { g.strokeStyle = lin(g, s * 20, -90, s * 46, -50, m[2], m[1], m[0]); g.lineWidth = 5; g.beginPath(); g.moveTo(s * 24, -84); g.bezierCurveTo(s * 50, -92, s * 48, -56, s * 17, -52); g.stroke(); g.strokeStyle = '#ffffff70'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(s * 27, -85); g.bezierCurveTo(s * 47, -90, s * 46, -60, s * 22, -54); g.stroke(); }
  box(g, -22, -16, 44, 16, 2, lin(g, -22, 0, 22, 0, '#0e0214', '#4b2563', '#1a0626')); box(g, -18, -21, 36, 6, 1.5, lin(g, -18, 0, 18, 0, '#1a0626', '#5d3179', '#220a30'));
  box(g, -13, -13, 26, 9, 1, G()); g.font = '700 7px Ba,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#3a2206'; g.fillText(tag || 'GW1', 0, -6);
  g.fillStyle = G(); g.beginPath(); g.moveTo(-14, -21); g.quadraticCurveTo(-5, -25, -4, -36); g.lineTo(4, -36); g.quadraticCurveTo(5, -25, 14, -21); g.fill();
  g.beginPath(); g.ellipse(0, -37, 7.5, 3.4, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(-27, -96); g.bezierCurveTo(-26, -66, -16, -46, 0, -40); g.bezierCurveTo(16, -46, 26, -66, 27, -96); g.fill();
  g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-13, -76, 3.2, 17, 0.18, 0, TAU); g.fill(); g.strokeStyle = 'rgba(70,35,0,.35)'; g.lineWidth = 1; for (const y of [-84, -81]) { g.beginPath(); g.ellipse(0, y, 27, 4, 0, 0, Math.PI); g.stroke(); } g.restore();
  g.fillStyle = m[0]; g.beginPath(); g.ellipse(0, -96, 27, 5.4, 0, 0, TAU); g.fill(); g.strokeStyle = m[2]; g.lineWidth = 2.2; g.stroke();
}
const plinth = (g) => { box(g, -20, -14, 40, 14, 2, lin(g, -20, 0, 20, 0, '#0e0214', '#4b2563', '#1a0626')); box(g, -11, -11, 22, 7.5, 1, lin(g, -11, 0, 11, 0, ...GOLD)); g.fillStyle = lin(g, -8, 0, 8, 0, ...GOLD); g.beginPath(); g.moveTo(-9, -14); g.quadraticCurveTo(-3, -18, -3, -25); g.lineTo(3, -25); g.quadraticCurveTo(3, -18, 9, -14); g.fill(); };
function medal(g, x, y, len, c1, c2, m) {
  g.fillStyle = c1; g.beginPath(); g.moveTo(x - 3.4, y); g.lineTo(x - 0.8, y); g.lineTo(x + 1.4, y + len); g.lineTo(x - 0.9, y + len); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(x + 3.4, y); g.lineTo(x + 0.8, y); g.lineTo(x - 1.4, y + len); g.lineTo(x + 0.9, y + len); g.fill();
  const Y = y + len + 3; g.fillStyle = lin(g, x - 4, Y - 4, x + 4, Y + 4, ...m); g.beginPath(); g.arc(x, Y, 4, 0, TAU); g.fill(); g.strokeStyle = m[0]; g.lineWidth = 0.35; g.beginPath(); g.arc(x, Y, 3, 0, TAU); g.stroke(); g.font = 'italic 800 4.6px BC,sans-serif'; g.textAlign = 'center'; g.fillStyle = m[0]; g.fillText('1', x - 0.2, Y + 1.6);
}
/* golmanska rukavica, dlan prema nama, visina oko 100 */
function glove(g, a, b) {
  const F = [[-21, -72, 11, 40, -0.1], [-9.5, -84, 11.5, 50, -0.03], [2.5, -86, 11.5, 50, 0.03], [14, -76, 10.5, 42, 0.1]];
  const f = (x, y, w, h, r) => put(g, x + w / 2, y + h, 1, r, () => { box(g, -w / 2 - 1.5, -h - 1.5, w + 3, h + 8, 6.5, a); box(g, -w / 2, -h, w, h + 6, 5.5, lin(g, 0, -h, 0, 6, '#ffffff', '#e4e0ee')); });
  put(g, 24, -26, 1, 0.75, () => { box(g, -7.5, -31, 15, 36, 7.5, a); box(g, -6, -29.5, 12, 32, 6, '#efebf7'); });
  F.forEach((x) => f(...x)); box(g, -23, -44, 48, 32, 9, a); box(g, -21, -46, 44, 32, 8, lin(g, 0, -46, 0, -14, '#efebf7', '#cfc9de'));
  g.strokeStyle = b; g.lineWidth = 2; for (const y of [-38, -31, -24]) { g.beginPath(); g.moveTo(-14, y); g.quadraticCurveTo(1, y + 4, 16, y); g.stroke(); }
  box(g, -19, -14, 40, 15, 3, lin(g, -19, 0, 21, 0, '#0004', '#0000', '#0004')); box(g, -19, -14, 40, 15, 3, a); box(g, -19, -10, 40, 7, 1, b);
}
function bottle(g, x, y, h, col) { const w = h * 0.34; shade(g, x, y, w * 0.9, 0.9, 0.6); box(g, x - w / 2, y - h * 0.8, w, h * 0.8, [w * 0.34, w * 0.34, w * 0.14, w * 0.14], lin(g, x - w / 2, 0, x + w / 2, 0, '#5b6f9a', '#cfe4ff', '#eaf5ff', '#90a8d2', '#4d5f88')); box(g, x - w / 2, y - h * 0.52, w, h * 0.26, 0, lin(g, x - w / 2, 0, x + w / 2, 0, '#0005', '#0000', '#0005')); g.globalAlpha *= 0.85; box(g, x - w / 2, y - h * 0.52, w, h * 0.26, 0, col); g.globalAlpha /= 0.85; box(g, x - w * 0.36, y - h * 0.9, w * 0.72, h * 0.12, w * 0.1, lin(g, x - w / 2, 0, x + w / 2, 0, '#111', '#555', '#111')); box(g, x - w * 0.14, y - h, w * 0.28, h * 0.12, w * 0.08, '#e9e4f2'); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - w * 0.3, y - h * 0.74, w * 0.09, h * 0.62); }
function bag(g, x, y, w, a, b) { const h = w * 0.46; shade(g, x, y, w * 0.56, 1.4, 0.7); g.strokeStyle = '#0c0312'; g.lineWidth = w * 0.045; g.beginPath(); g.moveTo(x - w * 0.24, y - h * 0.8); g.bezierCurveTo(x - w * 0.2, y - h * 1.5, x + w * 0.2, y - h * 1.5, x + w * 0.24, y - h * 0.8); g.stroke(); box(g, x - w / 2, y - h, w, h, h * 0.36, lin(g, 0, y - h, 0, y, '#ffffff', '#fff')); box(g, x - w / 2, y - h, w, h, h * 0.36, a); g.save(); box(g, x - w / 2, y - h, w, h, h * 0.36); g.clip(); g.fillStyle = b; g.fillRect(x - w * 0.29, y - h, w * 0.07, h); g.fillRect(x + w * 0.22, y - h, w * 0.07, h); g.strokeStyle = '#ffffff70'; g.lineWidth = w * 0.012; g.beginPath(); g.moveTo(x - w * 0.42, y - h * 0.86); g.lineTo(x + w * 0.42, y - h * 0.86); g.stroke(); g.fillStyle = lin(g, 0, y - h, 0, y, 'rgba(255,255,255,.22)', 'rgba(0,0,0,0)', 'rgba(0,0,0,.5)'); g.fillRect(x - w / 2, y - h, w, h); g.restore(); }
function towel(g, x, y, w, h, a, b) { g.fillStyle = lin(g, x, 0, x + w, 0, '#0003', '#0000', '#0002', '#0000', '#0004'); const P = () => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w + 0.4, y + h); g.quadraticCurveTo(x + w / 2, y + h + 1.4, x - 0.4, y + h); g.closePath(); }; P(); g.fillStyle = a; g.fill(); g.fillStyle = b; g.fillRect(x - 0.2, y + h * 0.72, w + 0.4, h * 0.05); g.fillRect(x - 0.2, y + h * 0.8, w + 0.4, h * 0.05); P(); g.fillStyle = lin(g, x, 0, x + w, 0, 'rgba(0,0,0,.35)', 'rgba(255,255,255,.12)', 'rgba(0,0,0,.18)', 'rgba(255,255,255,.08)', 'rgba(0,0,0,.4)'); g.fill(); }

/* mjesta u svlačionici: dres, natpis i šta je uz njega; ME je mjesto onoga ko upisuje ID */
const PLACES = [
  { kit: 'ARS', tag: 'TAKEN', shelf: (g, E) => { put(g, 10.7, 3, 0.135, 0, () => cup(g, GOLD, 'GW2')); goldBall(g, E, 65.3, 3, 0.135); }, bench: (g) => bottle(g, 66, 92, 13, '#d3141f'), floor: (g) => { pair(g, 25, 112, 23.8, '#f4f4f6', '#d3141f', '#1a1a1a'); bag(g, 56, 112, 25, '#d3141f', '#f4f4f4'); } },
  { kit: 'NEW', tag: 'INJURED', shelf: (g) => { bottle(g, 10.5, 3, 11, '#7cc4ff'); put(g, 65.3, 3, 0.135, 0, () => cup(g, SILVER, 'GW5')); }, bench: (g) => { put(g, 11, 91, 0.13, -0.12, () => glove(g, '#1a1a1a', '#ffd34d')); put(g, 65, 91.5, 0.13, 0.14, () => glove(g, '#1a1a1a', '#ffd34d')); }, floor: (g, E) => { E.ball(g, 21, 105.2, 6.8); pair(g, 53, 112, 23.8, '#ffd34d', '#1b1b1d', '#1b1b1d', -1); } },
  { kit: 'MCI', tag: 'ROTATED', shelf: (g) => { goldBoot(g, 10.7, 3, 0.135); medalStand(g, 65.5); }, bench: (g, E) => E.ball(g, 66, 85.6, 6.6), floor: (g) => { pair(g, 38, 112, 23.8, '#ff5fa2', '#3a0d4e', '#f4f4f6'); }, rail: (g) => medal(g, 9.4, 11, 9, '#7fc3ee', '#fff', GOLD) },
  { kit: 'LIV', tag: 'ON THE BENCH', shelf: (g) => { put(g, 10.7, 3, 0.135, 0, () => cup(g, GOLD, 'GW9')); put(g, 65.3, 3, 0.135, 0, () => cup(g, SILVER, 'GW4')); }, bench: (g) => { bottle(g, 10, 92, 13, '#1dffa2'); }, floor: (g) => { bag(g, 23, 112, 26, '#241030', '#c1101e'); pair(g, 56, 112, 23.8, '#1b1b1d', '#ff4a5f', '#ffd34d'); }, rail: (g) => towel(g, 60, 10.6, 9.5, 26, '#efe8f7', '#c1101e') },
  { kit: 'BHA', tag: 'DOUBTFUL 75%', shelf: (g, E) => { goldBall(g, E, 10.7, 3, 0.135); bottle(g, 65.5, 3, 11, '#ffd34d'); }, bench: (g) => bottle(g, 65, 92, 13, '#1b5fd0'), floor: (g, E) => { pair(g, 26, 112, 23.8, '#2bd4ff', '#0b2b7a', '#f4f4f6'); E.ball(g, 57, 105.2, 6.8); }, rail: (g) => { medal(g, 8.6, 11, 8, '#1b5fd0', '#fff', SILVER); medal(g, 16, 11, 5, '#ff4a5f', '#ffd34d', GOLD); } },
  { kit: 'HUL', tag: 'SUSPENDED', shelf: (g) => { put(g, 10.7, 3, 0.135, 0, () => cup(g, SILVER, 'GW7')); goldBoot(g, 65.3, 3, 0.135); }, bench: (g) => { put(g, 11, 91, 0.13, -0.1, () => glove(g, '#00a866', '#12021a')); put(g, 65.5, 91.5, 0.13, 0.12, () => glove(g, '#00a866', '#12021a')); }, floor: (g) => { bag(g, 53, 112, 27, '#f29a1f', '#151515'); pair(g, 23, 112, 23.8, '#ff7a1a', '#151515', '#f4f4f6'); } },
  { kit: 'AVL', tag: 'LATE AGAIN', shelf: (g) => { medalStand(g, 10.5); put(g, 65.3, 3, 0.135, 0, () => cup(g, GOLD, 'GW12')); }, bench: (g) => bottle(g, 10, 92, 13, '#95bfe5'), floor: (g, E) => { pair(g, 50, 112, 23.8, '#f4f4f6', '#7a1239', '#95bfe5', -1); E.ball(g, 19, 105.2, 6.8); }, rail: (g) => towel(g, 6.5, 10.6, 9.5, 24, '#95bfe5', '#7a1239') }
];
const MINE = { kit: 'ME', tag: 'RESERVED FOR YOU', shelf: (g, E) => { put(g, 10.7, 3, 0.135, 0, () => cup(g, GOLD, 'YOU')); goldBoot(g, 65.3, 3, 0.135); }, bench: (g) => bottle(g, 65, 92, 13, '#00c878'), floor: (g, E) => { pair(g, 27, 112, 23.8, '#00e68a', '#2c073a', '#f4f4f6'); E.ball(g, 59, 105.2, 6.8); }, rail: (g) => medal(g, 9.4, 11, 9, '#00e68a', '#2c073a', GOLD) };
const goldBoot = (g, x, y, s) => put(g, x, y, s, 0, () => { plinth(g); put(g, -31, -24, 0.62, -0.16, () => { boot(g, '#f2c14e', '#b97b17', '#8a560d', '#ffdf86'); }); });
const goldBall = (g, E, x, y, s) => put(g, x, y, s, 0, () => { plinth(g); g.drawImage(E.gold, -24, -70, 48, 48); });
const medalStand = (g, x) => { box(g, x - 6, 0.6, 12, 2.4, 0.5, '#2a0f3b'); for (const [d, m, c] of [[-3.4, SILVER, '#7cc4ff'], [3.4, GOLD, '#ff4a5f']]) { g.strokeStyle = '#8d7aa3'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x + d, 1); g.lineTo(x + d, -11); g.stroke(); medal(g, x + d, -11, 5, c, '#fff', m); } };

/* jedno mjesto bez dresa, nacrtano jednom i sačuvano kao slika */
function paint(g, P, E) {
  const H = BOT - TOP;
  g.fillStyle = lin(g, 0, 0, W, 0, '#140220', '#34124a', '#3d1657', '#34124a', '#140220'); g.fillRect(0, TOP, W, H);
  // drvene letvice sa sjajem
  for (let i = 0; i < 12; i++) { const x = 5 + i * 5.5; g.fillStyle = lin(g, x, 0, x + 5.5, 0, '#ffffff12', '#ffffff04', '#00000000', '#00000052'); g.fillRect(x, TOP, 5.5, 92 - TOP); }
  // polica, svjetlosna traka ispod nje i šipka
  g.fillStyle = lin(g, 0, 7, 0, 22, 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)'); g.fillRect(4, 7, W - 8, 15);
  g.fillStyle = lin(g, 0, 3, 0, 7, '#b38ad2', '#6d4690', '#3a1f4e'); g.fillRect(3, 3, W - 6, 4); g.fillStyle = '#ffffff50'; g.fillRect(3, 3, W - 6, 0.4);
  g.fillStyle = lin(g, 0, 10, 0, 12, '#f4eefa', '#a99bb8', '#5d5069'); g.fillRect(4, 10.2, W - 8, 1.5);
  for (const x of [6, W - 7.2]) { g.fillStyle = '#5d5069'; g.fillRect(x, 7, 1.2, 4); }
  P.rail?.(g, E); P.shelf(g, E);
  // natpis
  g.save(); g.shadowColor = '#000a'; g.shadowBlur = 8; g.shadowOffsetY = 2; box(g, W / 2 - 21, -11.5, 42, 11, 1.6, P === MINE ? lin(g, 0, -11, 0, 0, '#5cf5b8', GR, '#00b86e') : lin(g, 0, -11, 0, 0, '#ffffff', '#d9cdea')); g.restore();
  for (const x of [W / 2 - 19.2, W / 2 + 19.2]) { g.fillStyle = '#0006'; g.beginPath(); g.arc(x, -6, 0.6, 0, TAU); g.fill(); }
  E.fit(P.tag, W / 2, -3.7, 6.2, 34.5, PU, g);
  // sjedalo: jastuk na klupi
  g.fillStyle = lin(g, 0, 88, 0, 92, 'rgba(0,0,0,0)', 'rgba(0,0,0,.5)'); g.fillRect(0, 88, W, 4);
  // prostor ispod klupe
  g.fillStyle = lin(g, 0, 98, 0, 112, '#090010', '#1c0729'); g.fillRect(0, 96, W, BOT - 96);
  g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = lin(g, 0, 98, 0, 114, 'rgba(0,230,138,.34)', 'rgba(0,230,138,.06)'); g.fillRect(0, 98, W, 16); g.restore();
  P.floor(g, E);
  g.fillStyle = lin(g, 0, 91, 0, 98, '#c49be6', '#8450b0', '#5c3388', '#321549'); g.fillRect(0, 91.4, W, 6.8); g.fillStyle = '#ffffff66'; g.fillRect(0, 91.4, W, 0.45);
  g.fillStyle = GR; g.fillRect(0, 98.2, W, 0.7);
  box(g, W / 2 - 24, 89.6, 48, 3, 1.4, lin(g, 0, 89.6, 0, 92.6, '#7e52a4', '#4a2468', '#2c1040'));
  P.bench(g, E);
  // stubovi između mjesta
  for (const [x, w] of [[0, 4], [W - 4, 4]]) { g.fillStyle = lin(g, x, 0, x + w, 0, ...(x ? ['#2a0f3b', '#8a63ac', '#54307a'] : ['#54307a', '#3a1c54', '#1b0728'])); g.fillRect(x, TOP, w, 91.4 - TOP + 0.2); }
  // gore se gubi u mrak, da se naslov čita
  g.fillStyle = lin(g, 0, TOP, 0, -10, PU, 'rgba(44,7,58,.93)', 'rgba(44,7,58,0)'); g.fillRect(0, TOP, W, -10 - TOP);
}

/* E: { ctx(), kit, shade, fnt, fx(), still, ball, gold, fit, value() } */
export function dressing(E) {
  const sprites = new Map(); let scale = 0;
  const S = { cam: 0.5, v: 0.13, own: null, ease: null, last: 0, id: '', digits: [], z: 0, lit: 0, litAt: 0, dim: 0, ang: 0, w: 0, off: 0 };
  const sprite = (P, z) => { const q = Math.min(z, 9); if (Math.abs(q - scale) > scale * 0.02) { sprites.clear(); scale = q; } let e = sprites.get(P); if (!e) { e = document.createElement('canvas'); e.width = Math.ceil(W * q); e.height = Math.ceil((BOT - TOP) * q); const g = e.getContext('2d'); g.scale(e.width / W, e.height / (BOT - TOP)); g.translate(0, -TOP); paint(g, P, E); sprites.set(P, e); } return e; };
  const place = (i) => (i === S.own ? MINE : PLACES[((i % PLACES.length) + PLACES.length) % PLACES.length]);

  // cifre na leđima: svaka nova se okrene kao na staroj tabli
  const digits = (id, now) => { const old = S.digits; S.digits = [...(id || '?')].map((c, i) => (old[i]?.c === c ? old[i] : { c, at: now + (old.length > 1 || id.length < 2 ? 0 : i * 0.07) })); };
  function type(id, now) {
    if (id === S.id) return;
    const had = S.id; S.id = id; digits(id, now);
    if (id && (!had || S.own === null)) {
      // ako je svoje mjesto još na ekranu vrati se na njega, inače postaje prvo mjesto koje se još ne vidi
      if (S.own === null || Math.abs(S.own - S.cam) > 1.25) S.own = Math.floor(S.cam + 1.28) + 1;
      S.ease = { t: now, from: S.cam, v: S.v, d: S.own - S.cam, T: 2.1 + 0.55 * Math.abs(S.own - S.cam) }; S.lit = 0;
    }
    if (!id) { S.ease = null; S.lit = 0; }
  }
  function step(now) {
    const dt = cl(now - (S.last || now), 0, 0.05); S.last = now; const v0 = S.v;
    if (E.still) { S.v = 0; if (S.id) { S.own ??= 1; S.cam = S.own; S.lit = 1; S.litAt = -9; S.dim = 1; } else { S.cam = 0; S.dim = 0; } S.digits.forEach((d) => (d.at = -9)); return; }
    if (S.ease) {
      const e = S.ease, u = cl((now - e.t) / e.T), h = u * u * u, a = e.from + e.v * e.T * (h - 2 * u * u + u) + e.d * (3 * u * u - 2 * h);
      S.v = dt ? (a - S.cam) / dt : S.v; S.cam = a; if (u > 0.93 && !S.lit) { S.lit = 1; S.litAt = now; } if (u >= 1) S.v = 0;
    } else { S.v += (0.13 - S.v) * Math.min(1, dt * 1.6); S.cam += S.v * dt; if (S.own !== null && S.cam - S.own > 1.3) S.own = null; }
    S.dim += ((S.id ? 1 : 0) - S.dim) * Math.min(1, dt * 2.2);
    // dresovi se zanjišu od kretanja kamere, pa se smire
    if (dt) { const acc = cl((S.v - v0) / dt, -6, 6); S.w += (acc * 0.11 - S.ang * 26 - S.w * 1.9) * dt; S.ang = cl(S.ang + S.w * dt, -0.2, 0.2); }
  }
  const flick = (now) => { if (!S.lit) return 0; const s = now - S.litAt; return s < 0.07 ? 1 : s < 0.16 ? 0.15 : s < 0.22 ? 0.9 : s < 0.36 ? 0.25 : 1; };

  function number(g, P, now) {
    const own = P === MINE, D = own ? S.digits : [{ c: '?', at: -9 }], col = E.ink(P.kit), max = 214;
    g.font = E.fnt('0', 236); const adv = g.measureText('0').width / 236, z = D.length === 1 ? 236 : Math.min(236, max / (adv * D.length));
    let s = z; if (own) { S.z += (z - S.z) * (E.still || !S.z ? 1 : 0.2); s = S.z; }
    const base = 372 - (236 - s) * 0.36, mid = base - s * 0.35;
    D.forEach((d, i) => {
      const q = (now - d.at) / 0.55, x = 238 + (i - (D.length - 1) / 2) * adv * s; if (q < 0) return;
      const spin = q < 1, ch = spin && d.c !== '?' ? String((+d.c + 7 + Math.floor(q * 5)) % 10) : d.c, sy = spin ? Math.abs(Math.cos(q * Math.PI * 4)) * 0.94 + 0.06 : 1;
      g.save(); g.translate(x, mid); g.scale(1, sy); g.font = E.fnt(ch, s); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(ch, 0, base - mid); g.restore();
    });
  }
  function hang(g, i, P, now) {
    const a = S.ang + Math.sin(now * 1.15 + i * 1.9) * (E.still ? 0 : 0.012), w = 67, sz = w / 480;
    g.save(); g.translate(W / 2, 11); g.rotate(a);
    // sjena dresa na zidu
    g.save(); g.globalAlpha *= 0.5; g.translate(2.2, 46); g.scale(1, 1.25); g.fillStyle = rad(g, 0, 0, 30, 'rgba(6,0,12,.9)', 'rgba(6,0,12,.55)', 'rgba(6,0,12,0)'); g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = '#efe8f7'; g.lineCap = 'round'; g.lineWidth = 0.9; g.beginPath(); g.arc(0, 0.2, 1.7, Math.PI * 0.9, Math.PI * 2.4); g.stroke(); g.beginPath(); g.moveTo(0.6, 1.8); g.quadraticCurveTo(0, 2.6, 0, 4); g.stroke();
    g.lineWidth = 2; g.strokeStyle = lin(g, -14, 0, 14, 0, '#7a4a22', '#d9a066', '#8a5628'); g.beginPath(); g.moveTo(-14, 10); g.quadraticCurveTo(0, 1.6, 14, 10); g.stroke();
    g.transform(1, 0, S.w * -0.10, 1, 0, 0); // donji dio malo kasni za gornjim, kao tkanina
    g.drawImage(E.kit(P.kit, 1, P === MINE ? 'YOU' : null, null), -w / 2, 5, w, w * 500 / 480);
    g.save(); g.translate(-w / 2, 5); g.scale(sz, sz); number(g, P, now); g.globalAlpha *= 0.42; g.beginPath(); g.rect(118, 190, 244, 210); g.clip(); g.drawImage(E.shade, 0, 0); g.restore();
    g.restore();
  }
  function draw(g, now) {
    const z = g.getTransform().a, half = E.half(z); g.save(); g.translate(0, 13);
    const from = Math.floor(S.cam - half / W - 0.5), to = Math.ceil(S.cam + half / W + 0.5), fl = flick(now), out = S.off ? cl((now - S.off) / 0.34) : 0;
    const light = (i) => { const own = place(i) === MINE, near = cl(1 - Math.abs(i - S.cam) * 0.55); return (own ? (S.id ? mix(0.30, 1, fl) : 0.6) : mix(0.42 + 0.42 * near, 0.13, S.dim)) * (1 - out); };
    const dark = (l) => `rgba(16,2,26,${(0.80 * (1 - l)).toFixed(3)})`;
    for (let i = from; i <= to; i++) {
      const P = place(i), x = 50 + (i - S.cam) * W - W / 2, own = P === MINE;
      if (x > 50 + half + 1 || x + W < 50 - half - 1) continue;
      const L = light(i), L0 = (L + light(i - 1)) / 2, L1 = (L + light(i + 1)) / 2;
      const e = sprite(P, z); g.save(); g.translate(x, 0);
      // sjajni pod: ista slika naopako
      g.save(); g.translate(0, BOT * 2); g.scale(1, -1); g.beginPath(); g.rect(0, BOT - 22, W + 0.15, 22); g.clip(); g.globalAlpha = 0.5; g.drawImage(e, 0, TOP, W + 0.15, BOT - TOP); g.restore();
      g.drawImage(e, 0, TOP, W + 0.15, BOT - TOP);
      // svjetlo ispod police: jače iza dresa, slabije preko njega, da se broj dobro vidi
      const cone = (k) => { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = k * L; for (const [q, o] of [[1, 0.34], [0.86, 0.33], [0.7, 0.33]]) { g.fillStyle = lin(g, 0, 7, 0, 98, `rgba(232,212,255,${0.5 * o})`, `rgba(200,160,255,${0.2 * o})`, 'rgba(180,130,240,0)'); const c0 = W / 2, t = 20 * q, d = 37 * q; g.beginPath(); g.moveTo(c0 - t, 7); g.lineTo(c0 + t, 7); g.lineTo(c0 + d, 98); g.lineTo(c0 - d, 98); g.fill(); } g.restore(); };
      const on = own && S.lit ? 1.5 : 0.8; cone(on);
      hang(g, i, P, now);
      cone(on * 0.3);
      g.fillStyle = lin(g, 0, 0, W, 0, [0, dark(L0)], [0.16, dark(L)], [0.84, dark(L)], [1, dark(L1)]); g.fillRect(0, -24, W + 0.15, BOT + 46);
      for (let k = 0; k < 20; k++) { g.globalAlpha = k / 20; g.fillRect(0, TOP + k * 2, W + 0.15, 2); } g.globalAlpha = 1; // gore se gubi postepeno
      g.globalCompositeOperation = 'screen'; g.globalAlpha = L * (own && S.lit ? 1 : 0.55);
      g.fillStyle = lin(g, 14, 0, W - 14, 0, 'rgba(255,255,255,0)', '#fff', '#fff', 'rgba(255,255,255,0)'); g.fillRect(14, 6.8, W - 28, 1.1);
      if (own && S.lit) { g.fillStyle = rad(g, W / 2, 8, 34, 'rgba(255,240,255,.38)', 'rgba(210,170,255,0)'); g.fillRect(0, -26, W, 68); }
      g.restore();
    }
    // prašina u svjetlu
    if (!E.still && !out) { const n = 26 * E.fx() | 0, on = S.dim * fl; g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const u = (now * 0.035 * (1 + i % 3 * 0.4) + i * 0.6180339) % 1, X = 50 + (((i * 47.3) % 60) - 30) * (0.6 + u * 0.5) + Math.sin(now * 0.7 + i) * 3, Y = 12 + u * 74; g.fillStyle = `rgba(255,240,255,${(0.12 + 0.6 * on) * Math.sin(u * Math.PI) * (0.45 + 0.55 * Math.sin(now * 2 + i * 2.1))})`; g.beginPath(); g.arc(X, Y, 0.22 + (i % 4) * 0.12, 0, TAU); g.fill(); } g.restore(); }
    // iznad crteža je ista boja kao gore
    g.fillStyle = PU; g.fillRect(50 - half - 2, -260, half * 2 + 4, 260 + TOP + 0.4);
    // pod nestaje u pozadini
    g.fillStyle = lin(g, 0, BOT, 0, BOT + 21, 'rgba(44,7,58,.30)', PU); g.fillRect(50 - half - 2, BOT, half * 2 + 4, 21.4); g.fillStyle = PU; g.fillRect(50 - half - 2, BOT + 21, half * 2 + 4, 60);
    g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(50 - half - 2, BOT, half * 2 + 4, 0.35);
    // ivice ekrana tamnije
    const v = 0.55 + 0.2 * S.dim; for (const s of [-1, 1]) { g.fillStyle = lin(g, 50 + s * half, 0, 50 + s * (half - 26), 0, `rgba(18,2,28,${v})`, 'rgba(18,2,28,0)'); g.fillRect(s < 0 ? 50 - half - 1 : 50 + half - 26, -260, 27, BOT + 260); }
    g.restore();
  }
  digits('', -9);
  return { draw() { const now = performance.now() / 1000; type(E.value(), now); step(now); draw(E.ctx(), now); }, off() { S.off = performance.now() / 1000; }, reset() { S.off = 0; S.last = 0; if (!E.value()) { S.own = null; S.lit = 0; S.ease = null; } }, state: S };
}

export { boot, cup, plinth, put, lin, rad, GOLD, SILVER }; // koristi ih i tunel
