/* node tools/test/skills.cjs */
const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const base=path.resolve(__dirname,'../..'), read=p=>fs.readFileSync(path.join(base,p),'utf8'), app=read('js/app.js');
const env={assert,ix:JSON.parse(read('audio/index.json'))};
vm.runInNewContext([read('js/data.js'),read('js/parts.js'),read('js/teach.js'),read('js/match.js'),
 'const Store={day:()=>"2026-12-27",gapOf:()=>1}, D={rounds:{},skills:{},done:{},set:{}},shuffle=a=>[...a],pick=a=>a[0];',
 app.slice(app.indexOf('function nodesOf'),app.indexOf('const unlocked')),read('js/practice.js'),`
const seen=(c,t,s=0)=>Object.values(ix).some(v=>v[clipKey(c,'en',t,s)]);
let n=0,choices=0;
for(const p in ix)if(p!=='#'){
  let end=0;
  for(const [key,[o,len]] of Object.entries(ix[p]).sort((a,b)=>a[1][0]-b[1][0])){
    assert.equal(o,end,key);assert.ok(len>0);end+=len;
  }
  assert.equal(end,ix['#']['audio/'+p+'.bin'][1]);
}
for(const word of Object.keys(WORDS))for(let slow of [0,1])assert.ok(seen('panda',word,slow),word);
for(const u of UNITS)for(const l of [...u.lessons,null]){
  n++;
  for(let round=0;round<6;round++){
    const qs=Practice.plan(u,l,round);
    assert.equal(qs.map(q=>q.k).join(),'read,hear,write,make,say');
    for(const q of qs){
      if(q.model)assert.ok(UNITS.some(u=>u.lessons.some(l=>l.sentences.some(s=>s[0]===q.model))),q.model);
      if(q.ask||['hear','write'].includes(q.k))for(const [who,t] of Practice.listenTo(q))assert.ok(seen(who,t),t);
      if(q.k==='say')assert.ok(['panda',...FRIENDS].some(c=>seen(c,q.answers)),q.answers);
      if(q.choices)assert.equal(q.choices.filter(s=>s===q.correct).length,1);
      if(q.variants)for(const [prompt,answers] of q.variants){
        const a=answers.split('|')[0], words=a.split(' ');
        assert.ok(Practice.accepts({...q,answers},a.toLowerCase()+'.'),a);
        assert.ok(!Practice.accepts({...q,answers},''));
        if(words.length>1&&!answers.includes("|"))assert.ok(!Practice.accepts({...q,answers},words.reverse().join(' ')),prompt);
        if(l&&!round)choices++;
      }
    }
  }
}
assert.equal(n,81);assert.equal(choices,150);
assert.equal(Practice.daily.length,66);
for(const mode of ['life','sound','grammar','chat'])for(let i=0;i<66;i++){
 D.rounds[mode]=i;
 for(const q of Practice.extra(mode)){
   if(q.ask)assert.ok(seen(q.who,q.ask),q.ask);
   if(q.k==='sound')assert.ok([q.media[0],...q.choices].every(t=>seen('panda',t)));
   if(q.choices)assert.equal(new Set(q.choices).size,q.choices.length);
 }
}
assert.ok(Practice.accepts({k:'make',answers:'I do not like carrots'},"I don't like carrots!"));
assert.ok(!Practice.accepts({k:'make',answers:'I do not like carrots'},"I like carrots"));
assert.ok(!Practice.accepts({k:'write',answers:'book'},"bok"));
assert.ok(!Practice.accepts({k:'make',answers:'I am sad'},"I sad am"));
console.log({n,choices,sounds:Practice.sounds.length,life:Practice.daily.length});
`].join('\n'),{...env,console});
