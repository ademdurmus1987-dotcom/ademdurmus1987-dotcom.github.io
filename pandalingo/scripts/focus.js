'use strict';
// Keep the skill-specific queue separate from the whole-word review schedule.
const Focus = {
  skills:['listen','speak','spell'],
  // Keep the first encounter at the usual difficulty. Support a retry until
  // a first-try success restores the normal number of choices.
  choiceCount(w,skill,normal){
    const row=Learning.read()[targetKey(w)]?.[skill];
    return row && ['miss','recovered'].includes(row.last)?Math.min(normal,2):normal;
  },
  context(history,day=studyDay()){
    const models=sentenceSets.flat();
    const related=new Map([
      ['Cat',['The cat is on the bed.']],['Bed',['The cat is on the bed.']],
      ['Book',['The book is in the bag.','Open the book.','Close the book.']],
      ['Bag',['The book is in the bag.']],['Fish',['The fish is in the bowl.']],
      ['Mother',['She is my mother.']],['Father',['He is my father.']],
      ['Mom',['She is my mother.']],['Dad',['He is my father.']]
    ]);
    const weakWords=new Set();
    for(const [key,entry] of Object.entries(history)){
      if(WORD_INDEX[key] && this.skills.some(skill=>['miss','recovered'].includes(entry[skill]?.last))){
        weakWords.add(WORD_INDEX[key].w.text);
      }
    }
    const ranked=[];
    for(const model of models){
      const [word,,line]=model;
      const build=history['sentence/'+line]?.build;
      if(build?.focusDay===day || build?.scoredDay===day && build.last==='first')continue;
      const keys=[word,...Array.from(related).filter(([,lines])=>lines.includes(line)).map(([k])=>k)];
      const weak=keys.some(k=>weakWords.has(k));
      const retry=build?.last==='recovered';
      if(retry||weak)ranked.push({model,retry,at:build?.at||0});
    }
    return ranked.sort((a,b)=>Number(b.retry)-Number(a.retry)||a.at-b.at).slice(0,3).map(x=>x.model);
  },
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
        candidates.push({w,key,skill,weak,priority:(row.last==='miss'?4:weak?2:0)+errors,at:row.at||0});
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
    const words=tasks.map(t=>t.w);
    // Add at most two cross-skill questions without duplicating lesson words.
    for(const item of tasks.filter(t=>t.weak)){
      if(tasks.length>=words.length+2)break;
      const skill=item.skill==='spell'?'listen':'spell';
      const prior=history[item.key]?.[skill];
      if((skill==='listen'&&!Access.p.voice)||prior?.focusDay===day)continue;
      tasks.push({key:item.key,w:item.w,skill});
    }
    return {id:'focus',focus:true,review:true,practice:true,sil:false,tasks,words};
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
    const sentences=this.context(history);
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
    if(sentences.length)add('Cümlede kullan',sentences.length+' cümle',()=>openSentences(null,sentences));
    if(full)add('Tam tekrar',full.words.length+' ifade · Tüm aşamalar',()=>runMission(full));
    if(!d.querySelector('.focusChoices button')){
      const {ti,mi,m}=nextLesson(Store.get());
      add('Derse devam et',m.titleTr,()=>startLevel(ti,mi));
    }
    d.showModal();
  }
};
