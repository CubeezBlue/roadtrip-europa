// Service worker: deja la app usable sin internet.
// - App (HTML, JS, CSS, íconos): se guarda y se usa aunque no haya conexión.
// - Mapas: guarda las partes del mapa que ya viste (hasta ~2000).
// - Rutas, clima, cotizaciones y lugares cercanos: usa la red y, si no hay, la última respuesta guardada.
const V = 'v2';
const APP = 'app-' + V, TILES = 'tiles-' + V, API = 'api-' + V, FONTS = 'fonts-' + V;
const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/icon-180.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => !k.endsWith(V)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trim(name, max) {
  const c = await caches.open(name), ks = await c.keys();
  for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]);
}
async function cacheFirst(req, name, max) {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok || res.type === 'opaque') { c.put(req, res.clone()); if (max) trim(name, max); }
  return res;
}
async function networkFirst(req, name) {
  const c = await caches.open(name);
  try {
    const res = await fetch(req);
    if (res.ok) c.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await c.match(req);
    if (hit) return hit;
    throw err;
  }
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => { caches.open(APP).then(c => c.put('/index.html', res.clone())); return res; }).catch(() => caches.match('/index.html')));
    return;
  }
  if (u.origin === location.origin) { e.respondWith(cacheFirst(req, APP)); return; }
  if (u.hostname.endsWith('tile.openstreetmap.org')) { e.respondWith(cacheFirst(req, TILES, 2000)); return; }
  if (u.hostname.includes('fonts.g')) { e.respondWith(cacheFirst(req, FONTS)); return; }
  if (/(routing\.openstreetmap\.de|api\.open-meteo\.com|api\.frankfurter\.app|nominatim\.openstreetmap\.org)$/.test(u.hostname)) { e.respondWith(networkFirst(req, API)); return; }
});
