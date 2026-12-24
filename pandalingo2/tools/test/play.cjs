// Dersi gerçek dokunuşlarla oynar, her alıştırma türünden ekran görüntüsü alır
const {chromium,devices}=require('playwright');const [,,theme='dark',lid='u1l1',outp='a',dev='phone',wrongs='0',maxs='200']=process.argv;
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
const vp={phone:{width:392,height:760},small:{width:360,height:600},tablet:{width:820,height:1180},land:{width:844,height:390}}[dev];
const D0=0;const c=await b.newContext({viewport:vp,deviceScaleFactor:1,hasTouch:true,colorScheme:theme});const p=await c.newPage();const errs=[];p.setDefaultTimeout(4000);p.on('pageerror',e=>errs.push(e.message+(e.stack||'').split('\n')[1]));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('response',r=>r.status()>=400&&errs.push(r.status()+' '+r.url()));
await p.addInitScript(()=>{window.SpeechRecognition=window.webkitSpeechRecognition=class{constructor(){throw Error('GİZLİLİK: tarayıcının ses tanıması açıldı')}};
 if(!localStorage.pandalingo2)localStorage.pandalingo2=JSON.stringify({v:1,set:{sfx:true,haptic:true,speak:true,theme:'auto',unlock:true},tips:{hi:1,...Object.fromEntries('intro pick hear build dictate pairs speak spell first yesno chat blank'.split(' ').map(k=>[k,2]))}})});
