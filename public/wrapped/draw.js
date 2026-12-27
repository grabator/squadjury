// FPL Wrapped, trinaesti ekran: žrijeb. Dvanaest loptica u staklenoj posudi, jedna izađe, otvori se i u njoj je tip menadžera.
// Loptice, staklo i polovine lopte se računaju piksel po piksel (sjena, odsjaj, šavovi) jednom, unaprijed, u malim komadima.
// H su crtački pomoćnici iz wrapped.js
export function draw(H) {
const { c, mk, cl, seg, out, io, back, mix, lg, rg, rr, tx, fit, soft, cannon, fallc, UP, TAU, WH, GR, PU, LI, NAMES, fx } = H;
const hyp = Math.hypot, sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const unit = (v) => { const m = hyp(...v); return v.map((x) => x / m); };

/* ---------- površina lopte: 12 petouglova i 20 šestouglova ---------- */
const PH = (1 + Math.sqrt(5)) / 2, F = [];
for (const a of [-1, 1]) for (const b of [-PH, PH]) F.push([0, a, b], [a, b, 0], [b, 0, a]);
for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const d of [-1, 1]) F.push([a, b, d]); F.push([0, a / PH, b * PH], [a / PH, b * PH, 0], [a * PH, 0, b / PH]); }
const FN = F.map((v, i) => { const u = unit(v), k = i < 12 ? .9393 : .9149; return [u[0] / k, u[1] / k, u[2] / k]; });
/* boja površine u tački (x, y, z): bijela plastika, tamni petouglovi, uski šavovi */
const alb = (x, y, z, o) => {
  let a = -9, b = -9, k = 0;
  for (let i = 0; i < 32; i++) { const f = FN[i], d = x * f[0] + y * f[1] + z * f[2]; if (d > a) { b = a; a = d; k = i; } else if (d > b) b = d; }
  const s = sm(.004, .020, a - b), p = k < 12;
  o[0] = (p ? 58 : 250) * (.42 + .58 * s); o[1] = (p ? 14 : 247) * (.40 + .60 * s); o[2] = (p ? 84 : 255) * (.46 + .54 * s);
};
const rot = (ax, ay) => { const a = Math.cos(ax), b = Math.sin(ax), d = Math.cos(ay), e = Math.sin(ay); return (x, y, z, o) => { const y1 = y * a - z * b, z1 = y * b + z * a; o[0] = x * d + z1 * e; o[1] = y1; o[2] = z1 * d - x * e; }; };

/* ---------- svjetlo: veliki prozor gore lijevo, uska ljubičasta traka desno ---------- */
const L1 = unit([-.50, .74, .56]), PAN = [[unit([-.52, .66, .54]), .27, .17, 1], [unit([.90, .10, .30]), .055, .46, .55], [unit([.10, -.86, .30]), .34, .05, .16]].map(([d, w, h, p]) => { const x = unit([d[2], 0, -d[0]]), y = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]]; return { d, x, y, w, h, p }; });
const panel = (P, x, y, z, e) => { if (x * P.d[0] + y * P.d[1] + z * P.d[2] < .2) return 0; const a = Math.abs(x * P.x[0] + y * P.x[1] + z * P.x[2]), b = Math.abs(x * P.y[0] + y * P.y[1] + z * P.y[2]); return (1 - sm(P.w - e, P.w + e, a)) * (1 - sm(P.h - e, P.h + e, b)) * P.p; };
/* osvjetljenje za normalu n: difuzno, ljubičasti rub i odsjaj */
const LT = [0, 0, 0], SH = [74, 34, 128];
const light = (x, y, z) => {
  const d = Math.max(0, x * L1[0] + y * L1[1] + z * L1[2]), rx = 2 * z * x, ry = 2 * z * y, rz = 2 * z * z - 1, fr = (1 - Math.max(0, z)) ** 4;
  LT[0] = .34 + .10 * y + .78 * d; LT[1] = fr * (.35 + .65 * sm(-.2, .9, x - y * .2));
  LT[2] = panel(PAN[0], rx, ry, rz, .035) * .80 + panel(PAN[1], rx, ry, rz, .03) + panel(PAN[2], rx, ry, rz, .05) + .16 * Math.max(0, rx * L1[0] + ry * L1[1] + rz * L1[2]) ** 14;
};
const paint = (n, f) => { const e = mk(n, n), g = e.getContext('2d'), im = g.createImageData(n, n), d = im.data, r = n / 2 - 1.5, o = [0, 0, 0, 0]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { o[3] = 0; f((i + .5 - n / 2) / r, (n / 2 - j - .5) / r, r, o); if (o[3] > 0) { const k = (j * n + i) * 4; d[k] = o[0]; d[k + 1] = o[1]; d[k + 2] = o[2]; d[k + 3] = o[3] * 255; } } g.putImageData(im, 0, 0); return e; };

