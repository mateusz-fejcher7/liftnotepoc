// Bump the version whenever you change any cached file.
const CACHE = 'liftnote-poc-v5';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting(); // don't wait for old copies of the app to close
  e.waitUntil(caches.open(CACHE).then(c =>
    c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); // skip the browser's HTTP cache
});

self.addEventListener('activate', e =>
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(
      keys.filter(k => k.startsWith('liftnote-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

// Network first, so a new version shows up when online; saved copy when offline or the network is slow.
async function respond(request) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(request.url, { cache: 'no-cache', signal: AbortSignal.timeout(3000) });
    if (res.ok) await cache.put(request, res.clone());
    return res;
  } catch {
    return (await cache.match(request, { ignoreSearch: true })) || fetch(request);
  }
}

self.addEventListener('fetch', e => {
  if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin)
    e.respondWith(respond(e.request));
});
