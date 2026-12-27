// Resim sözle çelişiyor mu? node resim.cjs   (sunucu: depo kökünde python3 -m http.server 8765; OUT=klasör verilirse ekran görüntüsü alır; URL ile başka sürüm denenir)
// Sayı, renk, yer sözleri; aynı anda doğru görünen şıklar; sayı noktaları; eksik resimler. Anlamın kalanına (doğru kişi, doğru eşya) insan bakmalı.
const {chromium}=require('playwright');const URL_=process.env.URL||'http://localhost:8765/pandalingo2/',OUT=process.env.OUT;
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:392,height:760}}),bad=[];p.on('pageerror',e=>bad.push('HATA '+e.message));
const n404=[];p.on('response',r=>{if(r.status()>=400)n404.push(r.url())});
await p.addInitScript(()=>{const t={hi:1};'intro pick hear build dictate pairs speak spell first yesno chat blank'.split(' ').forEach(k=>t[k]=2);localStorage.pandalingo2=JSON.stringify({v:1,set:{unlock:true},tips:t})});
await p.goto(URL_);await p.waitForTimeout(700);
const r=await p.evaluate(async()=>{const bad=[],say={};const ok=(k,c,m)=>{say[k]=(say[k]||0)+1;if(!c)bad.push(k+': '+m)};
 const N='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '),S=[...UNITS.flatMap(u=>u.lessons.flatMap(l=>l.sentences)),...(typeof YENI==='undefined'?[]:YENI.map(y=>[y.en,y.tr,y.img]))],W=Object.values(WORDS);
 const pix={};const px=async code=>{if(pix[code])return pix[code];const single=code[0]==='@',m=single?null:code.match(/^([a-z]+)(\d+)$/),im=new Image();im.src='art/'+(single?code.slice(1):m[1])+'.webp?'+ART;await im.decode();const s=single?im.width:im.width/4,h=single?im.height:s,i=m?+m[2]:0,c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,(i%4)*s*(m?1:0),(i>>2)*s*(m?1:0),s,h,0,0,96,96);return pix[code]=g.getImageData(0,0,96,96).data};
 // 1) her resim gerçekten var ve boş değil
 const K=UNITS.flatMap(u=>u.lessons.flatMap(l=>l.dialogs)).filter(d=>d.img),codes=new Set([...W.map(w=>w.img),...S.map(s=>s[2]).filter(Boolean),...K.map(d=>d.img)].flatMap(c=>/^[xz]:/.test(c)?[c.split(':')[2]]:/^i:/.test(c)?c.split(':').slice(1,3):/^[cndh]:/.test(c)?[]:[c])); // i:oda:kişi[:kaç tane] → resimler üst üste
 for(const c of codes){let n=0;try{const d=await px(c);for(let i=3;i<d.length;i+=4)n+=d[i]>40}catch(e){}ok('resim var',n>600,c+' boş ya da yok')}
 // 2) sayı: "two books" → iki kitap
 for(const [en,,img] of [...S,...K.map(d=>[d[2],d[3],d.img])]){const T=en.toLowerCase().replace(/[^a-z' ]/g,'').split(' '),i=T.findIndex(t=>N.indexOf(t)>1);if(i<0)continue;const n=N.indexOf(T[i]),nx=T[i+1]||'',w=WORDS[nx.replace(/s$/,'')]||WORDS[nx];
  if(w&&nx!=='years')ok('sayı',new RegExp('^x:'+n+':'+w.img+'(:|$)|^i:[^:]+:'+w.img+':'+n+'$').test(img||''),en+' → '+img);else ok('sayı',img==='n:'+n,en+' → '+img)}
 // 3) renk: resmin renkli alanında o renk baskın olmalı
 const HUE={red:[[345,361],[0,12]],orange:[[13,38]],yellow:[[39,62]],green:[[70,165]],blue:[[185,250]],purple:[[251,300]],pink:[[301,352]],brown:[[8,38]]};
 const pay=async(code,col,box=[0,0,1,1])=>{const d=await px(code);let a=0,k=0;for(let y=box[1]*96|0;y<box[3]*96;y++)for(let x=box[0]*96|0;x<box[2]*96;x++){const i=(y*96+x)*4;if(d[i+3]<128)continue;const [R,G,B]=[d[i],d[i+1],d[i+2]],M=Math.max(R,G,B),m=Math.min(R,G,B),D=M-m;if(M<40||D/M<.25)continue;let h=M===R?((G-B)/D)%6:M===G?(B-R)/D+2:(R-G)/D+4;h=(h*60+360)%360;a++;if(HUE[col].some(([p,q])=>h>=p&&h<q))k++}return a?k/a:0};
 const renk=[];for(const [en,,img] of S){const m=en.match(/^(?:The|My) (.+) (?:is|are) (red|orange|yellow|green|blue|purple|pink|brown)\.$/);if(!m||!img)continue;const v=await pay(img,m[2]);renk.push(m[1]+' '+m[2]+' '+Math.round(v*100));ok('renk',v>=.45,en+' resimde %'+Math.round(v*100))}
 {const s=S.find(x=>/yellow beak/.test(x[0])),v=await pay(s[2],'yellow',[.66,.1,.96,.38]);renk.push('beak yellow '+Math.round(v*100));ok('renk',v>=.8,'yellow beak: gagada sarı %'+Math.round(v*100))}
 // 4) yer sözü kendi cümlesiyle aynı resmi göstermeli: "on the bed"
 for(const w of W.filter(w=>/^(in|on) the /.test(w.en))){const s=S.find(x=>x[0].includes(w.en));if(s)ok('yer',s[2]===w.img||w.en==='in the tree'&&/^i:touch10:/.test(s[2]),w.en+' '+w.img+' ≠ '+s[2])}
 for(const c of [S.find(x=>x[0]==="It's raining. Where is my umbrella?")[2],WORDS["It's raining"].img])ok('şemsiye',c!=='family14','şemsiyesini arayan çocuk şemsiye tutuyor');
 // 4b) “He” ve “She” cümlesinde görünen kişi doğru cinsiyette (yer resmi ve resimsiz cümle serbest)
 {const K=t=>new Set(t.split(',').map(w=>WORDS[w]?.img).filter(Boolean)),E=K('boy,father,dad,brother,son,grandfather,handsome'),D=K('girl,mother,mum,sister,daughter,grandmother,beautiful'),_=[E.add('@school-1'),D.add('@school-0')],yer=new Set(W.filter(w=>/^(in|on) the /.test(w.en)||/room|library|canteen|school|playground|kitchen|garden/.test(w.en)).map(w=>w.img)),kisi=c=>/^i:/.test(c)?c.split(':')[2]:c;
  for(const [en,,img] of S){const m=en.match(/^(He|She|Is he|Is she)\b/i);if(!m||!img||yer.has(img))continue;const o=/she/i.test(m[1])?D:E,x=/she/i.test(m[1])?E:D;ok('kişi',!x.has(kisi(img)),en+' → '+img);}}
 // 5) iki sözcük aynı resmi paylaşmasın
 const by={};W.forEach(w=>(by[w.img]||=[]).push(w.en));for(const [k,v] of Object.entries(by))ok('tek anlam',v.length===1,k+' → '+v);
 // 6) aynı anda doğru görünen iki şık yan yana gelmesin
 const T=[['big','tall'],['small','short'],['Hello','Hi'],['Hello','Goodbye'],['fish','goldfish'],['pet','dog'],['kid','boy'],['father','dad'],['dad','son'],['dad','daughter'],['long hair','blond hair'],['long hair','dark hair'],['short hair','blond hair'],['dark hair','handsome'],['cucumber','courgette'],['lunch hall','canteen'],['coffee','coffee table']],L=UNITS.flatMap(u=>u.lessons);
 for(const [a,z] of T)for(const [q,o] of [[a,z],[z,a]]){let k=0;const pools=[undefined,...L.filter(l=>l.words.includes(q)).map(l=>l.words)];for(let i=0;i<150;i++)for(const P of pools)for(const n of [1,3,12])k+=Make.others(q,n,P).includes(o);ok('şık',!k,q+' sorusunda '+o+' '+k+' kez şık')}
 // 7) sayı noktaları kutunun içinde ve tam sayıda
 for(let n=1;n<=20;n++){const e=document.createElement('div');e.innerHTML=flatArt('n:'+n);const C=[...e.querySelectorAll('circle')].map(c=>['cx','cy','r'].map(k=>+c.getAttribute(k)));const inside=([x,y,q])=>{const dx=Math.max(28-x,x-72,0),dy=Math.max(30-y,y-72,0);return x-q>=4&&x+q<=96&&y+q<=96&&(!dx||!dy||Math.hypot(dx,dy)+q<=24)};ok('nokta',C.length===n&&C.every(inside),n+' sayısında '+C.filter(inside).length+' nokta görünüyor')}
 return{bad,say,renk}});
