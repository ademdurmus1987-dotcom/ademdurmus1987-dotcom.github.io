/* Sürüm başına ayrı önbellek. Çevrimdışı paket verilen dosyalar gerçekten saklandığında doğrulanır. */
const V = 'pandalingo2-v20-m1';
const SHELL = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "app.css",
  "js/app.js",
  "js/audio.js",
  "js/closet.js",
  "js/data.js",
  "js/games.js",
  "js/lesson.js",
  "js/match.js",
  "js/parent.js",
  "js/parts.js",
  "js/rig.js",
  "js/scene.js",
  "js/store.js",
  "js/ui.js",
  "math/camp.css",
  "math/camp.js",
  "math/geo.css",
  "math/geo.js",
  "math/numbers.css",
  "math/numbers.js",
  "math/ops.css",
  "math/ops.js",
  "math/picnic.css",
  "math/picnic.js",
  "math/school.css",
  "math/school.js",
  "math/subjects.js",
  "math/worlds.js",
  "fonts/fredoka-latin-wght-normal.woff2",
  "fonts/nunito-latin-ext-wght-normal.woff2",
  "fonts/nunito-latin-wght-normal.woff2",
  "fonts/panda-tr-500.woff2",
  "fonts/panda-tr-600.woff2",
  "fonts/panda-tr-700.woff2",
  "icons/icon-180.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "audio/index.json",
  "audio/sfx.bin",
  "audio/sfx.json",
  "audio/ui.bin",
  "audio/u1.bin",
  "audio/teach.bin",
  "audio/parts.bin"
];
const MORE = [
  "art/beak.webp",
  "art/closet.webp",
  "art/family.webp",
  "art/feel.webp",
  "art/food.webp",
  "art/home.webp",
  "art/intro-0.webp",
  "art/intro-3.webp",
  "art/intro-4.webp",
  "art/intro-5.webp",
  "art/market.webp",
  "art/moves.webp",
  "art/neighbors.webp",
  "art/out.webp",
  "art/pets-0.webp",
  "art/pets-1.webp",
  "art/pets-2.webp",
  "art/pets-3.webp",
  "art/pets-4.webp",
  "art/pets-5.webp",
  "art/play.webp",
  "art/room-0.webp",
  "art/room-1.webp",
  "art/room-2.webp",
  "art/room-3.webp",
  "art/room-4.webp",
  "art/room-5.webp",
  "art/school-0.webp",
  "art/school-1.webp",
  "art/school-2.webp",
  "art/school-3.webp",
  "art/school-4.webp",
  "art/school-5.webp",
  "art/schoolkit.webp",
  "art/short.webp",
  "art/supplies.webp",
  "art/tall.webp",
  "art/thirsty.webp",
  "art/touch.webp",
  "art/train.webp",
  "art/vocab.webp",
  "audio/play.bin",
  "audio/u2.bin",
  "audio/u3.bin",
  "audio/u4.bin",
  "audio/u5.bin",
  "audio/u6.bin",
  "ears/model.tar.gz",
  "ears/vosk.js"
];
const files = [...SHELL,...MORE];
async function download(list) {
  const c=await caches.open(V);
  for(let i=0;i<list.length;i+=4) await Promise.all(list.slice(i,i+4).map(async path=>{
    if(await c.match(path))return;
    const r=await fetch(path,{cache:'no-cache'});
    if(!r.ok||r.type==='opaque')throw Error(path);
    await c.put(path,r);
  }));
}
addEventListener('install',ev=>ev.waitUntil(download(SHELL).then(()=>self.skipWaiting())));
addEventListener('activate',ev=>ev.waitUntil((async()=>{
  await self.clients.claim();
  for(const k of await caches.keys())if(k.startsWith('pandalingo2-v20-')&&k!==V)await caches.delete(k);
})()));
let pending;
addEventListener('message',ev=>{
  if(ev.data!=='prepare'&&ev.data!=='status')return;
  ev.waitUntil((async()=>{
    const reply=ok=>ev.ports[0]?.postMessage({ok,version:V});
    try{
      if(ev.data==='prepare'){pending||=download(files).finally(()=>pending=null);await pending;}
      const c=await caches.open(V);
      const paths=new Set((await c.keys()).map(r=>r.url));
      reply(files.every(k=>paths.has(new URL(k,self.registration.scope).href)));
    }catch(_){reply(false);}
  })());
});
addEventListener('fetch',ev=>{
  const r=ev.request,u=new URL(r.url);if(r.method!=='GET'||!u.href.startsWith(self.registration.scope))return;
  const path=u.pathname.slice(new URL(self.registration.scope).pathname.length)||'./';
  if(!files.includes(path))return;
  ev.respondWith((async()=>{
    const c=await caches.open(V), got=await c.match(path);if(got)return got;
    const res=await fetch(r);if(res.ok&&res.status===200)await c.put(path,res.clone());return res;
  })());
});
