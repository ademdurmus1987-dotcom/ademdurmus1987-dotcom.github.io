/* PandaLingo Matematik. Harita ve ders, açık olan tek etkinliği yönetir.
   Adımlar veri ve çizim sağlar. Burada yanıt, zaman ve puan kaydı tutulur. */
const MathSchool = (() => {
  const camp = 'MAT.2.3.1', picnic = 'MAT.2.2.4';
  const catalog=()=>window.MathWorlds;
  const lessons = (code,seed=0) => code===camp ? window.MathCamp(seed) : code===picnic ? window.MathPicnic(seed) :
    code.startsWith('MAT.2.1.') ? window.MathNumbers(code,seed) : code.startsWith('MAT.2.2.') ? window.MathOps(code,seed) : window.MathGeo(code,seed);
  const data = () => D.math ||= {version:1, records:{}, runs:{}, seconds:0, last:camp};
  const lookup = code => catalog().find(x=>x.code===code);
  const host = () => $('#mx') || $('#app').appendChild(h('<section id="mx" aria-label="Matematik"></section>'));
  let clean=[], started=null, turn=0, rig;
  const onCleanup = f => clean.push(f);
  function after(fn,ms){const id=setTimeout(fn,ms);onCleanup(()=>clearTimeout(id));}
  function account() {
    if(started===null) return;
    const s=Math.min(1800, Math.max(0,(Store.clock()-started)/1000));
    started=Store.clock(); data().seconds+=s; const d=Store.today(); d.mathSecs=(d.mathSecs||0)+s; D.secs+=s; d.secs=(d.secs||0)+s;
  }
  function close(){
    turn++; account(); started=null;  Store.save();
    for(const f of clean.splice(0)) f();
    Sound.stop(); Mic.stop(true); rig?.destroy(); rig=null;
    $('#mx')?.remove(); document.body.classList.remove('mx-playing');
  }
  for(const ev of ['pagehide','visibilitychange']) (ev==='visibilitychange'?document:window).addEventListener(ev,()=>{
    if(started!==null){account();Store.save();}
  });
  function draw(html){
    close(); document.body.classList.add('mx-playing'); const el=host(); el.innerHTML=html;
    const panda=$('.mx-panda',el); if(panda){rig=new Rig(panda,'panda',D.wear);if($('.choose,.mx-world',el))rig.play('wave',2);}
    return el;
  }
  function speak(text,fallback){
    if(!D.set.narrate && D.set.narrate!==undefined) return;
    const number={'2':'iki','3':'üç','5':'beş','10':'on','12':'on iki','15':'on beş','16':'on altı','20':'yirmi'};
    const line=number[text]||(window.MathClips?.[text]?text:fallback);
    if(!line) return;
    return Sound.say('panda','tr',line,{rig});
  }
  // Haritadaki öneri ile matematik kartının gösterdiği başlık aynı kalır.
  function focus(d=D.math){
    const all=catalog(), last=lookup(d?.last), rec=d?.records||{};
    return (last && d.runs[last.code] && last) ||
      all.find(m=>rec[m.code]?.due<=Store.day()) || all.find(m=>!rec[m.code]) || last || all[0];
  }
  function map(){window.MathMap();}
  // Yeni örneği iki görev sonra araya al, sonra kapanışa bir yeni örnek ekle.
  // Kuyruk yalnızca kalıcı adım kimliği ve sayısal tohum içerir.
  // Kolay tahmin edilen kısa seçimlerde aynı beceriyi ikinci bir örnekle yokla.
  // İki örnek tek puan taşır. Yardım ve yanlışlar arada sıfırlanmaz.
  function paired(code,s){
    if(s.assessed===false)return false;
    if(code===camp||code===picnic||code.endsWith('.3.6'))return false;
    if(s.id.startsWith('ayna-')||s.id==='mozaik')return false;
    if(s.id.startsWith('op'))return !!s.choices;
    return !!s.choices||s.actual!=null||s.id==='kamp-evim'||/^n(2-(pack|other)|7-|10-(short|long))/.test(s.id);
  }
  function sequence(code,r){
    const steps=lessons(code,r.seed);
    if(r.rev===2){
      const shapes=code.endsWith('.3.2')||code.endsWith('.3.3');
      const next=lessons(code,r.seed+1);
      const parts=shapes?lessons(code,(Math.floor(r.seed/4)%2?0:4)+(r.seed+2)%4):null;
      for(const [i,s] of steps.entries()){
        if(paired(code,s))s.follow=parts&&s.id!=='kamp-evim'?parts[i]:next[i];
      }
    }
    for(const q of r.extra||[]){
      const s=lessons(code,q.seed).find(t=>t.id===q.id);
      if(s)steps.splice(q.at,0,{...s,id:q.key,assessed:false,replay:true,title:q.title});
    } return steps;
  }
  function schedule(code,r,s,steps){
    if(r.step.practice||s.replay||r.extra?.length||s.assessed===false)return;
    const fresh=lessons(code,r.seed+1).filter(t=>t.assessed!==false&&t.id!==s.id);
    const probe=fresh.find(t=>t.rep===s.rep)||fresh.find(t=>t.transfer);
    const last=fresh.find(t=>t.transfer&&t.id!==probe?.id)||fresh.find(t=>t.id!==probe?.id);
    if(!probe||!last)return;
    r.extra=[{at:Math.min(r.step.i+3,steps.length),seed:r.seed+1,id:probe.id,key:probe.id+'-retry',title:'Bir daha deneyelim'},
      {at:steps.length+1,seed:r.seed+1,id:last.id,key:last.id+'-final',title:'Son bir keşif'}];
    steps.splice(0,steps.length,...sequence(code,r));
  }
  const blank = i => ({i, attempts:0, helped:false, state:{}, value:null, correct:false});
  function validRun(code,r){
    if(!lookup(code)||!Number.isSafeInteger(r?.seed)||r.seed<0||!Array.isArray(r.answers)||
       !Number.isInteger(r.step?.i)||r.step.i<0||!r.step.state||typeof r.step.state!=='object')return false;
    const base=lessons(code,r.seed);
    if(r.extra && (!Array.isArray(r.extra)||r.extra.length!==2||r.extra.some((x,i)=>
        !x||x.seed!==r.seed+1||!base.some(a=>a.id===x.id)||!Number.isInteger(x.at)||x.at<1||x.at>base.length+i||
        x.key!==x.id+(i?'-final':'-retry')))) return false;
    const steps=sequence(code,r);
    if(r.step.i>steps.length || r.step.practice && (!r.hold||r.hold.i!==r.step.i||!base.some(x=>x.id===r.step.alt)))return false;
    // Eski oturumun çözülmüş kısmı kendi sürümüne aittir. Kimlik ve sıra korunur.
    if(r.step.id&&!r.step.practice&&r.step.id!==steps[r.step.i]?.id)return false;
    const previous=steps.slice(0,r.step.i+Number(!!r.step.correct&&!r.step.practice));
    if(r.rev==null)return previous.every(s=>r.answers.some(x=>x?.id===s.id&&x.answer!=null&&typeof x.rep==='string'));
    if(r.rev!==2||r.legacy!=null&&(!Number.isInteger(r.legacy)||r.legacy<0||r.legacy>r.step.i))return false;
    // Yalnızca tamamlanmış bir soru dizisi kapanış ekranına gidebilir.
    const now=steps[r.step.i];
    if(r.step.first!=null&&(!now?.follow||!now.check(r.step.first).ok))return false;
    if(r.step.correct&&!r.step.practice&&!(r.step.first!=null?now?.follow:now)?.check(r.step.value).ok)return false;
    return previous.every((s,i)=>r.answers.some(x=>x?.id===s.id&&(
      (i<r.legacy&&x.answer!=null)||(s.follow?s.check(x.first).ok&&s.follow.check(x.answer).ok:s.check(x.answer).ok))));
  }
  function restore(code,r){
    if(r.rev!=null)return;
    const step=r.step.practice?r.hold:r.step;
    r.rev=2;r.legacy=step.i+Number(!!step.correct);
    // Eski şık veya yarım çizimi yeni modele yapıştırma. Yanlış ve yardım geçmişini tut.
    // İçeriği aynı kalan kamp ve piknikte mevcut seçimler de kullanılabilir.
    const preserve=!step.correct&&(code===camp&&r.seed===0||code===picnic&&r.seed===0);
    r.step=preserve?step:{...blank(r.legacy),...(!step.correct?{attempts:step.attempts,helped:step.helped,errors:step.errors,deferred:step.deferred}:{})};
    delete r.hold;
  }
  function start(code,at){
    const d=data(), meta=lookup(code); if(!meta)return map();
    if(!d.records[code] && typeof full==='function' && full()){
      return sheet('<h2>Bugünlük yeter!</h2><p>Eski etkinliklerini tekrar oynayabilirsin.</p>',[
        ['Bir ders daha (büyüğünle)','go',()=>gate(()=>{const t=Store.today();t.free=(t.free||0)+1;Store.save();setTimeout(()=>start(code),250);})],['Kapat','link']]);
    }
    const r=d.runs[code] ||= {rev:2,step:blank(0), answers:[], seed:d.practice?.[code]?.count??d.records[code]?.count??0, combo:0};
    restore(code,r);
    const steps=sequence(code,r); d.last=code;
    if(Number.isInteger(at)&&steps[at])r.step=blank(at);
    let i=r.step.i; if(!r.step.practice && r.step.id && steps[i]?.id!==r.step.id){i=steps.findIndex(x=>x.id===r.step.id);r.step=blank(Math.max(0,i));}
    if(!steps[r.step.i]){
      if(validRun(code,r))return finish(meta,r);
      r.step=blank(0);r.answers=[];r.combo=0;
    }
    play(meta,steps,r);
  }
  function play(meta,steps,r){
    const step=r.step, base=steps[step.i], second=step.first!=null;
    const s=step.practice?lessons(meta.code,r.seed+1).find(x=>x.id===step.alt):second?base.follow:base;
    step.id=s.id;
    const prefix=!step.practice&&base.follow?(second?'2/2 · ':'1/2 · '):'';
    const el=draw(`<div class="mx-frame">
      <header class="mx-top"><button aria-label="Dersten çık" class="mx-icon" data-exit>${ICON.x}</button>
        <div class="mx-meter"><div><b>${esc(meta.name)}</b><span>${step.i+1} / ${steps.length}</span></div>
        <div class="mx-track" role="progressbar" aria-label="Ders" aria-valuenow="${step.i+1}" aria-valuemin="0" aria-valuemax="${steps.length}"><i style="width:${(step.i+1)*100/steps.length}%"></i></div></div>
        <button class="mx-icon" aria-label="Soruyu göster" data-repeat><b aria-hidden="true">?</b></button></header>
      <div class="mx-play"><aside><div class="mx-panda"></div><div class="mx-talk"><b>${prefix}${esc(s.title)}</b><h2>${esc(s.prompt)}</h2></div></aside>
      <div class="mx-zone"></div></div>
      <footer class="mx-foot"><div class="mx-feedback" role="status" hidden></div><div class="mx-actions">
      <button data-help>İpucu</button><button class="btn go" data-check disabled>Kontrol et</button></div></footer></div>`);
    started=Store.clock();
    const my=turn, live=()=>my===turn, zone=$('.mx-zone',el), btn=$('[data-check]',el), help=$('[data-help]',el), panel=$('.mx-feedback',el);
    const save=()=>{if(live()){account();Store.save();}};
    let last=0, response;
    const message=(txt,type)=>{
      panel.hidden=false;panel.className='mx-feedback '+type;
      panel.innerHTML=(type==='won'?ICON.ok:ICON.target)+'<span>'+esc(txt)+'</span>';
    };
    const select=value=>{
      if(!live()||step.correct)return;
      step.value=value;btn.disabled=value===null||value===undefined||value==='';
      if(!panel.hidden && (step.attempts||step.summary) && !btn.disabled) {panel.hidden=true;}
      save();
    };
    const tick=()=>{if(live()&&performance.now()-last>80){last=performance.now();sfx('tick');Haptic('tick');}};
    const api={assist(){if(live()&&!step.correct){step.helped=true;save();}},root:zone,state:step.state,save,select,get value(){return step.value},get attempts(){return step.attempts},
      say:text=>live()&&speak(text),tick,after:(fn,ms)=>after(()=>live()&&fn(),ms),onCleanup};

    btn.disabled=step.value==null||step.value==='';
    response=s.mount(api)||{};
    if(!calm.matches)zone.animate([{opacity:.3,translate:'30px 0'},{opacity:1,translate:'0 0'}],{duration:240,easing:out});
    zone.addEventListener('pointerdown',e=>{if(rig)rig.look((e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.5)*2);});
    function showHelp(n){
      if(step.correct)return;
      step.helped=true;step.level=n;
      response.help?.(n); const msg=(n>1?s.demo:s.hint)||s.hint||s.prompt; message(msg,'help');
      speak(msg,'Olsun, birlikte öğreniyoruz!'); save();
    }
    function menu(){
      Sound.stop();
      if(step.practice){showHelp(2);return;}
      sheet('<h2>Panda ile deneyelim</h2><p>'+esc(s.title)+'</p>',[
        ['Göster','go',()=>showHelp(1)],['Birlikte yapalım','sun',()=>showHelp(2)],
        ['Bana benzerini sor','link',()=>{
          if(!step.practice){
            r.hold=step;r.hold.helped=true;
            const alternatives=lessons(meta.code,r.seed+1),other=alternatives.find(t=>t.id!==s.id&&t.rep===s.rep)||alternatives.find(t=>t.id!==s.id&&t.assessed===false)||alternatives[0];
            r.step={...blank(step.i),practice:true,alt:other.id,helped:true};save();start(meta.code);
          }
        }],['Sonra dene','link',()=>leave(true)],['Geri dön','link']]);
    }
    function leave(defer){
      if(step.practice&&r.hold){r.step=r.hold;delete r.hold;save();return play(meta,steps,r);}
      if(defer){step.deferred=true;save();} map();
    }
    help.onclick=menu;
    $('[data-exit]',el).onclick=()=>{Sound.stop();sheet('<h2>Ara verelim mi?</h2><p>Buradan devam edebilirsin.</p>',[
      ['Devam et','go'],['Haritaya dön','sun',()=>leave(false)],...(window.Subjects?[['Ders değiştir','link',()=>Subjects.home()]]:[])])};
    $('[data-repeat]',el).onclick=()=>sheet('<h2>'+esc(s.title)+'</h2><p>'+esc(s.prompt)+'</p>',[['Geri dön','go']]);
    const updateBar=()=>$('.mx-track',el).classList.toggle('hot',r.combo>=3);
    updateBar();
    function done(){
      zone.inert=true;help.hidden=true; btn.disabled=false;btn.textContent='Devam et';
      message(step.message||s.success||'Birlikte başardık!','won');updateBar();
    }
    function check(){
      if(!live()||btn.disabled||performance.now()<blocked)return;
      blocked=performance.now()+270;
      if(step.correct){
        if(step.practice){r.step=r.hold;delete r.hold;save();return play(meta,steps,r);}
        r.step=blank(step.i+1); save();
        return r.step.i<steps.length?play(meta,steps,r):finish(meta,r);
      }
      Sound.stop();
      const result=s.check(step.value);
      if(!result.ok){
        step.attempts++;step.helped=true;if(s.id!=='pik-ilk')schedule(meta.code,r,s,steps);r.combo=0;updateBar();rig.play('think',1.35); sfx('wrong',1,.55);Haptic('bad');
        const msg=step.attempts>=3?'İstersen mola ver ya da benzer bir soruyu birlikte çözelim.':(step.attempts>1?s.demo:result.hint)||s.hint||'Bir daha deneyelim mi?';
        step.message=msg; step.errors ||= [];
        step.errors.push({value:step.value, hint:result.hint||s.hint});
        if(step.errors.length>3)step.errors.shift();
        response.wrong?.(step.value,step.attempts);
        if(step.attempts>1) {response.help?.(2);step.helped=true;}
        message(msg,'help'); speak(msg,step.attempts>1?'Olsun, birlikte öğreniyoruz!':'Neredeyse oldu!');
        if(step.attempts>=3)help.textContent='Mola';
      } else {
        step.correct=true;step.message=result.success||s.success;
        const estimate=distance(s,step.value);
        if(estimate){
          step.message='Tahminin '+estimate.guess+', sonuç '+estimate.actual+'. '+(estimate.delta===0?'Tam isabet!':estimate.delta+' fark var. '+(estimate.near?'Yaklaştın!':'Bir daha birlikte bakalım.'));
        }
        if(s.follow&&!step.practice){
          r.step={...blank(step.i),first:step.value,firstEstimate:estimate,attempts:step.attempts,errors:step.errors,helped:step.helped,deferred:step.deferred};
          if(estimate)r.step.summary=step.message;
          save();return play(meta,steps,r);
        }
        const estimates=[step.firstEstimate,estimate].filter(Boolean);
        const independent=!step.practice&&!step.attempts&&!step.helped&&!step.deferred&&estimates.every(e=>e.near);
        r.answers.push({id:s.id,first:step.first,estimates,rep:s.rep,transfer:!!s.transfer,test:!step.practice&&s.assessed!==false,independent,attempts:step.attempts,help:step.helped,deferred:!!step.deferred,errors:step.errors||[],answer:step.value,detail:step.message});
        r.combo=independent?r.combo+1:0;response.correct?.(step.value);
        done();rig.play('thumbs',1.35);sfx('correct',1,.68);Haptic('ok');
        if(!calm.matches)FX.burst(...center($('.mx-track',el)),10,{v:100,s:4});
        speak(step.message,step.attempts?'Birlikte başardık!':r.combo===3?'Çok iyi!':null);
      }
      save();
    }
    let blocked=0;btn.onclick=check;
    if(step.correct){response.correct?.(step.value);done();}
    else if(step.deferred && !step.message){showHelp(1);}
    else if(step.message){message(step.message,'help');if(step.attempts>=3)help.textContent='Mola';}
    else if(step.level)showHelp(step.level);
    else if(step.summary)message(step.summary,'won');
    else speak(s.prompt,step.i===0?'Şimdi sıra sende.':null);
    save();
  }
  function distance(s,v){
    const actual=s.actual??(s.estimate?s.answer:null);
    if(actual==null)return null;
    const guess=Array.isArray(v)?v[0]:v.guess;
    return {guess,actual,delta:Math.abs(actual-guess),near:guess*2>=actual&&guess<=actual*2};
  }
  function completed(good,total){return total>=5&&good*5>=total*3;}
  const rule=Object.freeze({min:5,correct:4,reps:2});
  function finish(meta,r){
    const d=data();
    if(!validRun(meta.code,r)){
      r.step=blank(0);r.answers=[];r.combo=0;delete r.extra;delete r.hold;delete r.legacy;
      Store.save();map();toast('Kayıt tamamlanmadı. Etkinliği yeniden deneyelim.');return;
    }
    const old=d.records[meta.code], a=r.answers.filter(x=>x.test);
    const good=a.filter(x=>x.independent&&!x.attempts&&!x.help&&!x.deferred&&(x.estimates||[]).every(e=>e.near));
    if(!completed(good.length,a.length)){
      (d.practice||={})[meta.code]={count:r.seed+1,answers:r.answers};
      delete d.runs[meta.code];Store.save();
      const el=draw(`<div class="mx-end"><div class="mx-panda"></div><h1>Birlikte çalışalım</h1>
        <p>${esc(meta.name)} için yeni örnekler seni bekliyor.</p>
        <button class="btn go" data-retry>Yeniden dene</button><button class="btn" data-map>Haritaya dön</button></div>`);
      $('[data-retry]',el).onclick=()=>start(meta.code);$('[data-map]',el).onclick=map;return;
    }
    if(d.practice)delete d.practice[meta.code];
    const meets=good.length>=rule.correct && a.length>=rule.min && good.length/a.length>=rule.correct/rule.min && new Set(good.map(x=>x.rep)).size>=rule.reps && good.some(x=>x.transfer);
    const day=Store.day(), learned=old?.learned||!!(meets&&old?.passed&&old.passed<day&&r.seed>0);
    const plan=(!meets||!old?.plan)?[1,3,7].map(n=>Store.day(n)):old.plan.filter(t=>t>day);
    const rec=d.records[meta.code]={count:r.seed+1, day, independent:good.length,total:a.length, learned, passed:old?.passed||(meets?day:null),plan,due:plan[0]||Store.day(14),answers:r.answers};
    if(!old){D.bamboo+=15; const t=Store.today(); t.mathN=(t.mathN||0)+1;}
    delete d.runs[meta.code];Store.save();
    const transfer=a.filter(x=>x.transfer).at(-1)||good.at(-1)||a.at(-1);
    const visual=meta.code===camp?'<div class="mx-example">'+MathCampProof(transfer?.answer)+'</div>':
      meta.code===picnic&&Array.isArray(transfer?.answer)&&transfer.id==='pik-donus'?'<b class="mx-sum">'+transfer.answer[0]+' × '+transfer.answer[1]+' = '+transfer.answer[2]+'</b>':'';
    const el=draw(`<div class="mx-end"><div class="mx-panda"></div><h1>Bugün neler yaptım?</h1>
      <h2>${esc(meta.name)}</h2>${visual}<p>${esc(transfer?.detail||'Birlikte çalıştık.')}</p>
      <div class="mx-reward">${old?'Tekrar tamamlandı':ICON.bamboo+' +15 bambu'}</div>
      <p><b>Evde dene</b><br>${esc(meta.home)}</p><button class="btn go" data-map>Haritaya dön</button></div>`);
    el.querySelectorAll('.mx-example canvas').forEach(c=>MathCampPaint(c));
    rig.play('cheer',2);sfx('fanfare',1,.5);Haptic('win');speak('','Ders bitti! Seninle gurur duyuyorum!');
    $('[data-map]',el).onclick=map;
  }
  return {start,close,draw,map,data,lookup,lessons,catalog,speak,focus,validRun,sequence,completed,distance};
})();
