'use strict';
// Session-only dialogue. Responses come from curriculum entries and vetted
// fragments. User text is never put into a reply, URL, or persistent store.
function pandaBrain(){
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i')
    .replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const words=Object.values(WORD_INDEX).map(x=>x.w).filter(w=>w.tr);
  const lex=new Map();
  for(const w of words)for(const k of [w.text,w.tr])if(!lex.has(norm(k)))lex.set(norm(k),w);
  const nouns=[
    ['cat','kedi','kedim kediyi kedileri cats'],['dog','köpek','kopegim kopegi kopekleri dogs'],
    ['bird','kuş','kusum kuslari birds'],['rabbit','tavşan','tavsanlari rabbits'],
    ['apple','elma','elmayi elmalari apples'],['banana','muz','muzu muzlari bananas'],
    ['pear','armut','armudu pears'],['carrot','havuç','havucu carrots'],
    ['book','kitap','kitabim kitabi books'],['pencil','kalem','kalemim kalemi pencils'],
    ['ball','top','topum topu balls'],['bag','çanta','cantam cantayi bags'],
    ['hat','şapka','sapkam hats'],['bike','bisiklet','bisikletim bikes'],
    ['car','araba','arabam cars'],['flower','çiçek','cicek flowers']
  ].map(([en,tr,forms])=>({en,tr,forms:[en,norm(tr),...forms.split(' ')]}));
  const colors=[['red','kırmızı'],['blue','mavi'],['yellow','sarı'],['green','yeşil'],['pink','pembe'],['purple','mor'],['white','beyaz'],['black','siyah'],['orange','turuncu'],['brown','kahverengi']];
  const feelings=[['happy','mutluyum'],['sad','üzgünüm'],['tired','yorgunum'],['hungry','açım'],['sleepy','uykum var'],['fine','iyiyim']];
  let topic=null,mode='',step=0,card=null,previous=null,place='';
  let favorite=null,lastColor=null;
  const places=[['school','okula','okuldayim'],['library','kutuphaneye','kutuphanedeyim'],['zoo','hayvanat bahcesine','hayvanat bahcesindeyim'],['park','parka','parktayim']];
  const out=(en,tr,options=[],say=en)=>({en,tr,options,say});
  const home=()=>out('How are you?','Bugün nasılsın? Türkçe veya İngilizce anlat.',['Mutluyum','I am tired','Parka gittim']);
  const yes=s=>/^(yes|evet|yes please|olur|yes i do|i do|yes i did|i did|tamam)$/.test(s);
  const no=s=>/^(no|hayir|no i dont|i dont|no i didnt|i didnt)$/.test(s);
  const article=s=>/^[aeiou]/.test(s)?'an':'a';
  const menu=['Sohbet','İngilizce','Hikâye','Market','Tekrar'];
  // Only retain references to curated concepts. Never retain the child's wording.
  const memory=new Map(),practice=new Set(),asked=new Set();
  let lastReview=null,game=null,withFriend=false;
  const games=[
    ['hide-and-seek','saklambaç','hide and seek','saklambac'],
    ['football','futbol','football','soccer','futbol'],
    ['basketball','basketbol','basketball','basketbol'],
    ['tag','yakalamaca','tag','yakalamaca'],
    ['hopscotch','seksek','hopscotch','seksek']
  ];
  const counts=['one bir','two iki','three uc','four dort','five bes','six alti','seven yedi','eight sekiz','nine dokuz','ten on']
    .map(x=>x.split(' '));
  const amount=(tokens,item)=>{
    // Turkish "bir" can be an article. English "on" is also a preposition.
    const pos=item?tokens.findIndex(t=>item.forms.includes(t)||t===item.en+'s'):-1;
    const before=pos<0?tokens:tokens.slice(0,pos);
    return counts.findIndex(([en,tr],i)=>before.includes(en)||before.includes(String(i+1))||
      (before.includes(tr)&&(tr!=='on'||!item||!before.includes('the')&&!before.includes('my')&&
       !tokens.includes(item.en)&&!tokens.includes(item.en+'s'))))+1;
  };
  function describe(item,n,color){
    const name=(color?color[0]+' ':'')+item.en;
    return (n>1?counts[n-1][0]:article(name))+' '+name+(n>1?'s':'');
  }
  function nextCard(){
    const history=Learning.read(), due=reviewMission()?.words||[];
    const known=words.filter(w=>history[targetKey(w)]);
    const weak=known.filter(w=>['listen','speak','spell'].some(k=>
      ['miss','recovered'].includes(history[targetKey(w)][k]?.last)));
    const queue=[...new Set([...practice,...weak,...due,...known])];
    if(queue.every(w=>asked.has(w)))asked.clear();
    const candidates=queue.filter(w=>!asked.has(w)&&w!==lastReview);
    card=candidates[0]||queue[0]||lex.get('apple')||words[0];
    asked.add(card);lastReview=card;
    return out('Can you say it in English?',(queue.length?'':'Örnek soru · ')+card.tr+' İngilizcede nasıl söylenir?',['İpucu','Cevabı göster']);
  }
  function gameTurn(found){
    game=found;step=3;topic=null;
    return out('I played '+game[0]+(withFriend?' with my friend':'')+'. Do you like playing '+game[0]+'?',
      'Sen de '+game[1]+' oynamayı sever misin?',['Yes, I do','Hayır','Başka oyun']);
  }
  function start(which){
    game=null;withFriend=false;mode=which;topic=null;lastColor=null;step=0;card=null;place='';previous=null;
    if(mode==='Hikâye')return out('Who is in our story?','Hikâyemizin kahramanını seç.',['Kedi','Köpek','Tavşan']);
    if(mode==='Market')return out('Hello! What would you like?','Bir meyve iste. Örneğin “An apple, please.”',['Elma','A banana, please','Armut']);
    if(mode==='İngilizce')return out('What would you like to learn?','Bir kelime veya ders ifadesi yaz.',['Okul','Good morning!','Kedi']);
    if(mode==='Tekrar')return nextCard();
    return home();
  }
  function reply(raw){
    const s=norm(raw),tokens=s.split(' '),has=k=>(' '+s+' ').includes(' '+norm(k)+' ');
    const item=nouns.find(n=>n.forms.some(k=>tokens.includes(k))||tokens.includes(n.en+'s')||tokens.some(t=>t.startsWith(norm(n.tr))&&/^(lar|ler)(im|imden|in)?$/.test(t.slice(norm(n.tr).length))));
    const color=colors.find(c=>c.some(has));
    const emotion=feelings.find(c=>c.some(has));
    const location=places.find(([en,to,at])=>has(en)||has(to)||has(at));
    if(/\b(adres(im)?|telefon(um)?|sifre(m)?|password|address|phone|soyadim)\b/.test(s)||/\d{5}|@/.test(raw))
      return out('Let’s keep that private.','Kişisel bilgilerini paylaşma. Birlikte oyun oynayalım.',['Hikâye','Market']);
    if(/\b(korkuyorum|tehlike|yardim et|hurting me|unsafe|korktum)\b/.test(s))
      return out('Please tell a trusted adult.','Güvendiğin bir yetişkine hemen anlat.',['Sohbet']);
    if(['again','tekrar soyle','bir daha'].includes(s)&&previous)return previous;
    const switchTo=menu.find(k=>norm(k)===s);
    if(switchTo)return start(switchTo);
    if(/^(bye|goodbye|gorusuruz|hosca kal)$/.test(s))return out('Goodbye!','Görüşürüz!',['Sohbet']);
    if(/ne seviyorum|neyi seviyorum|what do i like|favorim ne/.test(s)){
      return favorite?out('You like '+favorite.en+'s!','Senin sevdiğin şey: '+favorite.tr+'.',['Sohbet','Hikâye']):
        out('What do you like?','Henüz bilmiyorum. Neyi seversin?',['I like cats','Elma seviyorum']);
    }
    if(mode==='Tekrar'){
      if(s==='ipucu'||s==='cevabi goster')practice.add(card);
      if(s==='ipucu')return out('Try again!','İlk harf: '+card.text[0]+' · '+card.tr,['Cevabı göster']);
      if(s!=='cevabi goster' && norm(card.text)!==s && !isMatch([raw],card)){
        practice.add(card);
        return out('Try again!','Bir kez daha dene. '+card.tr,['İpucu','Cevabı göster']);
      }
      if(s!=='cevabi goster')practice.delete(card);
      return out(card.text,(s==='cevabi goster'?'Birlikte söyleyelim. ':'Doğru! ')+card.tr,['Tekrar','Sohbet']);
    }
    if(mode==='Hikâye'){
      if(!step){
        if(!item||nouns.indexOf(item)>3)return start(mode);
        topic=item;step++;
        return out('A little '+topic.en+' went for a walk.','Küçük bir '+topic.tr+' yürüyüşe çıktı. Nereye gitsin?',['Parka','Okula','Eve']);
      }
      if(step===1){
        place=/park/.test(s)?'park':/school|okul/.test(s)?'school':/home|house|^ev/.test(s)?'house':'';
        if(!place)return out('Where?','Bir yer seç.',['Parka','Okula','Eve']);
        step++;
        return out('The '+topic.en+' found a ball at the '+place+'.','Bir top buldu. Top ne renk olsun?',['Mavi','Red','Sarı']);
      }
      if(!color)return out('What colour is it?','Bir renk söyle.',['Yeşil','Blue','Pink']);
      mode='Sohbet';
      return out('The little '+topic.en+' played with the '+color[0]+' ball at the '+place+'.',
        'Küçük '+topic.tr+' '+({park:'parkta',school:'okulda',house:'evde'})[place]+' '+color[1]+' topla oynadı. Son!',['Hikâye','Sohbet']);
    }
    if(mode==='Market'){
      if(step && (yes(s)||/thank you|tesekkur/.test(s))){mode='Sohbet';return out('Here you are!','Buyur! Alışveriş tamam.',['Market','Sohbet']);}
      if(no(s))return start(mode);
      if(!item||!['apple','banana','pear','carrot'].includes(item.en))return out('What would you like?','Bir meyve veya havuç iste.',['Apple','Banana','Carrot']);
      topic=item;step=1;
      return out('Would you like '+article(item.en)+' '+item.en+'?','Bir '+item.tr+' ister misin?',['Yes, please','No','Yes']);
    }
    const key=s.replace(/^(what is|how do you say|ingilizce) /,'').replace(/ (ingilizce ne demek|ne demek|ingilizcesi|ingilizcesi ne|in english|turkcesi)$/,'');
    const entry=lex.get(key)||lex.get(s);
    if(mode==='Sohbet' && /^(what is your name|adin ne|sen kimsin|who are you)$/.test(s))
      return out('My name is Panda.','Ben Panda! Beraber İngilizce öğrenelim.',['Sohbet','İngilizce']);
    if(mode==='İngilizce'||key!==s && (entry||item)){
      if(!entry&&!item)return out('Try another word.','Bunu henüz bilmiyorum. Derslerden bir kelime deneyelim.',['Kitap','Apple','Monday']);
      topic=item;const en=entry?.text||item.en;
      const model=sentenceSets.flat().find(([word])=>norm(word)===norm(en));
      return out(en,(entry?.tr||item.tr)+(model?' · '+model[2]+' — '+model[1]:''),['İngilizce','Sohbet']);
    }
    if(/^(hello|hi|selam|merhaba|hey)$/.test(s))return start('Sohbet');
    if(has('how are you')||has('nasilsin'))return out('I am fine. How are you?','İyiyim. Sen nasılsın?',['Fine','Mutluyum','Üzgünüm']);
    if(location && location[0]!=='park' && /gittim|went|dayim|deyim|i am at|im at/.test(s)){
      place=location[0];topic=null;step=2;
      const past=/gittim|went/.test(s);
      const model=past?'I went to the ':'I am at the ';
      return out(model+place+'.','Orada ne gördün?',['A book','Bir kuş','Kedi']);
    }
    if(step===2 && !topic && item){
      step=0;topic=item;
      return out('I saw '+article(item.en)+' '+item.en+' at the '+place+'.','Bir '+item.tr+' gördüm. Ne renkti?',['Blue','Sarı','Red']);
    }
    const found=games.find(g=>g.slice(2).some(has));
    if(found && /sevmiyorum|dont like|do not like|oynamadim|didnt play|did not play/.test(s)){
      game=null;step=0;
      return out((/oynamadim|didnt play|did not play/.test(s)?'I didn’t play ':'I don’t like playing ')+found[0]+'.',
        'Bir başka oyundan söz edelim mi?',['Başka oyun','Sohbet']);
    }
    if(found){
      if(/arkadasimla|friend/.test(s))withFriend=true;
      return gameTurn(found);
    }
    if(s==='baska oyun'||s==='another game'){
      step=4;topic=null;game=null;
      return out('What did you play?','Hangi oyunu oynadın?',['Saklambaç','Football','Seksek']);
    }
    if(game && /ne oynadim|what did i play|hangi oyunu/.test(s))
      return out('You played '+game[0]+'.','Oynadığın oyun: '+game[1]+'.',['Başka oyun','Sohbet']);
    if(step===3 && game && (yes(s)||no(s))){
      step=0;
      return no(s)?out('I don’t like playing '+game[0]+'.','Başka bir oyun seçebiliriz.',['Başka oyun','Hikâye']):
        out('I like playing '+game[0]+'.','Bunu bir de arkadaşınla ilgili söyleyelim mi?',['Arkadaşımla','Başka oyun','Sohbet']);
    }
    if(game && /^(arkadasimla|with my friend)$/.test(s))
      return out('I like playing '+game[0]+' with my friend.','Arkadaşımla '+game[1]+' oynamayı seviyorum.',['Başka oyun','Sohbet']);
    if(/\b(park|parka|parkta|parktayim)\b/.test(s)){
      topic=null;step=1;withFriend=false;game=null;
      const now=has('parktayim')||has('at the park')&&!has('was')&&!has('played');
      return out(now?'I am at the park.':'I went to the park.',(now?'Parktayım.':'Parka gittim.')+' Orada oyun oynadın mı?',['Yes','Hayır','Arkadaşımla oynadım']);
    }
    if(step===1 && !topic && (yes(s)||no(s)||has('oynadim')||has('played')||has('oynamadim'))){
      step=4;
      if(no(s)||has('oynamadim')||has('didnt play')||has('did not play')){
        step=0;return out('I didn’t play.','Oyun oynamadım. Başka bir konu seçelim mi?',['Hikâye','Market']);
      }
      withFriend=has('arkadasimla')||has('friend');
      return out((withFriend?'I played with my friend.':'I played at the park.')+' What did you play?',
        'Ne oynadın?',['Saklambaç','Football','Yakalamaca']);
    }
    if(emotion && /\b(not|degilim)\b/.test(s))return out('I am not '+emotion[0]+'.','Olumsuz cümlede “not” kullanıyoruz. Nasıl hissediyorsun?',['Fine','Happy','Tired']);
    if(emotion){
      topic=null;step=0;
      const [en,tr]=emotion;
      return out('I am '+en+'.',tr+'. '+(en==='happy'?'Seni ne mutlu etti?':en==='hungry'?'Ne yemek istersin?':'İstersen beraber bir hikâye anlatalım.'),en==='happy'?['Parka gittim','Kedim','Top']:en==='hungry'?['Elma','Muz','Market']:['Hikâye','Sohbet']);
    }
    const number=amount(tokens,item);
    const recall=/ne renkti|ne renk|what colou?r|rengi ne|kac tane|how many/.test(s);
    if(item){
      if(item!==topic)lastColor=memory.get(item)?.color||null;
      topic=item;step=0;
    }
    if(topic){
      const remembered=memory.get(topic);
      if(!item && (s==='kac tane'||s==='how many') && !remembered?.n)
        return out('How many?','Henüz kaç tane olduğunu söylemedin.',['İki','Three','Five']);
      if(recall && remembered){
        const {n,color:c}=remembered;
        if(/kac tane|how many/.test(s) && n)
          return out('You have '+describe(topic,n,c)+'.',n+' tane '+topic.tr+' var.',['Sohbet','Market']);
        if(c)return out((n>1?'They are ':'It is ')+c[0]+'.','Rengi '+c[1]+'.',['Sohbet','Hikâye']);
      }
      const owns=/\b(have|has|var|got|ive)\b/.test(s);
      if(/\b(yok|dont have|do not have)\b/.test(s)){
        memory.delete(topic);lastColor=null;
        return out('I don’t have '+article(topic.en)+' '+topic.en+'.','Bende '+topic.tr+' yok.',['Kitabım var','Sohbet']);
      }
      if(!recall && (owns||number||color&&!item&&remembered?.n) && !/like|love|seviyorum/.test(s)){
        const n=number||(!item&&remembered?.n)||1;
        const c=color||(!item&&remembered?.color)||null;
        memory.set(topic,{n,color:c});lastColor=c;
        const fix=n>1&&tokens.includes(topic.en);
        return out('I have '+describe(topic,n,c)+'.'+(c?'':n>1?' What colour are they?':' What colour is it?'),
          fix?'Birden fazlaysa sona “s” ekleriz: '+topic.en+'s.':c?'Bende '+n+' '+c[1]+' '+topic.tr+' var.':'Ne renk?',
          c?['Kaç tane?','Ne renkti?','Sohbet']:['Mavi','Red','Sarı']);
      }
      if(color)memory.set(topic,{color,n:remembered?.n});
    }

    if(topic){
      const {en,tr}=topic,plural=en+'s';
      if(/what colou?r|ne renk|rengi ne/.test(s) && lastColor)
        return out('It is '+lastColor[0]+'.','Rengi '+lastColor[1]+'.',['Sohbet','Market']);
      if(/do you like|sever misin/.test(s))return out('I like '+plural+'. Do you?','Ben '+tr+' seviyorum. Ya sen?',['Yes','No']);
      if(no(s)||/sevmiyorum|dont like|do not like/.test(s)){
        if(favorite===topic)favorite=null;
        return out('I don’t like '+plural+'.',tr+' sevmiyorum. Peki ne seversin?',['Kedi seviyorum','I like apples','I like books']);
      }
      if(color)lastColor=color;
      if(yes(s)||/seviyorum|\blike\b|\blove\b/.test(s)){
        favorite=topic;
        return out('I like '+(color?color[0]+' ':'')+plural+'.',(color?color[1]+' ':'')+tr+' seviyorum. Başka bir renk deneyelim mi?',['Red','Sarı','Blue']);
      }
      if(color)return out('It is '+article(color[0])+' '+color[0]+' '+en+'.','Bu '+color[1]+' bir '+tr+'. '+tr+' sever misin?',['Yes','Hayır','Hikâye']);
      if(item && /hungry/.test(norm(previous?.en||'')) && ['apple','banana','pear','carrot'].includes(en))
        return out('I want '+article(en)+' '+en+'.','Bir '+tr+' istiyorum.',['Market','Sohbet']);
      if(item && /\b(have|var|got)\b/.test(s))
        return out('I have '+article(en)+' '+en+'. What colour is it?','Bende bir '+tr+' var. Ne renk?',['Mavi','Red','Sarı']);
      if(item)return out('What colour is the '+en+'?',tr+' ne renk?',['Mavi','Red','Sarı']);
    }
    if(entry)return out(entry.text,entry.tr,['İngilizce','Hikâye']);
    return out('Can you tell me more?','Tam anlayamadım. Bir kelimeyle tekrar anlatır mısın?',['Kedim','Parka gittim','Market']);
  }
  return {menu,start:m=>previous=start(m),reply:s=>previous=reply(s)};
}

