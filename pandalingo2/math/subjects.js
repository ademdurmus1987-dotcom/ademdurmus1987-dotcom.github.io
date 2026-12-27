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
  function maths(){route('math'); MathSchool.map();}
  function home(){
    route('home');
    const n=ALL.find(x=>x.id===D.half?.id&&halfOf(x))||currentNode()||ALL.at(-1), m=MathSchool.focus();
    const card=(kind,title,topic,progress)=>`<button data-subject="${kind}">${icon(kind==='math')}<span><b>${title}</b>
      <small>${esc(topic)}</small></span><strong>${progress?'Devam et':'Başla'}<svg viewBox="0 0 22 22"><path d="M5 11h12 M12 5l6 6-6 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></strong></button>`;
    const el=MathSchool.draw(`<div class="choose">
      <div class="logo" aria-label="PandaLingo">${[...'PandaLingo'].map((c,i)=>'<b style="--i:'+i+'">'+c+'</b>').join('')}</div>
      <div class="mx-panda"></div><h1>Bugün ne öğrenelim?</h1>
      <div class="choices">${card('english','İngilizce',n?.l?.tr||n?.u?.tr||'Okul Hayatı',!!D.half||Object.keys(D.done).length>0)}${card('math','Matematik',m.topic,D.math&&(Object.keys(D.math.runs).length||Object.keys(D.math.records).length))}</div></div>`);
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
  function view(){
    const d=D.math||{}, active=d.runs||{}, rec=d.records||{}, all=MathSchool.catalog();
    const practice=d.practice||{}, name={tally:'Çetele',freq:'Sıklık tablosu',chart:'Şekil grafiği'};
    const weeks=Array.from({length:36},(_,i)=>i+1);
    return `<h2>Matematik</h2><p>${Object.keys(rec).length} / 25 etkinlik tamamlandı. Toplam süre ${duration(d.seconds)}.</p>
      <div class="mx-week"><label>Okuldaki hafta<select data-week>${weeks.map(n=>'<option>'+n+'</option>').join('')}</select></label>
      <div data-plan></div></div>
      ${all.filter(x=>rec[x.code]||active[x.code]||practice[x.code]).map(m=>{
        const r=rec[m.code],run=active[m.code], a=run?.answers||practice[m.code]?.answers||r?.answers||[], mistakes=a.filter(x=>x.attempts),help=a.filter(x=>x.help||x.deferred), first=a.filter(x=>x.test&&x.independent);
        const repeated=run?.step?.attempts>1?run.step:mistakes.filter(x=>x.attempts>1).at(-1), error=repeated?.errors?.[0]?.hint;
        const estimates=a.flatMap(x=>x.estimates||[]);
        const label=run?'Devam ediyor':practice[m.code]?'Birlikte çalışın':r.learned?'Başka gün de başardı':r.passed?'Kendi başına yaptı':'Tamamladı, pekiştirsin';
        return `<article class="mx-summary"><b>${m.name} · ${label}</b><p>İlk denemede yardımsız ${first.length} / ${a.filter(x=>x.test).length}. Yanlış yaptığı ${mistakes.length}. İpucu aldığı ${help.filter(x=>!x.attempts).length}.</p>
          ${estimates.length?'<p>Yakın tahmin '+estimates.filter(e=>e.near).length+' / '+estimates.length+' · Tahmin → sonuç '+esc(estimates.map(e=>e.guess+' → '+e.actual).join(', '))+'</p>':''}
          ${mistakes.length?'<p>Tekrar bakılacak konu · '+esc(mistakes.map(x=>name[x.rep]||x.rep.replaceAll('-',' ')).filter((x,i,l)=>l.indexOf(x)===i).join(', '))+'</p>':''}
          ${error?'<p>Birden fazla denedi. Birlikte bakın · '+esc(error)+'</p>':''}
          ${run?.step?'<p>Şu anda '+(run.redo?.length&&run.step.i>=run.answers.length?'yanlışlarını düzeltiyor.':(run.step.i+1)+'. adımda.')+(run.step.attempts?' İpucuyla çalışıyor.':'')+'</p>':''}
          <p><b>Evde</b> · ${esc(m.home)}</p>
          <button class="btn" data-school="${m.code}">Etkinliğe git</button></article>`;
      }).join('')}
      <p class="fine">Yardımsız ilk yanıtlar sayılır. Evde yapılan çalışmaların değerlendirilmesi için bir yetişkinin gözlemi gerekir.</p>`;
  }
  function bind(m){
    const weeks=$('[data-week]',m);
    if(weeks){
      const update=()=>{$('[data-plan]',m).innerHTML=MathSchool.catalog().filter(x=>x.weeks.includes(+weeks.value)).map(x=>'<button class="btn" data-school="'+x.code+'">'+esc(x.name)+'</button>').join('')};
      weeks.onchange=update;update();
      $('[data-plan]',m).parentElement.querySelector('select').value=String(Math.max(1,Math.min(36,MathSchool.lookup(D.math?.last)?.weeks[0]||1)));update();
    }
  }
  return {view,bind};
})();
