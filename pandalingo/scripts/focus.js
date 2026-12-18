'use strict';
// Keep the skill-specific queue separate from the whole-word review schedule.
const Focus = {
  skills:['listen','speak','spell'],
  plan(day=studyDay()){
    const history=Learning.read(), schedule=ReviewPlan.load(), candidates=[];
    for(const [key,{w}] of Object.entries(WORD_INDEX)){
      for(const skill of this.skills){
        if(skill==='speak' && (!Access.p.mic || Mic.blocked || !Mic.usable()))continue;
        if(skill==='listen' && !Access.p.voice)continue;
        const row=history[key]?.[skill];
        if(!row || row.last==='skip' || row.focusDay===day)continue;
        const weak=row.last==='miss'||row.last==='recovered';
        const due=schedule[key]?.due;
        if(!weak && (!(due<=day)||row.scoredDay===day))continue;
        if(weak && due>day && schedule[key]?.weak)continue;
        const errors=(row.miss||0)/Math.max(1,(row.first||0)+(row.miss||0));
        candidates.push({w,key,skill,priority:(row.last==='miss'?4:weak?2:0)+errors,at:row.at||0});
      }
    }
    candidates.sort((a,b)=>b.priority-a.priority||a.at-b.at);
    const used=new Set(),tasks=[];
    for(const item of candidates){
      if(used.has(item.w.text))continue;
      used.add(item.w.text);tasks.push(item);
      if(tasks.length===5)break;
    }
    if(!tasks.length)return null;
    return {id:'focus',focus:true,review:true,practice:true,sil:false,tasks,words:tasks.map(t=>t.w)};
  },
  stages(m){
    return this.skills.flatMap((skill,i)=>{
      const words=m.tasks.filter(t=>t.skill===skill).map(t=>t.w);
      const stage=STAGES[i+1];
      return words.length?[{...stage,fn:t=>stage.fn(t,words)}]:[];
    });
  },
  finish(m){
    const all=Learning.read(), day=studyDay();
    let first=0,measured=0;
    for(const {key,skill} of m.tasks){
      const outcome=ReviewPlan.attempts.get(key)?.[skill];
      if(!outcome)continue;
      measured++;
      if(outcome==='first')first++;
      if(all[key]?.[skill]) all[key][skill].focusDay=day;
    }
    if(!Learning.temporary)try{localStorage.setItem(Learning.key,JSON.stringify(all));}catch{Learning.temporary=true;}
    return measured?'İlk denemede doğru '+first+' / '+measured+(measured<m.tasks.length?' · Atlanan '+(m.tasks.length-measured):''):'Bu turda ölçüm yapılmadı.';
  },
  open(){
    const plan=this.plan(),full=reviewMission();
    const history=Learning.read();
    const sentences=sentenceSets.flat().filter(([, ,line])=>{
      const row=history['sentence/'+line]?.build;
      return row?.last==='recovered' && row.focusDay!==studyDay();
    }).sort((a,b)=>history['sentence/'+a[2]].build.at-history['sentence/'+b[2]].build.at).slice(0,3);
    TTS.stop();
    const d=document.createElement('dialog');
    d.id='focusPicker';d.lang='tr';d.setAttribute('aria-labelledby','focusTitle');
    d.innerHTML='<header><h2 id="focusTitle">Akıllı Tekrar</h2><button>Kapat</button></header><p role="status"></p><div class="focusChoices"></div>';
    document.body.append(d);
    const close=()=>{d.close();d.remove();};
    d.oncancel=e=>{e.preventDefault();close();};
    d.querySelector('button').onclick=close;
    const add=(label,details,action)=>{
      const b=document.createElement('button'),title=document.createElement('strong'),sub=document.createElement('span');
      title.textContent=label;sub.textContent=details;b.append(title,sub);
      b.onclick=()=>{close();Sfx.playTap();action();};
      d.querySelector('.focusChoices').append(b);
    };
    d.querySelector('p').textContent=plan||sentences.length?'Zorlandığın yerleri birlikte çalışalım.':full?'Bugünkü tekrarın hazır.':'Şimdilik tekrarın yok. Bir ders seçelim!';
    if(plan){
      const summary=this.skills.map((skill,i)=>{
        const n=plan.tasks.filter(t=>t.skill===skill).length;
        return n?n+' '+['dinleme','söyleme','harf'][i]:'';
      }).filter(Boolean).join(' · ');
      add('Sana özel',summary,()=>runMission(plan));
    }
    if(sentences.length)add('Cümleleri hatırla',sentences.length+' cümle',()=>openSentences(null,sentences));
    if(full)add('Tam tekrar',full.words.length+' ifade · Tüm aşamalar',()=>runMission(full));
    if(!d.querySelector('.focusChoices button')){
      const {ti,mi,m}=nextLesson(Store.get());
      add('Derse devam et',m.titleTr,()=>startLevel(ti,mi));
    }
    d.showModal();
  }
};
