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
 // Bağda on çubuk yan yana durur ve sayılabilir. Tekler alt satırda, aralıklı ve bağsızdır.
 const bamboo=box(0,0,6,64,'#168955',3)+box(0,0,4.6,62,'#92D548',3)+box(1,4,1.4,54,'#D7F8AD',1)+seq(2,j=>box(-.4,19+23*j,6.6,2.6,'#349D57',1));
 const left=n-packs*10,cols=Math.min(5,Math.max(packs,left?3:1)),rows=Math.ceil(packs/5),W=Math.max(cols*74+4,Math.min(left,10)*16+16),H=80;
 const tied=seq(packs,i=>at(4+74*(i%5),5+H*Math.floor(i/5),seq(10,j=>at(j*6.8,0,bamboo))+box(-2,25,71,18,'#FFAE34')+box(-2,25,71,5,'#FFD27E')+txt(33,40,10,16)));
 const loose=seq(left,i=>at(6+16*(i%10)+(i%10>4?10:0),10+rows*H+72*Math.floor(i/10),bamboo));
 return svg(W,rows*H+(left?8+72*Math.ceil(left/10):4),tied+loose);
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
 // Doğru cevap resmin üstünde: çocuğun son denemesi değil, çözüm görünür ve yeşil yanar.
 const right=()=>{v=t.solution;t.solve?.(s);wrap.dataset.help=0;wrap.classList.add('pn-right');paint()};
 paint();return {help,wrong(v,n){help(n)},reveal:right,correct(){wrap.dataset.help=0;wrap.classList.add('pn-right')}};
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
 const cash=x=>x<100?`${Number(x)} kr`:`${Math.floor(x/100)} TL`+(x%100?' '+x%100+' kr':'');
 // Banknotların zemini gerçek paranın renk ailesini izler
 const tint={5:['#8F63A8','#DDC3F0'],10:['#B4504A','#F6BDB6'],20:['#3E8E5A','#B9E5C4'],50:['#C27A22','#FBD8A0'],100:['#3C76B4','#BBDCF8'],200:['#A94C86','#F3C1DE']};
 const coin=x=>{const [edge,face]=tint[x/100]||tint[5];return x>=500?`<svg width="100" height="58" viewBox="0 0 100 58" aria-hidden="true">${box(1,2,98,53,edge)+box(1,2,98,50,face)+txt(50,35,cash(x),22)}</svg>`:`<svg width="71" height="69" viewBox="0 0 71 69" aria-hidden="true">${dot(35,35,32,'#BD882F')+dot(35,32,31,'#F8CE56')+dot(35,32,25,'#DAA03A')+dot(35,32,23,'#FFECAF')+txt(35,34,x===100?1:x,22)+txt(35,48,x===100?'TL':'kr',13)}</svg>`};
 const pad=x=>String(x).padStart(2,'0');
 const digital=m=>pad(Math.floor(m/60)||12)+'.'+pad(m%60);
 function clock(m){
   const hand=(len,a,w,c)=>line(95,95,95+Math.sin(a)*len,95-Math.cos(a)*len,c,w);
   const rim=dot(95,98,89,'#523DB1')+dot(95,94,89,'#8271F5')+dot(95,94,81,'#E0DAFF')+dot(95,95,78,'#FFFDF6');
   const ticks=seq(60,i=>{const a=i*Math.PI/30;return line(95+Math.sin(a)*72,95-Math.cos(a)*72,95+Math.sin(a)*(i%5?70:66),95-Math.cos(a)*(i%5?70:66),i%5?'#D3CBE7':'#625988',i%5?1.5:2.5)});
   const hours=seq(12,i=>txt(95+Math.sin(i*Math.PI/6)*56,101-Math.cos(i*Math.PI/6)*56,i||12,17));
   return svg(190,190,rim+ticks+hours+hand(31,m*Math.PI/360,8,'#F56C7A')+hand(44,m*Math.PI/30,5,'#3C3E8B')+dot(95,95,7,'#362D55')+dot(95,95,3,'#FFCB42'));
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
 function balance(count,item='Bal'){
   return svg(360,151,raised(134,125,92,14,'#7A63D7','#453C88')+'<path d="M180 20L155 128H205Z" fill="#9282E4"/>'+line(72,38,288,38,'#423B7A',8)+dot(180,38,9,'#FFC547')+
     seq(2,i=>at(i*216,0,line(72,38,21,111,'#7D7AB0')+line(72,38,123,111,'#7D7AB0')+raised(15,109,114,12,'#F4B741','#B36D29')))+
     at(0,8,raised(48,52,48,46,'#E38256','#9E4C35')+txt(72,82,item,15))+seq(count,i=>raised(247+i*82/count,83,80/count-1,24,'#82D4A4','#4A936B')));
 }
window.MathNumbers=(code,seed=0)=>{
 const id=Number(code.split('.').pop()),z=Math.abs(Math.floor(Number(seed)||0))%120,n=z%4;
 const steps=[];
 function step(k,title,prompt,rep,solution,hint,demo,success,task,flag=''){
   steps.push({id:`n${id}-${k}`,title,prompt,rep,solution,hint,demo,success,assessed:flag!=='g',transfer:flag==='t',
     truth:task.truth,mount:api=>mount(api,{solution,...task}),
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
   steps.at(-1).choices=a;if(fmt)steps.at(-1).label=x=>typeof x==='number'?cash(100*x):x;
 }
 function write(k,title,prompt,rep,scene,answer,hint,demo,success,flag=''){
   step(k,title,prompt,rep,answer,hint,demo,success,{
     view:(s,v)=>stage(scene+badge(v??'?'))+actions(seq(10,i=>button('k'+i,i))+back,'pn-keys'),
     change(key,s,v){if(key==='erase')return v>=10?Math.floor(v/10):null;const next=(v||0)*10+Number(key.slice(1));return next<=100?next:Number(key.slice(1))}
   },flag)
 }
 function bundle(k,m,target,prompt,flag='',start=0){
   step(k,'Bambu bağları',prompt,'bağ',target??Math.floor(m/10),'Bir bağda 10 çubuk var.','Bağlayınca on tek çubuk bir bağ olur. Çözünce on tek çubuk geri gelir.',
     target==null?'Toplam değişmedi.':target?`${target} onluk ve ${m-target*10} birlik, ${m} eder.`:`${m} tek çubuk da ${m} eder.`,{
       truth:target==null?undefined:`Doğrusu ${target?target+' bağ, ':''}${m-target*10} tek çubuk. Toplam yine ${m}.`,solve(s){s.packs=target??Math.floor(m/10);s.labels=true},
       view(s){const p=s.packs??start;return stage(sticks(m,p))+(flag==='g'||s.labels?badge(`${p} bağ · ${m-p*10} tek`):'')+actions(button('tie','10 tane bağla')+button('undo','Bir bağ çöz'))},
       help(s){s.labels=true},
       change(key,s){s.packs=limit((s.packs??start)+(key==='tie'?1:-1),Math.floor(m/10));return s.packs},
       ok:v=>Number.isInteger(v)&&(target==null?v!==start&&v>=0&&v<=Math.floor(m/10):v===target)
     },flag);
 }
 function order(k,prompt,a,rev=false,flag='',fmt=x=>x,cls=''){
   const ans=a.slice().sort((x,y)=>rev?y-x:x-y);
   step(k,'Sıraya diz',prompt,'sıra',ans,rev?'En büyükten başla.':'En küçükten başla.','Önce onlukları, eşitse birlikleri karşılaştır. Tekrar dokununca kartı geri alırsın.','Kartlar sırada.',{
     truth:`Doğrusu ${ans.map(x=>cls?cash(x*100):x).join(', ')}.`,solve(s){s.order=[...ans]},
     view:s=>stage(row(ans.map((_,i)=>s.order?.[i]??'?')))+actions(a.map((x,i)=>button('sort'+i,fmt(x),s.order?.includes(x),x)).join(''),cls),
     change(key,s){const x=a[+key.slice(4)];s.order=s.order||[];s.order=s.order.includes(x)?s.order.filter(y=>x!==y):s.order.concat(x);return s.order.length===a.length?[...s.order]:null},
     ok:v=>Array.isArray(v)&&v.length===ans.length&&ans.every((x,i)=>x===v[i])
   },flag)
 }
 function mark(k,a,target,flag=''){
   step(k,'Sayı yolu',`İşareti ${target} sayısına götür.`,'doğru',target,'İki çizginin arası bir adım.','Soldaki sayıdan başla. Her çizgide bir ileri say.',`${a} sayısından sonra ${target-a} adım, ${target} eder.`,{
     solve(s){s.labels=true},
     view:(s,v)=>stage(rail(a,v??a,s.labels||flag==='g',flag!=='g'&&!s.labels))+ctr('Her adım 1'),
     drag:x=>'move'+limit(Math.round((x-33)/31),10),
     change:(key,s,v)=>key.startsWith('move')?a+Number(key.slice(4)):limit((v??a)+delta(key),a+10,a),
     help(s){s.labels=true}
   },flag)
 }
 if(id===1){
   pick('look','Bambuları say','Bir bağda 10 var. Tekleri de ekle.','nesne',sticks(13),[13,3,14,10],'Bağın üzerindeki sayıyı oku.','Onun üzerine tek çubukları say.','Bir onluk ve üç birlik, on üç eder.','g');
   write('join','Birlikte yazalım','İki onluk ve dört birlik. Sayıyı yaz.','yazı',sticks(24),24,'Önce onlukları yaz.','Sol basamak onlukları, sağ basamak birlikleri gösterir.','2 onluk ve 4 birlik, 24 eder.','g');
   write('count','Bambu deposu','Kaç çubuk var?','nesne',sticks(32+n),32+n,'Her bağ 10 çubuk.','Bağları onar say. Sonra tekleri ekle.',`3 onluk ve ${2+n} birlik, ${32+n} eder.`);
   pick('name','Etiketi oku','Bu sayıyı nasıl okursun?','okuma',word(46+n,50),[num(46+n),num(36+n),num((6+n)*10+4),num(56+n)],'Önce onlar basamağını oku.','Kırkın yanına birler basamağının adını ekle.',`${46+n}, 4 onluk ve ${6+n} birliktir.`);
   write('symbols','Pazar listesi','Sayıyı rakamlarla yaz.','yazı',word(num(68-n)),68-n,'Önce onlar, sonra birler.','Altmış, altı onluk demek.',`${68-n}, 6 onluk ve ${8-n} birliktir.`);
   write('hundred','Depo doldu','Toplam kaç bambu var?','nesne',sticks(100-10*n),100-10*n,'Her bağda 10 çubuk var.','Onar sayarak son bağa gel.',`${10-n} onluk, ${100-10*n} eder.`);
   write('basket','Pazar arabası','Elmaları sayıp yaz.','pazar',fruit(17+n,true),17+n,'Aynı sırayı iki kez sayma.','Önce dolu sırayı, sonra kalanları say.',`10 elma ve ${7+n} elma, ${17+n} eder.`,'t');
 }
 if(id===2){
   bundle('tie',14,1,'On çubuğu bir bağ yapalım.','g');
   bundle('untie',14,0,'Bağı çöz. Çubuklar hâlâ burada!','g',1);
   const t=4+n,a=t*10+8;
   bundle('pack',23+10*n,2+n,`${2+n} bağ yap. Kalanları tek bırak.`);
   pick('digit','Basamak','Onlar basamağındaki rakam hangisi?','rakam',word(a,50),[t,t*10,a%10,t-1],'Onlar basamağı soldadır.','Rakamı seç. Sonra değerini bulacağız.',`Soldaki ${t}, ${t} onluk demek.`);
   write('place','Basamak değeri',`Onlar basamağındaki ${t} kaç çubuk eder?`,'değer',sticks(a),t*10,'Her bağ 10 çubuk.','Bağları onar onar say.',`${t} onluk ${t*10} çubuk eder.`);
   bundle('other',36+10*n,2+n,`${2+n} bağ ve 16 tek çubuk bırak.`);
   write('wood','Kamp ateşi',`5 bağ ve ${8-n} tek dal, toplam kaç dal?`,'söz',word(`5 onluk + ${8-n} birlik`,30),58-n,'Bir bağda 10 dal var.','Bağların toplamına tekleri ekle.',`5 onluk ve ${8-n} birlik, ${58-n} eder.`,'t');
 }
 if(id===3){
   mark('line',0,7,'g');
   order('up','Küçükten büyüğe dokun.',[27+n,18,26,43]);
   mark('line2',40,42+n);
   const m=35+10*n;
   pick('camp','Yaklaşık sayı',`Kampta ${m} şişe var. En yakın onluğa yuvarla.`,'yuvarlama',rail(m-5,m),[m+5,m-5,m,m+15],'Birler 5 olunca üst onluğa yuvarlarız.','Uzaklıklar aynı. Yuvarlama kuralı büyük onluğu seçer.','Birler 5 ise büyük onluğa yuvarlarız.','t');
   order('down','En büyükten en küçüğe dokun.',[73,90+n,78,62],true,'t');
 }

 if(id===7){
   function slices(k,prompt,parts,target,bar=false,flag=''){
     step(k,'Dilimle ve paylaş',prompt,bar?'çikolata':'pizza',target,'Bütünün içindeki eş parçaları say.','İki eş parça birer yarım, dört eş parça birer çeyrektir.',parts===2?'İki eş dilimden biri yarımdır.':['','Dört eş dilimden biri çeyrektir.','İki çeyrek, bir yarım eder.','Üç eş dilim, üç çeyrektir.','Dört çeyrek, bir bütün eder.'][target],{

       view:(s,v)=>stage(pastry(parts,v??0,false,bar))+ctr(`${v??0} dilim`),
       change:(key,s,v)=>limit((v??0)+delta(key),parts)
     },flag)
   }
   pick('cut','Pizzayı böl','İki kişiye birer dilim verelim. Kaç eş parça yapalım?','böl',(s,v)=>pastry(v??1),[2,4,1,3],'Her kişi bir dilim alsın.','Her biri bir eş parça alacak iki kişi var.','İki eş parçanın her biri yarımdır.','g');
   slices('half','İki eş dilimden bir yarım seç.',2,1,false,'g');
   const cut=[2,4,1,0][n], labels=['Eş değil','Bütün','İki yarım','','Dört çeyrek'];
   pick('which','Eş paylaşım',['Hangi pizza iki eş parçaya kesilmiş?','Hangi pizza dört eş parçaya kesilmiş?','Hangi pizza hiç kesilmemiş?','Hangi pizza eşit olmayan iki parçaya kesilmiş?'][n],'eşlik',word('Kesimleri incele',28),[labels[cut],labels[2],labels[4],labels[0],labels[1]],'Dilimlerin sayısını ve boylarını karşılaştır.','İki eş dilim birer yarım, dört eş dilim birer çeyrek olur.','Doğru kesimi buldun.','',x=>pastry(labels.indexOf(x)||2,undefined,x==='Eş değil'),'pn-art');
   slices('quarter',['Bir çeyrek pizza seç.','Yarım pizza seç.','Üç çeyrek pizza seç.','Bir bütün pizza seç.'][n],4,1+n);
   slices('bar',['Yarım çikolata için kaç çeyrek seçersin?','Bir bütün çikolata seç.','Bir çeyrek çikolata seç.','Üç çeyrek çikolata seç.'][n],4,[2,4,1,3][n],true);
   const part=[1,2,4,3][n];
   pick('name','Dilim adı','Renkli bölüm ne kadar?','ad',pastry(4,part),[['','Çeyrek','Yarım','Üç çeyrek','Bütün'][part],'Çeyrek','Yarım','Üç çeyrek','Bütün'],'Kaç eş parça boyalı?','Dört çeyrek bir bütündür.',part===4?'Dört parçanın hepsi renkli.':`Dört eş parçadan ${part} tanesi renkli.`);
   slices('whole',['Bir bütün çikolatayı paketle.','Üç çeyrek çikolata paketle.','Yarım çikolata paketle.','Bir çeyrek çikolata paketle.'][n],4,4-n,true,'t');
 }
 function pay(k,item,price,coins,solution,flag=''){
   step(k,'Panda kasası',`${item} için tam ${cash(price)} öde.`,price>=100?'lira':'kuruş',solution,'Paraların değerlerini topla. Son parayı geri alabilirsin.','İki tane 25 kuruş, 50 kuruş eder. İki tane 50 kuruş bir liradır.',`${solution.map(cash).join(' + ')} = ${cash(price)}.`,{
     truth:`Doğrusu ${solution.map(cash).join(' + ')}.`,solve(s){s.coins=[...solution]},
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
   const idx=z%5, offered=[0,1,2,3].map(k=>notes[(idx+k)%5]);
   pick('exchange','Banknotları tanı',`Hangi banknot ${words[idx]} lira?`,'banknot',word(words[idx]+' lira',34),offered,'Banknotun üzerindeki sayıyı oku.','Önce basamak sayısına bak.',`Üstünde ${notes[idx]} yazar.`,'',x=>coin(100*x),'pn-art');
   pay('ticket',['Bilet','Kart','Zarf','Etiket'][n],75+25*n,[25,50,100],[50,...Array(1+n).fill(25)]);
   pay('fruit',['Elma','Armut','Muz','Portakal'][n],125+25*n,[25,50,100],[100,...Array(n+1).fill(25)]);
   const cards=notes.filter((_,i)=>i!==(idx+2)%5);
   order('value',n%2?'Büyükten küçüğe diz.':'Küçükten büyüğe diz.',[cards[2],cards[0],cards[3],cards[1]],n%2===1,'',x=>coin(x*100),'pn-art');
   pay('notebook',['Defter','Kitap','Cetvel','Boya'][n],550+n*25,[25,50,100,500],[500,50,...Array(n).fill(25)],'t');
   const [why,need,want]=[['Yazacak kalemin yok','Kalem','Oyuncak'],['Susadın','Su','Balon'],['Dışarıda yağmur var','Şemsiye','Çıkartma'],['Öğle yemeğin yok','Sandviç','Bilye']][n];
   pick('needs','İhtiyaç ve istek',why+'. Hangisi şu an ihtiyaç?', 'bütçe',word('Önce ne almalıyım?',26),[need,want,'Süs','Uçurtma'],'Şimdi sana ne gerekiyor?','Almazsan hangi işin yarım kalır?',need+' gerekli. '+want+' ise bir istek.','t');
 }

 const KOL={0:'Yelkovan 12’de, tam saat.',15:'Yelkovan 3’te, çeyrek geçe.',30:'Yelkovan 6’da, buçuk.',45:'Yelkovan 9’da, çeyrek kala.'};
 function setClock(k,prompt,answer,initial,flag=''){
   step(k,'Saat atölyesi',prompt,'saat',answer,'Kısa akrep saati, uzun yelkovan dakikayı gösterir.','Yelkovan 3’teyse çeyrek geçer. 6’da buçuk, 9’da bir sonraki saate çeyrek var.',`Saat ${digital(answer)}. ${KOL[answer%60]}`,{
     truth:`Doğrusu ${digital(answer)}. ${KOL[answer%60]}`,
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
   pick('full','Tam saat','Yelkovan 12’de. Akrep kaçı gösteriyor?','okuma',clock(480),['08.00','12.00','04.00','08.30'],'Kısa olan kırmızı ibreyi izle.','Yelkovan tepedeyse tam saattir. Akrebin ucuna bak.','Saat tam sekiz.','g');
   setClock('together','Bir saat 60 dakika. Saati 08.30 yapalım.',510,480,'g');
   const h=2+n;
   setClock('quarter',`Saat ${digital(h*60+15)} olsun.`,h*60+15,h*60-30);
   pick('half','Buçuk','Saat kaç?','okuma',clock((6+n)*60+30),[digital((6+n)*60+30),digital((7+n)*60+30),digital((6+n)*60+15),digital((6+n)*60)],'Yelkovanın gösterdiği 6 yarım saattir.','Akrep iki sayı arasındaysa geride bıraktığı sayıyı oku.','Yelkovan 6’da, buçuk.');
   setClock('return',['On bire','Ona','Dokuza','Sekize'][n]+' çeyrek var. Saati ayarla.',645-60*n,600-60*n);
   pick('duration','Oyun zamanı',`${1+n} çeyrek saat oynayacağız. Kaç dakika eder?`,'süre',clock(15+15*n),[15+15*n,15,30,45,60],'Bir saatte dört çeyrek var.','Yelkovan 12’den 3’e geldiğinde bir çeyrek saat geçer.',n?`${1+n} tane 15 dakika, ${15+15*n} dakika eder.`:'Bir çeyrek saat, 15 dakikadır.');
   const d=5+n;
   const calendar=svg(350,135,box(4,3,342,124,'#FFF',14)+box(4,3,342,34,'#F87681',12)+txt(175,27,'Bir hafta',22,'#FFF')+['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'].map((day,i)=>txt(34+i*47,65,day,17,i>=5?'#C84C66':'#554583')+tile(14+i*47,74,40,38,5===i?'?':d+i,20,i===5)).join(''));
   pick('week','Hafta sonu','Piknik cumartesi günü. Ayın kaçı?','takvim',calendar,[d+5,d+4,d+6,d+3],'Hafta sonunun ilk gününü bul.','Cumadan bir gün sonrası, pazardan bir gün öncesi.','Cumartesi, cumadan sonraki gündür.','t');
   const mev=[4,3,2,4][n];
   pick('year','Mevsim albümü',`${mev} mevsim kaç ay eder?`,'yıl',row(Array(mev).fill(3)),[3*mev,mev+3,3*mev+3,3*mev-2],'Bir mevsimde üç ay vardır.','Ayları üçer say.',`${mev} mevsim, ${3*mev} ay eder.`,'t');
 }
 function units(k,prompt,a,b,flag=''){
   const u=282/a,w=282/b;
   step(k,'Aynı kalem',prompt,'ölçüm',b,'Boşluk bırakmadan uç uca yerleştir.','Her yeni parça öncekinin bittiği yerden başlar. Kalemi aşan parça olmasın.',`Aynı kalem ${a} mavi ya da ${b} yeşil parça boyunda.`,{
     truth:`Doğrusu ${b} yeşil parça. ${a} mavi parça da aynı boyda.`,
     view:(s,v)=>stage(svg(390,140,seq(a,i=>raised(25+i*u,12,u-2,27,'#86C6FE','#4A90DB'))+pencil(25,51,282)+seq(v??0,i=>raised(25+i*w,92,w-2,28,'#80CE99','#3E9570'))+line(24,5,24,125,'#664DC5',2)+line(307,5,307,125,'#664DC5',2)))+ctr(`${v??0} yeşil parça`),
     change:(key,s,v)=>limit((v??0)+delta(key),b+1)
   },flag)
 }
 if(id===10){
   units('first','Yeşil parçaları kalem boyunca diz.',3,6,'g');
   pick('cause','Kalem aynı','Neden daha çok yeşil parça gerekti?','neden',svg(332,114,pencil(25,7,282)+seq(3,i=>raised(25+i*94,39,92,22,'#86C6FE','#4A90DB'))+seq(6,i=>raised(25+47*i,70,45,28,'#80CE99','#3E9570'))),['Yeşiller kısa','Kalem uzadı','Maviler kısa','Kalem kısaldı'],'Kalemin iki ucu da aynı yerde.','Bir mavi parçanın altına kaç yeşil parça sığıyor?','Ölçü değişti. Kalemin boyu aynı kaldı.','g');
   units('short','Aynı kalemi daha kısa parçalarla ölç.',2+n,4+2*n);units('long','Şimdi uzun yeşil parçalarla ölç.',8+2*n,4+n);
 }
return steps;
};
window.MathNumbers.art={svg,at,box,txt,line,tile,sticks,fruit,pastry,coin,cash,clock,digital,pencil,ruler,scales,balance,raised,word};
})();
