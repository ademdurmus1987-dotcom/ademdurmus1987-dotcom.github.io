/* Kabuk = sayfa, kod, yazı tipleri, ses dizini. SHELL her dosyanın içeriğinin özetini yazar (tools/pack-hash.js; elle değiştirme).
   Yeni sürüm arka planda iner; ancak HEPSİ inmiş ve özeti tutuyorsa birlikte devreye girer. Ağ yarıda koparsa eski sürüm bozulmadan sürer,
   inenler boşa gitmez. Sayfa her zaman cihazdaki takımdan açılır: ağ zayıfken de hemen gelir, eski dosya ile yenisi karışmaz
   (tek istisna: yeni takım tam sayfa açılırken devreye girerse; index.html o sayfayı hemen yeniler. Sınayan: tools/test/gecis.cjs ust).
   Yeni sürüm gelince sayfayı index.html yeniler. Resimler ve ses paketleri (MEDIA) sürümler arasında kalır: adreslerinde sürümleri yazar,
   yalnızca değişen yeniden iner. Onları js/offline.js indirir. */
const V = 'pandalingo2-v25', MEDIA = 'pandalingo2-media-v3';
const SHELL = {"./":"17c9a36a","gizlilik.html":"ac724132","app.css":"f7fcca4f","manifest.webmanifest":"db111013","icons/icon-192.png":"40766462","js/app.js":"b06e775a","js/audio.js":"de291147","js/closet.js":"51af01f0","js/data.js":"b6e8dd0d","js/games.js":"e5810db8","js/lesson.js":"6232c5b4","js/match.js":"b56faeaa","js/offline.js":"f4fe1ea6","js/parent.js":"caf18b00","js/parts.js":"65621b11","js/rig.js":"dbf2881e","js/scene.js":"1cfb645f","js/show.js":"93005ced","js/store.js":"4fbedd27","js/teach.js":"53a1b3ed","js/ui.js":"83b5486f","js/yeni.js":"ccedb38f","math/camp.css":"e48f0d06","math/camp.js":"b950ed66","math/geo.css":"cbcb0c76","math/geo.js":"e0833c59","math/numbers.css":"5799e850","math/numbers.js":"c5c5e81c","math/ops.css":"6c23993e","math/ops.js":"0668cc0f","math/picnic.css":"b0b0289e","math/picnic.js":"c1077d6e","math/plan.js":"22f6a1bc","math/plan2.js":"0f8ab5d9","math/quick.css":"bec185d4","math/quick.js":"b2344b2a","math/school.css":"7976ac8d","math/school.js":"6b800d59","math/subjects.js":"bee73a1f","math/worlds.js":"b5e1da78","fonts/fredoka-latin-wght-normal.woff2":"6438e7de","fonts/nunito-latin-ext-wght-normal.woff2":"4fcdc09b","fonts/nunito-latin-wght-normal.woff2":"76388dbf","fonts/panda-tr-500.woff2":"d387b812","fonts/panda-tr-600.woff2":"57648e39","fonts/panda-tr-700.woff2":"f8f64bc8","audio/index.json":"ff096792","audio/sfx.json":"5dfb8d56","#":"9118a2f9"}; // tools/pack-hash.js yazar
const SET = V + '-' + SHELL['#'], FILES = Object.keys(SHELL).filter(f => f !== '#'), at = f => `${f}?${SHELL[f]}`, HOME = new URL('./', location).pathname;
const sum = async b => self.crypto?.subtle ? [...new Uint8Array(await crypto.subtle.digest('SHA-1', b))].slice(0, 4).map(x => x.toString(16).padStart(2, '0')).join('') : null;
/** Dosyayı indirir; özeti tutmuyorsa (dağıtım sürerken eskisi gelebilir) kabul etmez */
async function load(f, url, o) { const r = await fetch(url, o); if (!r.ok) throw Error(f); const b = await r.arrayBuffer(), k = await sum(b); if (k ? k !== SHELL[f] : url === f) throw Error('sürümü tutmuyor: ' + f); return new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } }); }
async function build() { const c = await caches.open(SET); await Promise.all(FILES.map(async f => { if (await c.match(at(f))) return; // önceki denemede inmiş
  const x = await caches.match(at(f)) || await load(f, f, { cache: 'only-if-cached', mode: 'same-origin' }).catch(() => load(f, at(f), { cache: 'no-cache' })); await c.put(at(f), x); })); } // değişmeyen dosya eski sürümden, sayfanın az önce indirdiği tarayıcıdan alınır
const keep = (e, r, x) => { const c = x.clone(); e.waitUntil(caches.open(MEDIA).then(k => k.put(r, c).then(() => k.keys(r, { ignoreSearch: true })).then(o => Promise.all(o.filter(q => q.url !== r.url).map(q => k.delete(q)))))); return x; }; // yenisi gelince eskisi silinir
/** Takımda dosya eksikse (olmamalı) doğru sürümü iner, yerine konur; sunucuda artık yoksa ağdaki verilir */
const mend = (e, f, r) => load(f, at(f), { cache: 'no-cache' }).then(x => { const c = x.clone(); e.waitUntil(caches.open(SET).then(k => k.put(at(f), c))); return x; }).catch(() => fetch(r));
addEventListener('install', e => { skipWaiting(); e.waitUntil(build()); });
addEventListener('message', e => { if (e.data === 'geç') skipWaiting(); }); // iniş sayfa açılırken biterse tarayıcı yeni sürümü bekletiyor; index.html yeniden ister
// Yalnızca kendinden ÖNCE kurulan takımlar silinir (keys kuruluş sırasındadır): o sırada inen daha yeni takıma dokunulmaz
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.slice(0, Math.max(0, k.indexOf(SET))).filter(n => n.startsWith('pandalingo2') && n !== MEDIA).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/ears\/model/.test(u.pathname) || r.headers.get('x-indir')) return; // model tarayıcının veritabanında saklanır; x-indir: js/offline.js indiriyor, kendisi saklar
  const f = (u.pathname.startsWith(HOME) ? u.pathname.slice(HOME.length) : '?').replace(/^(index\.html)?$/, './');
  if (SHELL[f]) return e.respondWith(caches.match(at(f)).then(m => m || mend(e, f, r))); // kabuk: hep aynı takım
  if (/\/audio\/\w+\.bin$/.test(u.pathname) && u.search) return e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => x.ok ? keep(e, r, x) : x))); // eski sürüm verilmez: dizini tutmaz
  if (/\/(art|icons|ears)\//.test(u.pathname)) return e.respondWith(caches.match(r).then(m => m || fetch(r).then(x => x.ok ? keep(e, r, x) : x).catch(() => caches.match(r, { ignoreSearch: true }).then(o => o || Response.error())))); // çevrimdışıyken yeni resim yoksa eskisi gösterilir
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(x => { if (x.ok && !/\.bin$/.test(u.pathname)) { const c = x.clone(); e.waitUntil(caches.open(SET).then(k => k.put(r, c))); } return x; }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match(at('./')) : Response.error())))); // kabukta olmayan sayfalar (deneme/)
});
