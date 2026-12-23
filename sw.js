/* Service worker — ChefDice by RAXDEV. Change VERSION on every release. */
const VERSION = '3.0.3', C = 'chefdice-' + VERSION;
const SHELL = ['./', 'index.html', 'styles.css', 'engine.js', 'art.js', 'app.js', 'rx.js', 'icons.svg', 'manifest.webmanifest', 'icon.svg', 'img/icon-192.png', 'img/icon-512.png', 'data/recipes.json', 'data/ingredients.json'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
// stale-while-revalidate for everything same-origin (i18n/<lang>.json is cached lazily on first use)
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  /* RAXDEV Cloud in katalog vedno iz omrežja (brez povezave aplikacija teče naprej brez prijave) */
  { const p = new URL(e.request.url).pathname; if (p.startsWith('/assets/') || p === '/catalog.json') return; }
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit || c.match('index.html'));
    return hit || net;
  }));
});
