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
 assert.ok(probes.length>=5);assert.ok(probes.some(s=>s.transfer));assert.ok(new Set(probes.map(s=>s.rep)).size>=2);
 assert.ok(steps.length>0);assert.equal(new Set(steps.map(s=>s.id)).size,steps.length);
 for(const s of steps){
  total++;
  if(s.choices){assert.equal(new Set(s.choices).size,s.choices.length,[code,s.id,n].join(' '));assert.equal(s.choices.filter(v=>s.check(v).ok).length,1)}
  assert.equal(s.check(s.solution).ok,true,[n,code,s.id,s.solution].join(' '));
  assert.ok(!s.check(null).ok,[n,code,s.id,'boş'].join(' '));
 }
}
const zero=make('MAT.2.2.6',0).find(s=>s.id==='op6-sifir');
assert.deepEqual(zero.question,[[null,'+',2],[2]]);assert.equal(zero.check(0).ok,true);
assert.equal(new Set(zero.choices).size,3);
const strawberry=make('MAT.2.2.4',0)[0];
assert.match(strawberry.check(15).hint,/Bir sepet daha/);
assert.doesNotMatch(strawberry.check(9).hint,/Bir sepet daha/);
assert.equal(strawberry.check(20).ok,true);
const path=make('MAT.2.3.6',0).find(s=>s.id==='serbest');
assert.ok(path.check([8,9,10,11,7,3]).ok);assert.ok(path.check([8,4,0,1,2,3]).ok);
assert.ok(!path.check([8,3]).ok);
const lira=make('MAT.2.1.8',0).find(s=>s.id==='n8-together');
assert.ok(lira.check([50,50]).ok && lira.check([25,50,25]).ok && !lira.check([25,50]).ok);
const home=make('MAT.2.3.2',0).at(-1);
assert.ok(home.check(['box','blueRoof']).ok && !home.check(['cube','box']).ok);
console.log('OK',seeds,total);
