// URL, CHROMIUM ve OUT isteğe bağlı. Yalnızca yalıtılmış, yeni tarayıcı bağlamında çalışır.
const { chromium }=require('playwright'),assert=require('node:assert/strict');
const url=process.env.URL||'http://127.0.0.1:8765/pandalingo2/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 const p=await browser.newPage({reducedMotion:'reduce',locale:'tr-TR'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto(url);
  await p.waitForSelector('[data-subject=math]');
  await p.evaluate(()=>{D.set.daily=0;Store.save();return document.fonts.ready.then(()=>true)});
  for (const [width,height] of [[1180,820],[1024,768],[820,1180],[844,390],[390,844],[360,800]]){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>Subjects.home());
   if(process.env.OUT)await p.waitForTimeout(900);
   if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/menu-'+width+'.png'});
   await p.click('[data-subject=math]');
   if(process.env.OUT && width===1024){
    for(const [world,code] of ['MAT.2.3.1','MAT.2.1.2','MAT.2.2.6','MAT.2.1.9','MAT.2.3.7','MAT.2.4.1'].entries()){
     await p.click('[data-world="'+world+'"]');await p.click('[data-math-code="'+code+'"]');
     await p.waitForTimeout(500);
     await p.screenshot({path:process.env.OUT+'/dunya-'+(world+1)+'.png'});
     await p.evaluate(()=>MathSchool.map());
    }
   }
   const result=await p.evaluate(()=>{
    const issues=[];let n=0,buttons=0;
    for(const m of MathSchool.catalog()){
     for(const [i,step] of MathSchool.lessons(m.code).entries()){
      MathSchool.start(m.code,i);n++;
      const frame=document.querySelector('.mx-frame');
      if(!frame){issues.push([m.code,step.id,'boş ekran']);continue}
      for(const b of frame.querySelectorAll('button')){
       const r=b.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(b).visibility==='hidden')continue;
       buttons++;
       if(r.width<47.9||r.height<47.9||r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)issues.push([m.code,step.id,b.getAttribute('aria-label')||b.textContent.slice(0,10),...[r.x,r.y,r.width,r.height].map(Math.round)]);
      }
     }
    }
    MathSchool.close();D.math.runs={};D.math.last='MAT.2.3.1';return {n,buttons,issues};
   });
   console.log(width,height,result.n,result.buttons,result.issues.length,JSON.stringify(result.issues.slice(0,6)));
   assert.equal(result.n,184);errors.push(...result.issues);
  }assert.deepEqual(errors.slice(0,10),[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
