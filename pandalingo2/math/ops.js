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
  const card=(num,text='')=>`<span class="op-card"><b>${num}</b>${text?'<small>'+text+'</small>':''}</span>`;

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
    const values=rotate(solution===0?[0,1,2,3]:L[1]==='×'?[2,3,4,5]:[solution-1,solution,solution+1,solution+2],seed);
    return {
      id,title:teach?'Dengeyi bulalım':'İki taraf da eşit',
      prompt:teach?'Sayıları dene. Teraziyi dengele.':'İki tarafı eşitle.',
      question:[L,R],choices:values,
      rep:L.length===1||R.length===1?'eşitlik':'iki işlem',assessed:!teach,transfer:id==='op6-bol',solution,
      hint,demo:`Her iki taraf da ${total} olmalı. Eksik sayıyı değiştirip kefeleri karşılaştır.`,
      success:`İki taraf da ${total} eder.`,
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
        const right=()=>{s.pick=solution;s.checked=true;s.help=1;paint();by(el,solution).classList.add('op-ok');};
        return {help,wrong(v,n){s.checked=true;help(n);},reveal:right,correct:right};
      }
    };
  }
  // İki olayın neyi değiştirdiğini öğrenci seçer. Yanıttan sonra kendi öyküsünün sonucu hedefle yan yana durur.
  function story(seed){
    const first=30+seed%7,more=8+seed%4,fewer=3+seed%3,pattern=[[1,-1],[-1,1],[1,1],[-1,-1]][seed%4];
    const word=x=>x>0?'geldi':'gitti',sum=v=>first+(v[0]==='geldi'?more:-more)+(v[1]==='geldi'?fewer:-fewer);
    const solution=pattern.map(word),target=sum(solution),choices=rotate(['geldi','gitti'],seed);
    const line=v=>`${first} ${v[0]==='geldi'?'+':'−'} ${more} ${v[1]==='geldi'?'+':'−'} ${fewer} = ${sum(v)}`;
    return {
      id:'op1-oyku',title:'Öykü kur',rep:'öykü',transfer:true,prompt:'Öyküyü tamamla.',
      story:`Kampta ${first} çocuk vardı. Şimdi ${target} çocuk var.`,solution,hint:'Gelenler sayıyı artırır. Gidenler azaltır.',
      demo:'Önce ilk olayın sonucunu bul, sonra ikinciyi ekle ya da çıkar.',success:line(solution)+'.',truth:'Doğrusu '+solution.join(', ')+'. '+line(solution)+'.',
      check:v=>{const ok=Array.isArray(v)&&v.length===2&&v.every(x=>choices.includes(x));return {ok:ok&&sum(v)===target,hint:ok?`Senin öykün ${sum(v)} etti. Hedef ${target}.`:undefined};},
      mount(api){
        const s=api.state;s.story||=[null,null];
        const el=board(api,'story',`<div class="op-head">${card(first,'Önce')}<span>→</span>${card(target,'Şimdi')}</div>
          ${[more,fewer].map((n,i)=>`<div class="op-row"><span>${n} çocuk</span>${choices.map((v,j)=>btn('s'+i+j,v)).join('')}</div>`).join('')}
          <div class="op-result" hidden></div>`),out=el.querySelector('.op-result');
        function paint(){
          s.story.forEach((v,i)=>choices.forEach((label,j)=>by(el,'s'+i+j).setAttribute('aria-pressed',String(v===label))));
          out.hidden=!s.tried;
          if(s.tried)out.innerHTML=`<span class="${sum(s.tried)===target?'op-yes':''}"><small>Sen</small><b>${line(s.tried)}</b></span><span class="op-yes"><small>Hedef</small><b>${target}</b></span>`;
        }
        s.story.forEach((v,i)=>choices.forEach((label,j)=>by(el,'s'+i+j).onclick=()=>{
          s.story[i]=label;paint();api.select(s.story.includes(null)?null:s.story.slice());
        }));
        paint();
        const right=()=>{s.story=[...solution];s.tried=solution;paint();};
        return {help(n){if(n>1)by(el,'s0'+choices.indexOf(solution[0])).classList.add('op-clue');},
          wrong(v){s.tried=[...v];paint();},reveal:right,correct:right};
      }
    };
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
  function scales(seed){
    const n=seed%5;
    return [
      balance('op6-ilk',[5,'+',null],[9],4,'Solda 5 var. Sağda 9 var. Soldaki eksik miktarı bul.',seed,true),
      balance('op6-sag',[9+n],[null,'+',4],5+n,'Sağdaki sayılar birleşince soldaki değer olmalı.',seed+1),
      balance('op6-iki',[7+n,'+',3+seed%4],[6+n,'+',null],4+seed%4,'Sağdaki ilk sayı soldakinden bir eksik. Bunu nasıl tamamlarsın?',seed+2),
      balance('op6-cikar',[16+n,'−',null],[9],7+n,'Baştaki sayıyı dokuza indirmek için ne kadar çıkarmalısın?',seed),
      balance('op6-carp',[3,'×',null],[3*(2+seed%4)],2+seed%4,'Sağdaki sayıyı üç eş gruba ayır.',seed+2),
      balance('op6-bol',[[12,16,20,8][seed%4],'÷',4],[null,'+',1],[2,3,4,1][seed%4],'Önce soldaki sayıyı dört eş gruba böl. Sonra bir eksilt.',seed+1),
      [()=>balance('op6-sifir',[null,'+',2+n],[2+n],0,'Sayı değişmedi. Ne eklersen böyle olur?',seed),
        ()=>balance('op6-sifir',[3+n,'−',null],[0],3+n,'Hiç kalmadı. Kaç tane gitti?',seed),
        ()=>balance('op6-sifir',[4+n],[4+n,'×',null],1,'Sayı değişmedi. Kaçla çarparsan böyle olur?',seed)][seed%3]()
    ];
  }
  window.MathOps=(code,seed=0)=>{
    const n=Number.isSafeInteger(seed)&&seed>=0?seed:0;
    const factory={'MAT.2.2.1':seed=>[exchange(false),exchange(true),story(seed)],'MAT.2.2.2':seed=>[bridge(29+10*(seed%5),14+seed%5)],'MAT.2.2.3':seed=>[theatre(false,seed)],'MAT.2.2.5':seed=>[theatre(true,seed)],'MAT.2.2.6':scales}[code];
    if(!factory)return [];
    return factory(n).map(s=>({transfer:false,assessed:true,check:v=>({ok:v===s.solution}),...s}));
  };
})();