await p.goto('http://localhost:8765/pandalingo2/');await p.waitForTimeout(700);
await p.evaluate(id=>{Sound.boot();Mic.warm=()=>{};Mic.hear=async(t,{onStage})=>{onStage('listen');await wait(300);const h=[window.__say||''];return{heard:h,ok:isMatch(h,t)}};const n=ALL.find(x=>x.id===id);window.__L=null;const O=Lesson.prototype.next;Lesson.prototype.next=function(){window.__L=this;return O.call(this)};openNode(n,document.body)},lid).catch(e=>errs.push(e.message));
D: await p.evaluate(()=>{const n=0});await p.waitForTimeout(500);const seen={};let yardim=0,yar=false;let w=+wrongs,n=0;const shot=async k=>{if(!seen[k]){seen[k]=1;await p.screenshot({path:`${process.env.OUT||'.'}/${outp}-${k}.png`})}};
if(await p.$('.sheet .btn')){await shot('sheet');await p.click('.sheet .btn')}
let last=-1;for(let k=0;k<maxs;k++){await p.waitForTimeout(120);const st=await p.evaluate(()=>__L&&{i:__L.i,dead:__L.dead,type:__L.s&&__L.s.type,s:__L.s,go:!__L.go.disabled&&!__L.go.hidden,ok:!!__L.onGo,locked:__L.locked,step:!!document.querySelector('.step:not(.leaving)')});if(!st)continue;if(st.dead)break;if(!st.step||st.i===last)continue;await p.waitForTimeout(480);if((await p.evaluate(()=>__L.i))!==st.i)continue;last=st.i;n++;const s=st.s,t=s.type,bad=w>0&&!yar&&!['intro','speak','pairs'].includes(t);
 const over=await p.evaluate(()=>{const e=document.querySelector('.step:not(.leaving)');return [e.scrollHeight-e.clientHeight,document.documentElement.scrollWidth-innerWidth,[...e.querySelectorAll('button,.bubble')].filter(x=>{const r=x.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1}).length]});if(over[0]>2||over[1]>0||over[2])console.log('TAŞMA',t,JSON.stringify(over),s.w||s.en);
 const cnt=await p.evaluate(()=>document.querySelector('.lesson main').children.length);if(cnt>1)errs.push('üst üste '+t+cnt);if(t==='intro')await p.waitForTimeout(700);await shot(t);const q='.step:not(.leaving) ';
 if(t==='intro'){await p.click('.go');continue}
 if(t==='meet'){const n=await p.locator(q+'.part').count();for(let i=0;i<n;i++){await p.click(q+`.part >> nth=${i}`,{force:true});await p.waitForTimeout(90)}await p.waitForTimeout(350);await shot('meet-ok');await p.click('.go');continue}
 if(t==='build'&&!seen['ipucu-'+s.dir]&&await p.$(q+'.wd')){await p.waitForTimeout(700);await p.click(q+'.wd >> nth=0');await p.waitForTimeout(260);await shot('ipucu-'+s.dir)}
 if(t==='pick')await p.click(q+`.card >> nth=${bad?s.opts.findIndex(x=>x!==s.w):s.opts.indexOf(s.w)}`);
 else if(t==='build'||t==='dictate'){const used=[];for(const a of (bad?s.ans.slice(1):s.ans)){const i=s.tiles.findIndex((x,j)=>x===a&&!used.includes(j));used.push(i);await p.click(q+`.tile[data-i="${i}"]`);await p.waitForTimeout(290)}}
 else if(t==='pairs'){for(const x of s.ws){await p.click(q+`.p0[data-w="${x}"]`);await p.click(q+`.p1[data-w="${x}"]`);await p.waitForTimeout(80)}}
 else if(t==='speak'){await p.evaluate(x=>window.__say=x,s.en);await p.click(q+'.mic');await p.waitForTimeout(260);await shot('listening')}
 else if(t==='spell'){const T=[...s.w.toLowerCase()];if(bad)T.reverse();const dolu=await p.locator(q+'.slot.full').count();for(const ch of T.slice(dolu)){await p.click(q+`.key:not(.used):text-is("${ch}")`);await p.waitForTimeout(60)}}
 else if(t==='first'){const L=await p.$$eval(q+'.key',e=>e.map(x=>x.textContent));await p.click(q+`.key >> nth=${bad?L.findIndex(x=>x!==s.w[0]):L.indexOf(s.w[0])}`)}
 else if(t==='yesno')await p.click(q+(s.yes!==bad?'.yes':'.no'));
 else if(t==='chat')await p.click(q+`.opt:has-text("${s.d[bad?4:2]}")`);
 else if(t==='blank')await p.click(q+`.opt:text-is("${bad?s.opts.find(x=>x!==s.w):s.w}")`);
 await p.waitForTimeout(150);if(!['pairs','speak'].includes(t))await p.click('.go');await p.waitForFunction(()=>__L.locked,{timeout:6000}).catch(()=>errs.push('kilitlenmedi '+t+' '+JSON.stringify(s)));await p.waitForTimeout(620);
 const r=await p.evaluate(()=>__L.el.className);if(bad&&/coaching/.test(r)){w--;await shot(t+'-yardim');await p.waitForTimeout(400);await p.click('.go');await p.waitForTimeout(300);last=-1;yardim++;yar=true;continue}yar=false;const good=/res-ok/.test(r);if(good===bad)errs.push('BEKLENMEYEN '+t+' '+r+JSON.stringify(s));if(bad)w--;await shot(t+(good?'-ok':'-no'));const cb=await p.evaluate(()=>__L.combo);if(good&&cb%5===0){await shot('combo'+cb)}
 await p.waitForTimeout(160);await p.click('.go')}
await p.waitForTimeout(3600);await shot('end');await p.waitForTimeout(1200);await p.click('.go').catch(()=>{});await p.waitForTimeout(2300);await shot('sun');await p.click('.go',{timeout:1500}).catch(()=>{});await p.waitForTimeout(2300);await shot('map');
console.log(lid,dev,theme,'adım',n,'yardım',yardim,'hatalar',errs.length?errs:'yok',await p.evaluate(()=>JSON.stringify({b:Store.d.bamboo,done:Object.keys(Store.d.done),s:Store.d.streak,w:Object.keys(Store.d.w).length})));await b.close()})()
