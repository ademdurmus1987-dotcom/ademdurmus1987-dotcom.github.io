/* Piknik Vadisi • MAT.2.2.4. Öğrencinin baktığı meyveler ile model aynı kaynaktan gelir. */
(() => {
  'use strict';
  const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const pack = (count, size, fruit) => Object.freeze({count, size, fruit, total:count * size});
  const number=['Sıfır','Bir','İki','Üç','Dört','Beş'];
  const stamp = (id,x=0,y=0,w=52,tilt=0) =>
    `<use href="#pik-${id}" x="${x}" y="${y}" width="${w}" height="${w}" transform="rotate(${tilt} ${x+w/2} ${y+w/2})"/>`;
  // Nesneler, resim indirmeden ve her meyve için yeni gradyan üretmeden büyüyebilir.
  const art = `<svg class="pik-lib" aria-hidden="true" width="0" height="0"><defs>
    <radialGradient id="pik-r" cx=".3" cy=".26" r=".77"><stop stop-color="#ff9e80"/><stop offset=".35" stop-color="#ff504f"/><stop offset=".72" stop-color="#ed1a48"/><stop offset="1" stop-color="#9f133d"/></radialGradient>
    <radialGradient id="pik-t" cx=".3" cy=".25" r=".74"><stop stop-color="#fff183"/><stop offset=".35" stop-color="#ffca39"/><stop offset=".75" stop-color="#ff9220"/><stop offset="1" stop-color="#d84b0b"/></radialGradient>
    <linearGradient id="pik-l" x2="0" y2="1"><stop stop-color="#b8ea45"/><stop offset=".5" stop-color="#44bc49"/><stop offset="1" stop-color="#0f8051"/></linearGradient>
    <linearGradient id="pik-w" x2=".13" y2="1"><stop stop-color="#f9a038"/><stop offset=".32" stop-color="#ffcb60"/><stop offset=".82" stop-color="#d67c22"/><stop offset="1" stop-color="#ae4c22"/></linearGradient>
    <radialGradient id="pik-p" cx=".36" cy=".2" r=".82"><stop stop-color="#fff"/><stop offset=".68" stop-color="#def8ff"/><stop offset=".75" stop-color="#9addef"/><stop offset=".91" stop-color="#fff"/><stop offset="1" stop-color="#91dce9"/></radialGradient>
    <symbol viewBox="0 0 52 52" id="pik-straw">
      <path d="M6 22Q7 8 26 11Q46 9 46 22C46 33 33 49 26 49S6 35 6 22Z" fill="url(#pik-r)" stroke="#941642" stroke-width="2.3"/>
      <g fill="#fff596" stroke="#c74238" stroke-width=".55">
      ${[[11,24],[20,20],[30,20],[40,23],[16,31],[26,28],[36,31],[21,38],[31,38],[26,44]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.9" ry="2.35"/>`).join('')}</g>
      <path fill="none" stroke="#fff" stroke-opacity=".9" stroke-linecap="round" stroke-width="3" d="M14 21Q14 19 17 18"/>
      <path d="M24 10Q16 3 9 6L15 11Q8 12 6 17Q15 18 21 14L25 21L30 14L43 17L38 11L43 6Q34 5 29 10L30 3L25 2Z" stroke="#28663d" stroke-linejoin="round" stroke-width="1.8" fill="url(#pik-l)"/>
    </symbol>
    <symbol viewBox="0 0 52 52" id="pik-orange">
      <ellipse cx="26" cy="30" rx="22" ry="19" fill="url(#pik-t)" stroke="#b94e0c" stroke-width="2"/>
      <path d="M26 15Q15 1 7 6Q11 18 26 15M26 15Q27 1 42 3Q38 15 26 15" stroke="#216834" stroke-width="2" fill="url(#pik-l)"/>
      <path d="M11 25Q12 21 17 20" fill="none" stroke="white" stroke-opacity=".85" stroke-linecap="round" stroke-width="4"/>
      <path d="M31 40h.1M36 34h.1M39 38h.1M25 42h.1" stroke="#cf5404" stroke-linecap="round" stroke-width="2.5"/>
    </symbol>
    <symbol id="pik-basket" viewBox="0 0 164 148">
      <ellipse cx="82" cy="135" rx="69" ry="9" fill="#844631" opacity=".16"/>
      <path id="pik-handle" d="M20 85C22 -19 142 -19 144 85" stroke="#95401d" fill="none" stroke-width="14"/>
      <path d="M20 85C22 -19 142 -19 144 85" fill="none" stroke="#ffb44e" stroke-width="8"/>
      <path d="M19 86C21 -20 141 -20 143 86" fill="none" stroke="#ffe6a2" stroke-width="3" stroke-dasharray="7 4" stroke-linecap="round"/>
      <ellipse cx="82" cy="86" rx="71" ry="15" fill="#782635"/>
      <path d="M13 85Q21 132 40 135Q82 141 124 135Q142 131 151 85Z" fill="url(#pik-w)" stroke="#913e20" stroke-width="4"/>
      <path d="M21 109Q82 116 143 109M28 123Q82 130 135 123" fill="none" stroke="#ad531f" stroke-width="4"/>
      <path d="M32 101L39 118M54 102L55 111M76 102V113M98 103L97 112M120 103L118 112M134 101L131 111M46 114L48 124M66 113L66 125M88 114V125M109 115L107 124M126 114L123 124" fill="none" stroke="#fff0a7" stroke-width="8" opacity=".54"/>
      <path d="M8 83Q82 92 156 83L153 102Q148 107 140 103L133 106L123 104L113 107L102 105L92 109L82 106L72 109L61 105L51 107L41 104L31 106L23 103Q12 107 10 101Z" fill="#1bc1aa" stroke="#087273" stroke-width="3" stroke-linejoin="round"/>
      <path d="M11 94Q82 103 153 94" stroke="#a8ffff" stroke-width="17" stroke-dasharray="8 11" fill="none" opacity=".55"/>
      <path d="M10 94Q82 103 154 94" stroke="#e5fffb" stroke-width="5" fill="none" opacity=".72"/>
    </symbol>
  </defs></svg>`;

  function basket(model) {
    const positions = [[33,12,-16],[79,12,16],[6,43,-17],[56,45,3],[106,43,19]];
    return `<svg viewBox="0 0 164 148" aria-hidden="true"><use href="#pik-basket" width="164" height="148"/><g class="pik-berries">${repeat(model.size,i => {
      const [x,y,r] = positions[i];
      return stamp('straw',x,y,52,r);
    })}</g></svg>`;
  }
  function plate(n) {
    const cols = n === 4 ? 2 : Math.max(2,Math.ceil(Math.sqrt(n*1.25)));
    const rows = Math.ceil(n / cols);
    const w = Math.min(56,128 / cols,103 / rows);
    return `<svg viewBox="0 0 164 142" aria-hidden="true">
      <ellipse cx="82" cy="82" rx="78" ry="57" fill="#176899" opacity=".18"/>
      <ellipse cx="82" cy="74" rx="77" ry="58" fill="url(#pik-p)" stroke="#1683ae" stroke-width="4"/>
      <ellipse cx="82" cy="72" rx="69" ry="50" fill="none" stroke="#16bbbf" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round"/>
      ${repeat(n,i => {
        const r = Math.floor(i / cols), rowLen = Math.min(cols,n-r*cols);
        return stamp('orange',82 + (i%cols - rowLen/2)*w,68 + (r-rows/2)*w,w,i%2?14:-14);
      })}
    </svg>`;
  }

  const range = n => Array.from({length:n}, (_,i)=>i);
  const fruitSet = (m, n=m.size) => m.fruit === 'çilek' ? basket(m) : plate(n);
  const element = (api, cls, content) => {
    api.root.innerHTML = `<div class="pik">${art}<div class="pik-base ${cls}">${content}</div></div>`;
    return api.root.querySelector('.pik-base');
  };
  const button = (action,label,inside) => `<button type="button" class="pik-btn" data-pik="${action}" aria-label="${label}">${inside}</button>`;
  function groups(m, live=false) {
    return `<div class="pik-groups pik-g${m.count}">${repeat(m.count, i=>{
      const label = (i+1)+'. '+(m.fruit==='çilek'?'sepet':'tabak');
      return `<${live?'button type="button"':'div'} class="pik-group" data-group="${i}" aria-label="${label}">${fruitSet(m)}<b hidden></b></${live?'button':'div'}>`;
    })}</div>`;
  }

  // Görsel işaret her aralıkta bir kez tepki verir. Sürüklemeyi bırakmadan değer kaydedilmez.
  function numberLine(el,m,onChange,api,back=false) {
    const n=m.count, value=i=>back?m.total-i*m.size:m.size*i;
    el.innerHTML=`<div class="pik-rail" tabindex="0" role="slider" aria-label="${back?'Dağıtılan tur sayısı':'Sayı doğrusu'}" aria-valuemin="0" aria-valuemax="${n}">
      <div class="pik-track">
        ${repeat(n,i=>`<span class="pik-arc" style="left:${100*i/n}%;width:${100/n}%"><svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 47Q50 -34 100 47" stroke="currentColor" vector-effect="non-scaling-stroke" stroke-width="3.5" fill="none"/></svg><em>${back?'−':'+'}${m.size}</em></span>`)}
        ${repeat(n+1,i=>`<span class="pik-stop" style="left:${100*i/n}%"><b></b></span>`)}
        <i class="pik-mark"></i>
      </div></div>`;
    const track=el.querySelector('.pik-track'), rail=track.parentNode, mark=track.querySelector('.pik-mark');
    const dots=track.querySelectorAll('.pik-stop'), arcs=track.querySelectorAll('.pik-arc');
    let picked=0, pointer=null, last=0;
    const draw=(k,first=false)=>{
      picked=k;
      rail.setAttribute('aria-valuenow',k);
      rail.setAttribute('aria-valuetext',k+' adım, '+value(k));
      dots.forEach((d,i)=>{
        d.classList.toggle('arrived',i<=k);
        d.classList.toggle('here',i===k);
        d.firstElementChild.textContent=i<=k?value(i):'·';
        if(i<n) arcs[i].classList.toggle('arrived',i<k);
      });
      if (!first && k!==last && !calm.matches) {
        mark.getAnimations().forEach(a=>a.cancel());
        mark.animate([{left:(100*last/n)+'%',bottom:'0%'},{bottom:'80%',offset:.5},{left:(100*k/n)+'%',bottom:'0%'}],{duration:260,easing:'ease-out'});
      }
      mark.style.left=100*k/n+'%'; last=k;
    };
    function move(e) {
      if(pointer!==e.pointerId) return;
      const r=track.getBoundingClientRect(), x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)), t=Math.round(n*x);
      mark.style.left=100*x+'%';
      if(t!==last){api.tick();last=t;}
    }
    rail.onpointerdown=e=>{
      if(pointer!==null||e.button!==0) return;
      pointer=e.pointerId;
      mark.getAnimations().forEach(a=>a.cancel());
      rail.setPointerCapture(pointer);
      move(e);
    };
    rail.onpointermove=move;
    rail.onpointerup=e=>{
      if(pointer!==e.pointerId) return;
      move(e); pointer=null;
      onChange(last);
    };
    rail.onpointercancel=rail.onlostpointercapture=e=>{
      if(e.pointerId!==pointer) return;
      pointer=null; draw(picked,true);
    };
    rail.onkeydown=e=>{
      const k={ArrowLeft:picked-1,ArrowDown:picked-1,ArrowRight:picked+1,ArrowUp:picked+1,Home:0,End:n}[e.key];
      if(k===undefined)return;
      e.preventDefault(); onChange(Math.min(n,Math.max(0,k)));
    };
    return draw;
  }

  function counter(api,scene,m,changes,showSum) {
    const s=api.state, cells=Array.from(scene.querySelectorAll('.pik-group'));
    s.order ||= [];
    const place=scene.querySelector('.pik-line');
    const draw=numberLine(place,m,k=>{
      const order=s.order.slice(0,k);
      for (let i=0;order.length<k;i++)if(!order.includes(i))order.push(i);
      set(order);
    },api);
    function set(order,init=false) {
      s.order=order;
      const n=order.length;
      cells.forEach((cell,i)=>{
        const got=order.includes(i), tag=cell.querySelector('b');
        cell.classList.toggle('counted',got);
        cell.classList.toggle('todo',!got&&n===m.count-1);
        cell.setAttribute('aria-pressed',String(got));
        tag.hidden=!got; tag.textContent=m.size;
      });
      draw(n,init);
      if(showSum)scene.querySelector('.pik-sum').innerHTML=
        repeat(m.count,i=>(i?'<span>+</span>':'')+(i<n?`<b>${m.size}</b>`:'<b class="pik-empty">·</b>'))+`<span>=</span><b>${n?m.size*n:'?'}</b>`;
      if(!init){changes(n);api.save();}
    }
    cells.forEach((cell,i)=>cell.onclick=()=>{
      if(!s.order.includes(i)){
        set([...s.order,i]);api.say(String(s.order.length*m.size));
      }else{
        const tag=cell.querySelector('b');
        if (!calm.matches) tag.animate([{scale:1},{scale:1.25},{scale:1}],{duration:220});
        api.say(String(m.size));
      }
    });
    return set;
  }

  function pad() {
    return `<div class="pik-pad">
      <output aria-label="Yanıt" aria-live="polite"></output>
      ${repeat(5,i=>button(i+1,i+1,i+1))}
      ${button('del','Son rakamı sil','<svg viewBox="0 0 40 32" aria-hidden="true"><path d="M13 4H34Q38 4 38 9V23Q38 28 34 28H13L2 16Z M19 11L29 21M19 21L29 11" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>')}
      ${repeat(5,i=>button((i+6)%10,(i+6)%10,(i+6)%10))}</div>`;
  }
  function keypad(api,el) {
    const s=api.state;
    s.digits ??= api.value==null?'':String(api.value);
    const output=el.querySelector('output');
    function fill(){
      output.textContent=s.digits||'?';
      output.classList.toggle('pik-old',!!s.edit);
    }
    function input(key){
      if(key==='del')s.digits=s.digits.slice(0,-1);
      else s.digits=(s.edit||s.digits.length>=2||s.digits==='0'?'':s.digits)+key;
      s.edit=false;fill();
      api.select(s.digits===''?null:Number(s.digits));
      api.save();
    }
    el.querySelectorAll('.pik-pad button').forEach(b=>b.onclick=()=>input(b.dataset.pik));
    el.onkeydown=e=>{
      if(!/^[0-9]$/.test(e.key)&&e.key!=='Backspace')return;
      e.preventDefault();input(e.key==='Backspace'?'del':e.key);
    };
    fill();
    const retry=()=>{s.edit=true; fill();api.select(null);api.save();};
    retry.show=n=>{output.textContent=n;output.classList.remove('pik-old');output.classList.add('pik-ok');};
    return retry;
  }

  const both=f=>({reveal:f,correct:f}); // iki yanlıştan sonra da doğru cevapta da aynı çözüm görünür
  function totalStep(id,m,title,prompt,transfer) {
    const isBerry=m.fruit==='çilek', item=isBerry?'sepet':'tabak';
    const hint=`Her ${isBerry?'sepette':'tabakta'} ${m.size} ${m.fruit} var. ${m.size} ekleyerek sayalım.`;
    const support=v=>{
      if(v===m.total-m.size && isBerry) return `${number[m.count-1]} sepeti saydık. Bir sepet daha var. Onu da ekleyelim mi?`;
      if(v===m.count+m.size)return isBerry?
        `${number[m.count]}, sepet sayısı. ${number[m.size]}, bir sepetteki çilek sayısı. Her sepete dokun.`:
        `${number[m.count]}, tabak sayısı. Her tabakta ${m.size} meyve var. Tabaklara dokun.`;
      return hint;
    };
    return {
      id,title,prompt,transfer,assessed:true,rep:'nesne',solution:m.total,
      hint,demo:`Sayı doğrusunda birlikte ilerleyelim. ${m.count} kez ${m.size} ekle.`,
      success:`${m.count} tane ${m.size}, ${m.total} eder.`,
      check(v){return {ok:v===m.total,hint:support(v)};},
      mount(api){
        const s=api.state;
        const el=element(api,'pik-numeric',`<div class="pik-scene">${groups(m,true)}<div class="pik-roles" hidden></div><div class="pik-line" hidden></div></div>${pad()}`);
        const line=el.querySelector('.pik-line'), roles=el.querySelector('.pik-roles');
        const set=counter(api,el,m,()=>{},false), reset=keypad(api,el);
        const cells=el.querySelectorAll('.pik-group');
        function explain(v,restore=false){
          s.assist=true;s.mode=v;
          line.hidden=false;
          roles.hidden=v!==m.count+m.size;
          if(!roles.hidden)roles.innerHTML=`<b>${m.count} ${item}</b><span>Her birinde <b>${m.size} ${m.fruit}</b></span>`;
          el.classList.add('pik-aided');
          set(restore?s.order:range(v===m.total-m.size?m.count-1:0),true);
          api.save();
        }
        function preview(i){
          if(s.assist)return;
          cells.forEach((c,j)=>{
            c.classList.toggle('peek',i===j);
            c.querySelector('b').hidden=i!==j;
            c.querySelector('b').textContent=m.size;
          });
          api.say(String(m.size));
        }
        cells.forEach((c,i)=>{
          const on=c.onclick;
          c.onclick=()=>{if(!s.assist)preview(i);else on();};
        });
        if(s.assist) explain(s.mode,true);
        return {
          wrong(v){cells.forEach(c=>c.classList.remove('peek'));reset();explain(v);},
          help(level){
            cells.forEach(c=>c.classList.remove('peek'));
            explain(s.mode??null,true);
            if(level>1&&!s.order.length)set([0]);
          },
          ...both(()=>{s.assist=true;s.mode=null;line.hidden=false;roles.hidden=true;cells.forEach(c=>c.classList.remove('peek'));el.classList.add('pik-aided');set(range(m.count),true);reset.show(m.total);})
        };
      }
    };
  }

  function jumps(m){
    return {
      id:'pik-sicra',title:'Ritmik sayalım',prompt:`Her sepete dokun. ${m.size} adımlık sıçramalar yapalım!`,
      rep:'sayı doğrusu',assessed:false,transfer:false,solution:m.count,
      hint:'Her dokunuşta bir sepeti say. Çizgideki işareti de sürükleyebilirsin.',
      demo:`Bir sepette ${m.size} tane var. Şimdi ${m.size} daha ekle.`,
      success:`${number[m.count]} tane ${m.size} var. Bunu daha kısa yazabiliriz.`,
      check:v=>({ok:v===m.count}),
      mount(api){
        const el=element(api,'pik-jumps',groups(m,true)+'<div class="pik-line"></div><div class="pik-sum"></div>');
        const set=counter(api,el,m,n=>api.select(n===m.count?n:null),true);
        set(api.state.order,true);
        
        const compact=()=>{
          const row=el.querySelector('.pik-sum');
          if(row.querySelector('.pik-short'))return;
          row.innerHTML+=`<span class="pik-short">= <b>${m.count} × ${m.size}</b></span>`;
          row.classList.add('pik-reveal');
          api.state.reveal=true;
        };
        if(api.state.reveal)compact();
        return {help(level){set(range(Math.max(api.state.order.length,Math.min(2,level))));},correct:compact};
      }
    };
  }
  function build(m,id,transfer=false,seed=0){
    const solution=[m.count,m.size,m.total], isBerry=m.fruit==='çilek';
    const choices=[[m.size,m.total,m.count],[m.total,m.count,m.size],[m.size,m.count,m.total],[m.total,m.size,m.count]][seed%4];
    const labels=[isBerry?'Sepet':'Tabak','Her biri','Toplam'];
    return {
      id,title:'Çarpma kartları',prompt:'Kartları sırayla yerleştir. Önce kaç grup var?',
      rep:'sembol',assessed:transfer,transfer,solution,
      hint:`İlk kutu ${isBerry?'sepet':'tabak'} sayısını gösterir. İkinci kutu tek bir grubu anlatır.`,
      demo:`${m.count} grup var. Her grupta ${m.size} ${m.fruit} var. Son kutuya hepsini koy.`,
      success:`${m.count} grup, her birinde ${m.size}. ${m.count} × ${m.size} = ${m.total}.`,
      check:v=>({ok:Array.isArray(v)&&v.length===3&&solution.every((a,i)=>a===v[i]),hint:v?.[0]===m.size&&v?.[1]===m.count&&v?.[2]===m.total?'Sonucun doğru. Bu defa grup sayısını başa yerleştirelim.':undefined}),
      mount(api){
        const s=api.state;
        s.slots ||= [null,null,null];
        const el=element(api,'pik-build',groups(m)+`
          <div class="pik-equation">${repeat(3,i=>`${i?'<span>'+(i===1?'×':'=')+'</span>':''}<div class="pik-role"><small>${labels[i]}</small>${button('slot'+i,labels[i],'?')}</div>`)}</div>
          <div class="pik-pool">${choices.map(v=>button(v,v,v)).join('')}</div>`);
        const slots=Array.from(el.querySelectorAll('.pik-role button')), pool=Array.from(el.querySelectorAll('.pik-pool button'));
        const cards=el.querySelectorAll('.pik-group');
        function paint(){
          slots.forEach((b,i)=>{
            b.textContent=s.slots[i]??'?';
            b.setAttribute('aria-label',labels[i]+(s.slots[i]==null?' boş':' '+s.slots[i]));
            b.classList.toggle('pik-blank',s.slots[i]==null);
            b.classList.toggle('pik-next',i===(s.next??s.slots.indexOf(null)));
          });
          pool.forEach(b=>b.disabled=s.slots.includes(Number(b.dataset.pik)));
          const focus=s.next??s.slots.indexOf(null);
          cards.forEach((c,i)=>{
            c.classList.toggle('counted',(!transfer||!!s.help)&&(focus===1?i===0:focus>=0));
            const tag=c.querySelector('b');
            tag.hidden=transfer&&!s.help||focus===1&&i!==0||focus<0;
            tag.textContent=focus===0?i+1:m.size;
          });
        }
        function change(i,val){
          s.slots[i]=val;s.next=val==null?i:null;
          paint();api.select(s.slots.includes(null)?null:[...s.slots]);api.save();
        }
        slots.forEach((b,i)=>b.onclick=()=>change(i,null));
        pool.forEach(b=>{
          const v=Number(b.dataset.pik);
          b.onclick=()=>{const i=s.next??s.slots.indexOf(null);if(i>=0)change(i,v);};
          let drag=null, ghost=null, suppress=false;
          const target=e=>slots.indexOf(document.elementFromPoint(e.clientX,e.clientY));
          b.onpointerdown=e=>{
            if(e.button!==0||drag)return;
            drag=e; suppress=false;b.setPointerCapture(e.pointerId);
          };
          b.onpointermove=e=>{
            if(!drag||drag.pointerId!==e.pointerId)return;
            if(!ghost&&Math.hypot(e.clientX-drag.clientX,e.clientY-drag.clientY)<7)return;
            if(!ghost){ghost=document.createElement('span');ghost.className='pik-ghost';ghost.textContent=v;el.append(ghost);}
            ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
            const hover=target(e);
            slots.forEach((slot,i)=>{
              if(hover===i&&!slot.classList.contains('pik-hover'))api.tick();
              slot.classList.toggle('pik-hover',i===hover);
            });
          };
          const end=(e,commit)=>{
            if(!drag||e.pointerId!==drag.pointerId)return;
            drag=null;
            if(!ghost)return;
            ghost.remove();ghost=null;suppress=true;
            slots.forEach(slot=>slot.classList.remove('pik-hover'));
            const i=target(e);
            if(commit&&i>=0)change(i,v);
          };
          b.onpointerup=e=>end(e,true);
          b.onpointercancel=b.onlostpointercapture=e=>end(e,false);
          b.addEventListener('click',e=>{if(suppress&&e.detail){e.stopImmediatePropagation();suppress=false;}},true);
        });
        paint();
        function help(){
          s.help=true;
          s.next=solution.findIndex((v,i)=>s.slots[i]!==v);
          if(s.next<0)s.next=null;
          paint();api.save();
        }
        return {wrong:help,help,...both(()=>{s.help=true;s.slots=[...solution];s.next=null;paint();slots.forEach(b=>b.classList.add('pik-ok'));cards.forEach(c=>{c.classList.add('counted');const t=c.querySelector('b');t.hidden=false;t.textContent=m.size;});})};
      }
    };
  }
  function share(m){
    const solution=range(m.count).map(()=>m.size);
    const isEqual=v=>Array.isArray(v)&&v.length===m.count&&solution.every((n,i)=>v[i]===n);
    return {
      id:'pik-pay',title:'Eşit paylaşalım',prompt:`${m.total} mandalinayı ${m.count} tabağa eşit dağıt. Bir tabağa dokun ya da birer dağıt.`,
      solution,rep:'paylaşım',assessed:true,transfer:true,
      hint:'Her turda her tabağa birer tane koy. Dolu tabaklardan geri alabilirsin.',
      demo:'Tabakları yan yana karşılaştır. En az olandan başla.',
      success:`Her tabağa ${m.size} mandalina düşer. ${m.total} ÷ ${m.count} = ${m.size}.`,
      check:v=>({ok:isEqual(v),hint:'Hepsi dağıtıldı. Sayıları karşılaştır. Fazla olan tabaktan geri al.'}),
      mount(api){
        const s=api.state;
        s.parts ||= range(m.count).map(()=>0);
        const el=element(api,'pik-share',`
          <div class="pik-stock"><svg aria-hidden="true" viewBox="0 0 490 54"></svg><b></b></div>
          <div class="pik-dishes">${repeat(m.count,i=>`<div class="pik-dish">${button('add'+i,'',plate(0))}${button('take'+i,'','−1')}</div>`)}</div>
          <div class="pik-actions">${button('round','Herkese birer tane ver','Birer dağıt')}${button('reset','Baştan başla','Baştan')}</div>`);
        const add=Array.from(el.querySelectorAll('[data-pik^="add"]')), take=el.querySelectorAll('[data-pik^="take"]');
        const give=el.querySelector('[data-pik="round"]'),clear=el.querySelector('[data-pik="reset"]');
        function left(){return m.total - s.parts.reduce((a,b)=>a+b,0);}
        function show(init=false){
          const n=left(), placed=[];
          const tray=el.querySelector('.pik-stock svg');
          if(!init&&!calm.matches){
            add.forEach((b,i)=>{
              if(Number(b.querySelector('b').textContent)<s.parts[i]){
                const fruit=tray.querySelectorAll('use')[n+placed.length];
                if(fruit)placed.push([b,fruit.getBoundingClientRect()]);
              }
            });
          }
          const small=Math.min(40,480/n);
          el.querySelector('.pik-stock svg').innerHTML=repeat(n,i=>stamp('orange',245+(i-n/2)*small,6,small,i%2?8:-8));
          const tag=el.querySelector('.pik-stock b');
          tag.textContent='Kalan '+n;
          tag.setAttribute('aria-live','polite');
          give.disabled=n<m.count;
          clear.disabled=n===m.total;
          const max=Math.max(...s.parts),min=Math.min(...s.parts);
          add.forEach((b,i)=>{
            const v=s.parts[i];
            b.disabled=n===0;
            b.innerHTML=plate(v)+`<b>${v}</b>`;
            b.classList.toggle('pik-max',!!s.help&&max>min&&v===max);
            b.classList.toggle('pik-min',!!s.help&&max>min&&v===min);
            b.setAttribute('aria-label',`${i+1}. tabakta ${v} tane var. Bir tane ekle`);
            take[i].disabled=v===0;
            take[i].setAttribute('aria-label',`${i+1}. tabaktan bir tane geri al`);
          });
          // Animasyon mevcut meyveyi taşır, iki kopya oluşturmaz.
          placed.forEach(([b,from])=>{
            const fruit=b.querySelector('use:last-child'),to=fruit.getBoundingClientRect();
            if(!to.width||!fruit.getScreenCTM())return;
            const inv=fruit.getScreenCTM().inverse();
            const dx=from.x+from.width/2-to.x-to.width/2,dy=from.y+from.height/2-to.y-to.height/2;
            const x=dx*inv.a+dy*inv.c,y=dx*inv.b+dy*inv.d;
            fruit.animate([{translate:x+'px '+y+'px'},{translate:'0px 0px'}],{duration:275,easing:'cubic-bezier(.3,.2,.3,1.2)'});
          });
          if(!init){api.select(n?null:[...s.parts]);api.save();}
        }
        add.forEach((b,i)=>{
          b.onclick=()=>{if(left()>0){s.parts[i]++;show();}};
          take[i].onclick=()=>{if(s.parts[i]){s.parts[i]--;show();}};
        });
        clear.onclick=()=>{s.parts.fill(0);show();};
        give.onclick=()=>{if(left()>=m.count){api.assist();s.parts=s.parts.map(n=>n+1);show();}};
        show(true);
        function help(level){s.help=true;if(level>1&&left()===m.total)give.click();else show(true);api.save();}
        return {help,wrong(){help(1);},...both(()=>{s.parts=[...solution];show(true);add.forEach(b=>b.classList.add('pik-ok'));})};
      }
    };
  }
  function subtract(m){
    const rounds=pack(m.size,m.count,m.fruit);
    return {
      id:'pik-azalt',title:'Geri sayalım',prompt:`Her turda ${m.count} mandalina dağıt. Hepsi kaç turda biter?`,
      rep:'çıkarma',assessed:false,transfer:false,solution:rounds.count,
      hint:`Bir turda her tabağa bir mandalina gider. Toplamdan ${m.count} eksilir.`,
      demo:`Bir turda ${m.count} mandalina dağıttık. ${m.total-m.count} kaldı. Bir tur daha deneyelim.`,
      success:`${number[m.size]} turda hepsi dağıldı. ${m.total} bölü ${m.count} eşittir ${m.size}.`,
      check:v=>({ok:v===rounds.count}),
      mount(api){
        const s=api.state;s.round??=0;
        const el=element(api,'pik-sub',`<div class="pik-rows">${repeat(rounds.count,()=>`<div><svg viewBox="0 0 ${rounds.size*40+4} 52" aria-hidden="true">${repeat(rounds.size,i=>stamp('orange',i*40,3,44))}</svg></div>`)}</div>
          <div class="pik-line"></div>
          <div class="pik-actions">${button('prev','Bir tur geri al','Geri')}<b></b>${button('more',m.count+' mandalina dağıt',m.count+' dağıt')}</div>`);
        const add=el.querySelector('[data-pik="more"]'),sub=el.querySelector('[data-pik="prev"]');
        const draw=numberLine(el.querySelector('.pik-line'),rounds,k=>change(k),api,true);
        function change(k,init=false){
          s.round=k;
          draw(k,init);
          el.querySelectorAll('.pik-rows>div').forEach((c,i)=>c.classList.toggle('distributed',i<k));
          const left=m.total-k*m.count;
          el.querySelector('.pik-actions b').textContent=k===rounds.count?`${k} tur`:k?`${left+m.count} − ${m.count} = ${left}`:`${left} kaldı`;
          sub.disabled=!k;add.disabled=k===rounds.count;
          if(!init){api.select(add.disabled?k:null);api.save();}
        }
        add.onclick=()=>{if(s.round<rounds.count)change(s.round+1);};
        sub.onclick=()=>{if(s.round>0)change(s.round-1);};
        change(s.round,true);
        return {help(){if(s.round===0)change(1);}};
      }
    };
  }

  function modelStep(m,seed) {
    const formula=(count,size)=>Array(count).fill(size).join(' + ');
    const solution=formula(m.count,m.size), tally=m.count===m.size ? formula(m.count,m.size+1) : m.count+' + '+m.size;
    const missing=formula(m.count-1,m.size);
    const more=formula(m.count+1,m.size);
    const options=[[tally,solution,missing,more],[solution,missing,more,tally],[missing,more,tally,solution],[more,tally,solution,missing]][seed%4];
    return {
      id:'pik-neden',title:'Nereden anladın?',prompt:'Resme uyan toplama hangisi?',
      rep:'toplama',assessed:true,transfer:true,solution,choices:options,
      hint:'Bir tabakta kaç tane var? Her tabak için aynı sayıyı yaz.',
      demo:'Her tabağa bir sayı koydum. Soldan sağa bu sayıları topla.',
      success:`${m.count} tabak var, ${m.count} tane ${m.size} toplanır.`,
      check:v=>({ok:v===solution,hint:v===tally && m.count===m.size?'Bir tabağı yeniden say. Her tabakta aynı sayıda meyve olmalı.':v===tally?`${number[m.count]}, tabak sayısı. Her tabağın meyvelerini ayrı ayrı toplayalım.`:'Bir tabak daha var. Her tabağa bir sayı düşüyor mu?'}),
      mount(api){
        const s=api.state;
        const el=element(api,'pik-model',groups(m)+`<div class="pik-answers">${options.map((v,i)=>button(i,v,v)).join('')}</div>`);
        const optionsUI=el.querySelectorAll('button');
        const label=()=>{
          optionsUI.forEach((b,i)=>b.setAttribute('aria-pressed',String(s.choice===i)));
          el.querySelectorAll('.pik-group b').forEach((tag,i)=>{tag.hidden=i>=(s.help||0);tag.textContent=m.size;});
        };
        optionsUI.forEach((b,i)=>b.onclick=()=>{
          s.choice=i;label();api.select(options[i]);api.save();
        });
        label();
        function help(level){s.help=level>1?m.count:1;label();api.save();}
        const right=()=>{s.choice=options.indexOf(solution);help(2);optionsUI[s.choice].classList.add('pik-ok');};
        return {wrong(v,n){help(n);},help,reveal:right,correct:right};
      }
    };
  }
  function eachStep(m,id){
    const empty=m.size===0;
    return {
      id,title:empty?'Boş tabaklar':'Birer tane',prompt:empty?'Toplam kaç mandalina var?':'Toplam kaç mandalina var?',
      rep:'nesne',assessed:true,transfer:true,solution:m.total,
      hint:empty?'Tabakları değil, içindeki meyveleri say.':'Her tabak bir meyve ekliyor.',
      demo:empty?'Bir tabakta hiç meyve yok. Öbür tabaklara da bak.':'İlk tabakta bir, ikinci tabakla birlikte iki. Saymaya devam et.',
      success:empty?`Her tabak boş. ${number[m.count]} tane sıfır yine sıfır.`:`${number[m.count]} tane bir, ${m.count} eder.`,
      check:v=>({ok:v===m.total}),
      mount(api){
        const s=api.state;
        const el=element(api,'pik-numeric',`<div class="pik-scene">${groups(m)}</div>${pad()}`);
        const retry=keypad(api,el);
        function show(level){
          s.level=level;
          el.querySelectorAll('.pik-group').forEach((c,i)=>{
            c.classList.toggle('counted',i===0||level>=2);
            const b=c.querySelector('b');
            b.textContent=m.size;b.hidden=level<2&&i>0;
          });api.save();
        }
        if(s.level)show(s.level);
        return {wrong(v,n){retry();show(n);},help:show,...both(()=>{show(2);retry.show(m.total);})};
      }
    };
  }

  // Her tekrarda yeni sayılar ve kart sırası. Açık oturumun modeli değişmez.
  window.MathPicnic=(seed=0)=>{
    const n=Number.isSafeInteger(seed)&&seed>=0?seed:0;
    const pick=values=>values[n%values.length];
    const platePack=pairs=>pack(...pick(pairs),'mandalina');
    const berry=pack(...pick([[4,5],[3,5],[2,5],[4,3]]),'çilek');
    const citrus=platePack([[3,4],[2,3],[4,3],[2,4],[3,3]]);
    return [
      totalStep('pik-ilk',berry,'Piknik sepetleri',`${number[berry.count]} sepette toplam kaç çilek var?`,false),
      jumps(berry),
      build(berry,'pik-kart',false,n),
      totalStep('pik-yeni',citrus,'Şimdi sen',`${number[citrus.count]} tabakta toplam kaç mandalina var?`,true),
      share(citrus),
      subtract(citrus),
      modelStep(platePack([[3,2],[4,2],[3,3],[3,5]]),n),
      eachStep(pack(pick([4,3,2,5]),1,'mandalina'),'pik-bir'),
      eachStep(pack(pick([3,2,4,5]),0,'mandalina'),'pik-sifir'),
      build(platePack([[2,5],[3,4],[2,4],[4,3],[3,5]]),'pik-donus',true,n)
    ];
  };
})();
