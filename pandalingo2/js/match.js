/* Çocuk telaffuzuna esnek konuşma kontrolü (PandaLingo'da denenmiş sürümden) */
const DIGITS = ['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'];
function spokenForm(value) {
  return String(value).toLowerCase().replace(/[’‘]/g,"'")
    .replace(/\b(20|1\d|\d)\b/g,(_,n)=>DIGITS[+n])
    .replace(/\btshirt\b/g,'t shirt')
    .replace(/\bjuly fifteenth\b|\bfifteenth of july\b/g,'fifteen july')
    .replace(/\bi'm\b/g,'i am')
    .replace(/\b(i|you|we|they)'ve\b/g,'$1 have')
    .replace(/\b(you|we|they)'re\b/g,'$1 are')
    .replace(/\bcolour(ed)?\b/g,'color$1')
    .replace(/\bblonde\b/g,'blond')
    .replace(/\bmum\b/g,'mom')
    .replace(/\b(it|what|that|where|who|how|he|she|name)'s\b/g,'$1 is')
    .replace(/\blet's\b/g,'let us')
    .replace(/\bbye[ -]?bye\b/g,'bye bye')
    .replace(/\bgood bye\b/g,'goodbye')
    .replace(/\bchildren'?s\b/g,'childrens')
    .replace(/[^\p{L}\p{N}']+/gu,' ').trim();
}
// Tanıyıcının sık karıştırdığı eş sesli sözcükler aynı sayılır (sözcük sırası yine korunur)
const SAME_SOUND = {to:'two',too:'two',for:'four',fore:'four',ate:'eight',won:'one',read:'red',sea:'see',pair:'pear',
  write:'right',know:'no',be:'bee',high:'hi',deer:'dear',sun:'son',meat:'meet',tale:'tail',flour:'flower',hour:'our',
  r:'are',u:'you',ya:'you',there:'their',hear:'here',wear:'where',whole:'hole',night:'knight',by:'bye',buy:'bye'};
const soundWords = value => spokenForm(value).split(' ').filter(Boolean).map(w => SAME_SOUND[w] || w);
// Çocuk telaffuzu esnek kontrol edilir: tanıyıcı "good" yerine "could", "hello" yerine "hallo"
// yazsa da sözcük sesçe yakınsa doğru sayılır. Olumsuzluk sözcükleri ise hep birebir aranır.
const STRICT_WORDS = new Set(['not','no','never','dont','doesnt','isnt','arent','cant','wont','didnt']);
const POLITE = new Set(['please','thanks','thank','you','panda','teacher','miss','sir']);
const ARTICLES = new Set(['a','an','the','um','uh','oh','ah','er','okay','ok','say','its']);
function editDistance(a,b){
  if(a===b)return 0;
  let prev=Array.from({length:b.length+1},(_,i)=>i);
  for(let i=1;i<=a.length;i++){
    const cur=[i];
    for(let j=1;j<=b.length;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    prev=cur;
  }
  return prev[b.length];
}
// Kabaca sesçil anahtar: ötümlü/ötümsüz ünsüzler birleşir, ünlüler (ilk harf hariç) düşer
function soundKey(w){
  // Baştaki h/w/y çoğu zaman tanıyıcının eklediği sestir: "here/year/hear" ≈ "ear", "hand" ≈ "and"
  let k=w.replace(/'/g,'').replace(/^[hwy](?=[aeiou])/,'').replace(/ph/g,'f').replace(/th/g,'t').replace(/ck|c|q/g,'k').replace(/x/g,'ks')
    .replace(/b/g,'p').replace(/d/g,'t').replace(/g/g,'k').replace(/v/g,'f').replace(/z/g,'s');
  k=k[0]+k.slice(1).replace(/[aeiouyhw]/g,'');
  return k.replace(/(.)\1+/g,'$1');
}
// Ses tanıyıcının kısa kelimeleri sık yazdığı biçimler (çocuk doğru söylese de bunlar çıkar)
const MISHEARD = {
  ear:['here','hear','year','ears','air','near','eer','yeah'], eye:['i','eyes','aye','ai','ay'],
  nose:['knows','nos','noes','noise','nosed'], mouth:['mouse','mount','mouf','mouths'],
  hand:['and','hands','end','hunt'], foot:['food','foods','put','fruit','foo'], head:['had','hid','add','ed'],
  egg:['ek','eck','ag','eggs','ache'], bag:['back','beg','bags','pack'], bed:['bad','bet','beds'],
  cat:['cut','kat','cats','caught','kit'], dog:['dark','duck','dogs','doc','dock'], sun:['son','some','sung'],
  pen:['pin','ben','pain'], book:['books','buck','look'], one:['won','when','wan'], two:['to','too','tu'],
  four:['for','far','fore'], eight:['ate','hate'], ten:['tan','then','den'], six:['sex','sax','sics'],
  red:['read','rid','rad'], blue:['blew','bloo','balloo'], pink:['pin','ping','bink'], milk:['melk','mill','milks'],
  bus:['boss','bass','buss'], car:['cars','kar','card'], zoo:['soo','sue','zu'], hat:['hot','hut','hats'],
  coat:['code','cot','goat','coats'], tree:['three','tea','tri'], rain:['ray','rein','ran'], fish:['fist','fresh','fishes'],
};
// Öğretilen kelimeler birbirinin yerine geçmez: "mother" beklenirken "father", "yellow" beklenirken "blue" yakın sayılmaz.
// Kulak yalnızca verilen listeden söz duyar; listedeki başka bir ders kelimesini duyduysa çocuk onu söylemiştir. Tekil/çoğul farkı hoş görülür.
const TAUGHT = new Set(Object.keys(WORDS).map(soundWords).filter(w => w.length === 1).map(w => w[0]));
const taught = w => TAUGHT.has(w) || (w.endsWith('s') && TAUGHT.has(w.slice(0, -1))) || (w.endsWith('es') && TAUGHT.has(w.slice(0, -2))); // "books", "eyes" da öğretilen kelimedir
const otherWord = (want, said) => want !== said && taught(said) && want + 's' !== said && said + 's' !== want;
// Öğretilen kalıplar ve cümleler de birbirinin yerine geçmez ("It's raining" ≠ "It's snowing", "pink" ≠ "thank you")
const LEARNED = new Set([...Object.keys(WORDS), ...UNITS.flatMap(u => u.lessons.flatMap(l => l.sentences.map(x => x[0]))), ...SOZ.keys()].map(t => soundWords(t).join(' ')));
function closeWord(want,said){
  if(want===said)return true;
  if(otherWord(want,said))return false;
  if(MISHEARD[want]?.includes(said))return true;
  const plain=w=>w.replace(/'/g,'');
  if(plain(want)===plain(said))return true;
  if(STRICT_WORDS.has(plain(want))||STRICT_WORDS.has(plain(said)))return false;
  const a=soundKey(want), b=soundKey(said), d=editDistance(want,said);
  if(want.length>=4 && d<=1)return true;
  if(want.length>=7 && d<=2)return true;
  if(a===b && a.length>=2 && d<=Math.ceil(want.length/2))return true;
  if(want.length>=4 && a.length>=2 && b.length>=2 && editDistance(a,b)<=1 && d<=Math.ceil(want.length*.75))return true;
  return false;
}
// Birbirinin yerine söylenince anlamı değiştiren küçük sözler: "she" beklenirken "he" duyulduysa söz yutulmamış, yanlış söylenmiştir
const KARSIT = ['he she i you we it', 'his her my your our', 'in on', 'it their'].map(x => x.split(' '));
// Beklenen sözcükleri sırasıyla söylenenlerde arar (birebir=2 puan, yakın=1 puan)
function alignWords(expected,got){
  const n=expected.length,m=got.length;
  const w=(i,j)=>expected[i]===got[j]||expected[i].replace(/'/g,'')===got[j].replace(/'/g,'')?2:closeWord(expected[i],got[j])?1:0;
  const T=Array.from({length:n+1},()=>new Array(m+1).fill(0));
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++){
    const k=w(i-1,j-1);
    T[i][j]=Math.max(T[i-1][j],T[i][j-1],k?T[i-1][j-1]+k:0);
  }
  const hit=new Array(n).fill(0), at=new Array(n).fill(-1), used=[];
  for(let i=n,j=m;i>0&&j>0;){
    const k=w(i-1,j-1);
    if(k&&T[i][j]===T[i-1][j-1]+k){hit[i-1]=k;at[i-1]=j-1;used.unshift(j-1);i--;j--;}
    else if(T[i-1][j]>=T[i][j-1])i--; else j--;
  }
  // Eşleşen sözcüklerin arasına giren fazladan sözcükler ("how OLD are you") anlamı değiştirir
  const inside=used.length?used[used.length-1]-used[0]+1-used.length:0;
  // Fazladan sözcük yalnızca tekrar ("hello hello") ya da nezaket sözcüğü olabilir; başka sözcük anlamı değiştirir
  const odd=got.filter((g,j)=>!used.includes(j)&&!expected.includes(g)&&!POLITE.has(g)).length;
  // Söylenmiş ama yeri değişmiş sözcük: "My name Panda IS". Kaçan küçük sözcük sayılmaz, sıra yanlıştır
  const moved=expected.some((w,i)=>!hit[i]&&got.some((g,j)=>g===w&&!used.includes(j)));
  const swap=expected.some((w,i)=>!hit[i]&&KARSIT.some(K=>K.includes(w)&&got.some((g,j)=>!used.includes(j)&&K.includes(g))));
  return {hit,at,inside,odd,moved,swap,exact:hit.filter(h=>h===2).length,extraWords:m-used.length};
}
// Uzun cümlede yalnızca bu küçük sözcükler kaçabilir. Anlam taşıyan sözcük (bowl, teddy, raining…) söylenmemişse cümle yarımdır; he ile she de kaçamaz, derslerin konusu odur. ("their": soundWords "there" sözünü böyle yazar; yanlış duyulabilir ama yutulamaz: noThere)
const SMALL = new Set('my your his her our is am are i it this that their in on at to of have has got you we can us some'.split(' '));
const strictIn=list=>list.filter(w=>STRICT_WORDS.has(w.replace(/'/g,''))).join(' ');
// Söylenen ifade bu hedefe uyuyor mu? Uyuyorsa ne kadar iyi (yüksek = daha iyi)
const bare=list=>{const r=list.filter(w=>!ARTICLES.has(w));return r.length?r:list;};
const shuffled=(a,b)=>a.join(' ')!==b.join(' ')&&[...a].sort().join(' ')===[...b].sort().join(' '); // aynı sözcükler, başka sıra
function fitScore(expected,got){
  expected=bare(expected); got=bare(got);
  if(shuffled(expected,got))return 0;
  if(strictIn(got)!==strictIn(expected))return 0;
  if(got.length>expected.length+3)return 0;
  const {hit,inside,odd,moved,swap,exact,extraWords}=alignWords(expected,got);
  const missed=hit.filter(h=>!h).length;
  if(expected.some((w,i)=>!hit[i]&&STRICT_WORDS.has(w.replace(/'/g,''))))return 0;
  const allowed=expected.length>=4?Math.floor(expected.length/4):0;
  if(moved||swap||missed>allowed||inside>missed||odd>missed)return 0;
  // Öğretilen kelime de kaçamaz; yoksa "This is my nose" da "This is my bag" yerine geçer. Son sözcük hiç kaçamaz ("please" dışında): cümle bitmemiştir
  if(expected.some((w,i)=>!hit[i]&&(i===expected.length-1?w!=='please':taught(w)||!SMALL.has(w))))return 0;
  return 1+exact/expected.length-extraWords*.01;
}
/** “There is a dog” beklenirken “there” hiç söylenmemiş mi (“Is a dog”)? Derslerin konusu odur, kaçamaz. Yerinde başka bir söz duyulduysa söylenmiştir: Türkçe ağızla “der iz e dog” kulakta “dad is a dog” oluyor */
function noThere(expected, got) {
  const k = expected.indexOf('their'); if (k < 0) return false; const { hit, at } = alignWords(expected, got); if (hit[k]) return false;
  const son = at.slice(k + 1).find(j => j >= 0); return (son ?? got.length) - Math.max(-1, ...at.slice(0, k)) < 2;
}
/** Söylenenlerden biri hedefe uyuyor mu? hepsi: aynı kaydın öteki dinleyişlerinde duyulanlar */
function isMatch(transcripts, text, hepsi = transcripts) {
  const expected = soundWords(text), target = expected.join(' '), karisik = mixedUp(hepsi, text) || hepsi.some(t => alignWords(bare(expected), bare(soundWords(t))).swap); // bir dinleyişte sırası karışık ya da “she” yerine “he” duyulduysa ötekinde eksik duyulan söz hoş görülmez
  return transcripts.some(t => { const got = soundWords(t); const g = got.join(' '); if (g !== target && LEARNED.has(g) && LEARNED.has(target) && g + 's' !== target && target + 's' !== g) return false; return !!got.length && (g === target || bare(got).join(' ') === bare(expected).join(' ') || (!karisik && !noThere(expected, got) && fitScore(expected, got) > 0)); });
}
/** Sözcüklerin hepsi söylendi ama sırası karıştı mı? */
const mixedUp = (transcripts, text) => transcripts.some(t => shuffled(bare(soundWords(text)), bare(soundWords(t))));
/** Balondaki sözcüklerden hangileri duyuldu? (yeşile boyamak için) Duyulan her söz tek bir sözcüğün yerini tutar: “I am” duyulunca “happy” solgun kalır, çocuk neyi eksik söylediğini görür */
function heardWords(transcripts, text) {
  const E = text.split(' ').map(soundWords), all = E.flat(), ok = all.map(() => mixedUp(transcripts, text)); let k = 0, orada = false; // sırası karışan sözün kelimeleri tamamdır
  for (const t of transcripts) { const got = soundWords(t), { hit, swap } = alignWords(all, got); hit.forEach((h, i) => { if (h) ok[i] = true; }); orada ||= !swap && !noThere(all, got); }
  if (orada && all.some((w, i) => !ok[i] && w !== 'their')) all.forEach((w, i) => { if (w === 'their') ok[i] = true; }); // “dad is a dog in the two”: “there” Türkçe ağızla söylenmiş, eksik olan “garden”
  return E.map(e => ok.slice(k, k += e.length).every(Boolean));
}
