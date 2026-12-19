// PandaLingo — çevrimdışı önbellek (internet yokken de açılır)
const CACHE = 'pandalingo-v62';
const CORE = ['./scripts/academy.js','./styles/academy.css','./art/scene-0.webp','./art/scene-1.webp','./art/scene-2.webp','./art/scene-3.webp','./art/scene-4.webp','./scripts/focus.js','./scripts/sentences.js','./styles/lessons.css','./scripts/access.js','./styles/access.css','./art/wide.webp','./art/welcome.webp','./art/islands.webp','./styles/islands.css','./vid/pl-speak.mp4','./vid/pl-meta.json','./vid/pl-hello.mp4','./vid/pl-idle.mp4','./audio/panda/tr/a0b4d5d163e4.mp3','./art/studio-0.webp','./art/studio-1.webp',
  ...'market supplies closet neighbors vocab food schoolkit play home out family feel touch'.split(' ').map(n=>'./art/'+n+'.webp'),
  './styles/game.css','./styles/places.css','./scripts/game.js','./scripts/places.js','./scripts/ders.js','./styles/ders.css',
  ...['pets','school','intro'].flatMap(group=>Array.from({length:6},(_,i)=>'./art/'+group+'-'+i+'.webp')),
  ...Array.from({length:6},(_,i)=>'./art/room-'+i+'.webp'),
  './', './index.html', './manifest.webmanifest',
  './img/neo-idle.webp',
  './img/neo-happy.webp',
  './img/neo-thinking.webp',
  './img/neo-listen.webp',
  './img/neo-encourage.webp',
  './img/neo-speak.webp',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png', './audio/manifest.json'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE.map(path => new Request(path,{cache:'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => /^pandalingo-v\d+(?:-pastel)?$/.test(key) && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const audio = request.url.startsWith(self.registration.scope + 'audio/') && request.url.endsWith('.mp3');
  // MP3 adları içerik anahtarı taşır. Tam dosya sakla, Safari'ye istenen aralığı ver.
  const key = audio ? new Request(request.url) : request;
  const job = (async () => {
    const cache = await caches.open(CACHE).catch(() => null);
    let response = audio && await cache?.match(key);
    if (!response) {
      try {
        const result = await fetch(key, request.mode === 'navigate' ? {cache:'no-store'} : {});
        if (result.status === 200) {
          const target = request.mode === 'navigate' ? './' : key;
          if (cache) await cache.put(target, result.clone()).catch(() => {});
          response = result;
        } else if (result.status < 500) return result;
      } catch (_) {}
      if (!response) response = await cache?.match(key, {ignoreSearch:true});
      if (!response && request.mode === 'navigate') response = await cache?.match('./');
    }
    if (!response) return new Response('', {status:503});
    const range = request.headers.get('Range');
    if (!audio || !range) return response;
    const bytes = await response.arrayBuffer(), size = bytes.byteLength;
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    const start = m && m[1] ? Number(m[1]) : Math.max(0,size-Number(m?.[2]));
    const end = m && m[1] && m[2] ? Math.min(size-1, Number(m[2])) : size-1;
    if (!m || start > end) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
    return new Response(bytes.slice(start,end+1), {status:206,headers:{
      'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(end-start+1),
      'Content-Range':'bytes '+start+'-'+end+'/'+size
    }});
  })();
  event.respondWith(job);
});