function openBrain(){
  if(document.getElementById('brain'))return;
  const brain=pandaBrain(),d=document.createElement('dialog');
  d.id='brain';d.lang='tr';d.setAttribute('aria-label','Panda ile sohbet');
  d.innerHTML=`<header><strong>Panda ile sohbet</strong><button class="exit">Kapat</button></header>
    <nav aria-label="Etkinlik"></nav>
    <section><img alt="Panda" src="img/neo-idle.webp"><div aria-live="polite"><button class="read" lang="en"></button><p></p></div></section>
    <div class="suggest"></div>
    <form autocomplete="off"><input type="text" maxlength="120" aria-label="Mesaj" placeholder="Türkçe veya İngilizce yaz…" autocorrect="off" spellcheck="false"><button type="button" class="lang">TR</button><button type="button" class="mic">Söyle</button><button class="send">Gönder</button></form>
    <small role="status"></small>`;
  document.body.append(d);d.showModal();
  const el=q=>d.querySelector(q),input=el('input'),mic=el('.mic'),lang=el('.lang'),status=el('small');
  let version=0,current,listening=false,utterance;
  const pose=n=>el('img').src=PANDA_IMAGES[Access.p.motion?'idle':n];
  const local=SR && 'processLocally' in SR.prototype && Access.p.mic && !Mic.blocked;
  mic.hidden=lang.hidden=!local;
  lang.setAttribute('aria-label','Konuşma dilini değiştir');
  let tip=local?'TR / EN ile konuşma dilini seç.':'Yazarak veya seçeneklere dokunarak cevapla.';
  const stop=()=>{
    version++;Mic.stop();TTS.stop();Sfx.stop();
    if(utterance){utterance.onstart=utterance.onend=utterance.onerror=null;utterance=null;}
    listening=false;mic.textContent='Söyle';pose('idle');
  };
  function close(){
    stop();document.removeEventListener('visibilitychange',pause);
    input.value='';d.close();d.remove();
  }
  function pause(){if(document.hidden){stop();status.textContent=tip;}}
  document.addEventListener('visibilitychange',pause);
  d.oncancel=e=>{e.preventDefault();close();};el('.exit').onclick=close;
  async function read(){
    stop();const v=version;status.textContent=tip;
    if(!Access.p.voice){status.textContent='Konuşma sesi kapalı.';return;}
    await Clips.ready;if(v!==version)return;
    if(Clips.has(current.say)){
      const ok=await Clips.play(current.say,false,()=>v===version,Access.p.speed).catch(()=>null);
      if(v!==version||ok===true)return;
    }
    // Never choose a remote synthesis voice for generated dialogue.
    const voice=window.speechSynthesis?.getVoices().find(x=>x.localService&&/^en[-_]/i.test(x.lang));
    const silent=()=>{if(v===version){pose('idle');status.textContent='Bu cümle için cihazda İngilizce ses bulunamadı.';}};
    if(!voice)return silent();
    const u=utterance=new SpeechSynthesisUtterance(current.say);
    u.voice=voice;u.lang=voice.lang;u.volume=Access.p.voice/100;u.rate=.86*Access.p.speed;
    u.onstart=()=>{if(v===version)pose('speak');};
    u.onend=()=>{if(v===version)pose('idle');};u.onerror=silent;
    try{speechSynthesis.speak(u);}catch{silent();}
  }
  el('.read').onclick=read;
  const button=(container,text,fn)=>{
    const b=document.createElement('button');b.textContent=text;b.onclick=fn;el(container).append(b);
  };
  function showReply(result){
    current=result;input.value='';
    el('.read').textContent='🔊 '+result.en;el('p').textContent=result.tr;
    el('.suggest').replaceChildren();
    for(const text of result.options)button('.suggest',text,()=>showReply(brain.reply(text)));
    read();
  }
  for(const m of brain.menu)button('nav',m,()=>showReply(brain.start(m)));
  el('form').onsubmit=e=>{e.preventDefault();if(input.value.trim())showReply(brain.reply(input.value.trim()));};
  lang.onclick=()=>{stop();lang.textContent=lang.textContent==='TR'?'EN':'TR';status.textContent=tip;};
  mic.onclick=async()=>{
    const cancel=listening;stop();status.textContent=tip;
    if(cancel||!local)return;
    const v=version;listening=true;mic.textContent='Durdur';status.textContent='Mikrofon açılıyor…';
    const r=await Mic.listen({localLanguage:lang.textContent==='TR'?'tr-TR':'en-US',dialogMatch:()=>false},
      ()=>{if(v===version){pose('listen');status.textContent='Dinliyorum…';}}).catch(()=>({err:'unsupported'}));
    if(v!==version)return;
    stop();
    if(r.err||!r.heard?.length){
      if(Mic.blocked||['unsupported','language-not-supported','service-not-allowed'].includes(r.err)){
        mic.hidden=lang.hidden=true;
        status.textContent=tip='Cihazda dinleme kullanılamıyor. Yaz veya bir cevap seç.';
      }else status.textContent='Net duyamadım. Yazabilir veya yeniden deneyebilirsin.';
      return;
    }
    showReply(brain.reply(r.heard[0].slice(0,120)));
  };
  showReply(brain.start('Sohbet'));
}