/* boja bez svjetla, za kotrljanje; svjetlo je poseban sloj koji miruje */
const skin = (n, ax, ay) => { const R = rot(ax, ay), q = [0, 0, 0]; return paint(n, (x, y, r, o) => { const m = hyp(x, y), a = cl((1 - m) * r + .5); if (!a) return; const k = m > .999 ? .999 / m : 1, X = x * k, Y = y * k; R(X, Y, Math.sqrt(1 - X * X - Y * Y), q); alb(q[0], q[1], q[2], o); o[3] = a; }); };
const lamp = (n) => paint(n, (x, y, r, o) => { const m = hyp(x, y), a = cl((1 - m) * r + .5); if (!a) return; const k = m > .999 ? .999 / m : 1; light(x * k, y * k, Math.sqrt(1 - (x * k) ** 2 - (y * k) ** 2)); const D = Math.min(1, LT[0]), S = Math.min(1, LT[2]), E = LT[1] * .62, w = Math.min(1, S + E), al = 1 - D * (1 - w), A = (1 - D) * (1 - w); if (al > .004) { o[0] = (255 * S + 196 * E + SH[0] * A) / al; o[1] = (255 * S + 120 * E + SH[1] * A) / al; o[2] = (255 * S + 255 * E + SH[2] * A) / al; } o[3] = al * a; });
/* polovina lopte sa šupljinom; up je gornja, nagnuta da se vidi unutra */
const half = (n, up, tilt, ax, ay) => { const T = Math.cos(tilt), U = Math.sin(tilt), R = rot(ax, ay), q = [0, 0, 0], In = .925, sg = up ? 1 : -1; return paint(n, (x, y, r, o) => {
  const m = hyp(x, y), a = cl((1 - m) * r + .5); if (!a) return; const k = m > .999 ? .999 / m : 1, X = x * k, Y = y * k, Z = Math.sqrt(1 - X * X - Y * Y);
  /* visina iznad ravni reza */const hh = (y2, z2) => (y2 * T + z2 * U) * sg, f = hh(Y, Z);
  if (f > 0) { const e = [0, 0, 0]; /* vanjska strana */R(X, Y, Z, q); alb(q[0], q[1], q[2], e); light(X, Y, Z); const S = Math.min(1, LT[2]), E = LT[1] * .62, D = Math.min(1.05, LT[0]) * (.80 + .20 * sm(0, .06, f)); const A = Math.max(0, 1 - D) * (1 - S); o[0] = e[0] * D * (1 - S) + 255 * S + 196 * E + SH[0] * A; o[1] = e[1] * D * (1 - S) + 255 * S + 120 * E + SH[1] * A; o[2] = e[2] * D * (1 - S) + 255 * S + 255 * E + SH[2] * A; o[3] = a * cl(f * r * 1.2); if (o[3] > .98) return; }
  /* tačka na ravni reza */const zp = -Y * T / U, rp = hyp(X, Y * U - zp * T); if (rp > 1) return; const back2 = hh(Y, -Z); if (back2 <= 0 && rp < In) return;
  if (rp >= In) { const v = 232 + 22 * sm(In, 1, rp); o[0] = v; o[1] = v - 5; o[2] = v; o[3] = a; return; }
  const mi = Math.min(.999, m / In), zi = -Math.sqrt(Math.max(0, 1 - mi * mi)), nx = -X / In, ny = -Y / In, d = Math.max(0, nx * L1[0] + ny * L1[1] - zi * L1[2]), dep = cl(hh(Y, zi * In)), v = (.20 + .72 * d) * (1 - .52 * dep) * (.70 + .30 * sm(0, .10, In - rp));
  o[0] = 236 * v + 18; o[1] = 214 * v + 8; o[2] = 255 * v + 26; o[3] = a; }); };

