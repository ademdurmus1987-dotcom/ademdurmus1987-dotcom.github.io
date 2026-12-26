/* Kabuk (V) her sürümde yenilenir. Resimler ve ses paketleri (MEDIA) sürümler arasında kalır: adreslerinde sürümleri yazar,
   yalnızca değişen yeniden iner. Onları js/offline.js indirir. Kodda ağ önceliklidir, böylece güncelleme hemen görünür. */
const V = 'pandalingo2-v20', MEDIA = 'pandalingo2-media-v3';
const SHELL = ['./', 'gizlilik.html', 'app.css', 'manifest.webmanifest', 'icons/icon-192.png', ...['data', 'parts', 'teach', 'match', 'store', 'audio', 'offline', 'rig', 'ui', 'lesson', 'parent', 'games', 'scene', 'closet', 'show', 'app'].map(f => `js/${f}.js`), ...['fredoka-latin-wght-normal', 'nunito-latin-ext-wght-normal', 'nunito-latin-wght-normal', 'panda-tr-500', 'panda-tr-600', 'panda-tr-700'].map(f => `fonts/${f}.woff2`), 'audio/index.json', 'audio/sfx.json'];
const keep = (e, r, x) => { const c = x.clone(); e.waitUntil(caches.open(MEDIA).then(k => k.put(r, c).then(() => k.keys(r, { ignoreSearch: true })).then(o => Promise.all(o.filter(q => q.url !== r.url).map(q => k.delete(q)))))); return x; }; // yenisi gelince eskisi silinir
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'no-cache' }))))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('pandalingo2') && n !== V && n !== MEDIA).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/ears\/model/.test(u.pathname) || r.headers.get('x-indir')) return; // model tarayıcının veritabanında saklanır; x-indir: js/offline.js indiriyor, kendisi saklar
  if (/\/audio\/\w+\.bin$/.test(u.pathname) && u.search) return e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => x.ok ? keep(e, r, x) : x))); // eski sürüm verilmez: dizini tutmaz
  if (/\/(art|fonts|icons|ears)\//.test(u.pathname)) return e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => x.ok ? keep(e, r, x) : x).catch(() => caches.match(r, { ignoreSearch: true }).then(o => o || Response.error())))); // çevrimdışıyken yeni resim yoksa eskisi gösterilir
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(x => { if (x.ok && !/\.bin$/.test(u.pathname)) { const c = x.clone(); e.waitUntil(caches.open(V).then(k => k.put(r, c))); } return x; }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
