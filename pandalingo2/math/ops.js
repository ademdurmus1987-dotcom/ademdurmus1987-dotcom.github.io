/* Piknik Vadisi • İşlem modelleri, seçimler ve somut gösterimler */
(()=>{
  'use strict';
  const nat=x=>Number.isInteger(x)&&x>=0;
  const op=x=>({'-':'−','*':'×','/':'÷'})[x]||x;
  function allowed(a,k,b){
    if(!nat(a)||!nat(b))return false;
    switch(op(k)){
      case '+':return a+b<=100;
      case '−':return a<=100&&a>=b;
      case '×':return a<=10&&b<=5;
      case '÷':return a<=20&&b>=2&&b<=5&&a%b===0;
      default:return false;
    }
  }
  window.MathAllowed=allowed;
  function calc(a,k,b){
    if(!allowed(a,k,b))throw RangeError([a,k,b].join(' '));
    const sign=op(k),answer={'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[sign];
    return {a,b,sign,answer,expr:a+' '+sign+' '+b};
  }
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const rotate=(a,n)=>a.slice(n%a.length).concat(a.slice(0,n%a.length));
  const btn=(id,t,label='')=>`<button type="button" data-op="${id}" ${label?'aria-label="'+label+'"':''}>${t}</button>`;
  function board(api,kind,html){
    api.root.innerHTML=`<div class="op"><div class="op-body op-${kind}">${html}</div></div>`;
    return api.root.querySelector('.op-body');
  }
  const motion=()=>!calm.matches;
  const by=(el,id)=>el.querySelector('[data-op="'+id+'"]');
  const star=`<svg viewBox="0 0 64 64" aria-hidden="true">
    <path d="M28 7Q32 0 36 7L43 19L57 21Q65 22 59 29L49 39L51 54Q52 63 44 58L32 52L19 58Q10 62 13 53L15 39L5 29Q-1 22 7 21L21 19Z" fill="#ffab1f" stroke="#a04b14" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M32 8L41 22L56 25L42 32L32 32L22 40L8 25L24 22Z" fill="#ffdf41"/>
    <path d="M25 23L31 13M14 26L19 25" stroke="#fff9ba" stroke-width="5" stroke-linecap="round"/>
  </svg>`;
  const leaf=`<svg viewBox="0 0 88 80" aria-hidden="true"><ellipse cx="44" cy="70" rx="34" ry="8" fill="#865127" opacity=".2"/>
    <path d="M12 56Q26 42 33 48Q55 35 74 56Q91 74 36 73Q0 74 12 56" fill="#d6833c" stroke="#964621" stroke-width="4"/>
    <path d="M43 59Q35 34 54 19" stroke="#337e41" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M42 36Q15 40 8 11Q38 4 42 36M48 29Q50 5 84 6Q82 33 48 29" fill="#83d642" stroke="#237546" stroke-width="3"/>
    <path d="M41 35L21 19M51 28L72 15" stroke="#278a47" stroke-width="3" stroke-linecap="round"/>
    <path d="M14 13Q26 12 31 17M58 15Q66 10 78 10" stroke="#eaff84" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`;
  const card=(num,text='')=>`<span class="op-card"><b>${num}</b>${text?'<small>'+text+'</small>':''}</span>`;
  const parts=(a,b,c)=>card(a,'Toplanan')+' + '+card(b,'Toplanan')+' = '+card(c,'Toplam');
  const difference=(a,b,c)=>card(a,'Eksilen')+' − '+card(b,'Çıkan')+' = '+card(c,'Fark');
  function choice(opts,seed){
    const {question,answers,solution}=opts,list=rotate(answers,seed);
    return {...opts,check:v=>({ok:v===solution}),mount(api){
      const el=board(api,'choice',`<div class="op-head">${question}</div><div class="op-list">${list.map((v,i)=>btn(i,v)).join('')}</div>`);
      const s=api.state;
      const render=()=>list.forEach((v,i)=>{
        const b=by(el,i);b.setAttribute('aria-pressed',String(s.answer===v));
        b.classList.toggle('op-clue',!!s.clue&&v===solution);
      });
      list.forEach((v,i)=>by(el,i).onclick=()=>{s.answer=v;render();api.select(v);});
      function help(level){s.clue=level>1;el.classList.add('op-look');render();api.save();}
      render();return {wrong(v,n){help(n);},help};
    }};
  }

  // Bağdaki 10 bambu ile serbest birlikler aynı adetleri korur.
  function exchange(remove){
    const q=remove?calc(32,'−',8):calc(28,'+',7), saved=remove?2:8;
    return {
      id:remove?'op1-boz':'op1-elde',title:remove?'Bir onluğu açalım':'Onluk yapalım',
      prompt:remove?'32 bambudan 8 tanesini verelim. İki birlik yetmedi. Önce bir onluk aç.':'28 bambu vardı. 7 daha geldi. 10 çubuğu tek bağ yapalım.',
      hint:remove?'Bir bağda 10 bambu var. İpi çözünce hepsi birlik olur.':'8 birliğin yanına 2 tane daha gelirse tam bir onluk olur.',
      demo:remove?'3 onluk yerine 2 onluk ve 10 birlik kullanalım. 2 birliğimiz daha vardı.':'8 ile 7, 15 eder. 10 tanesini bağla. Kalanlar birlik olacak.',
      success:remove?'Bir onluk açtın. 12 birlikten 8 çıkınca 4 birlik kaldı.':'15 birliğin 10 tanesini bağladın. Şimdi 3 onluk ve 5 birlik var.',
      rep:'bambu',assessed:false,solution:q.answer,
      mount(api){
        const s=api.state;s.phase??=0;
        const el=board(api,'exchange',`<div class="op-expression"></div><div class="op-table">
          <div class="op-tens"><small></small><div></div></div><div class="op-ones"><small></small><div></div></div></div>
          <div class="op-row">${btn('reset','Baştan')}${btn('go','')}</div>`);
        const bar=el.querySelector('.op-expression'),rods=el.querySelector('.op-tens>div'),units=el.querySelector('.op-ones>div');
        const go=by(el,'go'),back=by(el,'reset');
        function update(animate){
          const f=s.phase, end=f===2;
          const t=remove?(f?2:3):(end?3:2);
          const n=remove?(end?4:f?12:saved):(end?5:f?15:saved);
          const old=animate&&motion()?Array.from(units.children).map(e=>e.getBoundingClientRect()):[];
          rods.innerHTML=seq(t,()=>`<div class="op-bundle"><i></i>${seq(10,()=>'<span></span>')}</div>`);
          units.innerHTML=seq(n,i=>`<span class="op-stick ${i>=saved&&f===1?'op-new':''}"></span>`);
          el.querySelector('.op-tens small').textContent=t+' onluk';
          el.querySelector('.op-ones small').textContent=n+' birlik';
          bar.innerHTML=q.expr+' = <b>'+(end?q.answer:'?')+'</b>';
          go.textContent=end?'Tamam':remove?f?'8 tane ver':'1 bağ aç':f?'10 tanesini bağla':'7 tane ekle';
          go.disabled=end;back.disabled=f===0;
          if(animate&&motion()){
            if(remove&&f===1){
              const point=rods.getBoundingClientRect();
              Array.from(units.children).slice(saved).forEach((e,i)=>{
                const r=e.getBoundingClientRect();
                e.animate([{transform:`translate(${point.right-r.left}px,${point.top+point.height/2-r.top}px) scale(.55)`},{transform:'none'}],{duration:420,delay:i*24,fill:'backwards',easing:'ease-out'});
              });
            }else if(!remove&&end){
              const newBar=rods.lastElementChild, dest=newBar.getBoundingClientRect();
              newBar.animate([{opacity:0,scale:.5},{opacity:1,scale:1}],{duration:240,delay:330,fill:'backwards'});
              old.slice(0,10).forEach((b,i)=>fly(b,dest.left+dest.width/2,dest.top+dest.height*(i+.5)/10));
            }else if(end){
              old.slice(4).forEach(b=>fly(b,b.left+b.width,b.bottom+70));
            }else {
              Array.from(units.children).slice(saved).forEach((e,i)=>e.animate([{opacity:.2,transform:'translateY(-30px)'},{opacity:1,transform:'none'}],{duration:260,delay:i*32,fill:'backwards'}));
            }
          }
        }
        function fly(b,x,y){
          const twig=document.createElement('span'),base=el.getBoundingClientRect();
          twig.className='op-stick op-fly';twig.style.cssText=`top:${b.top-base.top}px;left:${b.left-base.left}px;width:${b.width}px;height:${b.height}px`;
          el.append(twig);
          const anim=twig.animate([{transform:'translate(0,0)'},{transform:`translate(${x-b.left}px,${y-b.top}px) scale(.4)`,opacity:0}],{duration:400,easing:'ease-in'});
          anim.onfinish=()=>twig.remove();
        }
        function advance(){if(s.phase>=2)return;s.phase++;update(true);api.select(s.phase===2?q.answer:null);}
        go.onclick=advance;back.onclick=()=>{s.phase=0;update(false);api.select(null);};update(false);
        return {help(level){if(!s.phase&&level>1)advance();else go.classList.add('op-clue');}};
      }
    };
  }

  function theatre(product,seed){
    const q=product?calc(3+seed%2,'×',4-seed%2):calc(7+seed%3,'+',5);
    const {a,b,answer:t}=q;
    return {
      id:product?'op5-model':'op3-model',title:product?'Yıldız sıraları':'Yıldız toplayalım',
      prompt:product?'Yıldızları çevir. Sonra aynı yıldızları eşit gruplara ayır.':'Önce yıldızları ekle. Sonra eklediklerini geri al.',
      assessed:false,rep:'hareket',solution:a,
      hint:product?'Döndürünce yıldızlar kaybolur mu?':'Yeni gelen yıldızlar altta bekliyor.',
      demo:product?`${a} sıra var. Her sırada ${b} yıldız say. Sonra öteki yönden say.`:`${a} yıldızımız var. ${b} tane daha ekleyelim. Aynı ${b} yıldızı geri alalım.`,
      success:product?`${t} yıldızı ${b} eşit gruba ayırdın. Her grupta ${a} yıldız var.`:`Önce ${b} ekledin, sonra ${b} çıkardın. Yine ${a} yıldız var.`,
      mount(api){
        const s=api.state;s.phase??=0;
        const el=board(api,'stars',`<div class="op-expression"></div><div class="op-sky">${seq(t,()=>'<i>'+star+'</i>')}</div>
          <div class="op-row">${btn('over','Baştan')}${btn('play','')}</div>`);
        const next=by(el,'play'),prev=by(el,'over'),sky=el.querySelector('.op-sky');
        function draw(){
          const f=s.phase;
          el.querySelector('.op-expression').textContent=(product?
            [q.expr+' = '+t,b+' × '+a+' = '+t,t+' ÷ '+b+' = '+a]:
            [a+' + ?',q.expr+' = '+t,t+' − '+b+' = '+a])[f];
          const rows=product?(f?b:a):3,cols=product?(f?a:b):5;
          sky.style.setProperty('--rows',rows);sky.style.setProperty('--cols',cols);
          sky.classList.toggle('op-separate',product&&f===2);
          Array.from(sky.children).forEach((e,i)=>{
            const col=product&&f?Math.floor(i/b):i%cols,row=product&&f?i%b:Math.floor(i/cols);
            const waiting=!product&&f!==1&&i>=a;
            e.style.left=(((waiting?i-a:col)+.5)*100/cols)+'%';
            e.style.top=(((waiting?2:row)+.5)*100/rows)+'%';
            e.style.setProperty('--slide',waiting?'10%':'0%');
            e.classList.toggle('op-waiting',waiting);
          });
          prev.disabled=!f;next.disabled=f===2;
          next.textContent=(product?['Çevir',b+' gruba ayır','Tamam']:['Ekle','Geri al','Tamam'])[f];
        }
        function act(f){s.phase=f;draw();api.select(f===2?a:null);}
        next.onclick=()=>act(s.phase+1);prev.onclick=()=>act(0);draw();
        return {help(level){if(level>1&&!s.phase)act(1);else next.classList.add('op-clue');}};
      }
    };
  }

  // İlk tahmin kilitlenir. Yakınlığı bütün dersler için okul hesaplar.
  const relation=(g,n)=>g===n?'eşit':g<n?'az':'fazla';
  function numeric(opts){
    const {answer,estimate=false,question,max=100}=opts;
    const sample=answer<10?answer:Math.min(max,Math.round(answer/10)*10);
    return {...opts,solution:estimate?{guess:sample,n:answer,compare:relation(sample,answer)}:answer,
      check(v){
        if(!estimate)return {ok:v===answer};
        const accurate=nat(v?.guess)&&v.guess<=max&&v.n===answer;
        return {ok:accurate&&v.compare===relation(v.guess,answer),
          hint:accurate?'Sonucun doğru. İlk tahminin çıkan sayıdan az mı, fazla mı, yoksa ona eşit mi?':opts.hint};
      },
      mount(api){
        const s=api.state;s.digits??='';s.guess??=Math.floor(max/2);
        const el=board(api,'solve',`
          <div class="op-head">${question}<div class="op-note" hidden></div></div>
          ${estimate?`<div class="op-estimate"><label for="op-range">Önce tahmin et</label><output>${s.guess}</output>
          <div class="op-guess">${btn('less','−','Tahmini azalt')}<input aria-label="Tahmin" type="range" id="op-range" min="0" max="${max}" step="1" value="${s.guess}">${btn('more','+','Tahmini artır')}</div>${btn('fix','Şimdi çöz')}</div>`:''}
          <div class="op-tools" hidden>
          ${estimate?`<div class="op-compare"><span>Tahminim <b></b></span>${btn('az','Az')}${btn('eşit','Eşit')}${btn('fazla','Fazla')}</div>`:''}
          <div class="op-pad">
            <output aria-live="polite"></output>
            ${seq(5,i=>btn(i+1,i+1))}
            ${btn('back','<svg viewBox="0 0 36 32" aria-hidden="true"><path d="M12 5H30Q34 5 34 9V23Q34 27 30 27H12L2 16Z M16 11L26 21M16 21L26 11" stroke="currentColor" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/></svg>','Son rakamı sil')}
            ${seq(5,i=>btn((i+6)%10,(i+6)%10))}
          </div></div>`);
        const tools=el.querySelector('.op-tools'),guess=el.querySelector('.op-estimate'),note=el.querySelector('.op-note');
        const result=el.querySelector('.op-pad output');
        function refresh(commit=true){
          const ready=!estimate||s.lock;
          tools.hidden=!ready;el.classList.toggle('op-locked',!!ready);
          if(estimate){
            guess.hidden=!!ready;
            by(el,'fix').disabled=!s.chosen;
            guess.querySelector('output').textContent=s.chosen?s.guess:'?';
            el.querySelector('.op-compare b').textContent=s.guess;
            for(const label of ['az','eşit','fazla']){
              by(el,label).setAttribute('aria-pressed',String(s.compare===label));
              by(el,label).disabled=s.digits==='';
            }
          }
          result.textContent=s.digits||'?';result.classList.toggle('op-edit',!!s.edit);
          note.hidden=!s.help;
          if(s.help)note.textContent=s.help>1?opts.second||opts.starter:opts.starter;
          if(commit){
            const n=Number(s.digits);
            api.select(s.digits&&(!estimate||s.compare)?(estimate?{guess:s.guess,compare:s.compare,n}:n):null);
          }
        }
        if(estimate){
          const slider=el.querySelector('input');
          function adjust(n){
            s.chosen=true;s.guess=Math.min(max,Math.max(0,n));slider.value=s.guess;
            refresh(false);api.save();api.tick();
          }
          slider.oninput=slider.onpointerup=()=>adjust(Number(slider.value));
          by(el,'less').onclick=()=>adjust(s.guess-1);by(el,'more').onclick=()=>adjust(s.guess+1);
          by(el,'fix').onclick=()=>{if(!s.chosen)return;s.lock=true;refresh();};
          for(const label of ['az','eşit','fazla'])by(el,label).onclick=()=>{s.compare=label;refresh();};
        }
        function key(k){
          if(k==='back')s.digits=s.digits.slice(0,-1);
          else s.digits=(s.edit||s.digits.length>=(answer===100?3:2)||s.digits==='0'?'':s.digits)+k;
          s.edit=false;s.compare=null;refresh();
        }
        el.querySelectorAll('.op-pad button').forEach(b=>b.onclick=()=>key(b.dataset.op));
        refresh(false);
        function help(n){s.help=n;refresh(false);api.save();}
        return {help,wrong(v,n){
          s.help=n;
          if(!estimate||v.n!==answer)s.edit=true;
          s.compare=null;refresh(false);api.select(null);
        }};
      }
    };
  }

  function balance(id,L,R,solution,hint,seed,teach=false){
    // Her kefede yalnızca bir işlem olabilir. Boş kartın ilk ağırlığı sıfırdır.
    const show=(side,v)=>side.map(x=>x===null?'<b class="op-weight">'+(v??'?')+'</b>':x).join(' ');
    const weight=(side,v)=>{
      const a=side.map(n=>n??v);
      return a.length===1?a[0]:computeWeight(...a);
    };
    function computeWeight(a,k,b){return calc(a,k,b).answer;}
    const total=weight(L,solution);
    if(total!==weight(R,solution))throw Error('Terazi dengelenmiyor');
    const values=rotate(solution===0?[0,1,2]:L[1]==='×'&&solution===5?[3,4,5]:[solution-1,solution,solution+1],seed);
    return {
      id,title:teach?'Dengeyi bulalım':'İki taraf da eşit',
      prompt:teach?'Sayıları dene. Ağır olan taraf aşağı iner. Teraziyi dengele.':'Boşluğa hangi sayıyı koyarsan iki taraf eşit olur?',
      question:[L,R],choices:values,
      rep:L.length===1||R.length===1?'eşitlik':'iki işlem',assessed:!teach,transfer:id==='op6-bol',solution,
      hint,demo:`Her iki taraf da ${total} olmalı. Eksik sayıyı değiştirip kefeleri karşılaştır.`,
      success:`${solution} koydun. Her iki taraf da ${total} oldu.`,
      mount(api){
        const s=api.state;
        const el=board(api,'scale',`<div class="op-balance">
          <div class="op-stand"></div><div class="op-beam">
          ${[0,1].map(i=>`<div class="op-pan op-side${i}"><span></span><i></i></div>`).join('')}</div>
          <div class="op-pivot">?</div></div>
          <div class="op-row">${values.map(v=>btn(v,v)).join('')}</div>`);
        function paint(){
          const a=weight(L,s.pick??0),b=weight(R,s.pick??0);
          const reveal=teach||s.checked, equal=reveal&&s.pick!=null&&a===b;
          const angle=reveal?Math.max(-10,Math.min(10,(b-a)*5)):0;
          el.style.setProperty('--tilt',angle+'deg');
          el.classList.toggle('op-equal',!!equal);
          el.querySelector('.op-pivot').textContent=equal?'=':'?';
          el.querySelectorAll('.op-pan').forEach((e,i)=>{
            e.querySelector('span').innerHTML=show(i?R:L,s.pick);
            e.querySelector('i').textContent=reveal&&s.help&&(s.pick!=null||!(i?R:L).includes(null))?(i?b:a):'';
          });
          values.forEach(v=>by(el,v).setAttribute('aria-pressed',String(s.pick===v)));
        }
        function put(v){s.checked=false;s.pick=v;paint();api.select(v);}
        values.forEach(v=>by(el,v).onclick=()=>put(v));
        function help(n){s.help=n;paint();api.save();}
        paint();
        return {help,wrong(v,n){s.checked=true;help(n);},correct(){s.checked=true;paint();}};
      }
    };
  }
  // İki olayın neyi değiştirdiğini öğrenci seçer. Tek bir sonuç için tüm eşdeğer öyküler geçerlidir.
  function story(seed){
    const first=21+seed%10,more=8+seed%4,fewer=3+seed%2;
    const target=calc(calc(first,'+',more).answer,'−',fewer).answer;
    const choices=rotate(['geldi','gitti'],seed);
    return {
      id:'op1-oyku',title:'Öykü kur',rep:'öykü',transfer:true,
      prompt:`Kampta önce ${first} çocuk vardı. Sonunda ${target} çocuk kaldı. Öyküyü tamamla.`,
      solution:['geldi','gitti'],hint:'Gelenler sayıyı artırır. Gidenler azaltır.',
      demo:`Önce ${first} çocuğa ${more} çocuk daha katılsın. Sonra ${fewer} çocuk kamptan ayrılsın.`,
      success:`Öykün şu işlemi anlatıyor. ${first} + ${more} − ${fewer} = ${target}.`,
      check:v=>({ok:Array.isArray(v)&&v.length===2&&v.every(x=>choices.includes(x))&&
        first+(v[0]==='geldi'?more:-more)+(v[1]==='geldi'?fewer:-fewer)===target}),
      mount(api){
        const s=api.state;s.story||=[null,null];
        const el=board(api,'story',`<div class="op-head">${card(first,'İlk')}<span>→</span>${card(target,'Son')}</div>
          ${[more,fewer].map((n,i)=>`<div class="op-row"><span>${n} çocuk</span>${choices.map((v,j)=>btn('s'+i+j,v)).join('')}</div>`).join('')}`);
        function paint(){
          s.story.forEach((v,i)=>choices.forEach((label,j)=>by(el,'s'+i+j).setAttribute('aria-pressed',String(v===label))));
        }
        s.story.forEach((v,i)=>choices.forEach((label,j)=>by(el,'s'+i+j).onclick=()=>{
          s.story[i]=label;paint();api.select(s.story.includes(null)?null:s.story.slice());
        }));
        paint();
        return {help(n){if(n>1)by(el,'s0'+choices.indexOf('geldi')).classList.add('op-clue');}};
      }
    };
  }
  function adventure(seed){
    const k=seed%8,a=28+k,b=16+k,c=54+k,d=17+k;
    const q=calc(a,'+',b),take=calc(c,'−',d);
    const l=13+k,m=15+k,n=11,all=calc(calc(l,'+',m).answer,'+',n).answer;
    const cash=50+k,cost=18+k,gift=9+k,rest=calc(calc(cash,'−',cost).answer,'+',gift).answer;
    const packs=1+k%4;
    return [exchange(false),exchange(true),
      numeric({id:'op1-fidan',rep:'problem',title:'Kamp bahçesi',prompt:`${a} fidan vardı. ${b} fidan daha diktik. Şimdi kaç fidan var?`,
        question:leaf+card(a,'Önce')+' + '+card(b,'Yeni'),answer:q.answer,starter:(a%10)+' + '+(b%10)+' = ?',
        hint:'Önce birlikleri topla. On birlik olduysa bir onluk yap.',
        demo:`Birlikleri toplayınca ${a%10+b%10} olur. Onluklarla birleştir.`,success:`${q.expr} = ${q.answer}. Yeni fidanları ekledin.`}),
      numeric({id:'op1-yol',rep:'uzunluk',transfer:true,title:'Piknik yolu',prompt:`Yol ${c} metre. ${d} metre yürüdük. Kaç metre kaldı?`,
        question:card(c,'Yol')+' − '+card(d,'Gittik'),answer:take.answer,starter:c+' − '+10*Math.floor(d/10)+' = '+(c-10*Math.floor(d/10)),
        hint:'Yürüdüğümüz bölümü yolun tamamından çıkar.',demo:'Önce tam onlukları çıkar. Sonra kalan birlikler kadar geri git.',
        success:`${take.expr} = ${take.answer}. Kalan yolu buldun.`}),
      choice({id:'op1-paket',title:'Deste ve düzine',rep:'model',prompt:`${packs} deste kalemle bir düzine kalemi birleştir. Hangi işlem anlatır?`,
        question:card(packs,'Deste')+' + '+card('1','Düzine'),answers:[packs*10+' + 12',packs*10+' + 10',packs*10+' − 10'],solution:packs*10+' + 12',
        hint:'Deste ve düzine aynı sayıda değil.',demo:'Bir deste 10, bir düzine 12 tanedir. İkisini birleştir.',
        success:`Toplam ${packs*10+12} kalem oldu.`},seed+2),
      numeric({id:'op1-uc',rep:'üç toplanan',title:'Üç kutu',prompt:'Üç kutudaki yıldızları tek kutuya koy. Kaç yıldız olur?',
        question:card(l,'Kutu 1')+' + '+card(m,'Kutu 2')+' + '+card(n,'Kutu 3'),answer:all,starter:l+' + '+m+' = '+(l+m),
        hint:'Önce iki kutuyu birleştir. Üçüncüyü de ekle.',demo:`İlk iki kutuda ${l+m} yıldız var. Buna ${n} daha ekle.`,
        success:`${l} + ${m} + ${n} = ${all}. Üç kutuyu da saydın.`}),
      numeric({id:'op1-para',rep:'para',transfer:true,title:'Küçük kasa',prompt:`${cash} liram vardı. ${cost} lira harcadım. ${gift} lira hediye aldım. Kaç liram var?`,
        question:card(cash,'İlk')+card(cost,'Gitti')+card(gift,'Geldi'),answer:rest,starter:cash+' − '+cost+' = '+(cash-cost),
        hint:'Önce harcananı çıkar. Sonra gelen parayı ekle.',demo:`Alışverişten sonra ${cash-cost} liran kaldı. Şimdi ${gift} daha ekle.`,
        success:`${cash} − ${cost} + ${gift} = ${rest}. İki değişikliği sırayla hesapladın.`}),
      story(seed)
    ];
  }
  function mental(q,id,context,title,transfer=false){
    const {a,b,sign,answer,expr}=q;
    const group=sign==='×'||sign==='÷',tens=10*Math.floor(b/10);
    const starter=group?(sign==='×'?Array(a).fill(b).join(' + '):'? × '+b+' = '+a):
      a+' '+sign+' '+tens+' = '+(sign==='+'?a+tens:a-tens);
    return numeric({id,title,prompt:context,rep:transfer?'problem':'işlem',transfer,estimate:true,
      answer,starter,max:sign==='÷'?10:sign==='×'?50:100,
      question:sign==='+'?parts(a,b,'?'):sign==='−'?difference(a,b,'?'):
        sign==='×'?card(a,'Çarpan')+' × '+card(b,'Çarpan')+' = '+card('?','Çarpım'):
        card(a,'Bölünen')+' ÷ '+card(b,'Bölen')+' = '+card('?','Bölüm'),
      hint:group?'Eş grupları düşün. Sonucunu tahmininle karşılaştır.':'Onluklardan başla. Sonra birlikleri düşün.',
      demo:group?(sign==='×'?`${a} kez ${b} ekle. Sonucu tahmininle karşılaştır.`:`Hangi sayıyı ${b} ile çarparsan ${a} elde edersin?`):
        `Önce ${tens} ile işlem yap. Sonra ${b%10} birlik kaldığını hatırla.`,
      success:`${expr} = ${answer}. İlk tahminini sonuçla karşılaştırdın.`});
  }
  // 29 + 14 örneğinde bir birlik sağdaki kümeden soldakine gider.
  // Toplam değişmez, soldaki sayı tam onluk olur.
  function bridge(a,b){
    return {id:'op2-kopru',title:'Önce birliği taşı',assessed:false,rep:'nesne',solution:a+b,
      prompt:`${a} ile ${b} toplamını kolaylaştıralım. İkinci gruptan ilkine bir birlik taşı.`,
      hint:'Solda tam onluk olması için bir birlik eksik.',
      demo:`Soldaki ${a} sayısı ${a+1} olur. Sağdaki ${b} sayısı ise bir azalır.`,
      success:`${a+1} ile ${b-1} toplamak daha kolay. Yine ${a+b} etti.`,
      mount(api){
        const s=api.state;
        const el=board(api,'bridge',`<div class="op-expression"></div><div class="op-bins">
          ${seq(2,()=>'<div><b></b><div class="op-stacks"></div><div class="op-beads"></div></div>')}
          </div><div class="op-row">${btn('back','Geri')}${btn('move','1 birlik taşı')}</div>`);
        const bins=el.querySelectorAll('.op-bins>div');
        function draw(animate){
          const old=bins[1].querySelector('.op-beads i:last-child')?.getBoundingClientRect();
          const moved=!!s.moved;
          [a,b].forEach((v,i)=>{
            const adjusted=v+(moved?(i?-1:1):0);
            const tens=Math.floor(v/10);
            const ones=adjusted-tens*10;
            bins[i].querySelector('b').textContent=adjusted;
            bins[i].querySelector('.op-stacks').innerHTML=seq(tens,()=>'<span>10</span>');
            bins[i].querySelector('.op-beads').innerHTML=seq(ones,()=>'<i></i>');
          });
          if(moved&&animate&&motion()&&old){
            const last=bins[0].querySelector('.op-beads i:last-child'),target=last.getBoundingClientRect();
            last.animate([{transform:`translate(${old.x-target.x}px,${old.y-target.y}px)`},{transform:'none'}],{duration:470,easing:'ease-in-out'});
          }
          el.querySelector('.op-expression').textContent=moved?`${a+1} + ${b-1} = ${a+b}`:`${a} + ${b} = ?`;
          by(el,'move').disabled=moved;
          by(el,'back').disabled=!moved;
        }
        by(el,'move').onclick=()=>{s.moved=true;draw(true);api.select(a+b);};
        by(el,'back').onclick=()=>{s.moved=false;draw(false);api.select(null);};
        draw(false);return {help(){by(el,'move').classList.add('op-clue');}};
      }};
  }
  function mind(seed){
    const n=seed%5;
    const a=29+10*n,b=14+n;
    return [bridge(a,b),
      choice({id:'op2-yakin',title:'Onluğa tamamla',prompt:`${a} ile ${b} toplamını zihinden bulalım. İkinci sayıdan ilkine bir ver. Ne olur?`,
        rep:'model',assessed:false,question:parts(a,b,'?'),answers:[(a+1)+' + '+b,(a+1)+' + '+(b-1),a+' + '+(b+1)],solution:(a+1)+' + '+(b-1),
        hint:'Bir yere 1 eklerken öbüründen 1 al.',demo:`${a} bir artarsa ${a+1} olur. ${b} bir azalırsa ${b-1} olur.`,success:`İki yolla da ${a+b} bulduk. Toplam değişmedi.`},seed),
      mental(calc(26+n,'+',17+n),'op2-top','Tahmin et. Sonra zihinden çöz. Tahminin az mı, fazla mı, eşit mi?','Önce tahmin'),
      mental(calc(65+n,'−',28+n*2),'op2-fark','Önce tahmin et. Sonra çıkar ve tahmininle karşılaştır.','Zihinden çıkar'),
      choice({id:'op2-yer',title:'Yer değiştirelim',rep:'karşılaştırma',prompt:'Toplananların yerini değiştir. Sonucu aynı kalan kart hangisi?',
        question:parts(a,b,'?'),answers:[b+' + '+a,a+' − '+b,b+' + '+(a+1)],solution:b+' + '+a,
        hint:'İki sayı ve toplama işareti değişmesin.',demo:'İkinci sayı başa, birinci sayı sona gelsin.',success:'Toplananların yeri değişti. Toplam değişmedi.'},seed+1),
      mental(calc(38+n,'+',24+2*n),'op2-gun',`Sabah ${38+n}, akşam ${24+2*n} fidan diktik. Toplamı tahmin et ve hesapla.`,'Fidan bahçesi',true),
      mental(calc(87+n,'−',43+n*2),'op2-adim',`${87+n} adımın ${43+n*2} adımını attık. Kalanı tahmin et ve hesapla.`,'Patika',true),
      choice({id:'op2-yol',title:'İki yol',rep:'strateji',prompt:`${19-n} çıkarırken önce 20 çıkardım. Şimdi ne yapmalıyım?`,
        question:difference(67+n,19-n,'?'),answers:[(1+n)+' daha çıkar',(1+n)+' ekle','10 ekle'],solution:(1+n)+' ekle',
        hint:'Gereğinden fazla çıkardın.',demo:'Fazla aldığın birlikleri geri ver.',success:`20 çıkarıp ${1+n} ekledin. Böylece tam ${19-n} çıkardın.`},seed+2)
    ];
  }
  function inverse(seed){
    const n=seed%6,a=12+n,b=8+n,t=a+b,x=36+n,y=17+n,z=x-y;
    return [theatre(false,seed),
      choice({id:'op3-geri',title:'Geri sar',rep:'ters işlem',prompt:`Eklediğimiz ${b} yıldızı geri al. Hangi işlem başa götürür?`,
        question:parts(a,b,t),answers:[t+' + '+b,t+' − '+b,a+' − '+b],solution:t+' − '+b,
        hint:'Toplamdan başlayıp son ekleneni çıkar.',demo:`Şu anda ${t} yıldız var. ${b} tanesi geri gidecek.`,success:`${t} − ${b} = ${a}. Eski sayıya döndün.`},seed),
      numeric({id:'op3-kayip',title:'Eksik toplanan',rep:'bilinmeyen',prompt:'Kutuda kaç taneyle başlamıştık?',
        question:parts('?',b,t),answer:a,starter:t+' − '+b,hint:'Toplamdan bildiğin toplananı çıkar.',demo:`${t} tanenin ${b} tanesini ayır. Kalan ilk sayıdır.`,success:`${a} ile ${b} birleşince ${t} ediyor.`}),
      choice({id:'op3-kontrol',title:'İşlemi kontrol et',rep:'ters işlem',prompt:'Çıkarma sonucunu toplama ile kontrol et.',
        question:difference(x,y,z),answers:[z+' + '+y,x+' + '+z,z+' + '+x],solution:z+' + '+y,
        hint:'Kalanla çıkanı birleştir.',demo:'Fark ile çıkanı toplayınca baştaki sayıya ulaşmalısın.',success:`${z} + ${y} = ${x}. Çıkarmayı kontrol ettin.`},seed+2),
      numeric({id:'op3-bul',title:'Kaç tanesi gitti?',rep:'bilinmeyen',prompt:`${x} yıldızdan ${z} kaldı. Kaç yıldız verdik?`,
        question:difference(x,'?',z),answer:y,starter:x+' − '+z,hint:'İlk sayıdan kalanı çıkar.',demo:`${z} yıldızı kendine ayır. Öbürlerini say.`,success:`${y} yıldızı geri ekleyince ${x} oluyor.`}),
      numeric({id:'op3-orman',title:'Fidanlık',rep:'problem',transfer:true,prompt:`${y} fidan diktik. Kutuda ${a} fidan kaldı. Başta kaç fidan vardı?`,
        question:leaf+card(y,'Dikilen')+card(a,'Kalan'),answer:y+a,starter:y+' + '+a,hint:'Kutudakilerle dikilenleri birleştir.',demo:'Dikilen fidanları geri koyarsan başlangıcı bulursun.',success:`${y} + ${a} = ${y+a}. İlk miktarı buldun.`})
    ];
  }
  // Bir turda iki farklı işlem. Ardışık turlarda aynı çift tekrarlanmadan deste biter.
  const products=[], divisions=[];
  for(let b=2;b<=5;b++){
    for(let a=b;a<=10;a++)products.push([a,b]);
    for(let t=b;t<=20;t+=b)divisions.push([t,b]);
  }
  function groups(seed){
    const [a,b]=products[seed%30], [c,d]=products[(seed+15)%30];
    const [t,y]=divisions[seed%25], [u,v]=divisions[(seed+13)%25], x=t/y;
    const empty=2+seed%4;
    return [theatre(true,seed),
      mental(calc(a,'×',b),'op5-sira','Yıldız sıralarını düşün. Tahmin et, çarp ve karşılaştır.','Kaç yıldız?'),
      mental(calc(t,'÷',y),'op5-bol','Önce tahmin et. Sonra eşit paylaştır ve karşılaştır.','Paylaşalım'),
      choice({id:'op5-ters',title:'Çarpmayı kontrol et',rep:'ters işlem',prompt:`Çarpım doğru mu? ${y} eş gruba bölerek kontrol et.`,
        question:card(x,'Çarpan')+' × '+card(y,'Çarpan')+' = '+card(t,'Çarpım'),answers:[t+' − '+y,t+' ÷ '+y,x+' × '+y],solution:t+' ÷ '+y,
        hint:'Çarpımı bir çarpana böl.',demo:`${t} taneyi ${y} gruba paylaştır. Her gruba ${x} tane düşmeli.`,success:`${t} ÷ ${y} = ${x}. Çarpımı doğruladın.`},seed),
      mental(calc(c,'×',d),'op5-saksi',`${c} saksının her birinde ${d} çiçek var. Toplamı tahmin et ve hesapla.`,'Çiçekler',true),
      mental(calc(u,'÷',v),'op5-hediye',`${u} çiçeği ${v} kişiye eşit ver. Bir kişinin payını tahmin et ve bul.`,'Birer demet',true),
      choice({id:'op5-sifir',title:'Boş gruplar',rep:'karşılaştırma',prompt:'Hangi işlemde hiç yıldız kalmaz?',
        question:star+card(empty,'Grup'),solution:empty+' × 0',answers:[empty+' × 1','1 × '+empty,empty+' × 0'],
        hint:'Her grubun boş olduğunu düşün.',demo:'Birle çarparsan yıldız sayısı değişmez. Sıfırla çarparsan hiç yıldız olmaz.',success:'Sıfırla çarpınca sonuç sıfır olur.'},seed+1)
    ];
  }
  function scales(seed){
    const n=seed%5;
    return [
      balance('op6-ilk',[5,'+',null],[9],4,'Solda 5 var. Sağda 9 var. Soldaki eksik miktarı bul.',seed,true),
      balance('op6-sag',[9+n],[null,'+',4],5+n,'Sağdaki sayılar birleşince soldaki değer olmalı.',seed+1),
      balance('op6-iki',[7+n,'+',3],[6+n,'+',null],4,'Sağdaki ilk sayı soldakinden bir eksik. Bunu nasıl tamamlarsın?',seed+2),
      balance('op6-cikar',[16+n,'−',null],[9],7+n,'Baştaki sayıyı dokuza indirmek için ne kadar çıkarmalısın?',seed),
      balance('op6-carp',[3,'×',null],[3*(2+seed%4)],2+seed%4,'Sağdaki sayıyı üç eş gruba ayır.',seed+2),
      balance('op6-bol',[[12,16,20,8][seed%4],'÷',4],[null,'+',1],[2,3,4,1][seed%4],'Önce soldaki sayıyı dört eş gruba böl. Sonra bir eksilt.',seed+1),
      balance('op6-sifir',[null,'+',2+n],[2+n],0,'Sayı değişmedi. Ne eklersen böyle olur?',seed)
    ];
  }
  window.MathOps=(code,seed=0)=>{
    const n=Number.isSafeInteger(seed)&&seed>=0?seed:0;
    const factory={'MAT.2.2.1':adventure,'MAT.2.2.2':mind,'MAT.2.2.3':inverse,'MAT.2.2.5':groups,'MAT.2.2.6':scales}[code];
    if(!factory)return [];
    return factory(n).map(s=>({transfer:false,assessed:true,check:v=>({ok:v===s.solution}),...s}));
  };
})();