/* ---------- posuda ---------- */
const BR = 38, CUT = .44, TH = .20, CT = Math.cos(TH), ST = Math.sin(TH);
const glass = (n, front) => paint(n, (x, y, r, o) => { const m = hyp(x, y), a = cl((1 - m) * r + .5); if (!a) return; const k = m > .9995 ? .9995 / m : 1, X = x * k, Y = y * k, Z = Math.sqrt(1 - X * X - Y * Y) * (front ? 1 : -1), h = Y * CT - Z * ST; if (h > CUT) return;
  const z = Math.abs(Z), e = 1 - z, edge = e ** 3.2, rx = 2 * z * X, ry = 2 * z * Y, rz = 2 * z * z - 1; let S, w;
  if (front) { S = panel(PAN[0], rx, ry, rz, .02) * .50 + panel(PAN[1], rx, ry, rz, .02) * .75 + panel(PAN[2], rx, ry, rz, .05); w = edge * .62 + e ** 14 * .35 + .018; }
  else { S = panel(PAN[0], -rx, -ry, rz, .05) * .22 + panel(PAN[1], -rx, ry, rz, .05) * .25; w = edge * .42 + .045; }
  const al = Math.min(1, S + w * (1 - S)); o[0] = (255 * S + 214 * w * (1 - S)) / al; o[1] = (255 * S + 196 * w * (1 - S)) / al; o[2] = 255; o[3] = al * a * cl((CUT - h) * r); });

/* ---------- priprema u komadima ---------- */
const NR = 18, AX = .52, AY = .30, TL = .42, SP = {}, JOBS = [
  ...Array.from({ length: NR }, (_, i) => () => { (SP.r ??= [])[i] = skin(150, i / NR * TAU, .5); }),
  () => { SP.l = lamp(420); }, () => { SP.h = skin(460, AX, AY); }, () => { SP.lo = half(460, 0, TL, AX, AY); }, () => { SP.up = half(460, 1, -TL, AX, AY); },
  () => { SP.gb = glass(560, 0); }, () => { SP.gf = glass(560, 1); }];
let job = 0, busy = 0;
const prepare = () => { if (busy || job >= JOBS.length) return; busy = 1; const step = () => { if (job < JOBS.length) JOBS[job++](); if (job < JOBS.length) setTimeout(step, 30); else busy = 0; }; setTimeout(step, 600); };
const ready = () => { while (job < JOBS.length) JOBS[job++](); };

/* ---------- kretanje loptica u posudi ---------- */
const N = 12, RB = 8, LIM = BR - 1.2 - RB, PICK = 5, sim = { t: -1, b: [] };
const reset = () => { sim.t = 0; sim.p = null; sim.b = Array.from({ length: N }, (_, i) => { const a = i * 2.399, q = [7, 17, 13][i % 3]; return { x: Math.cos(a) * q, y: 8 - i / N * 26, z: Math.sin(a) * q, u: 0, v: 0, w: 0, d: i * 5.3, a: i * 1.3, on: 1 }; }); };
const run = (to) => { if (sim.t < 0 || to < sim.t - .05) reset(); if (to - sim.t > 9) sim.t = to - 9; const h = 1 / 120;
  while (sim.t < to) { sim.t += h; const T = sim.t, st = T < 3.1 ? seg(T, .3, .5) * (1 - seg(T, 2.7, .4)) : 0;
    for (const [i, b] of sim.b.entries()) { if (!b.on) continue; b.v -= 150 * h; if (st) { const r = hyp(b.x, b.z) || 1, om = 5.6 + 1.5 * Math.sin(i * 2.1); b.u += ((-b.z * om - b.u) * 3.2 - b.x * 2.4) * h * st; b.w += ((b.x * om - b.w) * 3.2 - b.z * 2.4) * h * st; b.v += (150 + 125 * Math.sin(T * (3.2 + i % 4 * .8) + i * 1.9)) * h * st; } const f = Math.exp(-(st ? .3 : 1.6) * h); b.u *= f; b.w *= f; b.v *= Math.exp(-.35 * h); b.x += b.u * h; b.y += b.v * h; b.z += b.w * h; b.d += hyp(b.u, b.v, b.w) * h; }
    for (let k = 0; k < 4; k++) { for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const A = sim.b[i], B = sim.b[j]; if (!A.on || !B.on) continue; const x = B.x - A.x, y = B.y - A.y, z = B.z - A.z, m = hyp(x, y, z) || .01, o = 2 * RB - m; if (o > 0) { const nx = x / m, ny = y / m, nz = z / m, p = o / 2; A.x -= nx * p; A.y -= ny * p; A.z -= nz * p; B.x += nx * p; B.y += ny * p; B.z += nz * p; const v = (B.u - A.u) * nx + (B.v - A.v) * ny + (B.w - A.w) * nz; if (v < 0) { const J = -v * .78; A.u -= nx * J; A.v -= ny * J; A.w -= nz * J; B.u += nx * J; B.v += ny * J; B.w += nz * J; } } }
      for (const b of sim.b) { if (!b.on) continue; const m = hyp(b.x, b.y, b.z); if (m > LIM) { const nx = b.x / m, ny = b.y / m, nz = b.z / m; b.x = nx * LIM; b.y = ny * LIM; b.z = nz * LIM; const v = b.u * nx + b.v * ny + b.w * nz; if (v > 0) { b.u -= 1.45 * v * nx; b.v -= 1.45 * v * ny; b.w -= 1.45 * v * nz; } } const top = CUT * BR - RB * 1.1; if (b.y > top) { b.y = top; if (b.v > 0) b.v *= -.3; } } } } };
