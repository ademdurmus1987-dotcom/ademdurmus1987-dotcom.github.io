const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=process.env.URL||'http://127.0.0.1:8765/pandalingo2/';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 const ctx=await b.newContext({locale:'tr-TR',viewport:{width:1024,height:768},reducedMotion:'reduce'});
 const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(6000);
 p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.micCalls=0;navigator.mediaDevices.getUserMedia=async()=>{window.micCalls++;console.log('mic requested');throw Error('Mikrofon')}})
 const calls=[];p.on('console',e=>{if(e.text()==='mic requested')calls.push(true)});
 const wait=n=>p.waitForTimeout(n),click=a=>p.click(a),shot=async n=>{if(process.env.OUT){await wait(280);await p.screenshot({path:process.env.OUT+'/'+n+'.png'})}};
 const camp='MAT.2.3.1',pik='MAT.2.2.4',home=()=>click('[data-subject=math]'),node=k=>click('[data-math-code="'+k+'"]'),item=k=>click('[data-camp-item="'+k+'"]'),key=k=>click('[data-pik="'+k+'"]'),check=()=>click('[data-check]');
 const finishStep=async()=>{await check();await wait(300);assert.equal(await p.locator('[data-check]').innerText(),'Devam et');await check()};
 const text=()=>p.locator('.mx-feedback').innerText();
 try{
 await p.goto(url);await home();await node(camp);
 assert.equal(await p.evaluate(()=>offlinePack()),true);
 await item('block');await check();const hint=await text();assert.match(hint,/Topu/);
 await ctx.setOffline(true);await p.reload();await home();await node(camp);
 assert.equal(await text(),hint);assert.equal(await p.getAttribute('[data-camp-item=block]','aria-pressed'),'true');
 await item('globe');await finishStep();await item('pair');await finishStep();await item('bead');await click('[data-camp-basket]');await finishStep();
 await item('paper');await item('red');await check();assert.match(await text(),/Kâğıt/);await shot('ince-daire');await wait(305);
 await item('paper');await item('marble');await finishStep();
 assert.equal(await p.locator('.mx-feedback').isVisible(),false);await shot('yardimsiz');
 for(let k=0;k<12&&!await p.locator('[data-map]').count();k++){
  const sol=await p.evaluate(()=>{
   const code='MAT.2.3.1',r=D.math.runs[code],id=r.step.id,extra=r.extra?.find(x=>x.key===id);
   return MathCamp(extra?.seed||r.seed).find(x=>x.id===(extra?.id||id)).solution;
  });
  for(const id of [sol].flat())await item(id);await finishStep();
 }
 await shot('kamp-son');assert.equal(await p.evaluate(()=>D.bamboo),15);
 await click('[data-map]');await click('[data-subject-switch]');assert.match(await p.locator('[data-subject=math]').innerText(),/Kamp Evim/);
 await home();await click('[data-world="2"]');await node(pik);
 await key(9);await check();assert.match(await text(),/sepet sayısı/);assert.doesNotMatch(await text(),/Bir sepet daha/);await shot('dokuz');
 await p.reload();await home();await node(pik);assert.match(await text(),/sepet sayısı/);await key(2);await key(0);await finishStep();
 for(let i=0;i<4;i++)await click('[data-group="'+i+'"]');await finishStep();
 for(const j of [4,5,20])await key(j);await finishStep();
 for(const j of [1,2])await key(j);await finishStep();
 for(let i=0;i<4;i++)await key('round');await shot('esit-pay');await finishStep();
 for(let i=0;i<4;i++)await key('more');await finishStep();
 await key(1);await finishStep();await key(4);await finishStep();await key(0);await finishStep();
 for(const j of [2,5,10])await key(j);await finishStep();await shot('piknik-son');
 assert.equal(await p.evaluate(()=>D.bamboo),30);
 assert.equal(await p.evaluate(()=>D.math.records['MAT.2.2.4'].answers.find(x=>x.id==='pik-ilk').independent),false);
 assert.equal(await p.evaluate(()=>D.math.records['MAT.2.2.4'].answers.find(x=>x.id==='pik-yeni').independent),true);
 await click('[data-map]');await click('[data-options]');await p.getByText('VELİ PANELİ',{exact:true}).click();await wait(350);
 const a=await p.locator('.sheet').innerText(),[,x,y]=a.match(/(\d+) × (\d+)/);
 await p.fill('.sheet input',String(x*y));await p.getByText('ONAYLA',{exact:true}).click();await wait(400);await click('[data-p=math]');await shot('veli');
 assert.match(await p.locator('.vp main').innerText(),/2 \/ 25/);
 for(let w=1;w<=36;w++){await p.selectOption('[data-week]',String(w));assert.ok(await p.locator('[data-plan] button').count());}
 await p.setViewportSize({width:360,height:800});await shot('veli-telefon');
 await click('[data-p=set]');const [d]=await Promise.all([p.waitForEvent('download'),click('[data-xfer=out]')]);
 const path=await d.path(); const payload=JSON.parse(require('node:fs').readFileSync(path,'utf8'));
 assert.equal(payload.profile.bamboo,30);assert.equal(Object.keys(payload.profile.math.records).length,2);
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),click('[data-xfer=in]')]);await fc.setFiles(path);
 await p.getByText('Yedeği yükle',{exact:true}).click();await p.waitForSelector('[data-subject=math]');await home();
 assert.equal(await p.evaluate(()=>D.bamboo),30);assert.equal(await p.evaluate(()=>window.micCalls),0);
 assert.deepEqual(calls,[]);assert.deepEqual(errors,[]);console.log('Çevrimdışı açılış, seçim, hata, yardım, tekrar, 2 bitiş, 30 bambu, 36 hafta ve yedek geçti.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
