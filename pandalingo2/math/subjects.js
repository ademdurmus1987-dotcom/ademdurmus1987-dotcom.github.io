/* Seçim ekranı, ortak profil. Ders değişince arka plandaki etkinlikler de kapanır. */
window.Subjects = (()=>{
  let mode='home';
  const icon=(math)=> math ?
    '<svg viewBox="0 0 180 114"><g transform="rotate(-9 65 55)"><rect x="20" y="36" width="70" height="70" rx="17" fill="#3742ad"/><rect x="20" y="28" width="70" height="70" rx="17" fill="#6086ff" stroke="#bbdaff" stroke-width="4"/><text x="55" y="81" fill="white" font-size="57">1</text></g><g transform="rotate(10 118 69)"><rect x="91" y="43" width="66" height="66" rx="16" fill="#9e355c"/><rect x="91" y="36" width="66" height="66" rx="16" fill="#ff617d" stroke="#ffdae1" stroke-width="4"/><text x="124" y="86" fill="white" font-size="53">2</text></g><path d="M90 9v26M77 22h26" stroke="#fff" stroke-width="13" stroke-linecap="round"/></svg>':
    '<svg viewBox="0 0 180 114"><path d="M49 93L37 111Q35 114 32 110L32 91C-15 61 14 15 49 15H130C184 15 181 93 132 93Z" fill="#2571b8"/><path d="M49 85L32 104L32 82C-13 55 13 8 49 8H130C184 8 181 85 132 85Z" fill="white"/><text x="90" y="65" font-size="54"><tspan fill="#6b5af0">A</tspan><tspan fill="#ff617d">B</tspan><tspan fill="#12af8c">C</tspan></text></svg>';
  function route(newMode){
    MathSchool.close(); mode=newMode;
    Mic.stop(true); Mic.last=null; Sound.stop(); Sound.clearEffects?.();
    for(const r of rigs)r.destroy(); rigs=[]; io.disconnect();
    for(const e of $$('#app .sheet'))e.close();
    for(const q of ['#top','#view','#tabs']) $(q).replaceChildren();
    tab='path';
  }
  function english(){
    route('english'); D.tips.hi=1;Store.save();render();requestAnimationFrame(()=>focusNow());
  }
  function maths(){route('math'); MathSchool.map();}
  function home(){
    route('home');
    const n=ALL.find(x=>x.id===D.lastEnglish)||currentNode()||ALL.at(-1),
      m=MathSchool.lookup(D.math?.last)||MathSchool.catalog()[0];
    const card=(kind,title,topic,progress)=>`<button data-subject="${kind}">${icon(kind==='math')}<span><b>${title}</b>
      <small>${esc(topic)}</small></span><strong>${progress?'Devam et':'Başla'}<svg viewBox="0 0 22 22"><path d="M5 11h12 M12 5l6 6-6 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></strong></button>`;
    const el=MathSchool.draw(`<div class="choose">
      <div class="logo" aria-label="PandaLingo">${[...'PandaLingo'].map((c,i)=>'<b style="--i:'+i+'">'+c+'</b>').join('')}</div>
      <div class="mx-panda"></div><h1>Bugün ne öğrenelim?</h1>
      <div class="choices">${card('english','İngilizce',n?.l?.tr||n?.u?.tr||'Okul Hayatı',D.lastEnglish||Object.keys(D.done).length>0)}${card('math','Matematik',m.name,D.math&&(Object.keys(D.math.runs).length||Object.keys(D.math.records).length))}</div></div>`);
    $('[data-subject=english]',el).onclick=english;
    $('[data-subject=math]',el).onclick=maths;
  }
  function bind(){
    if(mode!=='english')return;
    const btn=h('<button class="mx-switch" data-subject-switch>Ders değiştir</button>');
    btn.onclick=home;$('#top').prepend(btn);
    const last=$('.node[data-id="'+(ALL.find(n=>n.id===D.lastEnglish)?.id||'')+'"]');
    if(last && D.englishRuns?.[D.lastEnglish]){
      $$('.node.now').forEach(n=>n.classList.remove('now'));last.classList.add('now');
    }
  }
  return {home,english,maths,bind,get mode(){return mode}};
})();
