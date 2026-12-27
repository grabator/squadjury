// Slika za dijeljenje, 1080 x 1350: ista kartica kao na zadnjem ekranu.
const PU = '#2c073a', GR = '#00e68a', LI = '#cbb5ee', RE = '#ff4a5f';

// ime tima u najviše dva reda, prelom na razmaku najbližem sredini
export function teamLines(name) {
  const s = name.trim().toUpperCase();
  if (s.length <= 10) return [s];
  const cuts = [...s].map((c, i) => (c === ' ' ? i : -1)).filter((i) => i > 0).sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2));
  return cuts.length ? [s.slice(0, cuts[0]), s.slice(cuts[0] + 1).trim()] : [s];
}

export function drawCard(cv, D, { fit, tx, stad }) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  const grad = (x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
  const ba = (s, x, y, z, w, col, al = 'left') => { g.font = `${w} ${z}px Ba, system-ui, sans-serif`; g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillStyle = col; g.fillText(s, x, y); };
  g.fillStyle = LI; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.6; g.drawImage(stad, 0, 0, W, W * 2); g.restore();
  // konfete, uvijek iste
  const C = [GR, '#fff', RE, '#ffd34d', '#ff9ad0', PU];
  for (let i = 0; i < 70; i++) {
    const x = (i * 0.6180339 % 1) * W, y = (i * 0.7548777 % 1) * H;
    if (y < 125 && x > 300 && x < 780) continue; // ne preko naslova
    g.save(); g.translate(x, y); g.rotate(i * 2.4); g.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(i * 1.7))); g.fillStyle = C[i % 6]; g.globalAlpha = 0.9;
    if (i % 5) g.fillRect(-13, -7, 26, 14); else { g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); }
    g.restore();
  }
  ba('FPL Wrapped 26/27', W / 2, 88, 46, 700, PU, 'center');

  const x = 80, y = 126, w = W - 160, h = H - 196, r = 48;
  g.save(); g.shadowColor = 'rgba(18,2,26,.5)'; g.shadowBlur = 60; g.shadowOffsetY = 26; g.fillStyle = PU; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.restore();
  g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip();
  g.fillStyle = grad(x, y, x + w * 0.5, y + h, '#451058', '#22042e'); g.fillRect(x, y, w, h);
  const T = teamLines(D.team), hh = T.length > 1 ? 350 : 262, px = x + 54, iw = w - 108;
  g.fillStyle = grad(x, y, x + w, y + 80, GR, '#5cf5b8'); g.fillRect(x, y, w, hh);
  T.forEach((l, i) => fit(l, px, y + 140 + i * 116, 138, iw, PU, 'left', g));
  ba(D.type, px, y + hh - 34, 44, 700, PU);

  const st = [
    [D.total.toLocaleString('en-GB'), D.total === 1 ? 'point' : 'points'], D.top ? [`Top ${D.top}%`, 'overall'] : [String(D.weeks), 'gameweeks'],
    [String(D.best.points), 'best gameweek'], [String(D.bench), 'left on the bench'],
    [String(D.captains.length), D.captains.length === 1 ? 'captain' : 'different captains'], [D.star.n, `${D.star.pts} ${D.star.pts === 1 ? 'point' : 'points'}`]
  ];
  const foot = y + h - 48, two = D.arrows.length > 22, sh = D.arrows.length ? (two ? 182 : 142) : 0, sy = foot - 62 - sh, top = y + hh, row = (sy - top - 16) / 3;
  st.forEach(([a, b], i) => { const X = px + (i % 2) * (iw / 2 + 14), Y = top + Math.floor(i / 2) * row + row / 2 + 26; fit(a, X, Y - 6, 98, iw / 2 - 24, GR, 'left', g); ba(b, X, Y + 46, 36, 500, '#fff'); });

  if (sh) {
    g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.roundRect(px - 14, sy, iw + 28, sh, 24); g.fill();
    const n = two ? Math.ceil(D.arrows.length / 2) : D.arrows.length, step = Math.min(iw / n, 52), z = Math.min(step * 0.86, 38);
    D.arrows.forEach((a, i) => {
      g.save(); g.translate(px + 8 + (i % n) * step + z / 2, sy + 44 + Math.floor(i / n) * 42); g.scale(z / 10, z / 10 * (a.dir < 0 ? -1 : 1)); g.fillStyle = a.dir > 0 ? GR : a.dir < 0 ? RE : LI; g.beginPath();
      if (a.dir) for (const [X, Y] of [[0, -4], [4, 0.5], [1.6, 0.5], [1.6, 4], [-1.6, 4], [-1.6, 0.5], [-4, 0.5]]) g.lineTo(X, Y); else g.rect(-3.5, -1.2, 7, 2.4);
      g.fill(); g.restore();
    });
    let X = px + 8; const Y = sy + sh - 32;
    if (D.streak > 1) { const s = `${D.streak} green arrows in a row. `; ba(s, X, Y, 34, 700, GR); X += g.measureText(s).width; }
    ba(`${D.green} green, ${D.red} red.`, X, Y, 34, 500, '#fff');
  }
  ba('squadjury.com/wrapped', px, foot, 38, 700, '#fff'); ba('@fpl_graba', x + w - 54, foot, 38, 700, '#fff', 'right');
  g.restore();
  return cv;
}
