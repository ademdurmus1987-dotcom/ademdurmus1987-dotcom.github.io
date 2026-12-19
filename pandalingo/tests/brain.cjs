const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(require('node:path').join(__dirname,'../scripts/brain.js'),'utf8');
const w=['Apple','Cat','Ball'].map(text=>({text,tr:text+'TR'}));
const WORD_INDEX=Object.fromEntries(w.map(x=>[x.text,{w:x}]));
const Learning={read:()=>({Apple:{listen:{last:'miss'}},Cat:{spell:{last:'first'}},Ball:{listen:{last:'first'}}})};
const targetKey=x=>x.text,reviewMission=()=>null,isMatch=()=>false;
const brain=vm.runInNewContext(src+';pandaBrain',{WORD_INDEX,Learning,targetKey,reviewMission,isMatch,sentenceSets:[[['Apple','Elma severim.','I like apples.']]]});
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

const chat=brain();chat.start('Sohbet');
const say=s=>chat.reply(s).en;
assert.match(say('Dün annemle parka gittim'),/with my mother yesterday/);
assert.match(say('Salıncağa bindim'),/swing/);
assert.match(say('Kırmızıydı'),/red/);
assert.match(say('Evet'),/like swings/);
say('Bugün babamla okula gittim');
assert.match(say('Dün nereye gitmiştim?'),/park with your mother yesterday/);
assert.match(say('What colour was the swing yesterday?'),/red/);
assert.match(say('Bugün kiminle gittim?'),/father today/);
for(let t=0;t<22;t++)say('I am happy');
assert.equal(say('Dün nereye gitmiştim?'),'Can you remind me?');
assert.match(say('Bugün nereye gittim?'),/school/);
assert.equal(brain().reply('Dün nereye gittim?').en,'Can you remind me?');
console.log('PASS visit recall, 30-turn expiry and isolation');

// Expose the pure scene builder only in this isolated test context.
const api=vm.runInNewContext(src.replace('return {menu,start:', 'return {puzzleScene,sceneCount,menu,start:')+';pandaBrain()', {WORD_INDEX});
const {puzzleScene,sceneCount}=api;
assert.equal(sceneCount,1000000);
const unique=new Set();
for(let i=0;i<sceneCount;i++){
  const {line,n,thing,paint,animal,hat}=puzzleScene(i);
  const a=hat[0]==='orange'?'an':'a';
  const action=i<500000?'has':'can see';
  const expected='The '+animal[0]+' in '+a+' '+hat[0]+' hat '+action+' '+n[0]+' '+paint[0]+' '+thing[0]+(n[0]==='one'?'':'s')+'.';
  assert.equal(line,expected);unique.add(line);
}
assert.equal(unique.size,sceneCount);
console.log('PASS',unique.size,'distinct puzzle prompts');
const follow=brain();
follow.reply('Dün annemle parka gittim');
follow.reply('Salıncağa bindim');
follow.reply('Sarıydı');
follow.reply('Today I went to school with my father');
assert.match(follow.reply('Where did I go yesterday?').en,/park/);
assert.match(follow.reply('Ne yaptım?').en,/swing/);
assert.match(follow.reply('Bugün kiminle gittim?').en,/father/);
assert.match(follow.reply('Salıncak ne renkti?').en,/yellow/);
assert.match(follow.reply('Dün okula gitmedim').en,/didn’t go/);
assert.match(follow.reply('Dün okula kiminle gittim?').en,/remind/);
const student=brain();
assert.match(student.reply('I have two cat').en,/cat_/);
assert.ok(student.reply('neden').options.includes('cats'));
assert.match(student.reply('I have two cats.').en,/two cats/);
assert.match(student.reply('Dene').en,/three book_/);
assert.match(student.reply('books').tr,/başka bir kelimede/);
assert.match(student.reply('I have a apple').en,/___ apple/);
assert.match(student.reply('an').en,/an apple/);
assert.match(student.reply('Dene').en,/___ pencil/);
assert.match(student.reply('a').en,/a pencil/);
student.reply('I have three dog');
assert.match(student.reply('Bugün parka gittim').en,/park/);
student.start('Tekrar');
assert.match(student.reply('Cat').tr,/CatTR/);
assert.ok(student.reply('İpucu').options.includes('Apple'));
assert.equal(student.reply('Apple').en,'I like apples.');
console.log('PASS graduated clues, transfer, topic changes and review');
