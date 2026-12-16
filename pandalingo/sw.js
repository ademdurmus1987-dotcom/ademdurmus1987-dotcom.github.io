// PandaLingo — çevrimdışı önbellek (internet yokken de açılır)
const CACHE = 'pandalingo-v11';
const CORE = ['./', './index.html', './manifest.webmanifest',
  './img/panda_idle.png', './img/panda_thinking.png', './img/panda_happy.png', './img/panda_encourage.png',
  './icons/icon-180.png', './icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
