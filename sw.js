// Bump the version whenever you change any cached file.
const CACHE = 'liftnote-poc-v2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e =>
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));

self.addEventListener('activate', e =>
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('liftnote-') && k !== CACHE).map(k => caches.delete(k))))));

self.addEventListener('fetch', e =>
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request))));
