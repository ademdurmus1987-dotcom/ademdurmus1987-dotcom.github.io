const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/../scripts/game.js','utf8');
const part=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)));
const {conversations,talkAnswer,isMatch}=require('node:vm').runInNewContext(
  src.match(/const teens = .*;/)[0]+part('const DIGITS =','/* =====================================================================\n   GÖRSEL EFEKTLER')+
  part('const conversations=','function openTalk(')+';({conversations,talkAnswer,isMatch})');
const turns=conversations.flat();
const variants=['I am great, thanks.','I’m Panda','Today’s Monday','I’m at the library','Of course.',
 'The colour is blue','This is a pencil','I’m 7 years old','The weather is rainy','That’s a hat',
 'This is my mum','This is my dad','He has blonde hair','The cat’s on the bed','The fish’s in the bowl',
 'The book’s in the bag','I like bread','I’ve got some beans','I like milk.'];
assert.equal(turns.length,variants.length);
function check(i,heard,pos){
  const [image,,,choices,free]=turns[i];
  assert.equal(talkAnswer(heard,choices,free,image),typeof pos==='number'?choices[pos]:pos,heard.join('|'));
}
turns.forEach(([,,,choices,free],i)=>{
  check(i,[variants[i]],0);
  check(i,[choices[0]],0);
  check(i,[choices[1]],free?1:null);
  check(i,['nonsense',choices[0]],null);
  check(i,[],null);
});
check(0,['I’m tired'],'other');
check(0,['I’m happy, thanks'],1);
check(4,['No you cannot','Yes'],null);
check(7,['I am eight','Seven'],null);
check(13,['In the bed'],null);
check(16,['I like milk'],null);
check(18,['I like bread','Yes'],null);
check(18,['No, I don’t like milk.','Yes'],1);
check(18,['I dont like it'],1);
check(18,['No I like milk'],null);
console.log('105 checks passed');

// Çocuk telaffuzu: tanıyıcının yakın yazdığı doğru söyleyişler kabul, anlamı değişenler ret
const say=(text,heard,sounds)=>isMatch([heard],{text,sounds});
[['Good morning!','could morning'],['Hello!','hallo'],['Hello!','hello hello'],['How are you?','how are u'],
 ['I am fine.','I am find'],['I am fine.','i am fine thank you'],['Thank you!','tank you'],['elephant','elefant'],
 ['My name is Alya.','my name is alia'],['Ear','here'],['Ear','year'],['Touch your ear.','touch your here'],['Hand','and'],['Nose','knows'],['Goodbye!','good bye']].forEach(([t,h])=>assert.ok(say(t,h),t+' | '+h));
[['Good morning!','good night'],['How are you?','who are you'],['How are you?','how old are you'],['I am fine.','I am not fine'],
 ['red','bed'],['Ear','eye'],['Touch your ear.','touch your eye'],['Two',"let's go to the park"],['cat','hat'],['six','sick'],["I like apples.","I don't like apples"],['Goodbye!','good morning']]
 .forEach(([t,h])=>assert.ok(!say(t,h),t+' | '+h));
