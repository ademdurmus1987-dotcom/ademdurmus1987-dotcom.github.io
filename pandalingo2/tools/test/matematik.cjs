// node tools/test/matematik.cjs
const assert=require('node:assert/strict');
global.window=global;
for(const f of ['camp','picnic','numbers','ops','geo','worlds'])require('../../math/'+f+'.js');
const data=global.MathWorlds;
assert.equal(new Set(data.map(m=>m.code)).size,25);
assert.equal(new Set(data.map(m=>m.world)).size,6);
for(const [a,op,b,want] of [[0,'+',2,true],[47,'+',53,true],[32,'−',8,true],[20,'÷',5,true],[63,'+',48,false],[8,'×',8,false],[17,'÷',3,false],[24,'÷',4,false],[9,'÷',0,false],[2,'−',3,false]])assert.equal(MathAllowed(a,op,b),want);
let total=0, seeds=+process.env.SEEDS||100;
function make(code,n){return (code==='MAT.2.3.1'?MathCamp(n):code==='MAT.2.2.4'?MathPicnic(n):code.startsWith('MAT.2.1.')?MathNumbers(code,n):code.startsWith('MAT.2.2.')?MathOps(code,n):MathGeo(code,n));}
for(let n=0;n<seeds;n++)for(const {code} of data){
 const steps=make(code,n); const probes=steps.filter(s=>s.assessed!==false);
 if(!n)console.log(code,steps.length,probes.length,new Set(probes.map(x=>x.rep)).size,probes.some(x=>x.transfer));
 assert.ok(steps.length>0);assert.equal(new Set(steps.map(s=>s.id)).size,steps.length);
 for(const s of steps){
  total++;
  assert.equal(s.check(s.solution).ok,true,[n,code,s.id,s.solution].join(' '));
  assert.ok(!s.check(null).ok,[n,code,s.id,'boş'].join(' '));
 }
}
console.log('OK',seeds,total);