const CX = 50, CY = 74, proj = (b) => [CX + b.x, CY - (b.y * CT - b.z * ST), (b.z * CT + b.y * ST) / BR];
const ball = (b, x, y, q) => { const im = SP.r[((b.d / (TAU * RB) * NR | 0) % NR + NR) % NR]; c.save(); c.translate(x, y); c.rotate(b.a); c.drawImage(im, -q, -q, 2 * q, 2 * q); c.restore(); c.drawImage(SP.l, x - q, y - q, 2 * q, 2 * q); };

/* ---------- scena ---------- */
const cone = mk(160, 256); { const g = cone.getContext('2d'), im = g.createImageData(160, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 160; i++) { const v = j / 255, w = .05 + .95 * v, u = Math.abs((i - 79.5) / 80) / w, a = u < 1 ? (1 - u * u) ** 2 * sm(0, .20, v) * (1 - v) ** 1.1 * (1 - .45 * v) : 0, k = (j * 160 + i) * 4; im.data[k] = 205; im.data[k + 1] = 170; im.data[k + 2] = 255; im.data[k + 3] = a * 255; } g.putImageData(im, 0, 0); }
const spot = (x, a, w, o) => { c.save(); c.translate(x, -34); c.rotate(a); c.globalCompositeOperation = 'screen'; c.globalAlpha *= o; c.drawImage(cone, -w, 0, 2 * w, 172); c.restore(); };
const O5 = 5.55;
const scene = (D, T) => ({ b: '#1a0630', f: WH, ...T, at: O5 + .25, H: 124, l: `Twelve balls spin in a glass bowl. One comes out, opens, and the paper inside says ${D.type}.`, d(t) {
  ready();
  const lift = seg(t, 3.45, 1), e1 = io(lift), zoom = io(seg(t, 4.35, .75)), op = seg(t, O5, .55), o = out(op), up2 = back(cl(op * 1.1)), away = zoom, a0 = out(seg(t, .05, .7));
  /* fizika staje u trenutku kad je loptica izabrana */
  if (t < sim.t - .05 && !(t >= 8 && sim.t >= 8)) sim.t = -1; if (sim.t < 0 || sim.b[PICK].on) run(Math.min(t, 3.45)); if (t >= 3.45) { if (sim.b[PICK].on) { sim.p = proj(sim.b[PICK]); sim.b[PICK].on = 0; } run(Math.max(sim.t, Math.min(t, 8))); }
  /* dvorana: snopovi, prašina i mutna svjetla u daljini */
  for (let i = 0; i < 9; i++) { const x = (i * 37.7 + 11) % 116 - 8, y = 4 + (i * 23.3) % 46, r = 3 + (i * 7) % 6, p = .10 + .05 * Math.sin(t * .8 + i * 2); c.fillStyle = rg(x, y, r, `rgba(190,130,255,${p})`, [.75, `rgba(170,110,255,${p * .8})`], 'rgba(150,90,255,0)'); c.fillRect(x - r, y - r, 2 * r, 2 * r); }
  spot(2, -.36 + .05 * Math.sin(t * .6), 30, .62 * a0); spot(98, .36 - .05 * Math.sin(t * .6 + 1), 30, .62 * a0); spot(50, 0, 44, (.50 + .35 * lift) * a0);
  for (let i = 0; i < 30 * fx(); i++) { const x = (i * 41.3 + t * (1 + i % 3)) % 116 - 8, y = 118 - (i * 29.7 + t * (3 + i % 4 * 1.4)) % 122, p = .18 + .3 * Math.max(0, Math.sin(t * 1.7 + i * 2.3)); c.fillStyle = `rgba(235,215,255,${p})`; c.beginPath(); c.arc(x, y, .18 + .22 * (i % 3) / 2, 0, TAU); c.fill(); }
  /* imena koja se vrte dok se loptice miješaju */
  if (t < 3.6) { const q = t < 2.2 ? t * 8 : 17.6 + (t - 2.2) * 3.6, f = q % 1, a = seg(t, .3, .3) * (1 - seg(t, 3.1, .4)); c.save(); c.beginPath(); c.rect(-6, -1, 112, 15); c.clip(); c.globalAlpha = a; tx(UP(NAMES[(q | 0) % NAMES.length]) + '?', 50, 11 + (1 - out(cl(f * 1.8))) * 14, 11, LI); c.restore(); }
  /* posuda se povuče kad loptica izađe */
  if (away < 1) { c.save(); c.globalAlpha = a0 * (1 - away); c.translate(CX, CY + 40 * away); const z = 1 - .18 * away; c.scale(z, z); c.translate(-CX, -CY);
    /* sto, odsjaj i svjetlo koje je prošlo kroz staklo */
    c.fillStyle = rg(CX, CY + BR + 6, 58, 'rgba(150,90,235,.42)', [.5, 'rgba(90,40,160,.20)'], 'rgba(60,20,110,0)'); c.save(); c.translate(0, (CY + BR + 6) * .78); c.scale(1, .22); c.fillRect(-20, CY + BR - 60, 140, 140); c.restore();
    c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 6; i++) { const w = 9 + i * 3.6 + 1.5 * Math.sin(t * 1.4 + i * 1.7); c.strokeStyle = `rgba(214,180,255,${.17 - .02 * i})`; c.lineWidth = .7; c.beginPath(); c.ellipse(CX + 5 + 2 * Math.sin(t * .9 + i), CY + BR + 6.6, w, w * .15, 0, .2 * i, 3.6 + .3 * i); c.stroke(); } c.restore();
    /* postolje */
    c.fillStyle = lg(CX - 17, 0, CX + 17, 0, '#12021f', [.18, '#6b4a94'], [.34, '#f2e8ff'], [.5, '#8b67b8'], [.8, '#3a1c5c'], '#12021f'); c.beginPath(); c.moveTo(CX - 11, CY + BR - 2.4); c.quadraticCurveTo(CX - 10, CY + BR + 4, CX - 17, CY + BR + 5.6); c.quadraticCurveTo(CX, CY + BR + 9.6, CX + 17, CY + BR + 5.6); c.quadraticCurveTo(CX + 10, CY + BR + 4, CX + 11, CY + BR - 2.4); c.fill();
    c.drawImage(SP.gb, CX - BR, CY - BR, 2 * BR, 2 * BR);
    const Yr = CY - CUT * BR * CT, Rr = BR * Math.sqrt(1 - CUT * CUT), rim = (a, b) => { c.beginPath(); c.ellipse(CX, Yr, Rr, Rr * ST, 0, a, b); };
    c.strokeStyle = lg(CX - Rr, 0, CX + Rr, 0, 'rgba(255,255,255,.7)', [.5, 'rgba(210,180,255,.35)'], 'rgba(255,255,255,.7)'); c.lineWidth = 1; rim(Math.PI, TAU); c.stroke();
    /* sjena na dnu, pa loptice od zadnje do prednje */
    c.save(); c.beginPath(); c.arc(CX, CY, BR - .8, 0, TAU); c.clip(); c.fillStyle = rg(CX, CY + BR * .8, 30, 'rgba(12,0,24,.55)', 'rgba(12,0,24,0)'); c.fillRect(0, CY, 100, BR);
    const Q = sim.b.filter((b) => b.on).map((b) => [...proj(b), b]).sort((p, q) => p[2] - q[2]);
    for (const [x, y, z, b] of Q) { const q = RB * (1 + .07 * z); c.fillStyle = rg(x + .8, y + 1.6, q * 1.25, 'rgba(10,0,22,.55)', [.72, 'rgba(10,0,22,.42)'], 'rgba(10,0,22,0)'); c.fillRect(x - q * 1.5, y - q * 1.2, q * 3.2, q * 3); ball(b, x, y, q); if (z < .3) { c.fillStyle = `rgba(30,6,56,${cl(.30 - .42 * z)})`; c.beginPath(); c.arc(x, y, q * .995, 0, TAU); c.fill(); } }
    c.restore();
    /* izabrana loptica dok je još u posudi ide ispred ostalih, a iza prednjeg stakla */
    if (lift > 0 && lift < .62) hero(sim.p, e1, 0, t);
    c.drawImage(SP.gf, CX - BR, CY - BR, 2 * BR, 2 * BR);
    c.lineWidth = 1.5; c.strokeStyle = lg(CX - Rr, 0, CX + Rr, 0, '#fff', [.22, 'rgba(214,190,255,.75)'], [.42, '#fff'], [.7, 'rgba(200,170,255,.7)'], '#fff'); rim(0, Math.PI); c.stroke(); c.lineWidth = .35; c.strokeStyle = 'rgba(70,20,120,.7)'; c.beginPath(); c.ellipse(CX, Yr + .8, Rr - .3, Rr * ST, 0, .08, Math.PI - .08); c.stroke();
    c.restore(); }
  if (lift >= .62 && op <= 0) hero(sim.p, e1, zoom, t);
  if (op > 0) open(D, t, o, up2);
} });
/* ---------- izabrana lopta ---------- */
function hero(p, e, z, t) { const x = mix(p[0], 50, e), y = mix(mix(p[1], 34, e), 65, z), r = mix(mix(RB, 9.4, e), 29, z), hum = seg(t, 5.05, .45), sh = hum * Math.sin(t * 62) * .35, sp = (1 - io(seg(t, 3.45, 1.65))) * 5.2;
  c.save(); if (z > 0) { c.save(); c.globalCompositeOperation = 'screen'; const R = r * 2.3; c.fillStyle = rg(x, y, R, `rgba(186,120,255,${.55 * z})`, [.45, `rgba(130,60,230,${.26 * z})`], 'rgba(90,30,180,0)'); c.fillRect(x - R, y - R, 2 * R, 2 * R); c.restore(); soft(x, y + r * 1.38, r * .85, r * .10, .55 * z); }
  c.translate(x + sh, y); c.save(); c.rotate(-sp); c.drawImage(SP.h, -r, -r, 2 * r, 2 * r); c.restore(); c.drawImage(SP.l, -r, -r, 2 * r, 2 * r);
  /* šav po kojem će se otvoriti počne da svijetli */
  if (z > .6) { const s = seg(t, 4.9, .6); c.save(); c.globalCompositeOperation = 'screen'; c.lineCap = 'round'; for (const [w, a] of [[r * .13, .20], [r * .06, .45], [r * .020, 1]]) { c.strokeStyle = `rgba(150,255,214,${a * s})`; c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, r * .997, r * Math.sin(TL), 0, 0, Math.PI); c.stroke(); } c.restore(); } c.restore(); }
