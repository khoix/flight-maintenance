// Keeps a copy of the game so it opens without a connection. Online, the newest version always wins.
const CACHE = 'pro-super-v1';
const FILES = ['./', 'manifest.webmanifest', 'icons/favicon.png', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/barlow-latin-500-normal.woff2', 'fonts/barlow-latin-700-normal.woff2', 'fonts/black-ops-one-latin-400-normal.woff2'];
const PAGE = new URL('./', self.registration.scope).href;

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
// Other sites can share this address, so only this game's old copies are removed.
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('pro-super-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

async function newest(request, key) {
  const cache = await caches.open(CACHE), kept = await cache.match(key);
  const live = fetch(request).then(async r => { if (r.ok) await cache.put(key, r.clone()); return r; });
  if (!kept) return live;
  // On a very slow connection, open the kept copy instead of waiting.
  live.catch(() => {});
  return Promise.race([live.then(r => r.ok ? r : kept, () => kept), new Promise(done => setTimeout(done, 4000, kept))]);
}

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(PAGE)) return;
  const path = url.href.slice(PAGE.length).split(/[?#]/)[0];
  if (path === '' || path === 'index.html') e.respondWith(newest(e.request, PAGE));
  else if (FILES.includes(path)) e.respondWith(newest(e.request, PAGE + path));
});
