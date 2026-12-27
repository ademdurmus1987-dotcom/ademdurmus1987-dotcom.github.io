/* Bambu Ormanı ve Panda Pazarı. Etkinliklerin tek kaynağı aşağıdaki modellerdir. */
(()=>{
'use strict';
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const svg=(w,h,t)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${t}</svg>`;
const at=(x,y,t,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${t}</g>`;
const box=(x,y,w,h,c,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const line=(x,y,X,Y,c='#51467C',w=3)=>`<path d="M${x} ${y}L${X} ${Y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const plain=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const txt=(x,y,s,n=21,c='#352D55')=>`<text x="${x}" y="${y}" font-family="Fredoka, Nunito, sans-serif" font-size="${n}" font-weight="600" fill="${c}" text-anchor="middle">${plain(s)}</text>`;
const tile=(x,y,w,h,t,n=24,gold=false)=>box(x,y+3,w,h,gold?'#D59830':'#BFB9DD',8)+box(x,y,w,h,gold?'#FFDA68':'#FFF',8)+txt(x+w/2,y+h/2+n*.34,t,n);
const row=a=>svg(a.length*65,66,a.map((v,i)=>tile(65*i+3,5,59,51,v,26,v==='?')).join(''));
const word=(s,n=37)=>svg(322,84,tile(7,6,308,67,s,n,true));
const sum=a=>a.reduce((n,x)=>n+x,0);
const num=n=>n===100?'yüz':(['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan'][Math.floor(n/10)]+' '+['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'][n%10]).trim();
const button=(k,t,on=false,aria='',disabled=false)=>`<button type="button" ${disabled?'disabled ':''}data-pn="${k}" aria-pressed="${on}" ${aria?`aria-label="${aria}"`:''}>${t}</button>`;
const back=button('erase',svg(37,24,'<path d="M2 12L11 3H33V21H11Z M16 8L24 16M16 16L24 8" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>'),false,'Sonuncuyu sil');
const stage=t=>`<div class="pn-stage">${t}</div>`;
const badge=t=>`<div class="pn-badge">${plain(t)}</div>`;
const actions=(t,c='')=>`<div class="pn-actions ${c}">${t}</div>`;
const opts=(a,v,fmt=x=>x,cls='')=>actions(a.map((x,i)=>button('pick'+i,fmt(x),x===v,typeof x==='string'?x:'')).join(''),cls);
const ctr=info=>actions(button('minus','−',false,'Azalt')+badge(info)+button('plus','+',false,'Artır'),'pn-count');
const delta=k=>k==='plus'?1:-1;
const limit=(x,max,min=0)=>Math.min(max,Math.max(min,x));
const sticks=(n,packs=Math.floor(n/10))=>{
 const bamboo=box(0,0,8,64,'#168955')+box(0,0,6,61,'#92D548')+box(1,4,2,53,'#D7F8AD')+seq(2,j=>box(-.5,18+23*j,9,3,'#349D57'));
 const pieces=Array.from({length:packs},()=>seq(10,j=>at(8*(j%5)+(j<5?4:0),j<5?0:14,bamboo))+box(-1,37,47,20,'#FFAE34')+txt(22,52,10,16));
 for(let i=packs*10;i<n;i+=5)pieces.push(seq(Math.min(5,n-i),j=>at(10*j,14,bamboo)));
 const cols=Math.min(5,pieces.length);
 return svg(60*cols,97*Math.ceil(pieces.length/cols),pieces.map((p,i)=>at(8+60*(i%5),9+97*Math.floor(i/5),p)).join(''));
};
function fruit(n,group,kind=0){
 const art=[`<path fill="#2D9D64" d="M12 8Q9 0 20 1Q18 7 12 8"/><path fill="#F76870" d="M12 7C-4 0 1 26 11 22C22 26 30 0 12 7"/>`+dot(7,11,2,'#FFF0C7'),
 dot(12,12,11,'#405CC1')+dot(12,10,9,'#739DFF')+dot(8,7,3,'#C6E4FF'),
 `<path d="M12 0Q20 9 23 20Q12 26 1 20Q4 8 12 0" fill="#F39219"/><path d="M12 1Q17 7 19 16Q12 21 4 17Z" fill="#FFD446"/>`][kind];
 return svg(336,Math.ceil(n/10)*30+6,seq(n,i=>at(11+30*(i%10)+(group?(i%10>=5?14:0):(i*73%15)),4+Math.floor(i/10)*30+(group?0:i*13%6),art,group?1:.9)));
}
function rail(a,mark,all=false,hide=false){
 const x=33+(mark-a)*31;
 return svg(376,119,line(33,66,343,66,'#7154DA',6)+seq(11,i=>line(33+i*31,57,33+i*31,76)+(all||!i||i===10?txt(33+31*i,102,a+i,19):''))+tile(x-25,4,50,37,hide?'?':mark,22,true)+dot(x,66,11,'#FFF')+dot(x,66,8,'#F76E77'));
}
function mount(api,t){
 const {root,state:s}=api;
 const wrap=document.createElement('div'); wrap.className='pn-zone';root.replaceChildren(wrap);
 const pane=document.createElement('div');pane.className='pn-panel';wrap.append(pane);
 let v=api.value??null;
 function paint(){
   const f=pane.contains(document.activeElement)?document.activeElement.dataset.pn:null;
   pane.innerHTML=t.view(s,v);
   if(f)pane.querySelector(`[data-pn="${f}"]`)?.focus({preventScroll:true});
 }
 function change(k){const value=t.change(k,s,v);if(value!==undefined){v=value;api.select(v)}else api.save();wrap.dataset.help=0;paint()}
 pane.onclick=e=>{const el=e.target.closest('button[data-pn]');if(el&&!el.disabled)change(el.dataset.pn)};
 if(t.drag){
   let pointer=null,last;
   pane.classList.add('pn-drag');
   const move=e=>{
     const el=pane.querySelector('.pn-stage>svg'),r=el.getBoundingClientRect(),vb=el.viewBox.baseVal;
     const zoom=Math.min(r.width/vb.width,r.height/vb.height);
     const key=t.drag((e.clientX-r.left-r.width/2)/zoom+vb.width/2,(e.clientY-r.top-r.height/2)/zoom+vb.height/2);
     if(key!=null&&last!==key){last=key;change(key);api.tick()}
   };
   pane.onpointerdown=e=>{if(pointer!==null||!e.target.closest('.pn-stage'))return;pointer=e.pointerId;last=null;pane.setPointerCapture(pointer);move(e)};
   pane.onpointermove=e=>{if(pointer===e.pointerId)move(e)};
   pane.onlostpointercapture=e=>{if(pointer===e.pointerId)pointer=null};
 }
 function help(n){wrap.dataset.help=Math.min(2,n);if(t.help)t.help(s,n);api.save();paint()}
 paint();return {help,wrong(v,n){help(n)},correct(){wrap.dataset.help=0}};
}
window.MathNumbers=(code,seed=0)=>{
 const id=Number(code.split('.').pop()),z=Math.abs(Math.floor(Number(seed)||0))%120,n=z%4;
 const steps=[];
 function step(k,title,prompt,rep,solution,hint,demo,success,task,flag=''){
   steps.push({id:`n${id}-${k}`,title,prompt,rep,solution,hint,demo,success,assessed:flag!=='g',transfer:flag==='t',
     mount:api=>mount(api,task),
     check(v){const ok=v!=null&&v!==''&&(task.ok?task.ok(v):v===solution);
       return ok?{ok:true,success:task.reply?task.reply(v):success}:{ok:false,hint:task.tip?task.tip(v):hint}}
   });
 }
 function pick(k,title,prompt,rep,scene,items,hint,demo,success,flag='',fmt,cls){
   const a=[...new Set(items)],d=steps.length+z+1;
   if(d%2)a.reverse();a.push(...a.splice(0,d%a.length));
   step(k,title,prompt,rep,items[0],hint,demo,success,{
     view:(s,v)=>stage(typeof scene==='function'?scene(s,v):scene)+opts(a,v,fmt,cls),
     change:key=>a[Number(key.slice(4))]
   },flag);
   steps.at(-1).choices=a;
 }
 function write(k,title,prompt,rep,scene,answer,hint,demo,success,flag=''){
   step(k,title,prompt,rep,answer,hint,demo,success,{
     view:(s,v)=>stage(scene+badge(v??'…'))+actions(seq(10,i=>button('k'+i,i))+back,'pn-keys'),
     change(key,s,v){if(key==='erase')return v>=10?Math.floor(v/10):null;const next=(v||0)*10+Number(key.slice(1));return next<=100?next:Number(key.slice(1))}
   },flag)
 }
 function bundle(k,m,target,prompt,flag='',start=0){
   step(k,'Bambu bağları',prompt,'bağ',target??Math.floor(m/10),'Bir bağda 10 çubuk var.','Bağlayınca on tek çubuk bir bağ olur. Çözünce on tek çubuk geri gelir.',
     target==null?'Toplamı değiştirmeden grupladın.':`${target} onluk ve ${m-target*10} birlik yine ${m} eder.`,{
       view(s){const p=s.packs??start;return stage(sticks(m,p))+(flag==='g'||s.labels?badge(`${p} bağ · ${m-p*10} tek`):'')+actions(button('tie','10 tane bağla')+button('undo','Bir bağ çöz'))},
       help(s){s.labels=true},
       change(key,s){s.packs=limit((s.packs??start)+(key==='tie'?1:-1),Math.floor(m/10));return s.packs},
       ok:v=>Number.isInteger(v)&&(target==null?v!==start&&v>=0&&v<=Math.floor(m/10):v===target)
     },flag);
 }
 function order(k,prompt,a,rev=false,flag=''){
   const ans=a.slice().sort((x,y)=>rev?y-x:x-y);
   step(k,'Sıraya diz',prompt,'sıra',ans,rev?'En büyükten başla.':'En küçükten başla.','Önce onlukları, eşitse birlikleri karşılaştır. Tekrar dokununca kartı geri alırsın.','Kartları sıraya dizdin.',{
     view:s=>stage(row(ans.map((_,i)=>s.order?.[i]??'…')))+actions(a.map((x,i)=>button('sort'+i,x,s.order?.includes(x))).join('')),
     change(key,s){const x=a[+key.slice(4)];s.order=s.order||[];s.order=s.order.includes(x)?s.order.filter(y=>x!==y):s.order.concat(x);return s.order.length===a.length?[...s.order]:null},
     ok:v=>Array.isArray(v)&&v.length===ans.length&&ans.every((x,i)=>x===v[i])
   },flag)
 }
 function mark(k,a,target,flag=''){
   step(k,'Sayı yolu',`İşareti ${target} sayısına götür.`,'doğru',target,'İki çizginin arası bir adım.','Soldaki sayıdan başla. Her çizgide bir ileri say.',`${a} üzerine ${target-a} adım ekledin.`,{
     view:(s,v)=>stage(rail(a,v??a,s.labels||flag==='g',flag!=='g'&&!s.labels))+ctr('Her adım 1'),
     drag:x=>'move'+limit(Math.round((x-33)/31),10),
     change:(key,s,v)=>key.startsWith('move')?a+Number(key.slice(4)):limit((v??a)+delta(key),a+10,a),
     help(s){s.labels=true}
   },flag)
 }
 function near(k,m,flag=''){
   const a=Math.floor(m/10)*10;
   pick(k,'En yakın onluk',`${m} hangi onluğa daha yakın?`,'uzaklık',rail(a,m),[m-a===5?'Eşit':m-a<5?a:a+10,a,'Eşit',a+10],'İşaretten iki uca kadar adımları say.','İki uca da beş adım varsa uzaklıkları eşittir.',`Sola ${m-a}, sağa ${a+10-m} adım var.`,flag);
 }
 if(id===1){
   pick('look','Bambuları say','Bir bağda 10 var. Tekleri de ekle.','nesne',sticks(13),[13,3,14],'Bağın üzerindeki sayıyı oku.','Onun üzerine tek çubukları say.','Bir onluk ve üç birlik, on üç eder.','g');
   write('join','Birlikte yazalım','İki onluk ve dört birlik. Sayıyı yaz.','yazı',sticks(24),24,'Önce onlukları yaz.','Sol basamak onlukları, sağ basamak birlikleri gösterir.','Yirmi dördü rakamlarla yazdın.','g');
   write('count','Bambu deposu','Kaç çubuk var?','nesne',sticks(32+n),32+n,'Her bağ 10 çubuk.','Bağları onar say. Sonra tekleri ekle.',`${num(32+n)} çubuk saydın.`);
   pick('name','Etiketi oku','Bu sayıyı nasıl okursun?','okuma',word(46+n,50),[num(46+n),num(36+n),num((6+n)*10+4)],'Önce onlar basamağını oku.','Kırkın yanına birler basamağının adını ekle.','Sayıyı doğru okudun.');
   write('symbols','Pazar listesi','Sayıyı rakamlarla yaz.','yazı',word(num(68-n)),68-n,'Önce onlar, sonra birler.','Altmış, altı onluk demek.','Rakamları doğru sırayla yazdın.');
   write('hundred','Depo doldu','Toplam kaç bambu var?','nesne',sticks(100-10*n),100-10*n,'Her bağda 10 çubuk var.','Onar sayarak son bağa gel.',`${10-n} onluk, ${100-10*n} eder.`);
   write('basket','Pazar arabası','Elmaları sayıp yaz.','pazar',fruit(17+n,true),17+n,'Aynı sırayı iki kez sayma.','Önce dolu sırayı, sonra kalanları say.',`${num(17+n)} elma var.`,'t');
 }
 if(id===2){
   bundle('tie',14,1,'On çubuğu bir bağ yapalım.','g');
   bundle('untie',14,0,'Bağı çöz. Çubuklar hâlâ burada!','g',1);
   const t=4+n,a=t*10+8;
   bundle('pack',23+10*n,2+n,`${2+n} bağ yap. Kalanları tek bırak.`);
   pick('digit','Basamak','Onlar basamağındaki rakam hangisi?','rakam',word(a,50),[t,t*10,a%10],'Onlar basamağı soldadır.','Rakamı seç. Sonra değerini bulacağız.',`Solda ${t} var. ${t} onluk!`);
   write('place','Basamak değeri',`Onlar basamağındaki ${t} kaç çubuk eder?`,'değer',sticks(a),t*10,'Her bağ 10 çubuk.','Bağları onar onar say.',`${t} onluk ${t*10} çubuk eder.`);
   bundle('other',36+10*n,2+n,`${2+n} bağ ve 16 tek çubuk bırak.`);
   write('wood','Kamp ateşi',`5 bağ ve ${8-n} tek dal, toplam kaç dal?`,'söz',word(`5 onluk + ${8-n} birlik`,30),58-n,'Bir bağda 10 dal var.','Bağların toplamına tekleri ekle.',`Toplam ${58-n} dal oldu.`,'t');
 }
 if(id===3){
   mark('line',0,7,'g');near('map',12,'g');
   order('up','Küçükten büyüğe dokun.',[27+n,18,26,43]);
   mark('line2',40,42+n);near('equal',55+10*n);near('round',86+n);
   const m=35+10*n;
   pick('camp','Yaklaşık sayı',`Kampta ${m} şişe var. En yakın onluğa yuvarla.`,'yuvarlama',rail(m-5,m),[m+5,m-5,m],'Birler 5 olunca üst onluğa yuvarlarız.','Uzaklıklar aynı. Yuvarlama kuralı büyük onluğu seçer.',`Yaklaşık ${m+5} şişe oldu.`,'t');
   order('down','En büyükten en küçüğe dokun.',[73,90+n,78,62],true,'t');
 }

 if(id===4){
   function jump(k,d,a,g=''){
     const vals=[a,a+d,a+2*d,a+3*d],dir=d<0?'geri':'ileri',m=Math.abs(d);
     const pos=i=>d<0?306-85*i:51+i*85;
     const art=svg(356,123,seq(3,i=>`<path d="M${pos(i)} 68 Q${(pos(i)+pos(i+1))/2} -11 ${pos(i+1)} 68" stroke="${i===2?'#E49532':'#645BE3'}" stroke-width="5" fill="none"/>`+txt((pos(i)+pos(i+1))/2,22,(d<0?'−':'+')+m,18))+seq(4,i=>tile(pos(i)-32,58,64,46,i===3?'?':vals[i],25,i===3)));
     pick(k,'Orman yolu',`${({2:'İkişer',3:'Üçer',4:'Dörder',5:'Beşer',10:'Onar'})[m]} ${dir} say. Son durak neresi?`,dir,art,[vals[3],vals[2],vals[3]-Math.sign(d)],`Her adımda ${m} ${d<0?'eksilt':'ekle'}.`,'İki durak arasındaki farkı bul. Aynı büyüklükte bir adım daha at.',`${vals[2]} sayısından ${m} ${dir} saydın.`,g);
   }
   jump('first',5,0,'g');jump('together',-10,100,'g');
   jump('pairs',2,14+2*n);jump('triples',-3,30-3*n);jump('fours',4,28-4*n);jump('fives',-5,95-5*n);jump('tens',10,70-10*n);
   const plates=svg(260,138,seq(4+n,i=>{
     const col=n===0?2:n===3?4:3,r=i<col?0:1,count=r?4+n-col:col;
     return at(130+(i-r*col-(count-1)/2)*64,37+r*65,dot(0,0,22,'#C6BEDF')+dot(0,-2,21,'#FFF')+dot(0,-2,17,'#ECE7FF')+seq(3,j=>dot(7*(j-1),j===1?-9:4,6.6,'#7954D4')+dot(7*(j-1)-2,j===1?-11:2,2,'#C6BAFA')),1.35)
   }));
   write('plates','Kamp masası','Her tabakta üç erik var. Toplam kaç erik var?','nesne',plates,3*(4+n),'Tabakları sırayla incele.','İlk üç tabak için 3, 6, 9 diye say. Kalanları da aynı şekilde say.','Erikleri üçer saydın.','t');
 }
 function poly(m){
   const p=Array.from({length:m},(_,i)=>[Math.cos((2*i/m-.5+(m===4?.25:0))*Math.PI)*23,Math.sin((2*i/m-.5+(m===4?.25:0))*Math.PI)*23]);
   return `<polygon points="${p.join(' ')}" stroke="#544579" stroke-width="2.4" fill="${['','','','#FE956A','#5FC995','#9679EF'][m]}"/>`+p.map(([x,y])=>dot(x,y,4,'#544579')+dot(x,y,2.5,'#FFF')).join('');
 }
 const shapes=a=>svg(a.length*65,80,a.map((s,i)=>at(65*i+32,40,s?poly(s):tile(-21,-24,42,48,'?',25,true))).join(''));
 if(id===5){
   pick('corners','Şekiller konuşuyor','Köşeleri say. Sayı kartları hangileri?','şekil',shapes([3,4,5]),['3 · 4 · 5','4 · 3 · 5','3 · 5 · 4'],'Köşelerdeki noktaları say.','Üçgende üç, karede dört köşe var. Sonuncuyu sen say.','Şekilleri köşe sayılarıyla anlattın.','g');
   function grow(k,a,d,flag=''){
     pick(k,'Sayı örüntüsü','Sonraki kart hangisi?','sayı',row([a,a+d,a+2*d,'?']),[a+3*d,a+2*d,a+d],'Bir karttan diğerine ne değişiyor?',`Her adımda ${Math.abs(d)} ${d>0?'ekle':'çıkar'}.`,'Örüntüyü doğru sürdürdün.',flag)
   }
   grow('together',5,3,'g');
   const [a,b]=[[3,4],[4,5],[5,3],[3,5]][n], d=[3,2,4,5][n];
   pick('unit','Tekrarlanan şekil','Sıradaki şekli seç.','şekil',shapes([a,b,a,0]),[b,3,4,5],'İlk iki kartı çift olarak düşün.','İlk iki şekil sırayla geliyor.','İki şekilden oluşan kuralı tekrarladın.','',x=>svg(56,56,at(28,28,poly(x))),'pn-art');
   grow('grow',2+n,4);grow('shrink',47-n,-5);
   pick('rule','Kuralı bul','Hangi kural bu üç kartı açıklıyor?','kural',row([21,21+d,21+2*d]),[d+' ekle',d+' çıkar','1 ekle'],'Sayılar artıyor mu, azalıyor mu?','İlk karttan ikinci karta tek tek say. Son iki kartı da dene.',`Her adımda ${d} ekleniyor.`);
   pick('new','Aynı kural','Hangi dizide aynı miktarda artıyor?','kural',row([21,21+d,21+2*d]),[[4,4+d,4+2*d].join(', '),'10, 7, 4','4, 5, 6'],'İkinci sayıya ulaşmak için ne kadar ekledin?','İlk iki kartı kontrol ettikten sonra son ikisini dene.','Aynı kuralı yeni sayılarla sınadın.');
   write('tree','Yapraklar','Her dalda iki yaprak daha var. Sonrakinde kaç tane olur?','nesne',svg(328,108,seq(3,i=>at(i*81+31,3,line(0,92,0,16,'#287746',4)+seq(2*i+2+n,j=>`<ellipse cx="${j%2?12:-12}" cy="${25+Math.floor(j/2)*15}" rx="14" ry="9" fill="${j%2?'#219E7D':'#71C64D'}"/>`)))+tile(253,25,58,56,'?',30,true)),8+n,'İlk dalı say, sonra ikişer ekle.','Son dala bir çift daha ekle.',`Bir çift ekledin. ${8+n} yaprak oldu.`,'t');
 }
 function estimate(k,actual,unit,object,view,max,kind,first,flag=''){
   const group=kind==='meyve',u=unit?' '+unit:'',labels=['Daha az','Eşit','Daha çok'],relation=x=>labels[Math.sign(x-actual)+1];
   step(k,group?'Tahmin sepeti':'Önce tahmin et',object+' tahmin et. '+(group?'Sayınca':'Ölçünce')+' tahminin nasıl çıktı?',kind,[actual,relation(actual)],'Tahminini sonuçla karşılaştır.',group?'Her tam sırada on tane var. Tahminin sonuçtan küçükse “Daha az” seç.':'İlk sayı tahminin. Ölçümden büyükse “Daha çok” seç.','Tahmininle sonucu karşılaştırdın.',{
     view(s,v){const g=s.guess??first,art=stage(view(!!s.shown));
       return s.shown?art+badge(`Tahminim ${g}${u} · Sonuç ${actual}${u}`)+opts(labels,v?.[1]):art+actions(button('minus','−',false,'Tahmini azalt')+button('guess',g+u,s.guess!=null,'Tahminim '+g+u)+button('plus','+',false,'Tahmini artır')+button('show',group?'Say':'Ölç',false,'',s.guess==null),'pn-est')},
     change(key,s){if(!s.shown){if(key==='show'){if(s.guess!=null)s.shown=true;}else if(key==='guess')s.guess??=first;else s.guess=limit((s.guess??first)+delta(key)*(unit==='g'?5:1),max,1);return null}return [s.guess,labels[Number(key.slice(4))]]},
     ok:v=>Array.isArray(v)&&Number.isInteger(v[0])&&v[0]>=1&&v[0]<=max&&v[1]===relation(v[0]),
     reply:v=>`Tahminin ${v[0]}, sonuç ${actual}. ${v[0]===actual?'İkisi eşit.':`Tahminin ${Math.abs(v[0]-actual)} ${v[0]<actual?'daha az':'daha çok'}.`}`
   },flag)
   steps.at(-1).actual=actual;
 }
 if(id===6){
   const basket=(k,count,j,flag='')=>estimate(k,count,'',['Elma','Yaban mersini','Mısır'][j]+' sayısını',show=>fruit(count,show,j),50,'meyve',count<=20?10:count<=35?20:35,flag);
   basket('first',13,0,'g');
   pick('strategy','Tahminin sırrı','Hangi yöntem saymadan tahmin etmene yardım eder?','strateji',fruit(23,true,1),['Gruplara bak','Rengine bak'],'Aynı büyüklükteki kümeleri düşün.','Onlu bir sırayı örnek al. Toplam kaç sıra kadar var?','Kümelerden yararlanabilirsin.','g');
   basket('a',24+n,1);basket('b',18-n,2);
   pick('compare','Kasa doldu','30 elma tahmin ettim. Tahminim nasıl çıktı?','karşılaştırma',fruit(36+n,true)+badge(`Saydım · ${36+n}`),['Daha az','Daha çok','Eşit'],'Tahminim 30. Sonucu 30 ile karşılaştır.','Önce onlukları karşılaştır. Eşitse birliklere bak.',`Tahminim ${6+n} eksik kaldı.`);
   basket('c',50-n,0);basket('market',42+n,2,'t');
 }
 function pastry(parts,taken=parts,odd=false,bar=false){
   if(bar)return svg(240,110,seq(parts,i=>box(12+i*54,18,50,72,i<taken?'#A9603E':'#D9D9E9')+box(15+i*54,21,44,62,i<taken?'#CF8252':'#EEEAF4')+seq(2,j=>dot(37+i*54,39+25*j,6,i<taken?'#824B32':'#CFC1D5'))));
   const a=i=>odd&&i===1?0:i*Math.PI*2/parts-Math.PI/2;
   const p=i=>[82+65*Math.cos(a(i)),79+65*Math.sin(a(i))];
   return svg(164,164,dot(82,83,73,'#C57F45')+dot(82,79,72,'#EFAD51')+dot(82,79,65,'#FFC544')+(parts===1?'':seq(parts,i=>`<path d="M82 79L${p(i)} A65 65 0 ${a(i+1)-a(i)>Math.PI?1:0} 1 ${p(i+1)}Z" fill="${i<taken?'#FFC544':'#E9E7F4'}" stroke="#FFF" stroke-width="4"/>`))+seq(8,i=>{
     const theta=(i+.5)*Math.PI/4;if(theta>=a(taken)+Math.PI/2)return '';
     return at(82+Math.sin(theta)*45,79-Math.cos(theta)*45,dot(0,0,9,'#EB6648')+dot(-3,-3,2,'#FFC4AB'))
   }))
 }
 if(id===7){
   function slices(k,prompt,parts,target,bar=false,flag=''){
     step(k,'Dilimle ve paylaş',prompt,bar?'çikolata':'pizza',target,'Bütünün içindeki eş parçaları say.','İki eş parça birer yarım, dört eş parça birer çeyrektir.',`${target} eş dilim seçtin.`,{
       view:(s,v)=>stage(pastry(parts,v??0,false,bar))+ctr(`${v??0} dilim`),
       change:(key,s,v)=>limit((v??0)+delta(key),parts)
     },flag)
   }
   pick('cut','Pizzayı böl','İki kişiye birer dilim verelim. Kaç eş parça yapalım?','böl',(s,v)=>pastry(v??1),[2,4,1],'Her kişi bir dilim alsın.','Her biri bir eş parça alacak iki kişi var.','İki eş parçanın her biri yarım oldu.','g');
   slices('half','İki eş dilimden bir yarım seç.',2,1,false,'g');
   const cut=[2,4,1,0][n], labels=['Eş değil','Bütün','İki yarım','','Dört çeyrek'];
   pick('which','Eş paylaşım',['Hangi pizza iki eş parçaya kesilmiş?','Hangi pizza dört eş parçaya kesilmiş?','Hangi pizza hiç kesilmemiş?','Hangi pizza eşit olmayan iki parçaya kesilmiş?'][n],'eşlik',word('Kesimleri incele',28),[labels[cut],labels[2],labels[4],labels[cut===1?1:0]],'Dilimlerin sayısını ve boylarını karşılaştır.','İki eş dilim birer yarım, dört eş dilim birer çeyrek olur.','Doğru kesimi buldun.','',x=>pastry(labels.indexOf(x)||2,undefined,x==='Eş değil'),'pn-art');
   slices('quarter',['Bir çeyrek pizza seç.','Yarım pizza seç.','Üç çeyrek pizza seç.','Bir bütün pizza seç.'][n],4,1+n);
   slices('bar',['Yarım çikolata için kaç çeyrek seçersin?','Bir bütün çikolata seç.','Bir çeyrek çikolata seç.','Üç çeyrek çikolata seç.'][n],4,[2,4,1,3][n],true);
   const part=[1,2,4,3][n];
   pick('name','Dilim adı','Renkli bölüm ne kadar?','ad',pastry(4,part),[['','Çeyrek','Yarım','Üç çeyrek','Bütün'][part], 'Çeyrek','Yarım',part===3?'Üç çeyrek':'Bütün'],'Kaç eş parça boyalı?','Dört çeyrek bir bütündür.','Renkli kısmı tanıdın.');
   slices('whole',['Bir bütün çikolatayı paketle.','Üç çeyrek çikolata paketle.','Yarım çikolata paketle.','Bir çeyrek çikolata paketle.'][n],4,4-n,true,'t');
 }
 const cash=x=>x<100?`${Number(x)} kr`:`${Math.floor(x/100)} TL`+(x%100?' '+x%100+' kr':'');
 const coin=x=>x>=500?svg(100,58,box(1,2,98,53,'#9162AA')+box(1,2,98,50,'#DDC3F0')+txt(50,35,cash(x),22)):svg(71,69,dot(35,35,32,'#BD882F')+dot(35,32,31,'#F8CE56')+dot(35,32,25,'#DAA03A')+dot(35,32,23,'#FFECAF')+txt(35,34,x===100?1:x,22)+txt(35,48,x===100?'TL':'kr',13));
 function pay(k,item,price,coins,solution,flag=''){
   step(k,'Panda kasası',`${item} için tam ${cash(price)} öde.`,price>=100?'lira':'kuruş',solution,'Paraların değerlerini topla. Son parayı geri alabilirsin.','İki tane 25 kuruş, 50 kuruş eder. İki tane 50 kuruş bir liradır.',`${cash(price)} ödedin.`,{
     view(s){const bag=s.coins||[];
       return stage(`<div class="pn-register"><strong>${item} · ${cash(price)}</strong><div class="pn-tray">${bag.map(x=>`<span>${coin(x)}</span>`).join('')||'Paraya dokun'}</div></div>`)+(flag==='g'?badge('Ödedim · '+cash(sum(bag))):'')+actions(coins.map(x=>button('add'+x,coin(x),false,cash(x))).join('')+back,'pn-wallet')},
     change(key,s){s.coins=s.coins||[];if(key==='erase')s.coins.pop();else if(s.coins.length<32)s.coins.push(Number(key.slice(3)));return s.coins.length?[...s.coins]:null},
     ok:v=>Array.isArray(v)&&v.every(x=>coins.includes(x))&&sum(v)===price,
     tip:v=>Array.isArray(v)&&sum(v)>price?'Etiketten fazla ödedin. Son parayı geri al.':'Henüz tutara ulaşmadın. Kuruşları birleştir.',
     reply:v=>`${v.length} parayla tam ${cash(price)} ödedin.`
   },flag)
 }
 if(id===8){
   pay('intro','Silgi',50,[25],[25,25],'g');pay('together','Kalem',100,[50,25],[50,50],'g');
   const notes=[10,20,50,100,200], words=['on','yirmi','elli','yüz','iki yüz'];
   const idx=z%5, offered=[notes[idx],notes[(idx+1)%5],notes[(idx+3)%5]];
   pick('exchange','Banknotları tanı',`Hangi banknot ${words[idx]} lira?`,'banknot',word(words[idx]+' lira',34),offered,'Banknotun üzerindeki sayıyı oku.','Önce basamak sayısına bak.',`${notes[idx]} TL değerindeki banknotu tanıdın.`,'',x=>coin(100*x),'pn-art');
   pay('ticket',['Bilet','Kart','Zarf','Etiket'][n],75+25*n,[25,50,100],[50,...Array(1+n).fill(25)]);
   pay('fruit',['Elma','Armut','Muz','Portakal'][n],125+25*n,[25,50,100],[100,...Array(n+1).fill(25)]);
   const reverse=n%2===1, cards=[...notes];
   const sorted=reverse?cards.slice().reverse():cards.slice();
   const mix=[cards[2],cards[0],cards[4],cards[3],cards[1]];
   const slot=[1,3,0,2,4][idx], anchor=sorted[slot];
   step('value','Banknot sırası',(reverse?'Büyükten küçüğe':'Küçükten büyüğe')+' sırala. '+anchor+' TL yerinde kalsın.','sıra',sorted,'Üzerlerindeki sayıları oku.','Önce basamak sayısını karşılaştır.','Banknotları değerine göre dizdin.',{
     view:s=>stage(row(sorted.map((_,i)=>i===slot?anchor:s.order?.[i-(i>slot?1:0)]??'…')))+actions(mix.map((x,i)=>x===anchor?'':button('note'+i,coin(x*100),s.order?.includes(x),x+' TL')).join(''),'pn-art'),
     change(key,s){const x=mix[+key.slice(4)];s.order=s.order||[];s.order=s.order.includes(x)?s.order.filter(y=>x!==y):s.order.concat(x);if(s.order.length!==4)return null;const full=s.order.slice();full.splice(slot,0,anchor);return full},
     ok:v=>Array.isArray(v)&&v.length===5&&v.every((x,i)=>x===sorted[i])
   });
   steps.at(-1).anchor=anchor;
   pay('notebook',['Defter','Kitap','Cetvel','Boya'][n],550+n*25,[25,50,100,500],[500,50,...Array(n).fill(25)],'t');
   const [why,need,want]=[['Yazacak kalemin yok','Kalem','Oyuncak'],['Susadın','Su','Balon'],['Dışarıda yağmur var','Şemsiye','Çıkartma'],['Öğle yemeğin yok','Sandviç','Bilye']][n];
   pick('needs','İhtiyaç ve istek',why+'. Hangisi şu an ihtiyaç?', 'bütçe',word('Önce ne almalıyım?',26),[need,want,'Süs'],'Şimdi sana ne gerekiyor?','Almazsan hangi işin yarım kalır?',need+' gerekli. '+want+' ise bir istek.','t');
 }

 const pad=x=>String(x).padStart(2,'0');
 const digital=m=>pad(Math.floor(m/60)||12)+'.'+pad(m%60);
 function clock(m){
   const hand=(len,a,w,c)=>line(95,95,95+Math.sin(a)*len,95-Math.cos(a)*len,c,w);
   const rim=dot(95,98,89,'#523DB1')+dot(95,94,89,'#8271F5')+dot(95,94,81,'#E0DAFF')+dot(95,95,78,'#FFFDF6');
   const ticks=seq(60,i=>{const a=i*Math.PI/30;return line(95+Math.sin(a)*72,95-Math.cos(a)*72,95+Math.sin(a)*(i%5?70:66),95-Math.cos(a)*(i%5?70:66),i%5?'#D3CBE7':'#625988',i%5?1.5:2.5)});
   const hours=seq(12,i=>txt(95+Math.sin(i*Math.PI/6)*56,101-Math.cos(i*Math.PI/6)*56,i||12,17));
   return svg(190,190,rim+ticks+hours+hand(31,m*Math.PI/360,8,'#F56C7A')+hand(44,m*Math.PI/30,5,'#3C3E8B')+dot(95,95,7,'#362D55')+dot(95,95,3,'#FFCB42'));
 }
 function setClock(k,prompt,answer,initial,flag=''){
   step(k,'Saat atölyesi',prompt,'saat',answer,'Kısa akrep saati, uzun yelkovan dakikayı gösterir.','Yelkovan 3’teyse çeyrek geçer. 6’da buçuk, 9’da bir sonraki saate çeyrek var.',`Saati ${digital(answer)} olarak ayarladın.`,{
     view(s,v){const m=v??initial;return stage(clock(m)+(flag==='g'?badge(digital(m)):''))+actions(button('hour','+1 saat')+button('minus','−15 dk')+button('plus','+15 dk'))},
     drag(x,y){if(Math.hypot(x-95,y-95)>=23)return 'dial'+(Math.round(2*Math.atan2(x-95,95-y)/Math.PI)+4)%4},
     change(key,s,v){
       const m=v??initial;let d=key==='hour'?60:key==='plus'?15:-15;
       if(key.startsWith('dial')){const diff=Number(key.slice(4))*15-m%60;d=diff>30?diff-60:diff< -30?diff+60:diff}
       return (m+d+720)%720
     }
   },flag)
 }
 if(id===9){
   pick('full','Tam saat','Yelkovan 12’de. Kısa akrep kaçı gösteriyor?','okuma',clock(480),['08.00','12.00','04.00'],'Kısa olan kırmızı ibreyi izle.','Yelkovan tepedeyse tam saattir. Akrebin ucuna bak.','Saat tam sekiz.','g');
   setClock('together','Bir saat 60 dakika. Saati 08.30 yapalım.',510,480,'g');
   const h=2+n;
   setClock('quarter',`Saat ${digital(h*60+15)} olsun.`,h*60+15,h*60-30);
   pick('half','Buçuk','Saat kaç?','okuma',clock((6+n)*60+30),[digital((6+n)*60+30),digital((7+n)*60+30),digital((6+n)*60+15)],'Yelkovanın gösterdiği 6 yarım saattir.','Akrep iki sayı arasındaysa geride bıraktığı sayıyı oku.','Yarım saat, 30 dakika eder.');
   setClock('return',['On bire','Ona','Dokuza','Sekize'][n]+' çeyrek var. Saati ayarla.',645-60*n,600-60*n);
   pick('duration','Oyun zamanı',`${1+n} çeyrek saat oynayacağız. Kaç dakika eder?`,'süre',clock(15+15*n),[15+15*n,10,20],'Bir saatte dört çeyrek var.','Yelkovan 12’den 3’e geldiğinde bir çeyrek saat geçer.','Dört tane 15 dakika, 60 dakika eder.');
   const d=5+n;
   const calendar=svg(350,135,box(4,3,342,124,'#FFF',14)+box(4,3,342,34,'#F87681',12)+txt(175,27,'Bir hafta',22,'#FFF')+['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map((day,i)=>txt(34+i*47,65,day,17,i>=5?'#C84C66':'#554583')+tile(14+i*47,74,40,38,5===i?'?':d+i,20,i===5)).join(''));
   pick('week','Hafta sonu','Piknik cumartesi günü. Ayın kaçı?','takvim',calendar,[d+5,d+4,d+6],'Hafta sonunun ilk gününü bul.','Cumadan bir gün sonrası, pazardan bir gün öncesi.','Cumartesiyi takvimde buldun.','t');
   pick('year','Mevsim albümü',`${4-n} mevsim kaç ay eder?`,'yıl',row(Array(4-n).fill(3)),[12-3*n,4,7],'Bir mevsimde üç ay vardır.','Ayları üçer say.',`${4-n} mevsim, ${12-3*n} ay eder.`,'t');
 }
 const raised=(x,y,w,h,c,e)=>box(x,y+3,w,h,e)+box(x,y,w,h,c)+box(x+3,y+2,w-6,3,'#ffffff66');
 function pencil(x,y,w){
   return raised(x,y,w-26,22,'#FFBA40','#CA7334')+box(x+2,y+15,w-29,5,'#F98C3B')+
   `<path d="M${x+w-26} ${y} l26 12 -26 13z" fill="#ECAF77"/><path d="M${x+w-9} ${y+8} l9 4 -9 5z" fill="#42345D"/>`+
   box(x,y,17,24,'#F66F83')+box(x+15,y,9,24,'#A899CB')+line(x+18,y+2,x+18,y+21,'#E8E5F9',2)
 }
 function ruler(actual,max,shown,ribbon=false){
   const u=300/max,end=actual*u;
   const art=ribbon?raised(27,29,end,24,'#F56F89','#A94B65')+seq(Math.floor(end/11),i=>line(30+11*i,34,30+11*i,48,'#FFD1DC',3)):pencil(27,28,end);
   const ticks=seq(max+1,i=>line(27+i*u,70,27+i*u,i%5?81:89,'#764919',2)+txt(27+i*u,109,i,Math.min(u*.77,18)));
   const strip=raised(14,67,326,53,'#FFE589','#CA8C2A')+ticks+line(27,14,27,70,'#523AAD',2.6)+line(27+end,14,27+end,70,'#523AAD',2.6);
   return svg(354,130,art+(shown?strip:raised(27,70,u,13,'#A28BF7','#684ABC')+txt(27+u/2,110,ribbon?'1 m':'1 cm',17)));
 }
 function scales(actual,unit,shown,heavy){
   const display=raised(46,73,202,66,'#7160E8','#4E3AAC')+raised(87,87,120,39,'#E5FFF0','#392C7A')+txt(147,114,shown?`${actual} ${unit}`:'?',22);
   const bag=`<path d="M107 14Q120 3 145 11Q165 0 185 14L174 28Q216 75 179 78H114Q74 75 119 28Z" fill="#EDAD50"/>`+line(119,28,174,28,'#995728',5)+txt(147,62,'Un',24);
   const apple=at(97,0,'<path d="M52 24Q32 0 19 7Q31 29 52 24" fill="#61B640"/>'+line(50,23,54,9,'#915330',5)+'<path d="M50 24C9 4 7 71 43 76Q50 73 57 76C92 73 93 9 50 24" fill="#FF6F75"/><ellipse cx="34" cy="38" rx="7" ry="10" fill="#FFC1A9"/>');
   const ref=heavy?1:100, obj=heavy?bag:apple;
   const model=(x,m)=>{const k=.78*Math.cbrt(m/(heavy?5:200));return at(x-147*k,74-76*k,obj,k)};
   return svg(408,151,display+model(147,actual||ref)+raised(28,72,238,11,'#409ADB','#2F6297')+
     (shown||!actual?'':model(340,ref)+line(286,76,394,76)+txt(340,112,ref+' '+unit,22)));
 }
 function units(k,prompt,a,b,flag=''){
   const u=282/a,w=282/b;
   step(k,'Aynı kalem',prompt,'ölçüm',b,'Boşluk bırakmadan uç uca yerleştir.','Her yeni parça öncekinin bittiği yerden başlar. Kalemi aşan parça olmasın.',`Aynı kalem ${a} mavi ya da ${b} yeşil parça uzunluğunda.`,{
     view:(s,v)=>stage(svg(390,140,seq(a,i=>raised(25+i*u,12,u-2,27,'#86C6FE','#4A90DB'))+pencil(25,51,282)+seq(v??0,i=>raised(25+i*w,92,w-2,28,'#80CE99','#3E9570'))+line(24,5,24,125,'#664DC5',2)+line(307,5,307,125,'#664DC5',2)))+ctr(`${v??0} yeşil parça`),
     change:(key,s,v)=>limit((v??0)+delta(key),b+1)
   },flag)
 }
 function balance(count,item='Bal'){
   return svg(360,151,raised(134,125,92,14,'#7A63D7','#453C88')+'<path d="M180 20L155 128H205Z" fill="#9282E4"/>'+line(72,38,288,38,'#423B7A',8)+dot(180,38,9,'#FFC547')+
     seq(2,i=>at(i*216,0,line(72,38,21,111,'#7D7AB0')+line(72,38,123,111,'#7D7AB0')+raised(15,109,114,12,'#F4B741','#B36D29')))+
     at(0,8,raised(48,52,48,46,'#E38256','#9E4C35')+txt(72,82,item,15))+seq(count,i=>raised(247+i*82/count,83,80/count-1,24,'#82D4A4','#4A936B')));
 }
 if(id===10){
   units('first','Yeşil parçaları kalem boyunca diz. İki ucu da hizala.',3,6,'g');
   pick('cause','Kalem aynı','Neden 3 mavi parça yerine 6 yeşil parça kullandık?','neden',svg(332,114,pencil(25,7,282)+seq(3,i=>raised(25+i*94,39,92,22,'#86C6FE','#4A90DB'))+seq(6,i=>raised(25+47*i,70,45,28,'#80CE99','#3E9570'))),['Yeşiller kısa','Kalem uzadı'],'Kalemin iki ucu da aynı yerde.','Bir mavi parçanın altına kaç yeşil parça sığıyor?','Ölçü değişti. Kalemin boyu aynı kaldı.','g');
   units('short','Aynı kalemi daha kısa parçalarla ölç.',2+n,4+2*n);units('long','Şimdi uzun yeşil parçalarla ölç.',8+2*n,4+n);
   const thing=['kalemi','defteri','silgiyi','kitabı'][n];
   pick('standard','Atölyede',`Bu ${thing} aynı birimle ölçmek için hangi aracı kullanalım?`,'araç',word(['Kalem','Defter','Silgi','Kitap'][n],34),['Cetvel','El karışı','Ayak'],'Herkesin karışı aynı büyüklükte mi?','Aynı aralıkları olan bir araç seç.','Cetveldeki santimetreler eşittir.');
   pick('mass','Bal tezgâhı','Bal kavanozu kaç yeşil küple dengede?','kütle',balance(3+n),[3+n,2,7],'Yeşil küpleri say.','Denge varsa iki kefedeki kütleler aynıdır.','Kavanoz ve küpler dengede.');
   pick('fair','Pazar terazisi',['Bal','Elma','Armut','Un'][n]+' tartarken ortak birim için ne seçelim?','araç',balance(4+n,['Bal','Elma','Armut','Un'][n]),['Terazi ve gram','Farklı taşlar','Farklı kaplar'],'Her taşın kütlesi aynı olmayabilir.','Herkesin aynı kabul ettiği birim gramdır.','Ortak birimle alışveriş daha adil.','t');
 }
 if(id===11){
   const measure=(k,m,mx,unit,object,flag='')=>{
     const length=['m','cm'].includes(unit);
     estimate(k,m,unit,object,show=>length?ruler(m,mx,show,unit==='m'):scales(m,unit,show,unit==='kg'),mx,length?'uzunluk':'kütle',unit==='g'?100:Math.round(mx*.5),flag);
   };
   measure('example',6,10,'cm','Kalemin uzunluğunu','g');
   pick('tool','Ölçüm aracı','Bir elmanın kütlesi için hangi aracı kullanırız?','araç',scales(0,'g',false,false),['Terazi','Cetvel'],'Kütle, cismin ne kadar ağır olduğunu anlatır.','Terazi kütleyi, cetvel uzunluğu ölçer.','Elmayı terazide tartabiliriz.','g');
   measure('pen',7+n,12,'cm','Kalemin uzunluğunu');
   measure('sack',2+n,8,'kg','Unun kütlesini');
   measure('ribbon',3+n,8,'m','Kurdelenin uzunluğunu');
   measure('apple',115+n*5,200,'g','Elmanın kütlesini','t');
   pick('small','Etiket seç',`${9+n} çizgi aralığı uzunluğundaki kaleme hangi birim uygun?`,'birim',ruler(9+n,12,true),['Santimetre','Kilogram','Gram'],'Uzunluk, kalemin iki ucu arasındaki uzaklıktır.','Gram ve kilogram kütle içindir.','Kısa uzunluklar için santimetreyi seçtin.','t');
   pick('big','Kamp alışverişi',['Un çuvalı','Okul çantası','Karpuz','Büyük valiz'][n]+' için hangi kütle birimi uygun?','birim',word(['Un çuvalı','Okul çantası','Karpuz','Büyük valiz'][n]),['Kilogram','Metre','Santimetre'],'Kütleyi ölçüyoruz.','Metre ve santimetre uzunluk içindir.','Ağır yükler için kilogram kullanırız.','t');
 }
 return steps;
};
})();
