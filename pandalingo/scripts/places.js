// Index order follows the source artwork. Existing vector scenes remain available offline.
const placeArt = new Map(['Library','Canteen','Playground','Garden','Sports Hall','The Kitchen'].map((name,i)=>[name,'art/room-'+i+'.webp']));
document.addEventListener('load',event=>{
  if(event.target.matches?.('img.model')) event.target.classList.add('ready');
},true);

const collections = {
  pets: ['Cute Dog','Black Cat','Blue Bird','Little Fish','White Rabbit','Green Turtle'],
  school: ['My Teacher','Good Student','Best Friend','Big School','Little Boy','Little Girl'],
  intro: ['What is your name?','My name is Panda.','How are you?','I am fine.','Nice to meet you.','Hello!']
};
for (const [group, names] of Object.entries(collections)) {
  names.forEach((name,i)=>placeArt.set(name,`art/${group}-${i}.webp`));
}

// Lesson IDs preserve progress. Tagged nouns share one target across all four stages.
const editions = {
 't2-num1':'One:Bir|Two:İki|Three:Üç|Four:Dört|Five:Beş',
 't2-num2':'Six:Altı|Seven:Yedi|Eight:Sekiz|Nine:Dokuz|Ten:On',
 't1-school':'Teacher:Öğretmen|Student:Öğrenci|Friend:Arkadaş|School:Okul|Boy:Erkek çocuk|Girl:Kız çocuk',
 't2-things':'Pencil:Kurşun kalem|Bag:Çanta|Book:Kitap|Chair:Sandalye|Eraser:Silgi',
 't2-room':'Desk:Okul sırası|Ruler:Cetvel|Board:Tahta|Door:Kapı|Window:Pencere',
 't2-colors':'Purple:Mor|Black:Siyah|White:Beyaz|Orange:Turuncu|Pink:Pembe|Blue:Mavi',
 't3-body':'Eye:Göz|Nose:Burun|Ear:Kulak|Mouth:Ağız|Hand:El|Foot:Ayak',
 't4-fam1':'Mom:Anne|Dad:Baba|Sister:Kız kardeş|Brother:Erkek kardeş|Baby:Bebek',
 't4-fam2':'Grandmother:Büyükanne|Grandfather:Büyükbaba|||Family:Aile',
 't4-toys':'Teddy Bear:Oyuncak ayı|Train:Tren|Kite:Uçurtma|Robot:Robot|Balloon:Balon|Puzzle:Yapboz',
 't4-clothes':'Shirt:Gömlek|Dress:Elbise|Shoes:Ayakkabı|Socks:Çorap|Coat:Mont|Hat:Şapka',
 't5-rooms':'House:Ev|Room:Oda|Kitchen:Mutfak|Bedroom:Yatak odası|Bathroom:Banyo',
 't5-things':'Bed:Yatak|Table:Masa|Sofa:Kanepe|Lamp:Lamba|Chair:Sandalye',
 't5-pets':'Dog:Köpek|Cat:Kedi|Bird:Kuş|Fish:Balık|Rabbit:Tavşan|Turtle:Kaplumbağa',
 't6-food':'Apple:Elma|Banana:Muz|Milk:Süt|Water:Su',
 't6-fruit':'Strawberry:Çilek|Pear:Armut|Grapes:Üzüm|Watermelon:Karpuz|Cherry:Kiraz',
 't6-veg':'Carrot:Havuç|Potato:Patates|||Cucumber:Salatalık',
 't6-table':'||Fish:Balık|Egg:Yumurta',
 't6-nature':'Sun:Güneş|Tree:Ağaç|Flower:Çiçek|Cloud:Bulut|Rain:Yağmur',
 't6-animals':'Lion:Aslan|Elephant:Fil|Monkey:Maymun|Frog:Kurbağa|Butterfly:Kelebek',
 't6-city':'Car:Araba|Bus:Otobüs|Bike:Bisiklet|Park:Park|Zoo:Hayvanat bahçesi'
};
const sheets = {
 't1-name':'- - vocab4', 't1-hello':'- vocab0 vocab1 vocab2 vocab3',
 't2-things':'schoolkit4 schoolkit5 schoolkit6 schoolkit7 schoolkit8',
 't2-room':'schoolkit9 schoolkit10 schoolkit11 schoolkit12 schoolkit13',
 't2-devices':'schoolkit14 schoolkit15 home15 schoolkit7',
 't2-cmd':'feel10 feel11 feel12 feel13 feel14 feel15',
 't3-body':'vocab5 vocab6 vocab7 vocab8 vocab9 vocab10',
 't3-touch':'touch0 touch1 touch2 touch3 touch4 touch5',
 't3-size':'touch9 touch9 touch10 touch10 touch12 touch13',
 't3-feel1':'feel0 feel1 feel2 feel3 feel4','t3-feel2':'feel5 feel6 feel7 feel8 feel9',
 't3-weather':'family12 family13 family14 family15','t3-birthday':'- - play12 play13',
 't4-fam1':'family0 family1 family2 family3 family4',
 't4-fam2':'family5 family6 touch6 touch7 family7 -',
 't4-looks':'family8 family9 family10 family11',
 't4-toys':'play0 play1 play2 play3 play4 play5','t4-clothes':'play6 play7 play8 play9 play10 play11',
 't5-rooms':'home0 home1 - home2 home3 home4','t5-things':'home5 home6 home7 home8 home9',
 't5-pets':'- - - touch8','t5-inon':'home10 home11 home12 home13 home14',
 't6-food':'vocab11 vocab12 vocab13 vocab14 vocab15',
 't6-fruit':'food0 food1 food2 food3 food4 food5','t6-veg':'food6 food7 food8 food9 food10',
 't6-table':'food11 food12 food13 food14 food15','t6-meals':'schoolkit0 schoolkit1 schoolkit2 schoolkit3',
 't6-nature':'out0 out1 out2 out3 out4','t6-animals':'out5 out6 out7 out8 out9',
 't6-city':'out10 out11 out12 out13 out14 out15'
};
function prepareCards(levels){
 for(const m of levels.flatMap(t=>t.missions)){
  const labels=editions[m.id]?.split('|'), tiles=sheets[m.id]?.split(' ');
  m.words.forEach((w,i)=>{
   w.original=w.text;
   const item=labels?.[i];
   if(item){
    [w.text,w.tr]=item.split(':');
    if(!w.text.includes(' ')){
     w.spell=w.text.toLowerCase(); w.sounds=[w.spell];
     delete w.missing; delete w.choices; delete w.size;
    }
   }
   const tile=tiles?.[i]?.match(/^([a-z]+)(\d+)$/);
   if(tile) w.tile=[tile[1],Number(tile[2])];
   if(m.id==='t3-size') w.scale=[1,.5,1,.5,1,.55][i];
   if(m.id==='t2-morecolors') w.swatch=C[w.text.toLowerCase()];
   if(m.id==='t3-touch' && i>0){
    w.tile=['vocab',[0,6,7,5,8,9][i]];
    w.touch=true;
   }
   if(m.id==='t2-colors') w.swatch=w.color;
   if(m.id.includes('-num')) w.digit=(Number(m.id.slice(-1))-1)*5+i+1;
   if(m.id==='t3-birthday'&&i<2){w.digit=i+7;w.age=true;}
   if(m.id==='t1-week'||m.id==='t1-days')w.date=true;
  });
 }
}
// Coordinates in the original 800px sheets. Some portraits cross the 200px grid.
const portraitBounds={
 closet:[[0,576,200,800],[200,576,396,800],[396,576,596,800],[596,576,800,800]],
 neighbors:[[0,586,195,800],[195,586,400,800],[400,580,600,800],[600,583,800,800]]
};
function studioArt(w){
 if(w.text==='I love my family.')return '<span class="model ready tile familyLove" style="background-image:url(art/family.webp);background-position:100% 33.333333%"><img src="img/neo-happy.webp" alt="" draggable="false"></span>';
 if(w.original==='My name is Panda.' || w.tile?.[0]==='vocab' && w.tile[1]===4){
  const pose=w.original==='My name is Panda.'?'happy':'thinking';
  return '<img class="model ready" alt="" draggable="false" src="img/neo-'+pose+'.webp">';
 }
 if(w.tile){
  const [file,n]=w.tile;
  const rect=portraitBounds[file]?.[n-12];
  if(rect){
    const [x,y,right,bottom]=rect, width=right-x, height=bottom-y;
    const unit=92/Math.max(width,height);
    const style='width:'+width*unit+'%;height:'+height*unit+'%;inset:0;margin:auto;'+
      'background-image:url(art/'+file+'.webp);background-size:'+80000/width+'% '+80000/height+'%;'+
      'background-position:'+100*x/(800-width)+'% '+100*y/(800-height)+'%';
    return '<span class="model ready tile" style="'+style+'"></span>';
  }
  if(file==='closet' && n>=8 && n<12){
    return '<span class="model ready tile" style="background-image:url(art/closet.webp);background-position:'+n%4*100/3+'% 66.666667%;clip-path:inset(0 0 12%);transform:translateY(6%)"></span>';
  }
  return `<span class="model ready tile${w.touch?" point":""}" style="background-image:url('art/${file}.webp');background-position:${n%4*100/3}% ${Math.floor(n/4)*100/3}%;transform:scale(${w.scale||1})"></span>`;
 }
 if(w.swatch)return `<span class="swatch" style="background-color:${w.swatch}"></span>`;
 if(w.digit)return `<b class="digit${w.age?" age":""}">${w.digit}</b>`;
 if(w.date)return `<div class="calendar">${innerArt(w)}</div>`;
 const path=placeArt.get(w.original||w.text);
 if(path)return `<img class="model" draggable="false" alt="" src="${path}">`;
 return '';
}
