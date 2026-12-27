/* node tools/test/skills-flow.cjs · yalnızca test için linkedom gerekir. Ekran ölçümü ve gerçek mikrofon içermez. */
const {parseHTML}=require('linkedom'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const {document,window}=parseHTML('<html><body><div id="app"></div></body></html>');
const env={ICON:{},document,window,assert,console,location:{search:''},navigator:{maxTouchPoints:1},localStorage:{getItem(k){return this[k]},setItem(k,v){this[k]=v}},setTimeout:()=>0,clearTimeout:()=>{},addEventListener:()=>{},removeEventListener:()=>{}};
const read=p=>fs.readFileSync(require('path').resolve(__dirname,'../../js/'+p+'.js'),'utf8'), app=read('app'),part=(x,a,b)=>x.slice(x.indexOf(a),x.indexOf(b,x.indexOf(a)));
const src=['data','parts','teach','match','store','lesson','practice'].map(read).join('\n')+
 '\n'+part(read('ui'),'const $ =','const calm =')+part(app,'function nodesOf','function header')+part(app,'const halfOf','const noNet')+
 read('parent').split('\n').find(l=>l.startsWith('const LINES ='))+`
const D=Store.d,SURUM='v23', Sound={say:async()=>true,stop(){},voiceOf:async()=>'panda'},Mic={canRecord:true,warm(){},stop(){},hear:async()=>({ok:true,heard:['test']})};
const h=s=>{const e=document.createElement('div');e.innerHTML=s.trim();return e.firstChild;};
class Rig{play(){}destroy(){}}
function sfx(){}function Haptic(){}function gate(f){f()}function sheet(t,choices){choices[0][2]()}
const click=s=>{const b=typeof s==='string'?$(s):s;if(!b||b.disabled)throw Error(String(s)+' '+document.body.textContent);b.click()};
const text=t=>{const e=$('.workInput');e.value=t;e.oninput();click('[data-ok]')};
const cycle=async x=>{for(let i=0;i<6;i++)await Promise.resolve()};
const next=async()=>{click('[data-next]');await cycle()};
const pickAnswer=q=>click($$('.workOption').find(b=>b.textContent===q.correct));
const fake=n=>Object.assign(Object.create(Lesson.prototype),{id:n.id,learn:[],need:60,one:{ok:9,no:5},i:14,queue:Array(14).fill({}),weak:new Set(),words:new Set(),go:{},canSpeak:true,t0:Store.clock(),close(){this.keep();Store.save()},finish(){mark(n,{acc:64});delete D.half;Store.save()}});
(async()=>{
const first=ALL[0], second=ALL[1], L=fake(first);
assert.ok(!unlocked(second));assert.ok(Practice.checkpoint(L));
const q=L.station.queue;
click($$('.workOption').find(b=>b.textContent!==q[0].correct));await next();
assert.ok(!unlocked(second));pickAnswer(q[0]);await next();
assert.equal(q.length,6);assert.ok($('.workOption').disabled);
click('.workListen');await cycle();pickAnswer(q[1]);await next();
click('.workListen');await cycle();text('negative');await next();
assert.equal(L.station.at,2);assert.equal(D.skills[L.id].write.no,1);
click('[data-x]');assert.ok(!unlocked(second));
const resumed=fake(first);resumed.wake(halfOf(first));assert.ok(Practice.checkpoint(resumed));assert.equal(resumed.station.at,2);
click('.workListen');await cycle();text(q[2].answers);await next();
click('.workOption');text('bad');await next();text(q[3].variants[0][1].split('|')[0]);await next();
await cycle();click('.workMic');await cycle();await next();
assert.ok(!unlocked(second));pickAnswer(q[0]);await next();click('.workListen');await cycle();text(q[2].answers);await next();text(q[3].variants[1][1].split('|')[0]);await next();
assert.ok(unlocked(second));assert.equal(D.skills[first.id].make.ok,0);
assert.ok(Practice.due().length>=3);assert.ok(Practice.report().includes('Dikte'));
const backup=Store.pack();Store.reset();assert.ok(Store.unpack(backup));assert.equal(D.skills[first.id].make.no,1);console.log('wrong, saved, resumed, 3 rechecks, unlock, backup OK');
const exam=ALL.find(x=>x.k==='exam');const low=fake(exam);low.one.ok=8;low.one.no=6;assert.equal(Practice.checkpoint(low),false);assert.ok(!isDone(exam));
for(const n of ALL.filter(n=>['lesson','exam'].includes(n.k))){
 delete D.done[n.id];const m=fake(n);m.canSpeak=false;
 assert.ok(Practice.checkpoint(m));const tasks=m.station.queue;
 for(const q of tasks){
   if(q.k==='hear'||q.k==='write'){click('.workListen');await cycle()}
   if(q.choices)pickAnswer(q);
   else if(q.k==='say'){assert.ok(!$('.workMic'));click('.workAdult')}
   else if(q.k==='make'){click('.workOption');text(q.answers.split('|')[0])}
   else text(q.answers);
   await next();
 }
 assert.ok(isDone(n),n.id);assert.ok(D.skills[n.id].say.adult);
}
console.log('81 complete checkpoints, no microphone, explicit adult confirmation OK');
for(const mode of ['grammar','life','sound','chat']){
 let count=0;const qq=Practice.extra(mode);Practice.launch(qq,()=>count++,()=>{});
 for(const q of qq){if(q.intro)click('.workCard .btn');if(q.k==='sound'){click('.workListen');await cycle()}if(q.choices)pickAnswer(q);else if(q.k==='say'){click('.workMic');await cycle()}else text(q.answers);await next();}
 assert.equal(count,1);
}
console.log('extra modes OK');
})()`;
vm.runInNewContext(src,env).catch(e=>{console.error(e);process.exitCode=1})
