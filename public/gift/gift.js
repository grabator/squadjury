(() => {
const $ = (s, r = document) => r.querySelector(s), app = $('.app');
const POOL = window.GIFTS.pool, GW = window.GIFTS.gw, X = window.GIFTS;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const RAR = { legendary: '#f6c24a', epic: '#e0545c', rare: '#efe9db' }, W = { legendary: 2, epic: 3, rare: 3 };
const KEY = 'gift-gw' + GW, save = () => { if (X.demo) return; try { localStorage.setItem(KEY, JSON.stringify({ opened, shared, seen, last: prize === 'coal' ? 'coal' : prize && prize.n })); } catch {} };
let owned = [], opened = 0, shared = false, busy = false, taps = 0, prize = null, seen = [];

/* ---------- snow and particles ---------- */
const cv = $('#fx'), cx = cv.getContext('2d'); let vw, vh, dpr, flakes = [], bits = [];
const rnd = (a, b) => a + Math.random() * (b - a);
function size() { dpr = Math.min(2, devicePixelRatio || 1); vw = app.clientWidth; vh = app.clientHeight; cv.width = vw * dpr; cv.height = vh * dpr;
  flakes = calm ? [] : Array.from({ length: Math.min(110, vw * vh / 6500 | 0) }, () => { const z = Math.random(); return { x: rnd(0, vw), y: rnd(0, vh), r: .7 + z * z * 2.6, v: 14 + z * 38, a: .2 + z * .6, p: rnd(0, 6) }; }); }
addEventListener('resize', size); size();
function burst(x, y, n, cols, pow, o = {}) { if (calm) n = n / 5 | 0;
  for (let i = 0; i < n; i++) { const a = o.up ? rnd(-2.6, -.54) : rnd(0, 6.28), s = pow * (.25 + Math.random() ** 1.6);
    bits.push({ x: x + rnd(-1, 1) * (o.w || 8), y: y + rnd(-6, 6), vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: o.g ?? 620, d: o.d ?? 1.5, s: rnd(...(o.s || [3, 8])), r: rnd(0, 6), vr: rnd(-9, 9), t: 0, l: rnd(...(o.l || [.7, 1.7])), c: cols[Math.random() * cols.length | 0], k: o.k || 0 }); } }
let last = performance.now();
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, vw, vh); cx.fillStyle = '#fff';
  for (const f of flakes) { f.y += f.v * dt; f.p += dt; f.x += Math.sin(f.p) * 9 * dt; if (f.y > vh + 4) { f.y = -4; f.x = rnd(0, vw); } const m = app.dataset.s === 'home' ? Math.max(0, Math.min(1, (vh * .84 - f.y) / 60)) : 1; cx.globalAlpha = f.a * m; cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill(); }
  bits = bits.filter((b) => (b.t += dt) < b.l);
  for (const b of bits) { b.vx *= 1 - b.d * dt; b.vy = b.vy * (1 - b.d * dt) + b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; const k = 1 - b.t / b.l;
    cx.globalAlpha = b.k ? k * .35 : Math.min(1, k * 2); cx.fillStyle = b.c;
    if (b.k) { cx.beginPath(); cx.arc(b.x, b.y, b.s * (1.8 - k), 0, 7); cx.fill(); }
    else { cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); const q = b.s * (.45 + .55 * k); cx.fillRect(-q / 2, -q / 2, q, q * Math.abs(Math.cos(b.r * 1.3)) + 1); cx.restore(); } }
  cx.globalAlpha = 1; requestAnimationFrame(frame); }
requestAnimationFrame(frame);

/* ---------- which gift holds what: one coal, five players ---------- */
const boxes = [...document.querySelectorAll('.g')]; let deal = [];
function draw(list) { let t = list.reduce((s, p) => s + W[p.r], 0) * Math.random(); return list.find((p) => (t -= W[p.r]) <= 0) || list[0]; }
function shuffle() { let left = POOL.filter((p) => !seen.includes(p.n) && !owned.includes(p.n)); if (left.length < 6) left = POOL.slice(); deal = [];
  for (let i = 0; i < 5; i++) { const p = draw(left); left = left.filter((q) => q !== p); deal.push(p); }
  if (!seen.includes('coal')) deal[4] = 'coal';
  deal = [...deal, draw(left)].sort(() => Math.random() - .5); }
shuffle();