/* ---------- otvaranje i papir ---------- */
function open(D, t, o, u) { const x = 50, y = 65, r = 29, h = t - O5, low = y + 27 * u, hi = y - 32 * u;
  c.save(); c.globalCompositeOperation = 'screen'; const R = 78, g = .95 - .50 * seg(h, .2, 1.2); c.fillStyle = rg(x, y, R, `rgba(190,255,228,${g})`, [.22, `rgba(60,240,170,${g * .52})`], [.6, `rgba(120,60,230,${.30})`], 'rgba(60,10,120,0)'); c.fillRect(x - R, y - R, 2 * R, 2 * R);
  c.translate(x, y); c.rotate(t * .07); for (let i = 0; i < 18; i++) { c.rotate(TAU / 18); const a = (.13 + .06 * Math.sin(t * 1.3 + i * 2)) * o, w = 4 + 3 * (i % 3); c.fillStyle = lg(0, 0, 0, 100, `rgba(190,255,230,${a})`, 'rgba(120,255,200,0)'); c.beginPath(); c.moveTo(0, 0); c.lineTo(-w, 100); c.lineTo(w, 100); c.fill(); } c.restore();
  for (const d of [0, .14]) { const q = seg(h, d, .8); if (q > 0 && q < 1) { c.strokeStyle = `rgba(210,255,236,${.8 * (1 - q)})`; c.lineWidth = 2.4 * (1 - q) + .2; c.beginPath(); c.ellipse(x, y, 88 * out(q), 70 * out(q), 0, 0, TAU); c.stroke(); } }
  /* iskre */for (let i = 0; i < 46 * fx(); i++) { const q = h / (1 + (i % 7) * .16); if (q >= 1) continue; const a = i * 2.399, v = 26 + (i * 17) % 46, X = x + Math.cos(a) * v * out(q), Y = y + Math.sin(a) * v * .85 * out(q) + 16 * q * q; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = 1 - q; c.fillStyle = i % 3 ? '#d9fff0' : '#ffe6a6'; c.beginPath(); c.arc(X, Y, .35 + .5 * (i % 4) / 3, 0, TAU); c.fill(); c.restore(); }
  cannon(h - .15, 128, 120);
  /* gornja polovina se podigne i nagne, donja ostane kao zdjelica */
  c.save(); c.translate(x + 3 * u, hi); c.rotate(.20 * u); c.drawImage(SP.up, -r, -r, 2 * r, 2 * r); c.restore();
  soft(x, low + r * 1.10, r * .9, r * .09, .5 * o); c.save(); c.translate(x, low); c.rotate(-.03 * u); c.drawImage(SP.lo, -r, -r, 2 * r, 2 * r); c.restore();
  /* papir: izađe savijen, pa se raširi */
  const p1 = out(seg(h, .10, .45)), p2 = out(seg(h, .42, .55)); if (p1 > 0) { const w = mix(22, 98, p2), hh = 27, half2 = hh / 2, yy = mix(low - 4, y, p1), fl = Math.cos((1 - p2) * Math.PI * .92); c.save(); c.translate(x, yy); c.scale(mix(.5, 1, p1), mix(.5, 1, p1)); c.rotate(-.015 + .012 * Math.sin(t * 1.1));
    c.save(); c.shadowColor = 'rgba(8,0,20,.65)'; c.shadowBlur = 34; c.shadowOffsetY = 14; c.fillStyle = '#fff'; c.fillRect(-w / 2, -half2 * Math.max(.02, fl), w, half2 * (1 + Math.max(.02, fl))); c.restore();
    c.fillStyle = lg(0, 0, 0, half2, '#e9e0f5', [.12, '#fbf8ff'], '#ffffff'); c.fillRect(-w / 2, 0, w, half2); c.fillStyle = lg(0, -half2 * fl, 0, 0, '#ffffff', [.85, '#f6f1fc'], '#ddd1ee'); if (fl > 0) c.fillRect(-w / 2, -half2 * fl, w, half2 * fl); else { c.fillStyle = '#d9cdea'; c.fillRect(-w / 2, 0, w, -half2 * fl); }
    /* trag savijanja i blag sjaj sa strane */c.fillStyle = 'rgba(90,50,130,.16)'; c.fillRect(-w / 2, -.12, w, .24); for (const k of [-.25, .25]) { c.fillStyle = lg(w * k - 3, 0, w * k + 3, 0, 'rgba(90,50,130,0)', [.49, 'rgba(90,50,130,.10)'], [.51, 'rgba(255,255,255,.7)'], 'rgba(255,255,255,0)'); c.fillRect(w * k - 3, -half2 * Math.max(0, fl), 6, half2 * (1 + Math.max(0, fl))); }
    const q = seg(h, .62, .35); if (q) { c.save(); c.globalAlpha = q; fit(UP(D.type), -.4, 6.4, 18.5, 90, PU); c.restore(); const s = ((h - 1) * .55 % 3) * 130 - 75; c.save(); c.beginPath(); c.rect(-w / 2, -half2, w, hh); c.clip(); c.globalCompositeOperation = 'screen'; c.fillStyle = lg(s - 12, 0, s + 12, 8, 'rgba(0,230,138,0)', 'rgba(150,255,215,.32)', 'rgba(0,230,138,0)'); c.fillRect(-w / 2, -half2, w, hh); c.restore(); } c.restore(); }
  const f = (1 - seg(h, .02, .42)) ** 2; if (f > 0) { c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = rg(x, y, 105, `rgba(255,255,255,${f})`, [.28, `rgba(214,255,238,${.85 * f})`], [.6, `rgba(110,230,190,${.35 * f})`], 'rgba(60,120,160,0)'); c.fillRect(-60, -60, 220, 240); c.restore(); }
  fallc(h - 1.6, 130, 30); }
return Object.assign(scene, { prepare, busy: () => !!busy });
}
