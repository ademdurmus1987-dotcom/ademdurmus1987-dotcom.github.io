/* Kabuk önbellekte; ses ve resimler ilk kullanımda saklanır. Kodda ağ önceliklidir, böylece güncelleme hemen görünür. */
const V = 'pandalingo2-v19', MEDIA = 'pandalingo2-media-v3';
const SHELL = ['./', 'app.css', 'manifest.webmanifest', 'icons/icon-192.png', ...['data', 'parts', 'teach', 'match', 'store', 'audio', 'rig', 'ui', 'lesson', 'parent', 'games', 'scene', 'closet', 'app'].map(f => `js/${f}.js`), ...['fredoka-latin-wght-normal', 'nunito-latin-ext-wght-normal', 'nunito-latin-wght-normal', 'panda-tr-500', 'panda-tr-600', 'panda-tr-700'].map(f => `fonts/${f}.woff2`), 'audio/index.json', 'audio/ui.bin', 'audio/u1.bin', 'audio/parts.bin', 'audio/teach.bin', 'audio/sfx.bin', 'audio/sfx.json'];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(SHELL))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('pandalingo2') && n !== V && n !== MEDIA).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/ears\/model/.test(u.pathname)) return; // model tarayıcının veritabanında saklanır
  if (/\/(art|fonts|icons|ears)\//.test(u.pathname)) return e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => { if (x.ok) { const c = x.clone(); e.waitUntil(caches.open(MEDIA).then(k => k.delete(r, { ignoreSearch: true }).then(() => k.put(r, c)))); } return x; }).catch(() => caches.match(r, { ignoreSearch: true }).then(o => o || Response.error())))); // yeni resim gelince eskisi silinir; çevrimdışıyken yenisi yoksa eskisi gösterilir
  // kod ve ses paketleri birlikte güncellensin: ağ önce, çevrimdışıysa önbellek
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(x => { if (x.ok) { const c = x.clone(); e.waitUntil(caches.open(V).then(k => k.put(r, c))); } return x; }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
