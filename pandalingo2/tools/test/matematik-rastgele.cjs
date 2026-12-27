// Her soruya, doğru yanıtı okumadan, oynanabilir bir ilk seçim yap.
// Sekiz başlangıcın her birinde 400 tur. Yanlışları düzelten çocuk sonuna
// kadar oynasa bile yalnızca bağımsız ilk denemeler başarı sayılır.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
   const page=await b.newPage({reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.URL||'http://127.0.0.1:8765/pandalingo2/');
   await page.waitForSelector('[data-subject=math]');
   const reports=await page.evaluate(()=>{
     const M=MathSchool,root=document.createElement('div');
     let state=1831;
     function rand(n){state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n);}
     const pick=a=>a[rand(a.length)];
     const shuffle=a=>{for(let j=a.length-1;j>0;j--){const v=rand(j+1);[a[v],a[j]]=[a[j],a[v]];}return a;};
     const many=sel=>[...root.querySelectorAll(sel)];
     // Seçim uzayını gerçek düğmelerden çıkar. Serbest girişlerde belirtilen
     // aralıkta bir değer veya kurala uygun uzunlukta bir dizi seç.
     function draw(s){
       root.replaceChildren();
       const api={root,state:{},value:null,after(){},onCleanup(){},save(){},say(){},tick(){},assist(){},select(v){this.value=v}};
       api.select=v=>api.value=v;s.mount(api);
       function buttons(sel){
         const a=many(sel);if(!a.length)return null;
         const values=a.map(b=>{b.click();return api.value;});
         if(values.some(x=>x==null))throw Error(s.id+' boş şık');
         return ()=>pick(values);
       }
       const choice=buttons(s.id==='kamp-evim'?'.skip':'.gx-line button')||
         buttons('[data-pn^=pick]')||buttons('.op-list button,.op-scale [data-op],.pik-answers button');
       if(choice)return choice;
       if(s.items?.length)return ()=>s.id==='round'||s.id==='trail'?shuffle([...s.items]).slice(0,2):pick(s.items);
       if(s.id==='kamp-evim'){
         const a=many('.gx-line button').map(x=>x.dataset.gx);
         // Eski tahtada yalnız gövde + çatı girilebiliyordu.
         return a.length===4?()=>[pick(a.slice(0,2)),pick(a.slice(2))]:()=>[pick(a),pick(a)];
       }
       if(s.id==='mozaik'){
         const tiles=many('.gx-palette button').map(b=>b.dataset.gx);
         return ()=>[pick(tiles),pick(tiles),pick(tiles),...Array(6).fill(null)];
       }
       if(s.id.startsWith('ayna')){
         const spots=many('.gx-field button:enabled').map(x=>+x.dataset.gx.slice(1));
         const n=many('.gx-field button:disabled svg').length;
         return ()=>shuffle(spots).slice(0,n);
       }
       if(many('.gx-field').length){
         const free=many('.gx-field button:enabled').map(b=>+b.dataset.gx.slice(1)),start=+root.querySelector('.gx-now').dataset.gx.slice(1);
         const end=+root.querySelector('button[aria-label*="Çadır"]').dataset.gx.slice(1);
         return ()=>{const path=[start];for(let j=0;j<20;j++){
           const prev=path.at(-1),next=free.filter(i=>Math.abs(i%4-prev%4)+Math.abs((i>>2)-(prev>>2))===1);
           path.push(pick(next));if(path.at(-1)===end)break;
         }return path;};
       }
       if(many('.gx-edit').length)return ()=>[rand(9),rand(9)];
       if(many('.gx-jug').length){
         // Çocuk sürahi dolana dek döküyor. Karşılaştırmayı rastgele seçiyor.
         let pours=0;root.querySelector('.gx-tools button').click();
         while(root.querySelector('[data-gx=pour]')&&pours<9){root.querySelector('[data-gx=pour]').click();pours++;}
         return ()=>({guess:1+rand(8),pours,result:pick(['low','same','high'])});
       }
       if(many('[data-pn=show]').length){
         const max=s.rep==='meyve'?50:s.id==='n11-apple'?200:s.id==='n11-pen'?12:8;
         return ()=>[rand(max)+1,pick(['Daha az','Eşit','Daha çok'])];
       }
       if(many('[data-pn^=sort],[data-pn^=note]').length){
         const a=many('[data-pn^=sort],[data-pn^=note]').map(b=>parseInt(b.textContent));
         const slot=many('.pn-stage text').findIndex(b=>+b.textContent===s.anchor);
         return ()=>{const v=shuffle(a.slice());if(s.anchor)v.splice(slot,0,s.anchor);return v;};
       }
       if(many('[data-pn^=add]').length){
         const a=many('[data-pn^=add]').map(x=>+x.dataset.pn.slice(3));
         return ()=>Array.from({length:1+rand(6)},()=>pick(a));
       }
       if(s.rep==='bağ')return ()=>1+rand(6);
       if(s.rep==='saat')return ()=>rand(48)*15;
       if(s.rep==='doğru')return ()=>40+rand(11);
       if(many('[data-pn=plus]').length)return ()=>1+rand(s.id.startsWith('n7')?4:10);
       if(s.id==='op1-oyku')return ()=>[pick(['geldi','gitti']),pick(['geldi','gitti'])];
       if(s.estimate)return ()=>({guess:rand(s.max+1),n:rand(s.max+1),compare:pick(['az','eşit','fazla'])});
       if(s.id==='pik-donus'){
         const a=many('.pik-pool button').map(x=>+x.dataset.pik);return ()=>shuffle(a.slice());
       }
       if(s.id==='pik-pay'){
         const n=many('.pik-dish').length,k=many('.pik-stock use').length;
         return ()=>{const a=Array(n).fill(0);for(let j=0;j<k;j++)a[rand(n)]++;return a;};
       }
       if(many('.op-pad,.pn-keys,.pik-pad').length)return ()=>rand(2)?rand(10):10+rand(90);
       throw Error('Seçim tanımsız '+s.id);
     }
     function probe(s){
       const choose=draw(s);
       return ()=>{const v=choose();return s.check(v).ok&&(M.distance?.(s,v)?.near??true);};
     }
     const out=[];
     for(const {code,name} of M.catalog()){
       let successes=0,mastered=0;const trials=3200;
       for(let seed=0;seed<8;seed++){
         const tasks=(M.sequence?.(code,{rev:2,seed})||M.lessons(code,seed)).filter(s=>s.assessed!==false);
         const checks=tasks.map(s=>{const a=probe(s),b=s.follow?probe(s.follow):()=>true;return ()=>a()&&b();});
         for(let i=0;i<trials/8;i++){
           const good=tasks.filter((s,j)=>checks[j]());
           if(M.completed?.(good.length,tasks.length)??true)successes++;
           if(good.length>=4&&good.length/tasks.length>=.8&&new Set(good.map(x=>x.rep)).size>=2&&good.some(x=>x.transfer))mastered++;
         }
       }
       out.push({code,name,trials,successes,mastered});
     }
     return out;
   });
   for(const r of reports)console.log(r.code,r.name,r.successes,r.mastered,r.trials,(100*r.successes/r.trials).toFixed(3)+'%',(100*r.mastered/r.trials).toFixed(3)+'%');
   assert.deepEqual(errors,[]);assert.equal(reports.length,25);
   assert.deepEqual(reports.filter(r=>Math.max(r.successes,r.mastered)*50>r.trials),[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
