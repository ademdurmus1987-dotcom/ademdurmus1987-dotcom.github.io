// Yeni profil. Test cevap modelini okur, durumu yalnızca dokunarak değiştirir.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 const ctx=await browser.newContext({hasTouch:true,viewport:{width:1024,height:768},reducedMotion:'reduce',locale:'tr-TR'});
 const p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(5000);
 let taps=0,steps=0,rounds=0,last='';
 async function tap(selector){
   const el=p.locator(selector).first();
   const box=await el.boundingBox();
   if(!box||!await el.isEnabled())throw Error('Düğme kapalı '+selector);
   await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);taps++;
 }
 const key=(type,val)=>tap('[data-'+type+'="'+val+'"]');
 const listen=()=>p.locator('[data-check]').innerText();
 const pause=ms=>p.waitForTimeout(ms);
 try{
   await p.goto(process.env.URL||'http://127.0.0.1:8765/pandalingo2/');
   await p.waitForSelector('[data-subject=math]');
   const all=await p.evaluate(()=>{D.set.daily=0;D.set.narrate=false;Store.save();return MathSchool.catalog()});
   await key('subject','math');assert.equal(await p.evaluate(()=>offlinePack()),true);
   await ctx.setOffline(true);
   for(const {code,wi} of all){
     async function open(){
       await p.locator('[data-world="'+wi+'"]').tap();taps++;
       await p.locator('[data-math-code="'+code+'"]').tap();taps++;
       await p.waitForSelector('.mx-zone');
     }
     await open();
     if(!steps){
       await key('camp-item','block');await tap('[data-check]');
       const hint=await p.locator('.mx-feedback').innerText();
       await p.reload();await p.locator('[data-subject=math]').tap();taps++;await open();
       assert.equal(await p.locator('.mx-feedback').innerText(),hint);
       assert.equal(await p.getAttribute('[data-camp-item=block]','aria-pressed'),'true');
     }
     const count=await p.evaluate(c=>MathSchool.lessons(c).length,code);
     let finished=0;
     for(let i=0;i<40&&await p.locator('.mx-zone').count();i++){
       const q=await p.evaluate(c=>{
         const r=D.math.runs[c],step=r.step,s=(MathSchool.sequence?.(c,r)||MathSchool.lessons(c,r.seed))[step.i];
         const task=step.first!=null?s.follow:s;
         return {...JSON.parse(JSON.stringify(task)),index:step.i,second:step.first!=null,paired:!!s.follow};
       },code);
       last=code+' '+q.id+(q.second?' b':' a');
       const v=q.solution,id=q.id;
       const g=x=>key('gx',x),n=x=>key('pn',x),o=x=>key('op',x),k=x=>key('pik',x);
       if(code==='MAT.2.3.1'){
         for(const x of [v].flat())await key('camp-item',x);
         if(q.basket)await tap('[data-camp-basket]');
       }else if(code==='MAT.2.2.4'){
         if(id==='pik-sicra'){for(let j=0;j<v;j++)await key('group',j);}
         else if(id==='pik-azalt'){for(let j=0;j<v;j++)await k('more');}
         else if(id==='pik-pay'){for(let j=0;j<v.length;j++)for(let h=0;h<v[j];h++)await k('add'+j);}
         else if(q.choices)await k(q.choices.indexOf(v));
         else for(const x of Array.isArray(v)?v:String(v))await k(x);
       }else if(id.startsWith('op')){
         const act=({'op1-elde':'go','op1-boz':'go','op3-model':'play','op5-model':'play'})[id];
         if(act){await o(act);await o(act);}
         else if(id==='op2-kopru')await o('move');
         else if(id==='op1-oyku'){await o('s00');await o('s11');}
         else if(id.startsWith('op6-'))await o(v);
         else if(q.answers)await tap('.op-list button:text-is("'+v+'")');
         else {
           if(q.estimate){
             const slider=p.locator('#op-range'),box=await slider.boundingBox();
             const max=Number(await slider.getAttribute('max'));
             await p.touchscreen.tap(box.x+9+(box.width-18)*v.n/max,box.y+box.height/2);taps++;
             await o('fix');
           }
           for(const x of String(v.n??v))await o(x);
           if(q.estimate){
             const guess=Number(await p.locator('.op-compare b').innerText());
             await o(guess<v.n?'az':guess===v.n?'eşit':'fazla');
           }
         }
       }else if(code.startsWith('MAT.2.1.')){
         if(q.choices)await n('pick'+q.choices.indexOf(v));
         else if(q.actual){
           const inc=id==='n11-apple'?5:1;
           await n('plus');
           const get=async()=>parseInt(await p.locator('[data-pn=guess]').innerText());
           const first=await get();
           for(let j=0;j<Math.abs(first-v[0])/inc;j++)await n(first<v[0]?'plus':'minus');
           assert.equal(await get(),v[0]);await n('show');await n('pick1');
         }else if(q.rep==='saat'){for(let j=0;j<(id==='n9-together'?2:3);j++)await n('plus');}
         else if(q.rep==='sıra'){
           for(const x of v.filter(x=>x!==q.anchor))await tap(id==='n8-value'?'[data-pn^=note][aria-label="'+x+' TL"]':'[data-pn^=sort]:text-is("'+x+'")');
         }else if(q.rep==='bağ'){if(!v)await n('undo');else for(let j=0;j<v;j++)await n('tie');}
         else if(id.startsWith('n8-')){for(const x of v)await n('add'+x);}
         else if(await p.locator('[data-pn=plus]').count()){for(let j=0;j<(q.rep==='doğru'?v%10:v);j++)await n('plus');}
         else for(const x of String(v))await n('k'+x);
       }else if(q.actual){
         await g('n'+v.guess);for(let j=0;j<v.pours;j++)await g('pour');await g(v.result);
       }else if(id==='mozaik'){for(let j=0;j<3;j++){await g(v[j]);await g(j);}}
       else if(code.endsWith('.3.6')){for(const x of v.slice(1))await g('p'+x);}
       else if(id.startsWith('ayna')){for(const x of v)await g('p'+x);}
       else if(['tally','freq','chart'].includes(id)){for(let j=0;j<2;j++)for(let h=0;h<v[j];h++)await g('p'+j);}
       else for(const x of [v].flat())await g(x);
       const selected=await p.evaluate(c=>D.math.runs[c].step.value,code);
       if(!q.estimate)assert.deepEqual(selected,v,last+' · '+JSON.stringify([selected,v]));
       await tap('[data-check]');rounds++;
       if(!q.second&&q.paired){
         assert.ok(await p.evaluate(c=>D.math.runs[c].step.first!=null,code),last);
         if(id==='cati'&&code==='MAT.2.3.2'){
           await p.reload();await p.locator('[data-subject=math]').tap();taps++;await open();
           assert.ok(await p.evaluate(c=>D.math.runs[c].step.first!=null,code));
         }
       }else{
         assert.equal(await listen(),'Devam et',last);
         await pause(285);await tap('[data-check]');finished++;steps++;
       }
     }
     assert.equal(finished,count,last);assert.ok(await p.locator('.mx-reward').count(),last);
     console.log(code,finished,'adım',rounds,'toplam yanıt',taps,'dokunuş');
     await tap('[data-map]');
   }
   const report=await p.evaluate(()=>[Object.keys(D.math.records).length,D.bamboo,Object.keys(D.math.runs).length]);
   assert.deepEqual(report,[25,375,0]);assert.deepEqual(errors,[]);assert.equal(steps,184);assert.ok(rounds>steps,'İkinci örnekler yok');
   console.log('25/25 ders,',steps,'adım,',rounds,'yanıt,',taps,'dokunuş, 375 bambu. Çevrimdışı, yanlış ve devam geçti.');
 }catch(e){console.error(last,errors,await p.locator('#mx').innerText().catch(()=>''));throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