/* ---------- opening ---------- */
const big = $('.big'), lid = $('.big .lid'), core = $('.big .core'), body = $('.big .body'), halo = $('.halo'), open = $('.open');
const STEP = [[0, 1], [2, 3, 6], [4, 5, 7]];
const mid = () => { const r = big.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * .55, r.width]; };
async function pick(i) { if (busy) return; busy = true; prize = deal[i]; taps = 0;
  const from = boxes[i].getBoundingClientRect(), cs = boxes[i].dataset; big.style.setProperty('--r1', cs.a); big.style.setProperty('--r2', cs.b);
  document.querySelectorAll('.big .crk,.pips i').forEach((e) => e.classList.remove('on')); core.style.opacity = 0; halo.style.opacity = 0;
  app.style.setProperty('--rar', '#f6c24a'); for (const e of [big, lid, body]) e.getAnimations().forEach((a) => a.cancel());
  $('.open h2').textContent = 'Crack it open'; $('.pips').style.opacity = 1; $('.home').classList.add('picked'); open.hidden = false; app.dataset.s = 'open';
  const to = big.getBoundingClientRect(), k = from.width / to.width;
  big.animate([{ transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px,${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${k})` }, { transform: 'translate(0,-14px) scale(1.06)', offset: .72 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.7,.2,1)' });
  $('.home').animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: .28, filter: 'blur(5px)' }], { duration: 500, fill: 'forwards' });
  $('.open h2').animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 260, fill: 'backwards', easing: 'ease-out' });
  await wait(560); busy = false; $('.tapbtn').focus({ preventScroll: true }); }
const shake = (a, ms, n) => big.animate(Array.from({ length: n + 1 }, (_, i) => ({ transform: i === n ? 'none' : `translate(${(i % 2 ? 1 : -1) * a * (1 - i / n)}px,${i === 1 ? -a : 0}px) rotate(${(i % 2 ? 1 : -1) * a * .55 * (1 - i / n)}deg) scale(${1 + .05 * (1 - i / n)})` })), { duration: ms, easing: 'ease-out' });
async function tap() { if (busy || taps > 2) return; const n = taps++; const [x, y, w] = mid();
  STEP[n].forEach((k) => $('.big .k' + k).classList.add('on')); document.querySelectorAll('.pips i')[n].classList.add('on');
  try { navigator.vibrate && navigator.vibrate([18, 30, 70][n]); } catch {}
  burst(x, y, 16 + n * 14, ['#4b4857', '#33313c', '#ffd977', '#fff1c9'], 260 + n * 110, { w: w * .35 });
  core.style.transition = 'opacity .3s'; core.style.opacity = [.18, .45, 1][n]; halo.style.opacity = [.05, .13, .34][n];
  if (n < 2) { shake(9 + n * 8, 420, 7); $('.open h2').textContent = ['Again', 'One more'][n]; return; }
  busy = true; $('.open h2').textContent = ''; $('.pips').style.opacity = 0;
  if (!calm) { big.animate(Array.from({ length: 19 }, (_, i) => ({ transform: `translate(${rnd(-1, 1) * i * .55}px,${rnd(-1, 1) * i * .45}px) scale(${1 + i * .006})` })), { duration: 640, fill: 'forwards' }); await wait(700); }
  await finale(x, y, w); }
async function finale(x, y, w) { const c = prize === 'coal', top = y - w * .15; opened++; seen.push(c ? 'coal' : prize.n); save();
  app.style.setProperty('--rar', c ? '#5d5967' : RAR[prize.r]);
  const s = Math.random() < .5 ? -1 : 1;
  lid.animate([{ transform: 'none' }, { transform: `translate(${s * 26}px,-150px) rotate(${s * 28}deg)`, offset: .35 }, { transform: `translate(${s * 110}px,${-vh * .55}px) rotate(${s * 150}deg)`, opacity: 1 }], { duration: c ? 900 : 780, easing: 'cubic-bezier(.15,.7,.4,1)', fill: 'forwards' });
  if (c) { core.style.opacity = 0; halo.style.opacity = 0; burst(x, top, 60, ['#6a6673', '#4b4854', '#85808c'], 210, { up: 1, g: -60, d: 2.4, s: [10, 30], l: [.9, 1.9], k: 1, w: w * .35 }); }
  else { $('.flash').animate([{ opacity: 0 }, { opacity: .95, offset: .12 }, { opacity: 0 }], { duration: 760, easing: 'ease-out' }); const col = { legendary: ['#ffd977', '#f6c24a', '#fff3cf', '#ffffff'], epic: ['#ff8d8f', '#e0545c', '#ffd977', '#fff'], rare: ['#fff', '#efe9db', '#ffd977'] }[prize.r];
    burst(x, top, { legendary: 190, epic: 130, rare: 90 }[prize.r], col, 1050, { up: 1, w: w * .35, s: [4, 11], l: [1.1, 2.7], g: 760, d: 1.1 }); halo.style.opacity = prize.r === 'legendary' ? .4 : .24; }
  big.animate([{ transform: 'scale(1.1)', opacity: 1 }, { transform: 'translateY(60px) scale(.9)', opacity: 1, offset: .45 }, { transform: 'translateY(260px) scale(.7)', opacity: 0 }], { duration: 720, fill: 'forwards', easing: 'ease-in' });
  await wait(c ? 520 : 330); show(c); busy = false; }

/* ---------- result ---------- */
const shirt = ([a, b]) => `<svg viewBox="0 0 200 190" aria-hidden="true"><g stroke="#0b0b0e" stroke-width="5" stroke-linejoin="round"><path d="M66 14L22 36L4 86L40 98L48 82V178Q100 190 152 178V82L160 98L196 86L178 36L134 14Q100 40 66 14Z" fill="${a}"/><path d="M22 36L4 86L40 98L52 62ZM178 36L196 86L160 98L148 62ZM66 14Q100 40 134 14L126 10Q100 28 74 10Z" fill="${b}"/></g><path d="M60 62V170" stroke="#fff" stroke-width="9" opacity=".16" stroke-linecap="round"/></svg>`;
const XI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.2 2.3h3.4l-7.4 8.4 8.7 11.5h-6.8l-5.3-7-6.1 7H1.3l7.9-9L.9 2.3h7l4.8 6.4zm-1.2 17.9h1.9L7 4.2H5z"/></svg>';
function show(c) { const p = prize, el = $('.card'); open.hidden = false; app.dataset.s = 'card';
  el.className = 'card ' + (c ? 'c' : 'r-' + p.r);
  el.innerHTML = c ? `<div class="tag">Coal</div><div class="art">${X.coal}</div><h3>Haaland</h3><p class="why">${X.coalOwn}% of managers already have him.<br>That is not a gift. That is a sock.</p><div class="st two"><div><b>${X.coalOwn}%</b><span>owned</span></div><div><b>0 places</b><span>gained on anyone</span></div></div>`
    : `${X.sprig}<div class="tag">${p.r[0].toUpperCase() + p.r.slice(1)} gift</div><div class="art">${shirt(p.c)}</div><h3${p.n.length > 9 ? ' class="long"' : ''}>${p.n}</h3><p class="club">${p.club} ${p.pos}</p><div class="st"><div><b data-n="${p.own}" data-e="%">${p.own}%</b><span>owned</span></div><div><b data-n="${p.xgi}" data-f="2">${p.xgi.toFixed(2)}</b><span>xGI per 90</span></div><div><b data-n="${p.price}" data-b="£" data-e="m" data-f="1">£${p.price.toFixed(1)}m</b><span>price</span></div></div><div class="fx3">${p.fx.map((f) => `<div class="m${f[3]}"><small>GW${f[0]}</small>${f[1]} ${f[2]}</div>`).join('')}</div><p class="why">In GW${p.gw} he gets ${p.opp}, who have let in <b>${p.k} goals to ${p.g}</b>.</p>`;
  $('.res').hidden = false; buttons(c);
  el.animate(c ? [{ transform: 'translateY(-70vh) rotate(-7deg)' }, { transform: 'translateY(0) rotate(1.5deg)', offset: .52, easing: 'ease-out' }, { transform: 'translateY(-26px) rotate(0)', offset: .7, easing: 'ease-in' }, { transform: 'none' }] : [{ transform: 'translateY(150px) rotateY(-115deg) scale(.45)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'translateY(-14px) rotateY(14deg) scale(1.05)', offset: .66 }, { transform: 'rotateY(-4deg) scale(.99)', offset: .84 }, { transform: 'none' }], { duration: c ? 780 : 980, easing: c ? 'cubic-bezier(.5,0,.9,.6)' : 'cubic-bezier(.2,.7,.3,1)' });
  $('.tag').animate([{ transform: 'translateX(-50%) scale(2.6)', opacity: 0 }, { transform: 'translateX(-50%) scale(.92)', opacity: 1, offset: .7 }, { transform: 'translateX(-50%) scale(1)' }], { duration: 380, delay: 820, fill: 'backwards', easing: 'ease-in' });
  $('.act').animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 1150, fill: 'backwards', easing: 'ease-out' });
  if (c) { const h = $('.card .hat'); h.style.transformBox = 'fill-box'; h.style.transformOrigin = '50% 100%'; h.animate([{ transform: 'translateY(-230px) rotate(-40deg)', opacity: 0 }, { transform: 'translateY(0) rotate(6deg)', opacity: 1, offset: .6 }, { transform: 'translateY(-16px) rotate(-3deg)', offset: .78 }, { transform: 'none' }], { duration: 720, delay: 860, fill: 'backwards', easing: 'ease-in' }); }
  else { $('.sprig').animate([{ transform: 'translateY(-70px)', opacity: 0 }, { transform: 'translateY(7px)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 520, delay: 640, fill: 'backwards' });
    if (!calm) el.querySelectorAll('[data-n]').forEach((b) => { const d = b.dataset, n = +d.n, f = d.f ? +d.f : String(d.n).includes('.') ? 1 : 0, t0 = performance.now() + 420; const go = (t) => { const k = Math.max(0, Math.min(1, (t - t0) / 700)), e = 1 - (1 - k) ** 3; b.textContent = (d.b || '') + (n * e).toFixed(f) + (d.e || ''); if (k < 1) requestAnimationFrame(go); }; go(performance.now()); }); } }
function buttons(c) { const more = opened < 2, a = $('.act');
  const t = c ? `Santa gave me coal 😭 It was Haaland, ${X.coalOwn}% owned.\n\nOpen yours from @fpl_graba 🎁` : `I unwrapped ${prize.r === 'epic' ? 'an' : 'a'} ${prize.r} gift: ${prize.n}, ${prize.own}% owned 👀\n\nOpen yours from @fpl_graba 🎁`;
  const u = 'https://x.com/intent/post?text=' + encodeURIComponent(t) + '&url=' + encodeURIComponent(X.share(c ? 'coal' : prize));
  a.innerHTML = more && shared ? `<button class="btn p" data-again>Open my second gift</button>` : `<a class="btn p" data-share target="_blank" rel="noopener" href="${u}">${XI}${more ? 'Share and open one more' : 'Share on X'}</a>`;
  a.innerHTML += '<a class="btn o" target="_blank" rel="noopener" href="https://x.com/intent/follow?screen_name=fpl_graba">Follow @fpl_graba</a>' + (more ? '' : `<p class="note">That was your last gift. Good luck in GW${GW}!${X.demo ? ' <button class="own" data-reset>Play the demo again</button>' : ''}</p>`);
  const s = $('[data-share]', a); if (s) s.onclick = () => { if (shared || !more) return; shared = true; save(); setTimeout(() => { buttons(c); $('[data-again]').animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 420); }, 500); };
  const g = $('[data-again]', a); if (g) g.onclick = home; const r = $('[data-reset]', a); if (r) r.onclick = () => { opened = 0; shared = false; seen = []; home(); }; }
function home() { shuffle(); open.hidden = $('.res').hidden = true; halo.style.opacity = 0; app.dataset.s = 'home'; const h = $('.home'); h.classList.remove('picked'); h.style.opacity = ''; big.style.opacity = ''; h.getAnimations().forEach((a) => a.cancel());
  h.animate([{ opacity: .2 }, { opacity: 1 }], 400); $('.hint').textContent = opened ? 'Go on, pick your second gift.' : X.hint;
  boxes.forEach((b, i) => b.animate([{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'translateY(6px)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 480, delay: 60 * i, fill: 'backwards' })); }

/* ---------- FPL ID ---------- */
$('.own').onclick = () => { $('.own').hidden = true; $('.fld').hidden = false; $('.fld input').focus(); };
$('.fld').onsubmit = async (e) => { e.preventDefault(); const id = $('.fld input').value.replace(/\D/g, ''); if (!id) return; $('.hint').textContent = 'Checking your team';
  try { owned = await X.team(id); shuffle(); $('.fld').hidden = true; $('.hint').textContent = 'Done. Your gifts are all players you do not own.'; } catch { $('.hint').textContent = X.teamError; } };
boxes.forEach((b, i) => b.onclick = () => pick(i)); $('.tapbtn').onclick = tap;
$('.hint').textContent = X.hint;
if (!X.demo) {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.opened) { opened = s.opened; shared = !!s.shared; seen = s.seen || [];
    prize = s.last === 'coal' ? 'coal' : POOL.find((p) => p.n === s.last) || null;
    if (prize && (opened > 1 || !shared)) { app.style.setProperty('--rar', prize === 'coal' ? '#5d5967' : RAR[prize.r]); $('.home').classList.add('picked'); $('.home').style.opacity = .28; big.style.opacity = 0; $('.pips').style.opacity = 0; halo.style.opacity = prize === 'coal' ? 0 : .24; show(prize === 'coal'); }
    else { shuffle(); $('.hint').textContent = 'Go on, pick your second gift.'; } } } catch {}
  X.live().then((live) => { for (const p of POOL.slice()) { const l = live[p.t + '|' + p.n]; if (!l) continue; p.own = l.own; p.price = l.price; if (l.out && prize !== p) POOL.splice(POOL.indexOf(p), 1); }
    if (live.coal) X.coalOwn = live.coal; if (!busy && app.dataset.s === 'home') shuffle(); }).catch(() => {});
}
if (X.demo) window.__gift = { force: (n) => { deal = deal.map(() => n === 'coal' ? 'coal' : POOL.find((p) => p.n === n)); } };
})();
