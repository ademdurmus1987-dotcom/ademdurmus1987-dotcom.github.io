// İkinci örnek, tahmin ve ölçüm sonrası da dahil olmak üzere görünür hedefleri denetle.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
try{const p=await b.newPage({reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(process.env.URL||'http://127.0.0.1:8765/pandalingo2/');await p.waitForSelector('[data-subject=math]');
for(const [width,height] of [[844,390],[360,800],[390,844],[1180,820],[820,1180],[1024,768]]){
 await p.setViewportSize({width,height});
 const report=await p.evaluate(()=>{
  D.set.daily=0;D.set.narrate=false;const d=MathSchool.data(),errs=[],over=[],small=[],overlap=[];
  let cnt=0,bb=0;
  function layout(key){
    const frame=document.querySelector('.mx-frame');
    for(const x of frame.querySelectorAll('button,.mx-talk,.mx-talk h2,.mx-zone,.mx-foot,.mx-top,.pn-badge,.gx-nav,.gx-entries,.op-head,.mx-feedback')){
      const r=x.getBoundingClientRect();if(!r.width||!r.height||getComputedStyle(x).visibility==='hidden')continue;
      const name=x.className||x.textContent.slice(0,14);
      if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)errs.push([key,name,Math.round(r.x),Math.round(r.y)]);
      if(x.matches('button')){
        bb++;if(r.width<47.9||r.height<47.9)small.push([key,name,Math.round(r.width),Math.round(r.height)]);
        if(!x.disabled&&!x.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))overlap.push([key,name]);
      }
      if(!x.matches('.mx-talk')&&(x.scrollWidth>x.clientWidth+2||x.scrollHeight>x.clientHeight+5))over.push([key,name,x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight]);
    }cnt++;
  }
  for(const m of MathSchool.catalog()){
    const code=m.code;
    for(const seed of [0,3]){
      delete d.runs[code];d.records[code]={count:seed};
      for(const [i,t] of MathSchool.sequence(code,{seed,rev:2}).entries()){
        MathSchool.start(code,i);
        const key=t.id+'-'+seed;layout(key);
        const r=d.runs[code];
        if(t.follow){
          r.step.first=t.solution;
          if(t.actual)r.step.summary='Tahminin 1, sonuç 50. 49 fark var. Bir daha birlikte bakalım.';
          MathSchool.start(code);layout(key+'b');
        }
        const fix=document.querySelector('[data-op=fix]');if(fix){
          document.querySelector('[data-op=more]').click();fix.click();layout(key+'fix');
        }
        const show=document.querySelector('[data-pn=show]');if(show){
          document.querySelector('[data-pn=plus]').click();document.querySelector('[data-pn=show]').click();layout(key+'ölç');
        }
      }
    }
  }
  return {cnt,bb,errs:[errs.length,...errs.slice(0,4)],small:[small.length,...small.slice(0,4)],overlap:[overlap.length,...overlap.slice(0,4)],over:[over.length,...over.slice(0,6)]};
 });console.log(width,JSON.stringify(report));
 for(const key of ['errs','small','overlap','over'])if(report[key][0])errors.push([width,key,report[key]]);
 }assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
