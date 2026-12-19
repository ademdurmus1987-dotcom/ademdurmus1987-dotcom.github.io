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
  let topic=null,mode='Sohbet',step=0,card=null,previous=null,place='';
  let favorite=null,lastColor=null;
  const places=[['school','okula','okuldayim'],['library','kutuphaneye','kutuphanedeyim'],['zoo','hayvanat bahcesine','hayvanat bahcesindeyim'],['park','parka','parktayim']];
  const out=(en,tr,options=[],say=en)=>({en,tr,options,say});
  const home=()=>out('How are you?','Bugün nasılsın? Türkçe veya İngilizce anlat.',['Mutluyum','I am tired','Parka gittim']);
  const yes=s=>/^(yes|evet|yes please|olur|yes i do|i do|yes i did|i did|tamam)$/.test(s);
  const no=s=>/^(no|hayir|no i dont|i dont|no i didnt|i didnt)$/.test(s);
  const article=s=>/^[aeiou]/.test(s)?'an':'a';
  const menu=['Sohbet','İngilizce','Hikâye','Market','Tekrar','Bilmece'];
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
    if(activeVisit && step===1)activeVisit.activity='played '+found[0];
    game=found;step=3;topic=null;
    return out('I played '+game[0]+(withFriend?' with my friend':'')+'. Do you like playing '+game[0]+'?',
      'Sen de '+game[1]+' oynamayı sever misin?',['Yes, I do','Hayır','Başka oyun']);
  }
  // Select a scene by its mixed-radix index. Only the current scene is built.
  const animals='cat:kedi dog:köpek rabbit:tavşan bird:kuş panda:panda bear:ayı fox:tilki lion:aslan tiger:kaplan monkey:maymun turtle:kaplumbağa duck:ördek frog:kurbağa mouse:fare elephant:fil giraffe:zürafa zebra:zebra horse:at cow:inek goat:keçi'.split(' ').map(x=>x.split(':'));
  const things='ball:top pencil:kalem book:kitap bag:çanta kite:uçurtma balloon:balon flower:çiçek toy:oyuncak car:araba bike:bisiklet cup:fincan plate:tabak spoon:kaşık bowl:kâse ruler:cetvel crayon:pastel_kalem notebook:defter sock:çorap shoe:ayakkabı button:düğme star:yıldız block:blok marble:bilye drum:davul ribbon:kurdele'.split(' ').map(x=>x.replace('_',' ').split(':'));
  const sceneCount=animals.length*things.length*colors.length**2*counts.length*2;
  function puzzleScene(id){
    const take=a=>{const v=a[id%a.length];id=Math.floor(id/a.length);return v;};
    const animal=take(animals),thing=take(things),hat=take(colors),paint=take(colors),n=take(counts);
    const verb=id?'can see':'has',object=thing[0]+(n===counts[0]?'':'s');
    const line='The '+animal[0]+' in '+article(hat[0])+' '+hat[0]+' hat '+verb+' '+n[0]+' '+paint[0]+' '+object+'.';
    return {line,animal,thing,hat,paint,n,object};
  }
  let scene,question,streak=0,missed=false,sceneId=-1;
  function puzzle(){
    const id=Math.floor(Math.random()*sceneCount);
    sceneId=id===sceneId?(id+1)%sceneCount:id;
    scene=puzzleScene(sceneId);missed=false;
    const {animal,thing,hat,paint,n}=scene;
    const type=streak<2?streak:2+Math.floor(Math.random()*2);
    const [answer,pool,ask]=[
      [n,counts,'Kaç tane '+thing[1]+' var?'],
      [paint,colors,'Nesnenin rengi ne? ('+thing[1]+')'],
      [hat,colors,'Şapka ne renk?'],
      [animal,animals,'Şapkayı hangi hayvan takıyor?']
    ][type];
    const options=pool.filter(x=>x!==answer);
    const choices=[answer];
    while(choices.length<(streak?3:2))choices.push(options.splice(Math.floor(Math.random()*options.length),1)[0]);
    choices.push(...choices.splice(0,Math.floor(Math.random()*choices.length)));
    question={answer,ask,choices:choices.map(x=>x[0]),type};
    return out(scene.line,ask,question.choices);
  }
  function solve(s){
    if(!question)return puzzle();
    const {answer,ask,choices,type}=question;
    const attempt=s.replace(/^(it is|its|there are|there is|a|an|the) /,'');
    const ok=answer.some(x=>norm(x)===attempt)||(type===0&&String(counts.indexOf(answer)+1)===attempt);
    if(!ok&&!missed){
      missed=true;
      return out(scene.line,'İpucu: '+answer[0][0].toUpperCase()+' ile başlıyor. '+ask,choices);
    }
    streak=ok&&!missed?streak+1:0;question=null;
    const label=type===0?String(counts.indexOf(answer)+1):answer[1];
    return out(answer[0],(ok?'Doğru! ':'Birlikte söyleyelim. ')+answer[0]+' · '+label,['Yeni bilmece','Sohbet']);
  }

  // At most 30 turns of structured visit facts, never names or audio.
  let tick=0,activeVisit=null;
  const visits=[];
  function visitReply(s,color,item){
    const when=/\b(dun|yesterday)\b/.test(s)?'yesterday':/\b(bugun|today)\b/.test(s)?'today':'';
    const target=[['the park','park(a|ta)?'],['school','okul(a|da)?|school'],['the library','kutuphane(ye|de)?|library'],['the zoo','hayvanat bahcesi(ne|nde)?|zoo']]
      .find(([,pattern])=>new RegExp('\\b('+pattern+')\\b').test(s));
    const companion=[['mother','annemle|mother|mom|mum'],['father','babamla|father|dad'],['friend','arkadasimla|friend'],['sister','ablamla|sister'],['brother','abimle|brother']]
      .find(([,pattern])=>new RegExp('\\b('+pattern+')\\b').test(s))?.[0];
    const recall=/nereye|kiminle|where did i go|who did i go|ne yapmistim|ne yaptim|what did i do|salincak ne renk|colou?r was the swing/.test(s);
    if(recall){
      const swing=/salincak|swing/.test(s);
      const matches=x=>(!when||when===x.when)&&(!target||x.place===target[0])&&
        (!companion||companion===x.who)&&(!swing||x.color);
      const v=!when&&!target&&!companion&&activeVisit&&matches(activeVisit)?activeVisit:
        [...visits].reverse().find(matches);
      const missing=()=>out('Can you remind me?','Bunu hatırlamıyorum. Birlikte yeniden anlatalım mı?',['Dün annemle parka gittim','Sohbet']);
      if(!v)return missing();
      activeVisit=v;v.waiting=false;step=0;topic=null;game=null;
      if(swing)return v.color?out('The swing was '+v.color[0]+'.','Salıncak '+v.color[1]+' renkti.',['Sohbet','Hikâye']):missing();
      if(/ne yap|what did/.test(s))return v.activity?out('You '+v.activity+'.','Bunu birlikte anlatmıştık.',['Kiminle gittim?','Sohbet']):missing();
      if(/kiminle|who did/.test(s)&&!v.who)return missing();
      return out('You went to '+v.place+(v.who?' with your '+v.who:'')+(v.when?' '+v.when:'')+'.','Hatırladım! Başka ne konuşalım?',['Ne yaptım?','Sohbet']);
    }
    if(target && /gitmedim|didnt go|did not go/.test(s)){
      activeVisit=null;step=0;
      return out('I didn’t go to '+target[0]+'.','Gitmedim derken “didn’t go” kullanıyoruz.',['Sohbet','Hikâye']);
    }
    if(target && /\b(gittim|went)\b/.test(s)){
      activeVisit={at:tick,when,place:target[0],who:companion};
      visits.push(activeVisit);topic=null;game=null;withFriend=false;
      step=target[0]==='the park'?1:2;place=target[0].replace(/^the /,'');
      return out('I went to '+activeVisit.place+(companion?' with my '+companion:'')+(when?' '+when:'')+'. What did you do?',
        'Orada ne yaptın?',step===1?['Salıncağa bindim','Arkadaşımla oynadım','Saklambaç']:['Bir kuş gördüm','Kitap gördüm','Sohbet']);
    }
    if(!activeVisit)return null;
    if(companion && /^(annemle|babamla|ablamla|abimle|arkadasimla|with my (mother|father|mom|dad|friend|sister|brother))$/.test(s)){
      activeVisit.who=companion;
      return out('I went with my '+companion+'.','Şimdi de orada ne yaptığını anlat.',['Arkadaşımla oynadım','Sohbet']);
    }
    if(/salincaga bindim|played on the swing|went on the swing/.test(s)){
      activeVisit.activity='played on the swing';activeVisit.waiting=true;step=0;
      return out('I played on the swing. What colour was it?','Salıncak ne renkti?',['Kırmızıydı','Blue','Sarı']);
    }
    if(activeVisit.waiting){
      activeVisit.waiting=false;
      if(color&&!item){
        activeVisit.color=color;
        return out('The swing was '+color[0]+'. Do you like swings?','Salıncak '+color[1]+' renkti. Salıncağı sever misin?',['Evet','Hayır']);
      }
    }
    if(activeVisit.color&&(yes(s)||no(s))&&previous?.en.endsWith('like swings?'))
      return out(yes(s)?'I like swings.':'I don’t like swings.','Bunu da İngilizce söyleyebildin!',['Nereye gitmiştim?','Sohbet']);
    return null;
  }

  // Coach only recognised sentence patterns. Don't mark a change of subject wrong.
  let coaching=null, reviewMisses=0;
  const needsHelp=s=>/^(bilmiyorum|anlamadim|yardim|ipucu|neden|why|help|i dont know|im not sure|cevabi goster|ornek)$/.test(s);
  function promptFor(c){
    const {item,rule,n,paint}=c;
    const count=counts[n-1][0], prefix=paint?paint[0]+' ':'';
    const end=rule==='plural'?item.en+'s':article(prefix+item.en);
    const line='I have '+describe(item,n,paint)+'.';
    const blank=rule==='plural'?'I have '+count+' '+prefix+item.en+'_.':'I have ___ '+prefix+item.en+'.';
    const model=rule==='plural'?count+' '+prefix+end:end+' '+prefix+item.en;
    return {line,end,blank,model};
  }
  function scaffold(c){
    const {line,end,blank,model}=promptFor(c);
    const plural=c.rule==='plural';
    const explain=plural?'Birden fazla '+c.item.tr+' var. “'+c.item.en+'” sonuna s ekle.':
      'Sonraki kelime '+(end==='an'?'sesli':'sessiz')+' bir sesle başlıyor. Önüne “'+end+'” gelir.';
    if(c.level===0)return out(blank,c.transfer?'Şimdi başka bir kelimeyle dene.':
      plural?'Sayı doğru. Birden fazla olduğunda kelimenin sonuna ne ekleriz?':'Sonraki kelimenin ilk sesine dikkat et. “a” mı, “an” mı?',
      ['İpucu','Cevabı göster','Sohbet'],plural?'How many?':'Listen!');
    if(c.level===1){
      const choices=plural?[c.item.en,end]:['a','an'];
      if(Math.random()<.5)choices.reverse();
      return out(blank,explain,choices.concat('Cevabı göster'),model);
    }
    return out(line,'Birlikte söyleyelim. '+explain,[line,'Sohbet']);
  }
  function coach(s,item,color,tokens){
    if(coaching){
      const c=coaching,{line,end,model}=promptFor(c);
      if([norm(line),norm(end),norm(model)].includes(s)||c.rule==='plural'&&s==='s'){
        coaching=null;
        if(c.transfer)return out(line,'Kuralı başka bir kelimede de kullandın!',['Sohbet','Bilmece','Tekrar']);
        topic=c.item;lastColor=c.paint;memory.set(topic,{n:c.n,color:c.paint});
        coaching={...c,level:0,transfer:true,paint:null,
          item:nouns.find(w=>w.en===(c.rule==='plural'?(c.item.en==='book'?'ball':'book'):
            (end==='a'?'apple':'pencil'))),n:c.rule==='plural'?(c.n===3?2:3):1};
        return out(line,'Doğru! Şimdi aynı kuralı başka bir kelimeyle deneyelim.',['Dene','Sohbet']);
      }
      if(s==='dene')return scaffold(c);
      if(needsHelp(s)||s==='a'||s==='an'||s===c.item.en||s===c.item.en+'s'||
        (item===c.item&&/^i have /.test(s)&&amount(tokens,item)===c.n&&color===c.paint)){
        c.level=s==='cevabi goster'?2:Math.min(2,c.level+1);
        return scaffold(c);
      }
      coaching=null;
    }
    if(!item||!s.startsWith('i have '))return null;
    const n=amount(tokens,item)||1;
    const suffix=(color?color[0]+' ':'')+item.en;
    const plural=n>1&&s==='i have '+counts[n-1][0]+' '+suffix;
    const wrongArticle=n===1&&s==='i have '+(article(suffix)==='a'?'an':'a')+' '+suffix;
    if(!plural&&!wrongArticle)return null;
    coaching={item,paint:color||null,n,rule:plural?'plural':'article',level:0};
    return scaffold(coaching);
  }

  function start(which){
    coaching=null;reviewMisses=0;
    activeVisit=null;
    if(which==='Bilmece'){mode=which;topic=null;step=0;return puzzle();}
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
    const color=colors.find(([en,tr])=>has(en)||has(tr)||tokens.some(t=>['ydi','di','ti','ydu','du','tu'].some(end=>t===norm(tr)+end)));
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
    if(mode==='Bilmece')return solve(s);
    if(mode==='Sohbet'){
      const lesson=coach(s,item,color||null,tokens);
      if(lesson)return lesson;
      const answer=visitReply(s,color,item);
      if(answer)return answer;
    }
    if(/ne seviyorum|neyi seviyorum|what do i like|favorim ne/.test(s)){
      return favorite?out('You like '+favorite.en+'s!','Senin sevdiğin şey: '+favorite.tr+'.',['Sohbet','Hikâye']):
        out('What do you like?','Henüz bilmiyorum. Neyi seversin?',['I like cats','Elma seviyorum']);
    }
    if(mode==='Tekrar'){
      const show=s==='cevabi goster';
      if(!show && !needsHelp(s) && (norm(card.text)===s||isMatch([raw],card))){
        practice.delete(card);
        const model=sentenceSets.flat().find(([word,,line])=>word===card.text && line!==card.text);
        return out(model?.[2]||card.text,model?'Doğru! Cümlede dinle: '+model[1]:'Doğru! '+card.tr,['Tekrar','Sohbet']);
      }
      practice.add(card);
      const given=lex.get(s);
      if(show||++reviewMisses>=3)return out(card.text,'Birlikte söyleyelim. '+card.tr,['Tekrar','Sohbet']);
      const clue=card.text[0].toUpperCase();
      if(reviewMisses===1){
        const contrast=given&&given!==card?given.text+' “'+given.tr+'” demek. ':'';
        return out('Try again!',contrast+'“'+card.tr+'” için ilk harf '+clue+'.',['İpucu','Cevabı göster']);
      }
      const other=given&&given!==card?given:words.find(w=>w.text!==card.text&&w.tr!==card.tr&&w.text.length<14);
      if(!other)return out(card.text,card.tr,['Tekrar','Sohbet']);
      const options=[card.text,other.text];
      if(Math.random()<.5)options.reverse();
      return out('Which one?',card.tr+' hangisi?',options.concat('Cevabı göster'));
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
      if(activeVisit)activeVisit.activity='saw '+article(item.en)+' '+item.en;
      return out('I saw '+article(item.en)+' '+item.en+' at '+(place==='school'?'':'the ')+place+'.','Bir '+item.tr+' gördüm. Ne renkti?',['Blue','Sarı','Red']);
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
      if(activeVisit)activeVisit.activity=withFriend?'played with your friend':'played at the park';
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
  return {menu,start:m=>previous=start(m),reply:s=>{
    tick++;
    while(visits.length && tick-visits[0].at>=30)visits.shift();
    if(activeVisit && !visits.includes(activeVisit))activeVisit=null;
    return previous=reply(s);
  }};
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
