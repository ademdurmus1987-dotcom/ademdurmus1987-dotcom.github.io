const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../scripts/brain.js'),'utf8');
const w=['Apple','Cat','Ball'].map(text=>({text,tr:text+'TR'}));
const WORD_INDEX=Object.fromEntries(w.map(x=>[x.text,{w:x}]));
const Learning={read:()=>({Apple:{listen:{last:'miss'}},Cat:{spell:{last:'first'}},Ball:{listen:{last:'first'}}})};
const targetKey=x=>x.text,reviewMission=()=>null,isMatch=()=>false;
const brain=vm.runInNewContext(src+';pandaBrain',{WORD_INDEX,Learning,targetKey,reviewMission,isMatch});
const b=brain(); b.start('Sohbet');
let count=0;
for(const noun of 'cat dog bird rabbit apple banana pear carrot book pencil ball bag hat bike car flower'.split(' '))
 for(const color of 'red blue yellow green pink purple white black orange brown'.split(' '))
  for(const [i,n] of 'one two three four five six seven eight nine ten'.split(' ').entries()){
    const actual=b.reply('I have '+n+' '+color+' '+noun+(i?'s':'')).en;
    assert.equal(actual,'I have '+(i?n:color==='orange'?'an':'a')+' '+color+' '+noun+(i?'s':'')+'.');
    count++;
  }
console.log('sentence cases',count);
assert.deepEqual(Array.from({length:3},()=>b.start('Tekrar').tr.split(' ')[0]),['AppleTR','CatTR','BallTR']);
b.start('Sohbet');b.reply('İki kedim var');b.reply('Mavi');b.reply('Three red balls');assert.equal(b.reply('Kedilerim ne renkti?').en,'They are blue.');
assert.equal(b.reply('Kaç tane?').en,'You have two blue cats.');
assert.match(b.reply('saklambaç oynamadım').en,/didn’t/);
assert.match(b.reply('adresim').en,/private/);
assert.ok(!brain().reply('Kedim ne renkti?').en.includes('blue'));
console.log('PASS review rotation, memory, privacy, negation');
