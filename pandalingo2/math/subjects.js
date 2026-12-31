/* Seçim ekranı, ortak profil. Ders değişince arka plandaki etkinlikler de kapanır. */
window.Subjects = (()=>{
  let mode='home';
  const icon=(math)=> math ?
    '<svg viewBox="0 0 180 114"><g transform="rotate(-9 65 55)"><rect x="20" y="36" width="70" height="70" rx="17" fill="#3742ad"/><rect x="20" y="28" width="70" height="70" rx="17" fill="#6086ff" stroke="#bbdaff" stroke-width="4"/><text x="55" y="81" fill="white" font-size="57">1</text></g><g transform="rotate(10 118 69)"><rect x="91" y="43" width="66" height="66" rx="16" fill="#9e355c"/><rect x="91" y="36" width="66" height="66" rx="16" fill="#ff617d" stroke="#ffdae1" stroke-width="4"/><text x="124" y="86" fill="white" font-size="53">2</text></g><path d="M90 9v26M77 22h26" stroke="#fff" stroke-width="13" stroke-linecap="round"/></svg>':
    '<svg viewBox="0 0 180 114"><path d="M49 93L37 111Q35 114 32 110L32 91C-15 61 14 15 49 15H130C184 15 181 93 132 93Z" fill="#2571b8"/><path d="M49 85L32 104L32 82C-13 55 13 8 49 8H130C184 8 181 85 132 85Z" fill="white"/><text x="90" y="65" font-size="54"><tspan fill="#6b5af0">A</tspan><tspan fill="#ff617d">B</tspan><tspan fill="#12af8c">C</tspan></text></svg>';
  function route(newMode){
    MathSchool.close(); mode=newMode;
    Mic.stop(true); Mic.last=null; Sound.stop(); Sound.hush();
    for(const r of rigs)r.destroy(); rigs=[]; io.disconnect();
    for(const e of $$('#app .sheet'))e.close();
    for(const q of ['#top','#view','#tabs']) $(q).replaceChildren();
    tab='path';
  }
  function english(){
    route('english'); render(); requestAnimationFrame(()=>focusNow()); if(!D.tips.hi)welcome();
  }
  function maths(){route('math'); MathPractice.ev();}
  function home(){
    route('home');
    const n=ALL.find(x=>x.id===D.half?.id&&halfOf(x))||currentNode()||ALL.at(-1), m=MathPractice.ozet();
    const card=(kind,title,topic,progress)=>`<button data-subject="${kind}">${icon(kind==='math')}<span><b>${title}</b>
      <small>${esc(topic)}</small></span><strong>${progress?'Devam et':'Başla'}<svg viewBox="0 0 22 22"><path d="M5 11h12 M12 5l6 6-6 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></strong></button>`;
    const el=MathSchool.draw(`<div class="choose">
      <div class="logo" aria-label="PandaLingo">${[...'PandaLingo'].map((c,i)=>'<b style="--i:'+i+'">'+c+'</b>').join('')}</div>
      <div class="mx-panda"></div><h1>Bugün ne öğrenelim?</h1>
      <div class="choices">${card('english','İngilizce',n?.l?.tr||n?.u?.tr||'Okul Hayatı',!!D.half||Object.keys(D.done).length>0)}${card('math','Matematik',m.topic,m.devam)}</div></div>`);
    $('[data-subject=english]',el).onclick=english;
    $('[data-subject=math]',el).onclick=maths;
  }
  function bind(){
    if(mode!=='english')return;
    const btn=h('<button class="mx-switch" data-subject-switch>Ders değiştir</button>');
    btn.onclick=home;$('#top').prepend(btn);
  }
  return {home,english,maths,bind,get mode(){return mode}};
})();

/** Veli araçları, yalnızca ana uygulamanın yetişkin geçidinden sonra görünür. */
const MathParent = (() => {
  const duration = s => Report.time(Math.max(0,s||0));
  const evde = k => { const kod=Object.keys(MathBank.KAZANIM).find(c=>MathBank.KAZANIM[c].some(id=>k.lv.some(l=>l.id===id))); return MathSchool.lookup(kod)?.home; };
  function view(){
    const d=D.math||{}, eski=Object.keys(d.records||{}).length, B=MathBank, biten=k=>k.lv.filter(l=>MathPractice.kayit(l.id).n>0).length;
    const hepsi=Object.keys(B.SEV).length, tamam=B.KONU.reduce((s,k)=>s+biten(k),0), y=MathPractice.yanlislar().length;
    const L=B.KONU.map(k=>({k,b:biten(k),o:MathPractice.oran(k.id)})).filter(x=>x.b||x.o);
    const zayif=L.filter(x=>x.o&&x.o.n>=10&&x.o.p<80).sort((a,b)=>a.o.p-b.o.p)[0];
    return `<h2>Matematik</h2><p>${tamam} / ${hepsi} test bitti.${d.seconds>=30?` Toplam süre ${duration(d.seconds)}.`:''}${y?` Tekrar bekleyen ${y} yanlış soru var.`:''}</p>
      ${zayif?`<article class="mx-summary" data-zayif><b>Birlikte bakın · ${esc(zayif.k.ad)}</b><p>Son ${zayif.o.n} sorunun %${zayif.o.p} kadarı ilk denemede doğru.</p>${evde(zayif.k)?`<p><b>Evde</b> · ${esc(evde(zayif.k))}</p>`:''}<button class="btn" data-school="${zayif.k.id}">Konuya git</button></article>`:''}
      ${L.length?`<div class="mx-summary moran">${L.map(({k,b,o})=>`<div data-oran="${k.id}"><b>${esc(k.ad)}</b><span>${b} / ${k.lv.length} test${o?` · %${o.p}`:''}</span><div class="bar" role="img" aria-label="${o?`İlk denemede yüzde ${o.p} doğru`:'Henüz soru çözülmedi'}"><i style="width:${o?o.p:0}%"></i></div></div>`).join('')}</div>`:'<p>Henüz test çözülmedi. Konular açıldıkça doğru oranları burada görünür.</p>'}
      <div class="mx-week"><label>Okuldaki hafta<select data-week>${Array.from({length:36},(_,i)=>'<option>'+(i+1)+'</option>').join('')}</select></label>
      <div data-plan></div></div>
      ${eski?`<p>Eski matematik bölümünde ${eski} etkinlik tamamlamıştı.</p>`:''}
      <p class="fine">Yüzdeler her konudaki son 50 sorunun ilk denemesini gösterir. Düzeltme turu sayılmaz.</p>`;
  }
  function bind(m){
    const weeks=$('[data-week]',m); if(!weeks) return;
    const update=()=>{ const ids=[...new Set(MathSchool.catalog().filter(x=>x.weeks.includes(+weeks.value)).flatMap(x=>MathBank.KAZANIM[x.code]||[]))];
      $('[data-plan]',m).innerHTML=ids.map(id=>{const k=MathBank.konu(id.split('.')[0]),l=k.lv.find(x=>x.id===id);return `<button class="btn" data-school="${id}">${esc(k.ad)} · ${esc(l.ad)}</button>`}).join('')||'<p>Bu hafta matematikte yeni konu yok.</p>'; };
    weeks.onchange=update; update();
  }
  return {view,bind};
})();
