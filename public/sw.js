// Service worker: aplikacija radi i bez mreže (zadnja učitana verzija), podaci uvijek prvo sa mreže.
const V = 'fm-v30';
const VIEWS = ['pregled', 'tim', 'kapiten', 'transferi', 'raspored', 'uzivo', 'liga', 'trofeji', 'kutak', 'rotacija', 'defcon', 'bonus', 'match'].map((v) => '/js/views/' + v + '.js');
const SHELL = ['/', '/css/app.css', '/js/boot.js', '/js/app.js', '/js/api.js', '/js/model.js', '/js/state.js', '/js/ui.js', '/js/dd.js', '/js/i18n.js', '/img/brand/mark.svg', '/img/pattern.svg', ...VIEWS, '/fonts/space-grotesk-latin.woff2', '/fonts/barlow-condensed-800.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // SquadJury (/jury, njegov API i linkovi za dijeljenje) ima svoj service worker
  if (/^\/(jury|t|r|l|u|embed)(\/|$)/.test(u.pathname) || (u.pathname.startsWith('/api/') && !/^\/api\/(bootstrap|fixtures|entry|live|league|element|team)(\/|$)/.test(u.pathname))) return;
  // FPL Wrapped je odvojena stranica: uvijek svježa sa mreže, a podaci tima se ne spremaju u keš
  if (/^\/wrapped(\/|$)/.test(u.pathname) || (e.request.referrer && /^\/wrapped(\/|$)/.test(new URL(e.request.referrer).pathname))) return;
  if (u.pathname.startsWith('/api/')) {
    e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(V).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(V).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('/'))));
});
