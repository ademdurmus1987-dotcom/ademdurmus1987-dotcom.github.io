// Metin düzeyinde ayırt etme: öğretilen hiçbir kelime ya da cümle bir başkasının yerine geçmemeli, öğretilen kelimesi eksik cümle kabul edilmemeli.  node metin.cjs
const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}),p=await b.newPage();await p.addInitScript(()=>{localStorage.pandalingo2=JSON.stringify({v:1,tips:{hi:1}})});await p.goto(process.env.URL||'http://localhost:8765/pandalingo2/');await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const W=Object.keys(WORDS),S=[...new Set(UNITS.flatMap(u=>u.lessons.flatMap(l=>l.sentences.map(s=>s[0]))))],A=[...new Set([...W,...S])];const o={W:W.length,S:S.length,self:[],ww:[],ss:[],sw:[]};
for(const t of A)if(!isMatch([t],t))o.self.push(t);
for(const x of W)for(const y of W)if(x!==y&&isMatch([y],x))o.ww.push(x+' <- '+y);
for(const x of S)for(const y of S)if(x!==y&&isMatch([y],x))o.ss.push(x+' <- '+y);
for(const x of S)for(const y of W)if(x!==y&&isMatch([y],x))o.sw.push(x+' <- '+y);
// bir sözcüğü başka ders kelimesiyle değiştir / at / sırayı boz
o.rep=[];o.drop=[];o.nrep=0;const one=W.filter(w=>!w.includes(' '));for(const x of S){const T=x.split(' ');T.forEach((t,i)=>{const c=t.toLowerCase().replace(/[^a-z]/g,'');const isT=one.some(w=>w.toLowerCase()===c);const d=T.filter((_,j)=>j!==i).join(' ');if(isT&&isMatch([d],x))o.drop.push(x+' <- '+d);if(isT)for(const w of one){if(w.toLowerCase()===c)continue;o.nrep++;const y=T.map((q,j)=>j===i?w:q).join(' ');if(isMatch([y],x))o.rep.push(x+' <- '+y)}})}
return o});const c=l=>l.filter(x=>{const[a,b]=x.split(' <- ').map(t=>t.replace(/[.!?]/g,'').toLowerCase().split(' '));return!(a.length===b.length&&a.every((w,i)=>w===b[i]||w+'s'===b[i]||w===b[i]+'s'))});let bad=0;for(const[t,l]of[['kendisi',r.self],['kelime yerine kelime',c(r.ww)],['cümle yerine cümle',c(r.ss)],['cümle yerine kelime',r.sw],['kelimesi değişmiş cümle',c(r.rep)],['kelimesi eksik cümle',r.drop]]){if(l.length)bad++;console.log(l.length?'SORUN':'TAMAM',t,l.length,l.slice(0,8).join(' · '))}await b.close();process.exit(bad?1:0)})()
