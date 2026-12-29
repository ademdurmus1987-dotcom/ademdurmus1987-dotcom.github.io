/* TYMM 2. sınıf, 2026–27 taslak çerçeve planındaki hafta sırası. */
(()=>{
  const worlds=[
   ['Kamp Atölyesi','#18bc8c','#14855c','Evde silindire benzeyen iki eşya bul.',[
    ['3.1','Kamp Çantası'],['3.2','Kamp Evim','Farklı kutularla bir ev kur.'],['3.3','Şekil Atölyesi','Şekillerle bir manzara çiz.'],['3.4','Dönen Şekiller','Bir kare kâğıdı döndür. Aynı kalan özellikleri göster.'],['3.5','Kaç Bardak?','Bir sürahiyi aynı bardakla doldur. Önce tahmin et.']]],
   ['Bambu Ormanı','#2da7eb','#176db7','10 çubuğu bağla, kalanları tek tek say.',[
    ['1.1','Sayı Avı'],['1.2','Onluk Bağları'],['1.3','Sayı Yolu','Evde gördüğün üç sayıyı küçükten büyüğe sırala.'],['1.4','Ritmik Adımlar','İkişer sayarak on adım at.'],['1.5','Örüntü Ustası','Çatal ve kaşıklarla bir örüntü kur.'],['1.6','Tahmin Kutusu','Bir avuç düğmenin sayısını tahmin et, gruplandırıp say.']]],
   ['Piknik Vadisi','#ff7280','#c43f5b','12 çubuktan bir onluk bağla. İçinden 5 çubuğu çıkar.',[
    ['2.1','Piknik Hazırlığı'],['2.2','Akıldan Hesap','İki sepetteki nesnelerin toplamını tahmin et.'],['2.3','Tersine Yolculuk','Bir gruba 4 tane ekle, sonra 4 tane çıkar.'],['2.4','Piknik Sepetleri','12 kaşığı 3 tabağa eşit dağıt.'],['2.5','Eşit Gruplar','20 düğmeyle beşer kişilik gruplar yap.'],['2.6','Denge Terazisi','8 taşı iki farklı biçimde iki gruba ayır.']]],
   ['Panda Pazarı','#f89c22','#c1631c','Bir kâğıdı dört eş parçaya katla.',[
    ['1.7','Bütün ve Parçalar'],['1.8','Kumbara','Bir lirayı farklı paralarla oluştur.'],['1.9','Saat ve Takvim','Akşam yemeğinin saatini kâğıda çiz.'],['1.10','Ölçü Aletleri','Aynı masayı iki kişinin karışıyla ölçün.'],['1.11','Tahmin ve Ölçüm','Kitabının boyunu tahmin et ve cetvelle ölç.']]],
   ['Göl Yolu','#8463ed','#5933b2','Evin içinde iki farklı yoldan aynı odaya ulaş.',[
    ['3.6','Rota Bulmaca'],['3.7','Ayna Oyunu','Bir kâğıdı katlayıp yarım bir şekil çiz, karşısını tamamla.']]],
   ['Araştırma İstasyonu','#11b4bb','#12747c','Evdekilerin sevdiği meyveleri çeteleye yaz. En çok hangisi seçildi?',[
    ['4.1','Meyve Araştırması']]]
  ];
  const weeks={"MAT.2.3.1": [1], "MAT.2.3.2": [2], "MAT.2.3.3": [3], "MAT.2.3.4": [4], "MAT.2.3.5": [5], "MAT.2.1.1": [6, 7], "MAT.2.1.2": [7, 8], "MAT.2.1.3": [9, 10], "MAT.2.1.4": [10, 11], "MAT.2.1.5": [12, 13], "MAT.2.1.6": [13, 14], "MAT.2.2.1": [14, 15, 16], "MAT.2.2.2": [17, 18], "MAT.2.2.3": [19, 20], "MAT.2.2.4": [20, 21], "MAT.2.2.5": [22, 23], "MAT.2.2.6": [24, 25, 26], "MAT.2.1.7": [26, 27], "MAT.2.1.8": [27, 28], "MAT.2.1.9": [28, 29], "MAT.2.1.10": [30], "MAT.2.1.11": [31, 32], "MAT.2.3.6": [32, 33], "MAT.2.3.7": [33, 34], "MAT.2.4.1": [35, 36]};
  // Haritada ders adının altında yazar: ad oyunu, konu ne öğrenildiğini söyler.
  const topics={'1.1':'100’e kadar sayılar','1.2':'Onluk ve birlik','1.3':'Sıralama ve yuvarlama','1.4':'Ritmik sayma','1.5':'Örüntüler','1.6':'Tahmin etme','1.7':'Yarım ve çeyrek','1.8':'Paralarımız','1.9':'Zaman ölçme','1.10':'Ölçme birimleri','1.11':'Uzunluk ve tartma',
    '2.1':'Toplama ve çıkarma','2.2':'Zihinden toplama, çıkarma','2.3':'Ters işlem','2.4':'Çarpmaya başlangıç','2.5':'Çarpma ve bölme','2.6':'Eşitlik','3.1':'Geometrik cisimler','3.2':'Cisimlerle yapı','3.3':'Geometrik şekiller','3.4':'Değişmeyen özellikler','3.5':'Sıvı ölçme','3.6':'Yön ve yol','3.7':'Simetri','4.1':'Veri ve grafik'};
  const all=window.MathWorlds=worlds.flatMap(([world,color,edge,home,lessons],wi)=>lessons.map(([id,name,task],i)=>({code:'MAT.2.'+id,world,color,edge,home:task||home,i,wi,name,topic:topics[id],weeks:weeks['MAT.2.'+id]})));
  // Bir öğrenme çıktısının anahtarı ve bir dünya içindeki yeri birbirinden bağımsızdır.
  // Zemin, tepeler ve ağaçlar mevsime göre (js/mevsim.js); süsler kapalıysa dünyanın kendi rengi kalır.
  const seasons={kis:{land:'#eff6fc',far:'#cfe2ee',grass:'#a9c6dd'},guz:{land:'#f7e6b6',far:'#dfbf73',grass:'#c98a3c'},bahar:{},yaz:{}};
  function landscape(night,wi){
    const now=Mevsim.simdi, look={...seasons[now]};
    if(night&&now==='kis')Object.assign(look,{land:'#9fb6e6',far:'#8296cf',grass:'#dfe9ff'});
    if(night&&now==='guz')Object.assign(look,{land:'#d3a877',far:'#b98a55'});
    const forest=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="25" ry="6" fill="#20556a" opacity=".12"/><rect x="-6" y="-36" width="12" height="36" rx="4" fill="#925947"/>${[0,1,2].map(k=>`<path d="M0 -95Q6 -96 8 -86L41 -30Q46 -18 28 -18Q0 -14 -30 -18Q-45 -19 -40 -30L-7 -88Q-4 -95 0 -95" fill="${c[k]}" transform="translate(0 ${-26*k}) scale(${1-.15*k})"/>${now==='kis'?`<path d="M0 -95Q6 -96 8 -86L22 -62Q16 -68 10 -60Q4 -68 -3 -60Q-10 -68 -21 -62L-7 -88Q-4 -95 0 -95" fill="#fff" transform="translate(0 ${-26*k}) scale(${1-.15*k})"/>`:''}`).join('')}</g>`;
    const trees=Array.from({length:34},(_,i)=>forest(i%2?36+i*35%123:766-i*37%115,207+Math.floor(i/2)*49,.41+(i*13%7)/12,now==='guz'&&i%3?(i%3===1?['#c9702c','#e08f3c','#f0b552']:['#b8942a','#d6b13c','#efcf63']):wi===1?['#4b9439','#74b64a','#8ccc55']:['#228e76','#34af80','#6cca86'])).join('');
    return `<svg class="mx-scenery" aria-hidden="true" viewBox="0 0 800 1020" preserveAspectRatio="xMidYMin slice">
      <defs><linearGradient id="mx-sky" x2="0" y2="1"><stop stop-color="${night?'#3a397a':'#88d9fc'}"/><stop offset="1" stop-color="${night?'#7068ae':'#e1fcff'}"/></linearGradient></defs>
      <path fill="url(#mx-sky)" d="M0 0h800v220H0z"/><circle cx="652" cy="68" r="37" fill="#fff4b6"/>${night?'<circle cx="668" cy="54" r="32" fill="#514c8b"/>':''}
      <g opacity=".7" fill="#fff"><path d="M44 74Q25 42 76 43Q95 -3 145 40Q191 34 200 71Z"/><path d="M425 76Q425 55 451 55Q486 11 510 52Q545 51 551 76Z"/></g>
      <g style="${night?'filter:brightness(.53)'+(look.land?'':' hue-rotate(70deg)'):''}">
      <path d="M0 221L165 60Q193 31 224 74L310 149L419 66Q441 39 473 76L640 201L800 109V254H0Z" fill="#7bbace"/>
      <path fill="#eefbff" d="M135 89L165 60Q193 31 224 74L249 96L203 84L184 98L169 83ZM390 90L419 66Q441 39 473 76L499 95L452 84L439 99L427 83Z"/>
      <path d="M0 177Q200 118 398 160T800 131V1020H0Z" fill="${look.far||'#87cb89'}"/>
      <path d="M0 162Q212 231 439 171T800 180V1020H0Z" fill="${look.land||['#d5efa9','#d1ed9c','#ffe8b2','#ffdeab','#bfedce','#baf1de'][wi]}"/>
      <path d="M870 147 Q560 240 710 380 T655 700 T710 1120" stroke="#faffef" stroke-width="85" fill="none"/><path d="M870 147 Q560 240 710 380 T655 700 T710 1120" stroke="#76d9ec" stroke-width="73" fill="none"/>${trees}
      ${Array.from({length:90},(_,i)=>`<path fill="none" stroke="${look.grass||'#5f9e45'}" stroke-width="4" stroke-linecap="round" opacity=".42" d="M${(i*91)%799} ${192+i*19%824}l4 6m6 0l5 -8"/>`).join('')}</g></svg>`;
  }
  window.MathMap=(wi)=>{
    const d=MathSchool.data(), rec=d.records, focus=MathSchool.focus(d);
    wi=wi??focus.wi;const items=all.filter(m=>m.wi===wi),[name,main,edge]=worlds[wi];
    const night=document.documentElement.dataset.theme==='dark', answer=rec['MAT.2.3.2']?.answers.find(a=>a.id==='kamp-evim')?.answer;
    const xs=[34,51,65,52,35,49], route=items.map((m,i)=>[xs[i],65+i*126]);
    const line=route.map(([x,y],i)=>i?'C'+route[i-1][0]+' '+(y-57)+' '+x+' '+(y-69)+' '+x+' '+y:'M'+x+' '+y).join(' ');
    const chosen=items.includes(focus)?focus:items.find(m=>d.runs[m.code])||items[0];
    const el=MathSchool.draw(`<div class="mx-world" style="--mc:${main};--me:${edge}">
      <nav><button class="mx-switch" data-subject-switch>Ders değiştir</button><b>${ICON.bamboo}${D.bamboo}</b><button class="mx-icon" data-options aria-label="Ayarlar ve veli paneli">${ICON.gear}</button></nav>
      <div class="mx-regions">${worlds.map(([n,c,e],k)=>`<button style="--mc:${c};--me:${e}" data-world="${k}" aria-label="${esc(n)}" aria-pressed="${k===wi}">${k+1}</button>`).join('')}</div>
      <div class="mx-field"><div class="mx-land" style="--height:${Math.max(530,212+items.length*126)}px">
      ${landscape(night,wi)}
      <div class="mx-caption"><span>${wi+1}. Dünya</span><h1>${name}</h1><small>${items.filter(x=>rec[x.code]).length} / ${items.length}</small></div>
      <div class="mx-guide mx-panda"></div>${answer&&window.MathCampHouse?'<div class="mx-house">'+MathCampHouse(answer)+'</div>':''}
      <div class="mx-stops"><svg class="mx-road" style="height:${items.length*126}px" aria-hidden="true" viewBox="0 0 100 ${items.length*126}" preserveAspectRatio="none">${['#d29f68','#ffeaba','#f8cf86'].map((c,i)=>`<path d="${line}" fill="none" stroke="${c}" stroke-width="${[38,31,4][i]}" ${i===2?'stroke-dasharray="5 11"':''} stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join('')}</svg>
      ${items.map((m,i)=>`<button style="left:${xs[i]}%;top:${65+i*126}px" class="mx-stop ${rec[m.code]?'visited':''}" data-math-code="${m.code}" ${chosen===m?'aria-current="step"':''}><b>${rec[m.code]?ICON.ok:i+1}</b><span>${m.name}<small>${m.topic}</small></span>${d.runs[m.code]?'<em>Devam et</em>':rec[m.code]?.due<=Store.day()?'<em>Hatırla</em>':chosen===m&&!rec[m.code]?'<em>Başla</em>':''}</button>`).join('')}</div></div></div></div>`);
    $('[data-subject-switch]',el).onclick=Subjects.home;
    $('[data-options]',el).onclick=settings;
    $$('[data-world]',el).forEach(b=>b.onclick=()=>MathMap(+b.dataset.world));
    $$('[data-math-code]',el).forEach(b=>b.onclick=()=>MathSchool.start(b.dataset.mathCode));
    const view=$('.mx-field',el), current=$('[aria-current]',el);
    if(chosen.i||view.clientHeight<290)view.scrollTop=current.getBoundingClientRect().top-view.getBoundingClientRect().top-view.clientHeight*.4;
  };
})();
