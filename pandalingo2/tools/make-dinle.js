/** Öğretmenin dinleme listesi: oyundaki İngilizce kayıtların hepsi (söz, günlük söz, cümle) tek bir sayfada. İnternet istemez, bir şey göndermez; işaretler o telefonda durur.
    node tools/make-dinle.js <çıktı.html>     Yeni kayıt üretilince yeniden çalıştırılır. Ücretsizdir. */
const fs = require('fs'), vm = require('vm'), R = __dirname + '/../', out = process.argv[2]; if (!out || out.startsWith('-')) { console.error('Kullanım: node tools/make-dinle.js <çıktı.html>'); process.exit(2); }
const c = vm.createContext({ Store: { d: { w: {}, met: {}, serbest: {} } }, shuffle: a => a }); vm.runInContext(['data.js', 'parts.js', 'teach.js', 'yeni.js'].map(f => fs.readFileSync(R + 'js/' + f, 'utf8')).join('\n') + ';this.X={WORDS,SOZ,UNITS,CAST,clipKey}', c);
const { WORDS, SOZ, UNITS, CAST, clipKey } = c.X, ix = JSON.parse(fs.readFileSync(R + 'audio/index.json')), P = Object.keys(ix).filter(p => p !== '#'), bin = Object.fromEntries(P.map(p => [p, fs.readFileSync(`${R}audio/${p}.bin`)])), V = Object.keys(CAST), KISA = { panda: 'Panda', fox: 'Tarçın', rabbit: 'Pamuk', turtle: 'Tosbi', cat: 'Boncuk' };
const kayit = (w, en) => { const k = clipKey(w, 'en', en, 0), p = P.find(p => ix[p][k]); return p && bin[p].subarray(ix[p][k][0], ix[p][k][0] + ix[p][k][1]).toString('base64'); };
const G = [], ekle = (ad, L) => G.push([ad, L.map(([en, tr]) => [en, tr, V.map(w => [w, kayit(w, en)]).filter(x => x[1])])]);
UNITS.forEach((u, i) => ekle(`${i + 1}. tema sözleri`, Object.keys(WORDS).filter(w => WORDS[w].unit === u.id).map(w => [w, WORDS[w].tr])));
ekle('Günlük sözler', [...SOZ.values()].map(z => [z.en, z.tr])); UNITS.forEach((u, i) => ekle(`${i + 1}. tema cümleleri`, [...new Map(u.lessons.flatMap(l => l.sentences.map(s => [s[0], s[1]]))).entries()]));
const eksik = G.flatMap(g => g[1].filter(x => !x[2].length).map(x => x[0])), n = G.reduce((a, g) => a + g[1].reduce((b, x) => b + x[2].length, 0), 0), font = f => fs.readFileSync(`${R}fonts/${f}`).toString('base64');
const html = `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>PandaLingo dinleme listesi</title>
<style>
@font-face{font-family:F;src:url(data:font/woff2;base64,${font('nunito-latin-wght-normal.woff2')}) format('woff2');font-weight:200 1000}
@font-face{font-family:F;src:url(data:font/woff2;base64,${font('nunito-latin-ext-wght-normal.woff2')}) format('woff2');font-weight:200 1000;unicode-range:U+0100-02BA,U+1E00-1E9F}
:root{--zemin:#fff8ea;--kart:#fff;--yazi:#33264f;--soluk:#6a5b85;--cizgi:#ecdfc6;--mor:#5b45d6;--kirmizi:#c22f45;--kirmizizemin:#ffe9ec;--yesil:#0d7a55;--simdi:#eee9ff}
@media(prefers-color-scheme:dark){:root{--zemin:#1c1530;--kart:#292043;--yazi:#f5efff;--soluk:#b9abd6;--cizgi:#43365f;--mor:#8b78ff;--kirmizi:#ff8b9b;--kirmizizemin:#4a2233;--yesil:#54d6a4;--simdi:#3a2e63}}
*{box-sizing:border-box}body{margin:0;background:var(--zemin);color:var(--yazi);font:600 17px/1.45 F,sans-serif}main{max-width:680px;margin:0 auto;padding:20px 16px 170px}
h1{font-size:26px;margin:0 0 6px}h2{font-size:20px;margin:30px 0 8px}p{margin:6px 0}.soluk{color:var(--soluk)}
button{font:inherit;font-weight:800;color:inherit;border:2px solid var(--cizgi);background:var(--kart);border-radius:14px;min-height:48px;padding:8px 14px;cursor:pointer}button:focus-visible,input:focus-visible,textarea:focus-visible{outline:3px solid #f5a524;outline-offset:2px}
.kart{background:var(--kart);border:2px solid var(--cizgi);border-radius:16px;padding:4px 14px}.r{padding:12px 0;border-bottom:1px solid var(--cizgi);scroll-margin:90px}.r:last-child{border:0}.r b{font-size:19px}.r small{display:block;color:var(--soluk);font-size:15px}
.s{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.s button{padding:8px 12px}.s .d{border-color:var(--yesil)}.s .d::after{content:" ✓";color:var(--yesil)}.s .c{background:var(--mor);border-color:var(--mor);color:#fff}.s .c::after{color:#fff}.x{margin-left:auto}.r.kotu{background:var(--kirmizizemin);margin:0 -14px;padding:12px 14px}.r.kotu .x{background:var(--kirmizi);border-color:var(--kirmizi);color:var(--kart)}
input,textarea{font:inherit;color:inherit;background:var(--zemin);border:2px solid var(--cizgi);border-radius:12px;padding:10px 12px;width:100%}.r input{margin-top:8px}textarea{min-height:140px;margin:8px 0}
.alt{position:fixed;left:0;right:0;bottom:0;background:var(--kart);border-top:2px solid var(--cizgi);padding:10px 16px calc(10px + env(safe-area-inset-bottom))}.alt div{max-width:680px;margin:0 auto;display:flex;gap:10px;align-items:center}.alt span{flex:1;font-variant-numeric:tabular-nums}.alt button{background:var(--mor);border-color:var(--mor);color:#fff;min-width:150px}[hidden]{display:none!important}
</style></head><body><main>
<h1>PandaLingo dinleme listesi</h1>
<p>Kayıtları sırayla dinleyin. Doğruysa bir şey yapmayın. Yanlış, anlaşılmaz ya da kesik okunduysa “Sorunlu”ya dokunup nedenini yazın.</p>
<p class="soluk">${n} kayıt, yaklaşık ${Math.round(n * 2.3 / 60)} dakika. İstediğiniz yerde bırakın, kaldığınız yer bu telefonda durur. Hiçbir yere veri gönderilmez.</p>
${eksik.length ? `<p class="soluk">Kaydı henüz olmayan ${eksik.length} söz listede yok.</p>` : ''}
<div id="L"></div>
<h2>Sonuç</h2><textarea id="T" readonly aria-label="Sonuç"></textarea><button id="K">Sonucu kopyala</button>
</main><div class="alt"><div><span id="N" role="status"></span><button id="B">Sırayla dinle</button></div></div>
<script>
const G=${JSON.stringify(G.map(g => [g[0], g[1].filter(x => x[2].length)]))},KISA=${JSON.stringify(KISA)},KEY='pandalingo2-dinleme',$=s=>document.querySelector(s);
let S={d:{},k:{}};try{S={...S,...JSON.parse(localStorage.getItem(KEY))}}catch(_){}
const yaz=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(_){}},A=[],R=[];let ctx,kaynak,sira=0,akis=false;
const L=$('#L');G.forEach(([ad,X])=>{const h=document.createElement('h2');h.textContent=ad;const k=document.createElement('div');k.className='kart';X.forEach(([en,tr,V])=>{const r=document.createElement('div');r.className='r';const b=document.createElement('b');b.textContent=en;b.lang='en';const m=document.createElement('small');m.textContent=tr;const s=document.createElement('div');s.className='s';
V.forEach(([w,x])=>{const u=document.createElement('button');u.textContent=KISA[w];u.setAttribute('aria-label',en+', '+KISA[w]+' sesiyle dinle');const o={id:w+'|'+en,x,u,r};A.push(o);const i=A.length-1;u.onclick=()=>{akis=false;cal(i)};s.append(u)});
const y=document.createElement('button');y.className='x';y.textContent='Sorunlu';const n=document.createElement('input');n.placeholder='Kimin sesi, ne yanlış?';n.setAttribute('aria-label',en+' için not');const ciz=()=>{const v=S.k[en];r.classList.toggle('kotu',v!==undefined);y.setAttribute('aria-pressed',v!==undefined);n.hidden=v===undefined;if(v!==undefined&&document.activeElement!==n)n.value=v};
y.onclick=()=>{if(S.k[en]===undefined)S.k[en]='';else delete S.k[en];yaz();ciz();ozet()};n.oninput=()=>{S.k[en]=n.value;yaz();ozet()};s.append(y);r.append(b,m,s,n);k.append(r);R.push([en,ciz]);ciz()});L.append(h,k)});
const ozet=()=>{A.forEach(o=>o.u.classList.toggle('d',!!S.d[o.id]));const d=A.filter(o=>S.d[o.id]).length,K=Object.keys(S.k);$('#N').textContent=d+'/'+A.length+' dinlendi, '+K.length+' sorunlu';$('#T').value='PandaLingo dinleme sonucu\\n'+d+'/'+A.length+' kayıt dinlendi\\n'+(K.length?'Sorunlu:\\n'+K.map(e=>'- '+e+(S.k[e]?': '+S.k[e]:'')).join('\\n'):'Sorunlu kayıt yok')};
const dugme=()=>{$('#B').textContent=akis?'Dur':'Sırayla dinle'};
async function cal(i){const o=A[i];sira=i;ctx||=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state!=='running')ctx.resume();const no=cal.no=(cal.no||0)+1;try{kaynak&&kaynak.stop()}catch(_){}A.forEach(x=>x.u.classList.remove('c'));o.u.classList.add('c');dugme();
const b=Uint8Array.from(atob(o.x),c=>c.charCodeAt(0)).buffer,a=await ctx.decodeAudioData(b);if(no!==cal.no)return;const s=kaynak=ctx.createBufferSource();s.buffer=a;s.connect(ctx.destination);s.onended=()=>{if(no!==cal.no)return;o.u.classList.remove('c');S.d[o.id]=1;yaz();ozet();if(akis)setTimeout(()=>{if(akis&&no===cal.no)ileri(i+1)},450)};s.start();if(akis){const t=o.r.getBoundingClientRect();if(t.top<80||t.bottom>innerHeight-110)o.r.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}}
const ileri=i=>{let j=i;while(j<A.length&&S.d[A[j].id])j++;if(j>=A.length)j=A.findIndex(o=>!S.d[o.id]);if(j<0){akis=false;dugme();return}cal(j)};
$('#B').onclick=()=>{akis=!akis;if(akis)ileri(sira);else{cal.no++;try{kaynak&&kaynak.stop()}catch(_){}A.forEach(x=>x.u.classList.remove('c'))}dugme()};
$('#K').onclick=async()=>{const t=$('#T');try{await navigator.clipboard.writeText(t.value)}catch(_){t.select();document.execCommand('copy')}$('#K').textContent='Kopyalandı';setTimeout(()=>$('#K').textContent='Sonucu kopyala',1800)};ozet();
</script></body></html>`;
fs.writeFileSync(out, html); console.log(`${n} kayıt, ${G.reduce((a, g) => a + g[1].length, 0)} söz ve cümle, ${(html.length / 1e6).toFixed(1)} MB → ${out}${eksik.length ? `\nkaydı olmayan ${eksik.length}: ${eksik.join(' / ')}` : ''}`);
