'use strict';
document.addEventListener('click',event=>{
  if(event.target.closest('#academyBtn'))openAcademy();
});
function openAcademy(){
  if(document.getElementById('academy'))return;
  const ones='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
  const tens='- - twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
  const number=n=>n===100?'one hundred':n<20?ones[n]:tens[Math.floor(n/10)]+(n%10?'-'+ones[n%10]:'');
  const words=(en,tr,colors='')=>en.split(' ').map((name,i)=>({
    name,label:tr.split(' ')[i],color:colors.split(' ')[i]
  }));
  const topics=[
    ['Sayılar',Array.from({length:100},(_,i)=>({name:number(i+1),label:String(i+1)})),[5,10,20,30,40,50,60,70,80,90,100]],
    ['Renkler',words('red blue yellow green orange purple pink brown white black grey turquoise navy lavender beige gold',
      'Kırmızı Mavi Sarı Yeşil Turuncu Mor Pembe Kahverengi Beyaz Siyah Gri Turkuaz Lacivert Lavanta Bej Altın',
      'ef3333 2375ef ffda17 24ac4f ff8200 8c37c9 ff82bd 854829 ffffff 181921 92979e 15d6c9 102265 c5aff8 e9d9b9 d4a019'),[4,8,12,16]],
    ['Günler',words('Monday Tuesday Wednesday Thursday Friday Saturday Sunday',
      'Pazartesi Salı Çarşamba Perşembe Cuma Cumartesi Pazar'),[7]],
    ['Aylar',words('January February March April May June July August September October November December',
      'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'),[3,6,9,12]]
  ];
  const key='pandalingo.academy.1';
  let scores={};
  try{scores=JSON.parse(localStorage.getItem(key))||{};}catch{}
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(scores));}catch{}};
  const d=document.createElement('dialog');
  d.id='academy';d.lang='tr';d.setAttribute('aria-label','Panda Akademi');
  document.body.append(d);
  let seq=0,turn=0,mouth;
  d.classList.toggle('calm',Access.p.motion);
  function pose(name){
    const img=d.querySelector('img');
    if(img)img.src=PANDA_IMAGES[Access.p.motion?'idle':name];
  }
  function stop(){seq++;clearInterval(mouth);TTS.stop();}
  function close(){turn++;stop();document.removeEventListener('visibilitychange',pause);d.close();d.remove();}
  function pause(){if(document.hidden){stop();const img=d.querySelector("img");if(img)img.src=PANDA_IMAGES.idle;}}
  document.addEventListener('visibilitychange',pause);
  d.oncancel=e=>{e.preventDefault();close();};
  function screen(title,back,i=-1){
    turn++;d.dataset.topic=i;
    stop();
    d.innerHTML='<header><button>‹ Geri</button><strong>'+title+'</strong><button>Kapat</button></header><aside><img src="'+PANDA_IMAGES.idle+'" alt="Panda"></aside><section></section>';
    d.querySelector('button').onclick=back;
    d.querySelector('button:last-child').onclick=close;
    d.scrollTop=0;
    return d.querySelector('section');
  }
  function button(parent,html,action){
    const b=document.createElement('button');
    b.innerHTML=html;b.onclick=action;parent.append(b);return b;
  }
  const mastered=w=>scores[w.name]>=2;
  const count=list=>list.filter(mastered).length;
  function home(){
    const area=screen('Panda Akademi',close);
    area.innerHTML='<p>İngilizcesini dinle, birlikte söyle, sonra kendin bul.</p><div class="acGrid"></div>';
    topics.forEach(([title,list,ends],i)=>{
      button(area.lastChild,'<b>'+['🔢','🎨','📅','🗓️'][i]+'</b>'+title+'<small>'+count(list)+' / '+list.length+'</small>',()=>levels(i));
    });
  }
  function levels(i){
    const [title,list,ends]=topics[i],area=screen(title,home,i);
    area.innerHTML='<p>Her kelimeyi iki kez doğru bul, sonraki grubu aç.</p><div class="acGrid"></div>';
    ends.forEach((end,j)=>{
      const start=ends[j-1]||0,group=list.slice(start,end);
      const locked=count(list.slice(0,start))<start;
      const label=i===1?'Grup '+(j+1):group[0].label+' – '+group.at(-1).label;
      const complete=group.every(mastered);
      const card=button(area.lastChild,label+'<small>'+(locked?'🔒':(complete?'⭐ ':'')+count(group)+' / '+group.length)+'</small>',()=>lesson(i,j,group));
      card.disabled=locked;
      card.className=locked?'locked':complete?'earned':'current';
    });
    const known=list.filter(mastered);
    if(known.length>=3)button(area,'Karışık tekrar',()=>quiz(i,shuffle(known).slice(0,10),true));
  }
  function face(w){
    if(w.color)return '<i style="background-color:#'+w.color+'"></i>'+w.label;
    const day=topics[2][1].indexOf(w),month=topics[3][1].indexOf(w);
    if(day>=0||month>=0){
      const season=['❄️','🌸','☀️','🍂'][Math.floor(((month+1)%12)/3)];
      return '<span class="date">'+(day>=0?day+1:season+' '+(month+1))+'</span>'+w.label;
    }
    return '<span class="cube" style="--h:'+([208,150,266,19,335][(+w.label-1)%5])+'">'+w.label+'</span>';
  }
  async function say(w){
    stop();const id=seq;
    const panda=d.querySelector('img');
    if(panda&&!Access.p.motion&&Access.p.voice){
      pose("speak");let open=true;
      mouth=setInterval(()=>{open=!open;pose(open?"speak":"idle");},180);
    }
    const ok=await TTS.say(w.name,{onUnavailable(){
      if(id!==seq||d.querySelector('.acNotice'))return;
      const note=document.createElement('small');
      note.className='acNotice';note.setAttribute('role','status');
      note.textContent=Access.p.voice?'Ses kullanılamıyor. Yazıyla devam edebilirsin.':'Konuşma sesi kapalı.';
      d.querySelector('section').append(note);
    }});
    if(seq!==id)return false;
    clearInterval(mouth);pose("idle");
    return ok;
  }
  function lesson(i,j,group){
    const area=screen(topics[i][0]+' · '+(j+1),()=>levels(i),i);
    area.innerHTML='<div class="acHero"><div></div></div><div class="acTiles"></div><footer></footer>';
    const tiles=area.querySelector('.acTiles'),foot=area.lastChild,seen=new Set();
    const cards=group.map((w,k)=>button(tiles,face(w),()=>select(k)));
    async function select(k){
      const w=group[k];seen.add(k);
      cards.forEach((b,n)=>b.setAttribute('aria-pressed',String(k===n)));
      cards[k].classList.add('heard');
      area.querySelector('.acHero div').innerHTML=face(w)+'<b lang="en">'+w.name+'</b><small>Dinle ve sen de söyle.</small>';
      start.disabled=seen.size<group.length;
      start.textContent=start.disabled?'Dinle · '+seen.size+'/'+group.length:'Kendini dene ›';
      return say(w);
    }
    button(foot,'▶ Sırayla dinle',async()=>{
      for(let k=0;k<group.length;k++){
        if(!await select(k))break;
        const id=seq;await wait(950);if(id!==seq)break;
      }
    });
    const start=button(foot,'',()=>quiz(i,group,false));
    select(0);
  }
  function quiz(i,group,review){
    let queue=shuffle(group.filter(w=>review||!mastered(w)));
    if(!queue.length){queue=shuffle(group);review=true;}
    function ask(){
      const area=screen(topics[i][0],()=>levels(i),i);
      if(!queue.length){
        pose('happy');area.innerHTML='<p>⭐ Harika! Bu turu tamamladın.</p>';
        button(area,'Gruplara dön',()=>levels(i));return;
      }
      const w=queue.shift();
      const reverse=!review&&scores[w.name]===1;
      area.innerHTML='<p>'+(reverse?'İngilizcesini seç.':'Dinle ve karşılığını bul.')+'</p><div class="acPrompt"></div><div class="acTiles"></div><p role="status"></p>';
      const prompt=area.querySelector('.acPrompt'),tiles=area.querySelector('.acTiles'),info=area.lastChild;
      if(reverse)prompt.innerHTML=face(w);
      else{button(prompt,'🔊 '+w.name,()=>say(w));say(w);}
      let missed=false;
      const others=shuffle(group.filter(x=>x!==w)).slice(0,2);
      for(const option of shuffle([w,...others])){
        const b=button(tiles,reverse?option.name:face(option),()=>{
          if(option!==w){
            missed=true;b.disabled=true;
            info.textContent=w.label+' → '+w.name+' · Bir daha dene.';say(w);return;
          }
          for(const card of tiles.children)card.disabled=true;
          b.setAttribute('aria-pressed','true');
          if(!missed&&!review){scores[w.name]=(scores[w.name]||0)+1;save();}
          if(missed||(!review&&!mastered(w)))queue.push(w);
          info.textContent='✓ '+w.label+' → '+w.name;
          const token=turn;
          area.classList.add('success');
          const next=button(area,'Devam ›',ask);
          next.className='acNext';
          say(w).then(()=>{
            if(token!==turn)return;
            pose('happy');
            if(!Access.p.motion)setTimeout(()=>{
              if(token===turn&&!document.hidden)ask();
            },850);
          });
        });
      }
    }
    ask();
  }
  home();d.showModal();
}