bad.push(...r.bad);
// 8) gerçek ekranlar: tanıtımdaki parça, çeviri balonu ve boşluk doldurma, telefon ve tablet
const E=await (async()=>{let n=0;for(const [W,H,ad] of [[360,640,'kucuk'],[392,760,'telefon'],[820,1180,'tablet'],[1180,820,'yatay']].filter(x=>!process.env.EKRAN||process.env.EKRAN.split(',').includes(x[2]))){ // EKRAN=kucuk,telefon → yalnızca o ekranlar
 await p.setViewportSize({width:W,height:H});
 const L=await p.evaluate(()=>UNITS.flatMap(u=>u.lessons.flatMap(l=>l.sentences.map((s,i)=>[l.id,i,s[0],s[2]||'']))).filter(x=>/^x:|^i:.+:\d$/.test(x[3])||/@(beak|train|tall)|home10|out4|^z:/.test(x[3])));
 for(const [id,i,en,img] of L)for(const t of ['meet','build','blank']){const v=await p.evaluate(async([id,i,t])=>{Sound.say=()=>Promise.resolve();document.querySelectorAll('.lesson').forEach(x=>x.remove());const u=UNITS.find(u=>id.startsWith(u.id+'l')),l=u.lessons.find(l=>l.id===id),s=l.sentences[i];
   const st=t==='meet'?{type:'meet',en:s[0],tr:s[1],img:s[2]}:t==='build'?Make.build(s,'tr',l.words):Make.blank(s,l.words);if(!st)return null;const X=new Lesson({steps:[st,st],unit:u,onEnd(){}});await new Promise(r=>setTimeout(r,260));
   const c=[...X.el.querySelectorAll('.cok,.icinde.say')].filter(e=>e.getBoundingClientRect().width>0),o=[...X.el.querySelectorAll('.art')].filter(e=>e.getBoundingClientRect().width>0),f=X.go.getBoundingClientRect().top;
   const cik=o.filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.bottom>f+1}).length;const D=[...X.el.querySelectorAll('.cok,.duo')].filter(e=>e.getBoundingClientRect().width>0),tas=D.filter(e=>{const a=e.getBoundingClientRect();return[...e.children].some(k=>{const r=k.getBoundingClientRect();const t=a.width*.08+1,i=k.firstElementChild.getBoundingClientRect();return r.left<a.left-t||r.right>a.right+t||r.top<a.top-t||r.bottom>a.bottom+t||Math.abs(i.width-r.width)>1})}).length;return{c:c.map(e=>e.querySelectorAll(':scope>b').length),w:c.map(e=>Math.round(e.getBoundingClientRect().width)),cik,tas}},[id,i,t]);
  if(!v)continue;n++;const N=/^x:/.test(img)?+img.split(':')[1]:+(/^i:.+:(\d)$/.exec(img)||[])[1]||0;if(N&&!v.c.includes(N))bad.push(`ekran ${ad} ${t}: ${en} → ${N} nesne görünmüyor`);if(v.cik)bad.push(`ekran ${ad} ${t}: ${en} → resim taşıyor`);if(v.tas)bad.push(`ekran ${ad} ${t}: ${en} → çoklu resim kutusundan taşıyor`);
  if(OUT&&(ad==='telefon'||ad==='tablet')){await p.waitForTimeout(350);await p.screenshot({path:`${OUT}/${ad}-${t}-${id}-${i}.png`})}}}return n})();
if(n404.length)bad.push('bulunamayan dosya '+[...new Set(n404)]);
console.log('denetlenen',JSON.stringify(r.say),'ekran',E);console.log('renk payı %',r.renk.join(' | '));console.log('sorun',bad.length);bad.slice(0,60).forEach(x=>console.log(' -',x));await b.close();process.exitCode=bad.length?1:0})()
