/* Her derste hazır parçalar olmadan üretim. Solda çocuğun seçebildiği bağlamlar,
   sağda bu dersin örneklerinden türeyen cevaplar. İngilizce metin girişleri kaydedilmez. */
const Practice = (() => {
  const models = [
    [
      ['Panda’ya selam ver','Günaydın','Good morning|Good morning Panda','Merhaba','Hello Panda|Hello','Good morning, teacher!'],
      ['Panda ile tanış','Adın ne','What is your name|What’s your name','Kendini Panda olarak tanıt','My name is Panda|I am Panda','What is your name?'],
      ['Arkadaşınla selamlaş','Hâlini sor','How are you','İyiyim de','I am fine|I’m fine|I am fine thank you','How are you?'],
      ['Yanındaki kişiyi tanıt','O benim arkadaşım (erkek)','He is my friend','O benim öğretmenim (kadın)','She is my teacher','She is my teacher.'],
      ['Nerede olduğunu söyle','Bahçedeyim','I am in the garden','Sınıftayım','I am in the classroom','I am in the library.'],
      ['Bir yer seç','Kantindeyim','I am in the canteen','Oyun alanındayım','I am in the playground','I am in the canteen.'],
      ['Takvimde bir gün seç','Bugün salı','Today is Tuesday|It is Tuesday','Bugün çarşamba','Today is Wednesday|It is Wednesday','Today is Monday.'],
      ['Takvimde bir gün seç','Bugün pazar','Today is Sunday|It is Sunday','Bugün cumartesi','Today is Saturday|It is Saturday','Today is Friday.'],
      ['Ne yaptığını anlat','Kitap okuyorum','I read a book','Adımı yazıyorum','I write my name','I read a book.'],
      ['Bir kişiyi tanıt','O bir öğretmen (erkek)','He is a teacher','O bir öğrenci (kız)','She is a student','She is a teacher.'],
      ['Panda ile konuş','Buraya gel, lütfen','Come here please|Please come here','İyiyim, ya sen','I am fine and you','Come here, Panda!']
    ],[
      ['Eşyanı tanıt','Bu benim kitabım','This is my book','Bu benim kalemim','This is my pencil','This is my bag.'],
      ['Eşyanı tanıt','Benim bir silgim var','I have an eraser','Benim bir kitabım var','I have a book','I have a ruler.'],
      ['Rengini anlat','Çanta yeşil','The bag is green','Kitap sarı','The book is yellow','The book is red.'],
      ['Sevdiğin rengi söyle','Pembeyi severim','I like pink','Turuncuyu severim','I like orange','I like purple.'],
      ['Kibarca bir şey iste','Otur, lütfen','Sit down please|Please sit down','Dinle, lütfen','Listen please|Please listen','Stand up, please.'],
      ['Bir yönerge ver','Kapıyı aç','Open the door','Pencereyi kapat','Close the window','Open the book.'],
      ['Kaç tane olduğunu söyle','Dört kitabım var','I have four books','İki kalem görüyorum','I see two pencils','I have two books.'],
      ['Kalemlerini say','Altı kalemim var','I have six pencils','Dokuz kalemim var','I have nine pencils','I have ten pencils.'],
      ['Sandalyeleri say','On bir sandalye görüyorum','I see eleven chairs','On üç sandalye görüyorum','I see thirteen chairs','I see twelve chairs.'],
      ['Bir sayı tut','Sayı on yedi','The number is seventeen','Sayı on dokuz','The number is nineteen','The number is sixteen.'],
      ['Eşyanı tanıt','Bu benim boya kalemim','This is my crayon','Bu benim kalemtıraşım','This is my sharpener','This is my notebook.'],
      ['Kibarca iste','Tableti alabilir miyim','Can I have the tablet|Can I have the tablet please','Makası alabilir miyim','Can I have the scissors|Can I have the scissors please','Can I have the glue, please?'],
      ['Sınıfı tanıt','Bu bir saat','This is a clock','Bu bir duvar','This is a wall','This is a bookcase.'],
      ['Rengini anlat','Tebeşir siyah','The chalk is black','Çanta beyaz','The bag is white','The chalk is white.'],
      ['Bir renk seç','O pembe','It is pink','O mavi','It is blue',"It's yellow."],
      ['İzin iste','Kantine gidebilir miyim','Can I go to the canteen','Oyun alanına gidebilir miyim','Can I go to the playground','Can I go to the garden?']
    ],[
      ['Kendini tanıt','İki kulağım var','I have two ears','Bu benim ağzım','This is my mouth','I have two eyes.'],
      ['Kendini tanıt','Bu benim ayağım','This is my foot','İki elim var','I have two hands','This is my hand.'],
      ['Bir cümle seç','Saçım siyah','My hair is black','Ellerini yıka','Wash your hands','Wash your face.'],
      ['Bir yönerge ver','Yüzüne dokun','Touch your face','Bacağına dokun','Touch your leg','Touch your head.'],
      ['Kıyafetini anlat','Şapkam sarı','My hat is yellow','Tişörtüm mavi','My T-shirt is blue','My T-shirt is yellow.'],
      ['Giyinmeye yardım et','Atkını tak','Put on your scarf','Çoraplarını giy','Put on your socks','Put on your coat.'],
      ['Eşyanı ara','Şapkam nerede','Where is my hat','Atkım nerede','Where is my scarf','Where is my umbrella?'],
      ['Nasıl hissediyorsun','Üzgünüm','I am sad','Yorgunum','I am tired','I am happy.'],
      ['Nasıl hissediyorsun','Kızgınım','I am angry','Şaşkınım','I am surprised','I am sleepy.'],
      ['Neyin var','İki gözüm var','I have got two eyes|I have two eyes','Bir şapkam var','I have got a hat|I have a hat',"I've got a nose."],
      ['Hava nasıl','Kar yağıyor','It is snowing','Yağmur yağıyor','It is raining',"It's hot."],
      ['Ne yapabilirsin','Yüzebilirim','I can swim','Oynayabilirim','I can play','I can run.'],
      ['Bir soru sor','O aç mı (erkek)','Is he hungry','O mutlu mu (kız)','Is she happy','Is he happy?']
    ],[
      ['Aileni tanıt','Bu benim babam','This is my father|This is my dad','Bu benim kız kardeşim','This is my sister','This is my mother.'],
      ['Kimi seviyorsun','Büyükannemi seviyorum','I love my grandmother','Büyükbabamı seviyorum','I love my grandfather','I love my family.'],
      ['Birini anlat','Annem uzun boylu','My mother is tall|My mum is tall','Top küçük','The ball is small','The ball is big.'],
      ['Saçını anlat','Onun saçı kısa (kız)','She has short hair','Onun saçı uzun (erkek)','He has long hair','She has long hair.'],
      ['Oyuncağını tanıt','Bir robotum var','I have a robot','Bir uçurtmam var','I have a kite','I have a teddy bear.'],
      ['Bir hediye ver','Bu pasta senin için','This cake is for you','Bu balon senin için','This balloon is for you','This gift is for you.'],
      ['Aileni anlat','Babam uzun boylu','My dad is tall|My father is tall','Babamı seviyorum','I love my dad|I love my father','I love my dad.'],
      ['Saç rengini anlat','Onun saçı sarı (erkek)','He has blond hair|He has blonde hair','Onun saçı koyu (erkek)','He has dark hair','She has blond hair.'],
      ['Gözlerini anlat','Onun gözleri kahverengi (kız)','She has got brown eyes|She has brown eyes','Onun gözleri mavi (erkek)','He has got blue eyes|He has blue eyes','She has got blue eyes.']
    ],[
      ['Neredesin','Yatak odasındayım','I am in the bedroom','Banyodayım','I am in the bathroom','I am in the kitchen.'],
      ['Neredesin','Oturma odasındayım','I am in the living room','Yemek odasındayım','I am in the dining room','I am in the kitchen.'],
      ['Mobilyayı anlat','Masa beyaz','The table is white','Yatak mavi','The bed is blue','The sofa is purple.'],
      ['Evcil hayvanını tanıt','Bir kedim var','I have a cat','Bir kuşum var','I have a bird','I have a dog.'],
      ['Hayvanı anlat','Tavşan kahverengi','The rabbit is brown','Kaplumbağa küçük','The turtle is small','The turtle is green.'],
      ['Hayvanı anlat','Köpeğin uzun kuyruğu var','The dog has a long tail','Kuşun kırmızı gagası var','The bird has a red beak','The cat has a long tail.'],
      ['Nerede olduğunu anlat','Köpek yatağın üstünde','The dog is on the bed','Kalem çantanın içinde','The pencil is in the bag','The book is in the bag.'],
      ['Yerini tarif et','Sehpa yatak odasında','The coffee table is in the bedroom','Oyuncak ev mutfakta','The dollhouse is in the kitchen','The coffee table is in the living room.'],
      ['Birlikte bir şey yapın','Hadi şarkı söyleyelim','Let’s sing','Hadi zıplayalım','Let’s jump',"Let's dance!"],
      ['Neyiniz var','İki köpeğimiz var','We have got two dogs|We have two dogs','Bir kedimiz var','We have got a cat|We have a cat',"We've got two cats."],
      ['Bahçeyi anlat','Bahçede bir kedi var','There is a cat in the garden','Bahçede iki köpek var','There are two dogs in the garden','There is a dog in the garden.']
    ],[
      ['Neyi seversin','Elmaları severim','I like apples','Portakalları severim','I like oranges','I like bananas.'],
      ['Neyi seversin','Armutları severim','I like pears','Kirazları severim','I like cherries','I like grapes.'],
      ['Neyi sevmezsin','Havuçları sevmem','I do not like carrots','Domatesleri sevmem','I do not like tomatoes',"I don't like potatoes."],
      ['İçeceğini iste','Süt, lütfen','Milk please','Çay, lütfen','Tea please','Water, please.'],
      ['Ne yersin','Ekmek yerim','I eat bread','Tavuk yerim','I eat chicken','I eat an egg.'],
      ['Hangi öğün hazır','Öğle yemeği hazır','Lunch is ready','Kahvaltı hazır','Breakfast is ready','Dinner is ready!'],
      ['Taşıtı anlat','Araba kırmızı','The car is red','Bisiklet yeşil','The bike is green','The bus is yellow.'],
      ['Hayvanat bahçesini anlat','Hayvanat bahçesinde bir fil var','There is an elephant in the zoo','Hayvanat bahçesinde bir maymun var','There is a monkey in the zoo','There is a lion in the zoo.'],
      ['Ne görüyorsun','Bir çiçek görüyorum','I see a flower','Bir ağaç görüyorum','I see a tree','I see a butterfly.'],
      ['Neyin var','Biraz suyum var','I have got some water|I have some water','Biraz ekmeğim var','I have got some bread|I have some bread',"I've got some milk."],
      ['Rengini anlat','Biber sarı','The pepper is yellow','Biber yeşil','The pepper is green','The pepper is red.'],
      ['Rengini anlat','Ispanak yeşil','The spinach is green','Sarımsak beyaz','The garlic is white','The broccoli is green.'],
      ['Mutfakla ilgili sor','Mutfakta bir elma var mı','Is there an apple in the kitchen','Mutfakta bir havuç var mı','Is there a carrot in the kitchen','Is there a banana in the kitchen?'],
      ['Çoğul bir soru sor','Mutfakta hiç elma var mı','Are there any apples in the kitchen','Mutfakta hiç armut var mı','Are there any pears in the kitchen','Are there any bananas in the kitchen?'],
      ['Kibarca iste','Su alabilir miyim','Can I have water|Can I have some water','Çay alabilir miyim','Can I have tea|Can I have some tea','Can I have milk?']
    ]
  ];
  // Metinleri okuma ve dinleme için farklı tut. Dinlemede sadece soru ve kısa Türkçe yanıtlar görünür.
  const stories = [
    ['Today is Monday. I am in the library. My friend is in the garden.', 'Arkadaşı hangi yerde?', 'Bahçede|Kütüphanede|Kantinde', ['I am in the canteen.','She is in the playground.'],'Kız nerede?', 'Oyun alanında|Kantinde|Sınıfta'],
    ['I have two books. The bag is blue. The books are red.', 'Mavi olan ne?', 'Çanta|Kitaplar|Kalem', ['I have two books.','I see three pencils.'],'Kaç kalem görüyor?', 'Üç|İki|Bir'],
    ['It is raining. I have a coat. My friend has an umbrella.', 'Arkadaşında ne var?', 'Şemsiye|Mont|Şapka', ['I am happy.','He is hungry.'],'Konuşan kişi nasıl hissediyor?', 'Mutlu|Aç|Yorgun'],
    ['My sister has short hair. My brother is tall. He has a kite.', 'Uçurtma kimde?', 'Erkek kardeşinde|Kız kardeşinde|Babasında', ['She has long hair.','He has short hair.'],'Kimin saçı uzun?', 'Kızın|Erkeğin|İkisinin de'],
    ['There is a dog in the garden. The cat is on the bed. My mother is in the kitchen.', 'Yatakta hangi hayvan var?', 'Kedi|Köpek|Kuş', ['The book is in the bag.','The ball is on the table.'],'Çantada ne var?', 'Kitap|Top|Kalem'],
    ['I like apples. My friend likes bananas. We have two apples and one banana.', 'Hangi meyveden daha çok var?', 'Elma|Muz|Eşit sayıda', ['I like grapes.',"I don't like potatoes."],'Hangisini sevmiyor?', 'Patates|Üzüm|Havuç']
  ];
  const sounds = [
    ['b','boy','book','door'],['f','fine','friend','name'],['d','desk','door','book'],
    ['p','pencil','pink','bag'],['sh','shoes','short','sun'],['ch','chair','chalk','shoes'],
    ['s','sun','sister','shoes'],['th','three','thank you','teacher'],['ee','green','tree','red'],
    ['oo','book','foot','door'],['k','kid','kitchen','garden'],['ar','car','park','cat'],
    ['ow','brown','flower','yellow'],['ay','play','Monday','boy'],['ir','girl','bird','boy']
  ].filter(([,a,b,c]) => [a,b,c].every(w => WORDS[w]));
  const title = {read:'Okuma',hear:'Dinleme',write:'Dikte',make:'Cümle kurma',say:'Konuşma',sound:'Harf ve ses',life:'Günlük İngilizce'};
  const norm = t => String(t).toLowerCase().replace(/[ıİ]/g,'i').replace(/\u0307/g,'').replace(/[’‘]/g,"'")
    .replace(/[.!?,]+/g,' ').replace(/\bi'm\b/g,'i am').replace(/\b(she|he)'s got\b/g,'$1 has got').replace(/\b(it|what|where|she|he|that|there)'s\b/g,'$1 is')
    .replace(/\b(we|i|you|they)'ve\b/g,'$1 have').replace(/\bdon't\b/g,'do not').replace(/\bisn't\b/g,'is not').replace(/\baren't\b/g,'are not').replace(/\b(can't|can not)\b/g,'cannot').replace(/\blet's\b/g,'let us')
    .replace(/\s+/g,' ').trim();
  const equivalent = s => norm(s).replace(/\b(i|we) have got\b/g,'$1 have').replace(/\b(she|he) has got\b/g,'$1 has')
    .replace(/\bt shirt\b/g,'t-shirt').replace(/\bblonde\b/g,'blond').replace(/\bmom\b/g,'mum');
  const accepts = (q,t) => q.answers.split('|').some(a => q.k==='make' ? equivalent(a)===equivalent(t) : norm(a)===norm(t));
  const uid = (u,l) => l?.id || u.id+'x';
  function plan(u,l,turn=0) {
    const i=UNITS.indexOf(u), all=u.lessons, j=l?all.indexOf(l):turn%all.length;
    const now=l||all[j], id=uid(u,l), model=models[i][j], story=stories[i];
    const w=now.words.slice().sort((a,b)=>a.length-b.length), word=w[turn%w.length];
    const lines=now.sentences, a=lines[turn%lines.length], b=lines[(turn+1)%lines.length];
    function question(k,prompt,parts,media) {
      const choices=parts.split('|');
      return {k,prompt,choices:shuffle(choices),correct:choices[0],media};
    }
    function understand(k,line){
      const options=[line[1],...shuffle([...new Set(lines.map(s=>s[1]).filter(t=>t!==line[1]))]).slice(0,2)];
      if(options.length<3){
        const others=all.slice(0,j).flatMap(x=>x.sentences.map(s=>s[1])).filter(t=>!options.includes(t));
        if(others.length)options.push(pick(others));
      }
      return question(k,k==='read'?'Oku. Ne demek?':'Dinle. Ne demek?',options.join('|'),[line[0]]);
    }
    const say=now.dialogs.find(d=>!d.img && d[2].length<38 && /[?]$/.test(d[0]));
    const oral=say?{k:'say',prompt:say[3],answers:say[2],ask:say[0],who:u.host}:{k:'say',prompt:b[1],answers:b[0]};
    // Zaten öğrenilmiş modelden bağımsız bir örneğe geç.
    const q = [
      l?understand('read',a):question('read',story[1],story[2],[story[0]]),
      l?understand('hear',b):question('hear',story[4],story[5],story[3]),
      {k:'write',prompt:'Duyduğun sözü yaz',answers:word,media:[word]},
      {k:'make',prompt:model[0],model:model[5],variants:[[model[1],model[2]],[model[3],model[4]]]},
      oral
    ];
    return q.map(x=>({...x,id}));
  }
  function listenTo(q){
    if(q.ask)return [[q.who,q.ask]];
    return (q.media||[]).map(t=>[WORDS[t]?'panda':speakerOf(t),t]);
  }
  const allNodes=()=>ALL.filter(n=>n.k==='lesson'||n.k==='exam');
  function record(q,result) {
    const row=(D.skills[q.id] ||= {}), r=row[q.k] ||= {ok:0,no:0,adult:0};
    r[result]++; r.last=result; r.day=Store.day(); Store.save();
  }
  function due(){
    const list=[];
    for(const n of allNodes()){
      const row=D.skills[n.id]; if(!row)continue;
      for(const k of ['say','make','write','hear','read']){
        const r=row[k];if(!r)continue;
        const gap=Store.gapOf(r.day,Store.day()), target=r.last==='no'?0:r.ok<2?1:r.ok<3?3:7;
        if(gap>=target)list.push({n,k,gap,weight:(r.last==='no'?1000:0)+gap-target});
      }
    }
    return list.sort((a,b)=>b.weight-a.weight);
  }
  function report() {
    const rows=Object.values(D.skills);
    const out=Object.entries(title).map(([key,name])=>{
      const R=rows.map(r=>r[key]).filter(Boolean), sum=f=>R.reduce((a,r)=>a+(Number(r[f])||0),0);
      return '<div><b>'+name+'</b><span>'+sum('ok')+' / '+(sum('ok')+sum('no'))+(sum('adult')?' · '+sum('adult')+' veli':'')+'</span></div>';
    });
    return '<section class="kanit"><h3>Kendi başına yaptıkları</h3><p class="sub">İlk denemede doğru / ölçülen tur. Veli onayları ayrıca gösterilir. İpucuyla yapılanlar doğru sayılmaz.</p><div class="skillRows">'+out.join('')+'</div><p>'+due().length+' beceri tekrarı bekliyor.</p></section>';
  }
  const daily = [
    ['Excuse me!','Affedersiniz!'],['Sorry!','Pardon!'],["That's OK.","Sorun değil."],['Sure!','Tabii!'],['Bye!','Hoşça kal!'],['See you tomorrow!','Yarın görüşürüz!'],['Hurray!','Yaşasın!'],['Well done!','Aferin!'],['Nice!','Güzel!'],['Really?','Gerçekten mi?'],["That's great!","Bu harika!"],["Let's start!","Haydi başlayalım!"],['Good morning, everybody!','Herkese günaydın!'],['Can I sit here?','Buraya oturabilir miyim?'],["What's next?","Sırada ne var?"],['Good luck!','İyi şanslar!'],['Of course!','Elbette!'],['You are right.','Haklısın.'],["It's my turn.","Sıra bende."],['Wow!','Vay canına!'],['Great!','Harika!'],['That looks great!','Bu harika görünüyor!'],['Nice hair!','Ne güzel saç!'],['Cheer up, Panda!','Neşelen Panda!'],["I'm sorry.","Özür dilerim."],["That's fine.","Olur, sorun yok."],["It's all right.","Her şey yolunda."],['What about me?','Peki ya ben?'],['You look great!','Harika görünüyorsun!'],['It is very lovely.','Çok hoş.'],['Over there!','Şurada!'],["It's lunchtime!","Öğle yemeği vakti!"],['Here is a book.','İşte bir kitap.'],['Come and see!','Gel ve gör!'],["Let's look at the picture.","Resme bakalım."],['Come on!','Hadi!'],['Hold on!','Biraz bekle!'],['Look around!','Etrafına bak!'],['Listen to music.','Müzik dinle.'],['Time for lunch!','Öğle yemeği zamanı!'],['Thanks for the gift.','Hediye için teşekkürler.'],
    ['Look at me.','Bana bak.'],['Look here.','Buraya bak.'],['Open the door.','Kapıyı aç.'],['Be quiet.','Sessiz ol.'],['Repeat.','Tekrar et.'],['Point to the door.','Kapıyı işaret et.'],['Pass the pencil.','Kalemi uzat.'],['Put your book in your bag.','Kitabını çantana koy.'],['Colour it.','Onu boya.'],['Draw it.','Onu çiz.'],['Say hello.','Merhaba de.'],['Raise your hand.','Elini kaldır.'],['Come to the board.','Tahtaya gel.'],['Show your picture.','Resmini göster.'],['Good job!','İyi iş çıkardın!'],['Are you ready?','Hazır mısın?'],['Good!','İyi!'],['Thanks!','Teşekkürler!'],['Hurry up!','Acele et!'],["It's break time!","Teneffüs zamanı!"],['Time is up!','Süre doldu!'],['Do you need help?','Yardıma ihtiyacın var mı?'],['Not yet.','Henüz değil.'],['Can I come in?','İçeri girebilir miyim?'],['Can you pass the book?','Kitabı uzatabilir misin?']
  ];
  const chats = [
    ['How are you?', 'Nasıl hissediyorsun?', ['I am fine','I am happy','I am sad','I am tired','I am hungry','I am sleepy','I am angry','I am surprised']],
    ['What day is it today?', 'Takvimden bir gün seç.', 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday'.split(' ').map(w=>'Today is '+w)],
    ['What colour is it?', 'Bir renk seç.', 'red blue yellow green purple brown pink orange white black'.split(' ').map(w=>'It is '+w)],
    ['Can you swim?', 'Yüzebilir misin?', ['Yes I can','No I can’t']],
    ['Where are you?', 'Bir yer hayal et.', ['kitchen','bedroom','library','garden','classroom','canteen','bathroom','living room'].map(w=>'I am in the '+w)],
    ['Do you like bananas?', 'Muz sever misin?', ['Yes I do','No I don’t','I like bananas','I don’t like bananas','Yes I like bananas','No I don’t like bananas']],
    ['Tea or milk?', 'Hangisini istersin?', ['Tea please','Milk please']],
    ['How do you feel?', 'Nasıl hissediyorsun?', ['I am fine','I am happy','I am sad','I am tired','I am hungry','I am sleepy','I am angry','I am surprised']]
  ];
  const grammar = [
    ['I am happy.','I am not happy.','Am I happy?','Mutlu muyum?','am'],
    ['He is hungry.','He is not hungry.','Is he hungry?','O aç mı?','is'],
    ['I can swim.','I cannot swim.','Can I swim?','Yüzebilir miyim?','can'],
    ['I like apples.','I do not like apples.','Do I like apples?','Elma sever miyim?','do'],
    ['You like milk.','You do not like milk.','Do you like milk?','Süt sever misin?','do'],
    ['There is a cat.','There is not a cat.','Is there a cat?','Bir kedi var mı?','is'],
    ['There are two cats.','There are not two cats.','Are there two cats?','İki kedi var mı?','are']
  ];
  function extra(mode) {
    const rows={sound:sounds,life:daily,grammar,chat:chats}[mode];
    const from=Math.max(0,Math.floor(Number(D.rounds[mode])||0));
    return [0,1,2].map(offset=>{
      const j=(from+offset)%rows.length, [a,b,c,d,e]=rows[j], id=mode+j;
      if(mode==='life'){
        const pool=daily.slice(j<41?0:41,j<41?41:daily.length);
        const wrong=shuffle(pool.filter(x=>x[1]!==b&&!/Elbette|Tabii|Sorun değil|Olur, sorun|Pardon|Özür|Güzel|Harika!|Öğle yemeği vakti/.test(x[1]))).slice(0,2);
        return {id,k:'life',prompt:'Bu söz ne demek?',intro:a+'  •  '+b,choices:shuffle([b,...wrong.map(x=>x[1])]),correct:b,media:[a]};
      }
      if(mode==='sound'){
        return {id,k:'sound',prompt:'Aynı sesi hangi sözde duyuyorsun?',intro:a.toUpperCase()+'  ·  '+b+'  /  '+c,media:[b],correct:c,choices:shuffle([c,d])};
      }
      if(mode==='grammar'){
        const ask=(Math.floor((from+offset)/rows.length)+j)%2===0;
        return {id,k:'make',prompt:ask?'Soruya çevir. '+d:'Olumsuz yap.',seed:a,answers:ask?c:b,intro:a+'  →  '+b+'  →  '+c,
          rule:e==='do'?'Olumsuzda “do not” kullan. Soruda “Do” başa gelir.':'Soruda “'+e+'” başa gelir. Olumsuzda arkasına “not” gelir.'};
      }
      const u=UNITS.find(u=>u.lessons.some(l=>l.dialogs.some(x=>x[0]===a)));
      return {id,k:'say',prompt:b,ask:a,who:u.host,answers:c.join('|'),open:true};
    });
  }
  function menu(v){
    const wait=due(), ready=allNodes().filter(n=>isDone(n));
    const cards=[['chat','Sohbet edelim','Bir soru dinle, kendi cevabını söyle',ICON.mic],['sound','Ses avı','Harfleri ve sesleri keşfet','Aa'],['grammar','Cümle atölyesi','Olumlu, olumsuz ve soru','?'],['life','Günlük İngilizce','Okulda ve evde kullanacağın sözler',ICON.book]];
    if(ready.length||wait.length)cards.unshift(['review','Beceri tekrarı',wait.length?wait.length+' çalışma bekliyor':'Oku, dinle, yaz ve konuş',ICON.retry]);
    const group=h('<div class="skillMenu"></div>');
    for(const [mode,label,desc,image] of cards){
      const btn=h('<button class="goster"><i>'+image+'</i><span><b>'+label+'</b><small>'+desc+'</small></span></button>');
      btn.onclick=()=>{
        const queue=mode==='review'?(wait.length?wait.slice(0,4).map(({n,k})=>plan(n.u,n.l,D.skills[n.id][k].ok||0).find(x=>x.k===k)):(n=>plan(n.u,n.l,1))(pick(ready))):extra(mode);
        const count=queue.length;
        launch(queue,()=>{if(mode!=='review')D.rounds[mode]=(D.rounds[mode]||0)+count; Store.save();render();},()=>render());
      };
      group.append(btn);
    }
    $('.modes',v).before(group);
  }
  // Yanlış cevapta örnek gösterilir. Örnek görünürken puan verilmez.
  // Dersin sonundaki bu ayrı turda her beceriden bir bağımsız cevap gerekir.
  function launch(queue,done,cancel,index=0,save=()=>{},muted=false) {
    const el=h('<section class="lesson workshop" aria-label="Sıra sende"><header><button class="ghost" data-x aria-label="Çık">'+ICON.x+'</button><div class="barwrap"><div class="bar"><i></i></div></div><b></b></header><main></main></section>');
    const main=$('main',el), prev=$('section.lesson',document);
    if(prev)prev.inert=true;
    $('#app').append(el);
    let at=index, token=0, closed=false, rig, listening=false;
    function stop(){token++;Sound.stop();if(listening)Mic.stop(true); listening=false;rig?.destroy();rig=null;}
    function close(fn){if(closed)return;closed=true;stop();el.remove();if(prev)prev.inert=false;removeEventListener('keydown',key);fn();}
    const key=e=>{
      if($('.sheet')||el!==$$('section.lesson').at(-1))return;
      if(e.key==='Escape')return close(cancel);
      if(e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON')$('[data-ok]',main)?.click();
    };
    addEventListener('keydown',key);
    $('[data-x]',el).onclick=()=>close(cancel);
    function draw(){
      stop();const tag=token,live=()=>tag===token&&!closed;
      const q=queue[at];
      $('.bar i',el).style.width=100*(at+1)/queue.length+'%';
      $('header b',el).textContent=(at+1)+' / '+queue.length;
      const box=h('<div class="workCard"><div class="workKicker">'+title[q.k]+'</div><h2></h2></div>');
      main.replaceChildren(box);main.scrollTop=0;
      const add=html=>{const e=h(html);box.append(e);return e;};
      const label=t=>$('h2',box).textContent=t;
      const button=(t,f,cls='workOption')=>{
        const b=add('<button class="'+cls+'">'+t+'</button>');b.onclick=()=>{if(live())f(b);};return b;
      };
      const note=t=>add('<p class="workText">'+esc(t)+'</p>');
      const play=async clips=>{
        if(listening)return;
        const run=++play.run;
        for(const [c,t] of clips){
          if(!live()||run!==play.run||listening)return false;
          if(!await Sound.say(c,'en',t,{rig}))return false;
        }
        return live()&&run===play.run;
      };
      play.run=0;
      function listen(clips,cb){
        const b=button(ICON.say+'<span>Dinle</span>',async()=>{
          b.disabled=true;const ok=await play(clips);b.disabled=false;
          if(ok)cb?.();else if(live())$('span',b).textContent='Yeniden dinle';
        },'workListen spk');
        setTimeout(()=>{if(live()&&!listening&&!b.disabled)b.click();},240);
        return b;
      }
      function outcome(ok,adult=false){
        if(!live())return;
        if(!q.attempted){
          record(q,adult?'adult':ok?'ok':'no');
          q.attempted=true;
        }else if(adult)record(q,'adult');
        if(!ok){q.missed=true;save(at);}
        stop();
        sfx(ok?'correct':'wrong');Haptic(ok?'match':'drop');
        const wrap=h('<div class="workCard"><div class="workFriend"></div><h2>'+(ok?(adult?'Birlikte başardınız!':q.missed?'Şimdi oldu!':'Harika!'):'Birlikte bakalım')+'</h2></div>');
        main.replaceChildren(wrap);main.scrollTop=0;
        rig=new Rig($('.workFriend',wrap),'panda',D.wear);
        rig.play(ok?'cheer':'think',2);
        const answer=q.correct||q.answers.split('|')[0];
        const msg=ok?(at+1===queue.length&&(!q.missed||q.recheck)?'Bu tur tamam!':'Bir adım daha!'):q.choices?(q.k==='sound'?q.intro:(q.media||[]).join(' ')+' → '+answer):answer;
        wrap.append(h('<p class="workText">'+esc(msg)+'</p>'));
        if(!ok&&q.k==='make'&&q.model)wrap.append(h('<p>Önce örnekle karşılaştır. Sonra ekrana bakmadan tekrar dene.</p>'));
        if(!ok&&q.k==='say'&&!q.open)Sound.voiceOf(answer).then(c=>{if(wrap.isConnected)Sound.say(c,'en',answer,{rig});});
        if(ok&&q.open&&!adult&&q.reply){
          const m=chats.find(c=>c[0]===q.ask);
          const en=m?.[2].find(a=>spokenForm(a)===spokenForm(q.reply));
          if(en)wrap.append(h('<p class="workText" lang="en">'+esc(en)+'</p>'));
        }
        const b=h('<button class="btn go" data-next>'+(ok?'DEVAM ET':'TEKRAR DENE')+'</button>');wrap.append(b);
        b.onclick=()=>{
          if(!wrap.isConnected)return;
          if(ok){
            // İlkinde yardım aldıysa biraz sonra cevabı gizleyerek yeniden sor.
            if(q.missed&&!q.recheck){
              const retry={...q,recheck:true,attempted:true};
              if(q.choices)retry.choices=shuffle(q.choices);
              if(q.variants){
                const other=q.variants.find(v=>v[0]!==q.prompt);
                if(other)[retry.prompt,retry.answers]=other;
              }
              queue.push(retry);
            }
            at++;save(at);
          }
          else if(q.choices)q.choices=shuffle(q.choices);
          if(at>=queue.length)close(done);else draw();
        };
      }
      if(q.intro&&!q.met){
        label(q.k==='sound'?'Ortak sesi dinle':q.k==='life'?'Yeni bir söz':'Cümle nasıl değişiyor?');
        note(q.intro);if(q.rule)note(q.rule);
        if(q.k==='sound')listen([['panda',q.media[0]],['panda',q.correct]]);
        button('HAZIRIM',()=>{q.met=true;draw();},'btn go');
        return;
      }
      label(q.prompt);
      if(q.k==='make'&&q.variants&&!q.answers){
        const tr=LINES.get(q.model)?.[0][1];
        add('<p class="workText" lang="en">'+esc(q.model)+(tr?'<small>'+esc(tr)+'</small>':'')+'</p>');
        button(ICON.say+' Örneği dinle',()=>play([[speakerOf(q.model),q.model]]),'workListen');
        add('<p>Şimdi kendi cümleni seç.</p>');
        q.variants.forEach(([prompt,answers])=>button(esc(prompt),()=>{q.prompt=prompt;q.answers=answers;save(at);draw();}));
        return;
      }
      if(q.choices){
        if(q.k==='read'||q.k==='life')note(q.media[0]);
        if(q.k==='sound')note(q.media[0]);
        const opts=add('<div class="workOpts"></div>');
        const listenFirst=['hear','sound'].includes(q.k);
        if(listenFirst)opts.before(listen(listenTo(q),()=>$$('button',opts).forEach(b=>b.disabled=false)));
        for(const t of q.choices){
          const b=button(esc(t),()=>outcome(t===q.correct));b.disabled=listenFirst;opts.append(b);
        }
        return;
      }
      if(q.k==='say'){
        const who=q.who||'panda';
        rig=new Rig(add('<div class="workFriend"></div>'),who,who==='panda'?D.wear:{});
        if(q.ask){note(q.ask);listen(listenTo(q));}
        const status=add('<p role="status">'+(q.open?'Kendi cevabını İngilizce söyle.':'İngilizcesini söyle.')+'</p>');
        if(muted&&D.set.speak&&Mic.canRecord)button('Mikrofonu tekrar aç',()=>{muted=false;draw();});
        if(D.set.speak&&Mic.canRecord&&!muted){
          Mic.warm();
          const mic=button(ICON.mic+'<span>Konuş</span>',async()=>{
            if(listening){Mic.stop();return;}
            listening=true;Sound.stop();play.run++;mic.classList.add('recording');
            const answers=q.answers.split('|');
            const update=t=>{if(live())status.textContent=t;};
            try{
              const r=await Mic.hear(answers[0],{
                candidates:q.open?answers:null,
                onStage:s=>update(s==='prepare'?'Mikrofon hazırlanıyor…':s==='listen'?'Seni dinliyorum…':'Dinledim, şimdi kontrol ediyorum…'),
                onLevel:n=>{if(live())mic.style.setProperty('--pulse',Math.min(14,Math.max(0,n*20))+'px');}
              });
              if(!live())return;
              if(r.again||r.silent||r.error||!r.heard?.length&&!r.ok){update(r.again?'Hazırım. Yeniden dokun.':'Seni duyamadım. Tekrar dene veya bir büyüğüne söyle.');return;}
              if(r.ok||(!q.open&&isMatch(r.heard,answers[0]))){if(q.open)q.reply=r.heard.find(t=>answers.some(a=>spokenForm(a)===spokenForm(t)));
                Store.today().say++;D.spoken++;outcome(true);}
              else outcome(false);
            }catch{update('Mikrofonu açamadım. Bir büyüğünle devam edebilirsin.');}
            finally{if(live()){listening=false;mic.classList.remove('recording');}}
          },'workMic');
        }else status.textContent='Mikrofon kapalı. Cevabını bir büyüğüne söyle.';
        button('Bir büyüğüm dinlesin',()=>{
          if(listening)return;
          Sound.stop();
          gate(()=>{if(!live())return;sheet('<h2>İngilizce söyledi mi?</h2><p>'+esc(q.prompt)+'</p><p>Örnek cevap • '+esc(q.answers.split('|')[0])+'</p><p>Kendi başına doğru bir cevap verdiyse onaylayın. Bu sonuç ayrı kaydedilir.</p>',[['EVET, DUYDUM','go',()=>outcome(true,true)],['Tekrar deneyelim','link',()=>outcome(false)]]);},'Çocuğun cevabını dinleyin. ');
        },'link workAdult');
        return;
      }
      if(q.seed)note(q.seed);
      let heard=q.k!=='write';
      if(!heard)listen(listenTo(q),()=>{heard=true;sync();});
      const input=add('<input class="workInput" aria-label="İngilizce cevabın" type="text" lang="en" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="70" autocapitalize="none" inputmode="none" placeholder="İngilizce yaz">');
      const kb=add('<div class="workKeys"></div>');
      const sync=()=>{go.disabled=!heard||!input.value.trim();input.scrollLeft=input.scrollWidth;};
      const rows=['qwertyuiop','asdfghjkl','zxcvbnm',["'",'-','Boşluk','Sil']];
      for(const row of rows){
        const group=h('<div></div>');kb.append(group);
        for(const ch of row){
          const key=h('<button type="button">'+esc(ch)+'</button>');
          key.onpointerdown=e=>e.preventDefault();
          key.onclick=()=>{const a=input.selectionStart,b=input.selectionEnd;
            if(input.value.length>=70&&ch!=='Sil'&&a===b)return;
            input.setRangeText(ch==='Sil'?'':ch==='Boşluk'?' ':ch,ch==='Sil'&&a===b?Math.max(a-1,0):a,b,'end');
            sfx('pop',1,.3);sync();};
          group.append(key);
        }
      }
      const go=button('KONTROL ET',()=>outcome(accepts(q,input.value)),'btn go');
      go.dataset.ok='';input.oninput=sync;sync();
      if(!navigator.maxTouchPoints)input.focus({preventScroll:true});
    }
    draw();
  }
  function checkpoint(L){
    const n=ALL.find(n=>n.id===L.id);
    if(!n||isDone(n)||L.shaky().length||!['lesson','exam'].includes(n.k))return false;
    if(L.one.ok<Math.ceil((L.one.ok+L.one.no)*L.need/100))return false;
    const state=L.station ||= {at:0,queue:plan(n.u,n.l,D.open?.[n.id]?.n||0)};
    if(state.at>=state.queue.length)return false;
    L.onGo=null;L.go.disabled=true;L.locked=true;clearTimeout(L.idleT);
    const save=i=>{state.at=i;L.keep();Store.save();};
    save(state.at);
    launch(state.queue,()=>{L.finish();},()=>L.close(),state.at,save,!L.canSpeak);
    return true;
  }
  return {checkpoint,menu,report,plan,extra,accepts,models,sounds,daily,launch,listenTo,due};
})();
