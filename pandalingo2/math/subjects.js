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
      m=MathSchool.focus();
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

/** Veli araçları, yalnızca ana uygulamanın yetişkin geçidinden sonra görünür. */
const MathParent = (() => {
  const duration = s => Report.time(Math.max(0,s||0));
  function summary(){
    const a=D.secs||0,b=D.math?.seconds||0;
    return `<div class="mx-times"><b>Toplam · ${duration(a)}</b><span>İngilizce · ${duration(a-b)}</span><span>Matematik · ${duration(b)}</span></div>`;
  }
  function view(){
    const d=D.math||{}, active=d.runs||{}, rec=d.records||{}, all=MathSchool.catalog();
    const practice=d.practice||{}, name={tally:'Çetele',freq:'Sıklık tablosu',chart:'Şekil grafiği'};
    const weeks=Array.from({length:36},(_,i)=>i+1);
    return `<h2>Matematik</h2><p>${Object.keys(rec).length} / 25 etkinlik tamamlandı.</p>
      <div class="mx-week"><label>Okuldaki hafta<select data-week>${weeks.map(n=>'<option>'+n+'</option>').join('')}</select></label>
      <div data-plan></div></div>
      ${all.filter(x=>rec[x.code]||active[x.code]||practice[x.code]).map(m=>{
        const r=rec[m.code],run=active[m.code], a=run?.answers||practice[m.code]?.answers||r?.answers||[], mistakes=a.filter(x=>x.attempts),help=a.filter(x=>x.help||x.deferred), first=a.filter(x=>x.test&&x.independent);
        const repeated=run?.step?.attempts>1?run.step:mistakes.filter(x=>x.attempts>1).at(-1), error=repeated?.errors?.[0]?.hint;
        const estimates=a.flatMap(x=>x.estimates||[]);
        const label=run?'Devam ediyor':practice[m.code]?'Birlikte çalışalım':r.learned?'Başka gün de başardı':r.passed?'Pekiştiriyor':'Birlikte çalışalım';
        return `<article class="mx-summary"><b>${m.name} · ${label}</b><p>İlk denemede yardımsız ${first.length} / ${a.filter(x=>x.test).length}. Düzelttiği adım ${mistakes.length}. Destek veya erteleme ${help.length}.</p>
          ${estimates.length?'<p>Yakın tahmin '+estimates.filter(e=>e.near).length+' / '+estimates.length+' · Tahmin → sonuç '+esc(estimates.map(e=>e.guess+' → '+e.actual).join(', '))+'</p>':''}
          ${mistakes.length?'<p>Tekrar bakılacak konu · '+esc(mistakes.map(x=>name[x.rep]||x.rep.replaceAll('-',' ')).filter((x,i,l)=>l.indexOf(x)===i).join(', '))+'</p>':''}
          ${error?'<p>Birden fazla denedi. Birlikte bakın · '+esc(error)+'</p>':''}
          ${run?'<p>Şu anda '+(run.step.i+1)+'. adımda. '+(run.step.deferred?'Daha sonra denemek istedi.':run.step.attempts?'İpucuyla çalışıyor.':'')+'</p>':''}
          <p><b>Evde</b> · ${esc(m.home)}</p>
          <button class="btn" data-school="${m.code}">Etkinliğe git</button></article>`;
      }).join('')}
      <p class="fine">Yardımsız ilk yanıtlar sayılır. Evde yapılan çalışmaların değerlendirilmesi için bir yetişkinin gözlemi gerekir.</p>`;
  }
  function bind(m,close){
    const download=$('[data-offline]',m);
    if(download){
      const report=ok=>{download.textContent=ok?'Çevrimdışı paket hazır':'Çevrimdışı paketi hazırla';download.disabled=ok;};
      download.onclick=async()=>{download.disabled=true;download.textContent='İndiriliyor…';report(await offlinePack());};
      offlinePack('status').then(report);
    }
    const weeks=$('[data-week]',m);
    if(weeks){
      const update=()=>{$('[data-plan]',m).innerHTML=MathSchool.catalog().filter(x=>x.weeks.includes(+weeks.value)).map(x=>'<button class="btn" data-school="'+x.code+'">'+esc(x.name)+'</button>').join('')};
      weeks.onchange=update;update();
      $('[data-plan]',m).parentElement.querySelector('select').value=String(Math.max(1,Math.min(36,MathSchool.lookup(D.math?.last)?.weeks[0]||1)));update();
    }
    m.querySelectorAll('[data-xfer]').forEach(b=>b.onclick=()=>b.dataset.xfer==='out'?backup():restore());
  }
  function backup(){
    const body=JSON.stringify({app:'pandalingo2',version:1,profile:D});
    if(window.NativePanda?.backup){NativePanda.backup(body);return;}
    const url=URL.createObjectURL(new Blob([body],{type:'application/json'})),a=document.createElement('a');
    a.download='PandaLingo-'+Store.day()+'.json';a.href=url;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function restore(){
    const f=document.createElement('input'); f.type='file';f.accept='.json,application/json';
    f.onchange=async()=>{
      const file=f.files?.[0];if(!file)return;
      try {
        if(file.size>6000000)throw Error();
        const o=JSON.parse(await file.text(),(k,v)=>{
          if(['__proto__','prototype','constructor'].includes(k)||typeof v==='string'&&/[<>]/.test(v))throw Error();return v;
        });
        const a=o.profile;
        if(o.app!=='pandalingo2'||o.version!==1||a?.v!==1||!Number.isFinite(a.bamboo)||a.bamboo<0)throw Error();
        const valid=x=>x&&typeof x==='object'&&!Array.isArray(x);
        for(const k of ['set','done','days','w','wear','tips'])if(!valid(a[k]))throw Error();
        if(a.math){
          if(!valid(a.math.runs)||!valid(a.math.records))throw Error();
          if(a.math.practice){
            if(!valid(a.math.practice))throw Error();
            for(const [code,r] of Object.entries(a.math.practice)){
              if(!MathSchool.lookup(code)||!Array.isArray(r.answers)||!Number.isSafeInteger(r.count)||r.count<1)throw Error();
            }
          }
          for(const [code,r] of Object.entries(a.math.runs)){
            if(!MathSchool.validRun(code,r))throw Error();
          }
          for(const [code,r] of Object.entries(a.math.records))if(!MathSchool.lookup(code)||!Array.isArray(r.answers))throw Error();
        }
        for(const [key,r] of Object.entries(a.englishRuns||{}))if(!ALL.some(n=>n.id===key)||!Array.isArray(r.queue)||r.queue.some(s=>typeof Step[s.type]!=='function'))throw Error();
        sheet('<h2>Bu yedeği yükleyelim mi?</h2><p>Bu cihazdaki ilerlemenin yerini seçilen yedek alır.</p>',[['Vazgeç','go'],['Yedeği yükle','sun',()=>{if(Store.replace(a)) location.reload();else toast('Kayıt alanı yetersiz.');}]]);
      }catch(_){toast('Yedek okunamadı. Eski kayıt korundu.');}
    };
    f.click();
  }
  const transfer=()=>'<h3>Çevrimdışı dersler</h3><p class="fine">İngilizce sesler, resimler ve cihazdaki konuşma modeli dahil yaklaşık 59 MB.</p><button class="btn" data-offline>Çevrimdışı paketi hazırla</button><h3>İlerleme yedeği</h3><p class="fine">Yedeği yalnızca güvendiğiniz cihazlarda saklayın.</p><div class="mx-file"><button data-xfer="out">Dışa aktar</button><button data-xfer="in">Geri yükle</button></div>';
  return {summary,view,bind,transfer};
})();

/** Ortak dosyalar yüklendikten sonra ağır ses ve tanıma paketlerini veli hazırlayabilir. */
function offlinePack(type='prepare'){
  if(window.NativePanda)return Promise.resolve(true);
  if(!navigator.serviceWorker)return Promise.resolve(false);
  return new Promise(resolve=>{
    const timer=setTimeout(()=>resolve(false),180000);
    navigator.serviceWorker.ready.then(reg=>{
      const channel=new MessageChannel();
      channel.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data.ok)};
      reg.active.postMessage(type,[channel.port2]);
    }).catch(()=>resolve(false));
  });
}
