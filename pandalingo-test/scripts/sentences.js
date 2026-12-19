'use strict';
// Use complete, pre-recorded models. The prompt is in Turkish until the child requests audio.
const sentenceSets = [
  [['Library','Kütüphanedeyim.','I am in the library.'],['Monday','Bugün pazartesi.','It is Monday.'],['My name is Panda.','Benim adım Panda.','My name is Panda.']],
  [['Pencil','Bu bir kalem.','It is a pencil.'],['Open the book.','Kitabı aç.','Open the book.'],['Close the book.','Kitabı kapat.','Close the book.']],
  [['I am seven.','Yedi yaşındayım.','I am seven.'],['It is raining.','Yağmur yağıyor.','It is raining.'],['Hat','Bu bir şapka.','It is a hat.']],
  [['She is my mother.','O benim annem.','She is my mother.'],['He is my father.','O benim babam.','He is my father.'],['I love my family.','Ailemi seviyorum.','I love my family.']],
  [['The cat is on the bed.','Kedi yatağın üstünde.','The cat is on the bed.'],['The fish is in the bowl.','Balık fanusun içinde.','The fish is in the bowl.'],['The book is in the bag.','Kitap çantanın içinde.','The book is in the bag.']],
  [['Apple','Elmaları severim.','I like apples.'],['Milk','Sütü severim.','I like milk.'],['Beans','Biraz fasulyem var.','I have got some beans.']]
];
function openSentences(ti,review=null){
  TTS.stop();
  const d=document.createElement('dialog');
  d.id='sentences'; d.lang='tr'; d.setAttribute('aria-label','Cümle kur');
  document.body.append(d);
  const tasks=shuffle(review||sentenceSets[ti]);
  let turn=0,score=0;
  const close=()=>{TTS.stop(); d.close();d.remove();};
  d.oncancel=e=>{e.preventDefault();close();};
  function draw(){
    const [cue,tr,line]=tasks[turn];
    const words=line.slice(0,-1).split(' ');
    const bank=shuffle(words);
    if(bank.join(' ').toLowerCase()===words.join(' ').toLowerCase()) bank.push(bank.shift());
    let used=[],assisted=false,done=false;
    d.innerHTML='<header><strong>Cümle kur · '+(turn+1)+' / '+tasks.length+'</strong><button class="exit">Kapat</button></header>'+
      '<div class="prompt">'+artHTML(WORD_INDEX[cue].w)+'<strong>'+tr+'</strong><button class="listen">Dinle</button></div>'+
      '<div class="answer" lang="en"></div><div class="bank" lang="en"></div>'+
      '<footer><button class="undo">Geri al</button><span role="status">Kelimelere sırayla dokun.</span><button class="check">Kontrol et</button></footer>';
    const get=sel=>d.querySelector(sel);
    const note=get('[role=status]'), check=get('.check'), undo=get('.undo');
    get('.exit').onclick=close;
    get('.listen').onclick=()=>{if(!done)assisted=true;TTS.say(line);};
    const buttons=bank.map((word,i)=>{
      const b=document.createElement('button');
      b.textContent=word;
      b.onclick=()=>{
        if(done||used.includes(i))return;
        used.push(i);Sfx.playTap();paint();
        note.textContent=check.disabled?'Sıradaki kelimeyi seç.':'Hazırsan kontrol et.';
      };
      get('.bank').append(b);return b;
    });
    function paint(){
      buttons.forEach((b,i)=>{b.disabled=done||used.includes(i);});
      undo.disabled=done||!used.length;
      check.disabled=!done&&used.length!==words.length;
      get('.answer').textContent=used.map(i=>bank[i]).join(' ')+(used.length===words.length?'.':' …');
    }
    undo.onclick=()=>{used.pop();paint();note.textContent='Tekrar seç.';};
    check.onclick=()=>{
      if(done){
        if(++turn===tasks.length)close();else{TTS.stop();draw();}
        return;
      }
      if(used.length!==words.length)return;
      if(used.map(i=>bank[i]).join(' ').toLowerCase()+'.'!==line.toLowerCase()){
        assisted=true;
        let n=0;while(n<used.length&&bank[used[n]].toLowerCase()===words[n].toLowerCase())n++;
        used.length=n;paint();Sfx.playTryAgain();
        note.textContent=n?'Başlangıç doğru. Devam et!':'İlk kelimeyi tekrar dene.';
        return;
      }
      done=true;
      if(!assisted)score++;
      Learning.record({text:'sentence/'+line},'build',assisted?'recovered':'first',!!review);
      paint();get('.answer').textContent=line;Sfx.playSuccess();TTS.say(line);
      note.textContent='Başardın! İlk denemede yardımsız '+score+' / '+(turn+1);
      check.textContent=turn===tasks.length-1?'Bitir':'Sıradaki';
    };
    paint();
  }
  draw();d.showModal();
}
