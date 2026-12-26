/* PandaLingo • geometrik model, ölçme, yol ve araştırma etkinlikleri */
(() => {
  'use strict';
  const seq=n=>Array.from({length:n},(_,i)=>i), repeat=(n,f)=>seq(n).map(f).join('');
  const q=(el,s)=>el.querySelector(s), all=(el,s)=>Array.from(el.querySelectorAll(s));
  const colors=['#fa646e','#4d9fff','#ffc43f','#2bca99','#9e75fc','#ff873c'];
  const names={ridge:'Üçgen prizma',blueRoof:'Mavi üçgen prizma',cube:'Küp',box:'Dikdörtgen prizma',pillar:'Silindir',orb:'Küre',
    ring:'Çember',disc:'Daire',square:'Kare',rect:'Dikdörtgen',tri:'Üçgen',kite:'Baklava deseni',apple:'Elma',pear:'Armut',tent:'Çadır',star:'Yıldız',stone:'Kaya',flag:'Bayrak'};
  const svg=(content,box='0 0 120 120',cls='')=>`<svg class="${cls}" aria-hidden="true" viewBox="${box}" fill="none" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`;
  const root=(api,html,cls='')=>{
    api.root.innerHTML='<div class="mgeo '+cls+'">'+html+'</div>';return api.root.firstElementChild;
  };
  const btn=(id,html,name,cls='')=>`<button type="button" data-gx="${id}" class="${cls}" aria-label="${name||id}" aria-pressed="false">${html}</button>`;
  function mark(el,v){all(el,'[data-gx]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gx===String(v))));}
  const one=(el,v)=>q(el,'[data-gx="'+v+'"]');
  function bind(el,f){all(el,'[data-gx]').forEach(b=>b.onclick=()=>f(b.dataset.gx,b));}
  function base(id,title,prompt,hint,demo,success,solution,rep='model',extra={}) {
    return {id,title,prompt,hint,demo,success,rep,solution,assessed:true,transfer:false,
      check:value=>({ok:value===solution}),...extra};
  }
  const support=f=>({wrong:(_,n)=>f(n),help:f});
  function shift(list,seed){const n=seed%list.length;return list.slice(n).concat(list.slice(0,n));}
  function shape(id,i=1){
    const c=colors[i%colors.length];
    const figures={disc:'<circle cx="60" cy="60" r="43"/>',
      ring:`<circle cx="60" cy="60" r="43" stroke="${c}" stroke-width="9" fill="none"/>`,
      tri:'<path d="M60 12L112 101H8Z"/>',square:'<rect x="22" y="22" width="76" height="76"/>',
      rect:'<rect x="7" y="29" width="106" height="62"/>',kite:'<path d="M60 6L96 60L60 114L24 60Z"/>',
      star:'<path d="M60 4L76 39L116 44L86 72L93 112L60 93L26 112L33 72L4 44L44 39Z"/>'};
    if(figures[id])return `<g fill="${c}" stroke="#362d55" stroke-width="3.2">${figures[id]}</g>`;
    if(id==='cube'||id==='box') {
      const x=id==='box'?5:19,y=id==='box'?39:26,w=id==='box'?86:62,h=id==='box'?54:74;
      return `<g stroke="#364269" stroke-width="3.1" fill="${c}">
        <path d="M${x} ${y+12}l20 -14h${w}l-20 14Z"/><path d="M${x} ${y+12}l20 -14h${w}l-20 14Z" fill="#ffffff55"/>
        <path d="M${x+w} ${y+12}l20 -14v${h}l-20 14Z"/><path d="M${x+w} ${y+12}l20 -14v${h}l-20 14Z" fill="#362d5540"/>
        <rect x="${x}" y="${y+12}" width="${w}" height="${h}"/><path d="M${x+5} ${y+17}h${w-10}" stroke="#ffffff65"/></g>`;
    }
    if(id==='ridge'||id==='blueRoof')return `<g stroke="#423555" stroke-width="3.4" fill="${id==='blueRoof'?colors[1]:c}">
      <path d="M7 99L47 35L76 20L114 84L85 99Z"/><path d="M47 35L76 20L114 84L85 99Z" fill="#33245035"/>
      <path d="M15 94L47 44L58 63" stroke="#ffffff62" fill="none"/></g>`;
    if(id==='pillar')return `<g stroke="#354066" stroke-width="3.5"><path d="M25 26V95C25 113 95 113 95 95V26Z" fill="${c}"/>
      <path d="M35 38V94" stroke-width="7" stroke="#fff5"/><ellipse cx="60" cy="26" rx="35" ry="14" fill="${c}"/><ellipse cx="60" cy="25" rx="34" ry="13" fill="#fff6" stroke="none"/></g>`;
    if(id==='orb')return `<circle cx="60" cy="60" r="46" fill="${c}" stroke="#43355b" stroke-width="3"/>
      <path d="M22 81Q90 114 96 32A45 45 0 0 1 22 81" fill="#34225237"/><ellipse cx="43" cy="38" rx="12" ry="9" fill="white" opacity=".76"/>`;
    if(id==='apple'||id==='pear')return `<g fill="${id==='apple'?'#ff5967':'#b6df44'}" stroke="${id==='apple'?'#aa3548':'#658529'}" stroke-width="3.5">
      ${id==='apple'?'<path d="M60 37C9 9 4 72 30 99Q39 111 60 104Q81 111 90 99C116 72 111 9 60 37Z"/>':'<path d="M60 24C39 24 49 41 28 61S18 109 60 109S113 83 92 61S81 24 60 24Z"/>'}
      <path d="M60 36Q58 22 64 10" fill="none" stroke="#854627" stroke-width="6"/><path d="M60 26Q41 28 33 8Q55 3 60 26" fill="#32b859" stroke="#19804e"/>
      <path d="M32 67Q29 78 40 86" stroke="#fff9" stroke-width="7" fill="none"/></g>`;
    if(id==='tent')return '<path d="M7 94L52 18L80 31L115 98L82 102Z" fill="#ffa22a" stroke="#995123" stroke-width="5"/><path d="M7 94L52 18L82 102Z" fill="#ffdb69" stroke="#995123" stroke-width="5"/><path d="M34 94L50 54L64 97" fill="#614063"/>';
    if(id==='stone')return '<path d="M7 91L19 41L53 22L97 31L113 84L88 102L24 103Z" stroke="#4f5b77" stroke-width="4" fill="#8496b3"/><path d="M20 42L54 26L96 33L72 55Z" fill="#bdd0e3"/>';
    if(id==='flag')return '<ellipse cx="48" cy="104" rx="38" ry="9" fill="#8acc5a"/><path d="M35 102V12" stroke="#554569" stroke-width="8"/><path d="M38 15Q52 5 77 15Q92 24 108 19V64Q94 69 77 60Q59 51 38 60Z" fill="#ff6d64" stroke="#b23c55" stroke-width="4"/>';
    return '';
  }
  const icon=(id,c)=>svg(shape(id,c));
  function group(id,x,y,width,height=width,c=1) {
    return `<g transform="translate(${x} ${y}) scale(${width/120} ${height/120})">${shape(id,c)}</g>`;
  }
  function house(parts=['box','ridge'],exploded=false){
    const [body,roof]=parts, length=body==='cube'?101:142, x=100-length/2;
    const color=roof==='blueRoof'?'#40a8fa':'#ff6b6b';
    return svg(`<ellipse cx="103" cy="179" rx="85" ry="10" fill="#27426122"/>
    ${body?`<g stroke="#473955" stroke-width="3.3"><path d="M${x} 99h${length-25}l25 -15H${x+25}Z" fill="#ffe6a6"/>
      <path d="M${x} 99h${length-25}v77H${x}Z" fill="#ffc656"/>
      <path d="M${x+length-25} 99l25 -15v77l-25 15Z" fill="#ed9843"/>
      <path d="M77 176V145A15 15 0 0 1 107 145V176Z" fill="#2ea590"/>
      <circle cx="98" cy="159" r="3" stroke="none" fill="#fff8d0"/>
      ${body==='box'?'<rect x="37" y="118" width="28" height="29" rx="4" fill="#9de6ff"/><path d="M51 119V146M37 132H64"/>':''}</g>`:''}
    ${roof?`<g transform="translate(0,${exploded?-19:0})" stroke="#473955" stroke-width="3.5">
      <path d="M${x-7} 99L87 41L112 26L${x+length+7} 84L${x+length-18} 99Z" fill="${color}"/>
      <path d="M87 41L112 26L${x+length+7} 84L${x+length-18} 99Z" fill="#2f234d37"/>
      <path d="M${x+3} 95L87 49" stroke="#fff9" stroke-width="4"/></g>`:''}`,
      '0 0 200 190','gx-house');
  }
  window.MathCampHouse=house;
  function buttons(ids,render=icon,labels=names) {
    return ids.map((id,i)=>btn(id,render(id,i),labels[id])).join('');
  }
  function choice(s,ids,art,render,labels=names,init) {
    s.mount=api=>{
      const el=root(api,`<div class="gx-scene">${art}</div><div class="gx-line">${buttons(ids,render,labels)}</div>`,'gx-choice');
      const choices=q(el,'.gx-line');
      mark(choices,api.value);bind(choices,v=>{mark(choices,v);api.select(v);});
      const help=init?.(el,api);
      return support(n=>{
        help?.(n);
        if(n>=2) one(choices,s.solution)?.classList.add('gx-tip');else q(el,'.gx-scene').classList.add('gx-look');
      });
    };
    return s;
  }
  function structure(seed) {
    const parts=['box','ridge'], pieces=shift(['pillar','ridge','cube','box'],seed);
    const demo=base('ayir','Kamp evini incele','Çatıyı kaldır. Altında hangi cisim var?',
      'Çatıya dokun. Şimdi duvarlara bak.','Altta uzun bir kutu var. Dikdörtgen prizmayı seç.',
      'Evi bir dikdörtgen prizma ve bir üçgen prizmaya ayırdın.','box','parçalama',{assessed:false});
    const steps=[choice(demo,pieces,btn('open',house(parts),'Çatıyı aç ve kapat','gx-disassemble'),undefined,names,(el,api)=>{
      const open=one(el,'open');
      function show(v){api.state.open=v;open.innerHTML=house(parts,v);api.save();}
      open.onclick=()=>show(!api.state.open);
      if(api.state.open)show(true);else api.after(()=>{if(api.state.open===undefined)show(true);},850);
      return ()=>show(true);
    })];
    const tower=svg(group('pillar',48,59,82,89,3)+group('orb',58,6,62,62,0),'0 0 180 150');
    const gate=svg(group('cube',10,60,82,82,2)+group('cube',108,60,82,82,2)+group('box',14,-13,174,120,1),'0 0 200 150');
    const castle=svg(group('pillar',10,48,78,104,4)+group('pillar',110,48,78,104,4)+group('ridge',5,-2,88,77,0)+group('ridge',104,-2,88,77,0),'0 0 200 150');
    for(const [id,title,text,art,opts,target,hint,success] of [
      ['cati','Çatının biçimi','Evin çatısını hangi parçayla yaparsın?',house(parts,true),['box','ridge','pillar'],'ridge','Ön ve arka yüzü üçgen olan parçayı ara.','Üçgen prizmayı çatıda kullandın.'],
      ['fener','Kamp feneri','Işığın altındaki desteği bul.',tower,['pillar','orb','cube'],'pillar','Alt parçanın iki ucu daire biçiminde.','Küreyi bir silindir taşıyor.'],
      ['kopru','Köprünün ayakları','Köprünün iki ayağı hangi cisme benziyor?',gate,['pillar','box','cube'],'cube','İki sarı ayağa bak.','İki küp, dikdörtgen prizmayı taşıyor.'],
      ['kule','Gözetleme kuleleri','İki kulenin gövdelerini hangi parçayla kurarsın?',castle,['ridge','pillar','box'],'pillar','Çatıların altındaki mor gövdeleri incele.','İki silindirin üstüne iki üçgen prizma koyabilirsin.']
    ]) steps.push(choice(base(id,title,text,hint,names[target]+' modelini yapının ilgili parçasıyla karşılaştır.',success,target,
      id==='kule'?'yapı':'parçalama',{transfer:id==='kule'}),shift(opts,seed),art));
    const build=base('kamp-evim','Kendi evin','Bir gövde ve bir çatı seçip evini kur.',
      'Önce düz yüzlü gövdeyi, sonra üçgen uçlu çatıyı seç.','Küp ya da uzun kutuyu yerleştir. Üstüne bir çatı koy.',
      'İki farklı cismi birleştirerek kendi kamp evini yaptın.',['cube','ridge'],'inşa',{transfer:true});
    build.check=v=>({ok:Array.isArray(v)&&v.length===2&&['cube','box'].includes(v[0])&&['ridge','blueRoof'].includes(v[1])});
    build.mount=api=>{
      const ids=['cube','box','ridge','blueRoof'];
      let pair=api.state.pair||[null,null];
      const el=root(api,'<div class="gx-scene"></div><div class="gx-line">'+buttons(ids,k=>icon(k,k==='ridge'?0:k==='blueRoof'?1:2))+'</div>','gx-choice');
      function show(){
        const scene=q(el,'.gx-scene');
        scene.innerHTML=pair.some(Boolean)?house(pair):'<div class="gx-ghost">'+house()+'</div>';
        all(el,'button').forEach(b=>b.setAttribute('aria-pressed',String(pair.includes(b.dataset.gx))));
      }
      bind(el,id=>{
        const i=ids.indexOf(id)<2?0:1;
        pair=[...pair];pair[i]=id;api.state.pair=pair;show();api.select(pair.every(Boolean)?pair:null);
      });
      show();return support(()=>one(el,pair[0]?'ridge':'cube').classList.add('gx-tip'));
    };
    return [...steps,build];
  }

  function design(seed) {
    const motif=svg(group('tri',54,-4,83,81,0)+group('square',53,48,84,84,1)+group('rect',9,37,58,112,3)+group('disc',129,7,52,52,2)+group('ring',128,61,55,55,4),
      '0 0 190 130');
    const plan=[
      ['iz','Deseni incele','Dört kenarı eşit olan kareye dokun.','square',['tri','square','disc'],'Karenin dört köşesini ve eşit kenarlarını izle.','Dört kenarı eşit kareyi buldun.'],
      ['uc','Köşeleri say','Üç köşesi olan parçayı bul.','tri',['tri','rect','ring'],'Parmağınla kenarları izle. Her dönüşte bir köşe var.','Üçgenin üç kenarı ve üç köşesi var.'],
      ['cember','Halkanın izi','Yalnızca yuvarlak sınırı göster.','ring',['disc','square','ring'],'İçi boş halkaya bak.','Çember sadece yuvarlak sınırdır.'],
      ['daire','Güneş parçası','Yuvarlak ve içi dolu parçayı seç.','disc',['ring','disc','tri'],'Güneşin sınırını da içini de düşün.','Daire, çemberi ve iç bölgesini kapsar.'],
      ['kilim','Kilim deseni','İki uzun, iki kısa kenarlı parçayı seç.','rect',['square','tri','rect'],'Dört köşesi var. Karşılıklı kenarlarını karşılaştır.','Bu dikdörtgenin karşılıklı kenarları eşit.']
    ];
    const steps=plan.map(([id,title,prompt,key,ids,hint,success],i)=>choice(
      base(id,title,prompt,hint,names[key]+' modelini desenin içinde de ara.',success,key,i>2?'desen':'özellik',{assessed:i>0}),shift(ids,seed),motif,k=>icon(k,(i+seed)%5)));
    const s=base('mozaik','Kendi desenin','En az iki farklı şekille üç yeri süsle.',
      'Bir şekil seç, sonra boş bir göze dokun.','İki üçgenin yanına bir kare koyabilirsin.',
      'Farklı şekilleri bir araya getirip yeni bir desen kurdun.',
      ['tri','square','disc',null,null,null,null,null,null],'çizim',{transfer:true});
    const tiles=['tri','rect','square','ring','disc'];
    s.check=v=>({ok:Array.isArray(v)&&v.length===9&&Array.from(v).every(k=>k===null||tiles.includes(k))&&v.filter(Boolean).length>=3&&new Set(v.filter(Boolean)).size>=2});
    s.mount=api=>{
      let chosen=api.state.chosen||'tri',grid=api.state.grid||Array(9).fill(null);
      const el=root(api,'<div class="gx-grid">'+repeat(9,i=>btn(i,'','Desen gözü '+(i+1)))+'</div><div class="gx-palette">'+buttons(tiles)+'</div>','gx-art');
      const palette=q(el,'.gx-palette'),board=q(el,'.gx-grid');
      function show(){
        mark(palette,chosen);
        grid.forEach((k,i)=>one(board,i).innerHTML=k?icon(k,tiles.indexOf(k)):'');
      }
      bind(palette,k=>{chosen=api.state.chosen=k;show();api.save();});
      bind(board,k=>{
        grid=grid.slice();grid[k]=grid[k]===chosen?null:chosen;
        api.state.grid=grid;show();api.select(grid.filter(Boolean).length>=3?grid:null);
      });
      show();
      return support(()=>{q(palette,'button').classList.add('gx-tip');const n=grid.indexOf(null);if(n>=0)one(board,n).classList.add('gx-tip');});
    };
    return [...steps,s];
  }
  function transforms(seed) {
    return [
      ['dondur','Döndür ve bak','Köşesi yukarı bakan şeklin eşini seç.','square',['rect','square','kite'],45,1,0],
      ['tasi','Yer değiştir','Bu şekli sağa taşı. Biçimi hangisi?', 'tri',['disc','rect','tri'],0,1,38],
      ['buyut','Yakından bak','Büyüyen şeklin küçüğünü bul.','rect',['rect','square','tri'],0,1.42,0],
      ['yan','Yana yatır','Yana yatan cismin dik duran hâlini bul.','pillar',['orb','pillar','box'],90,1,0],
      ['kose','Hangi şekil?','Döndürülmüş kareyi aslıyla eşleştir.','square',['kite','rect','square'],45,1.26,-18],
      ['cati','Çatıyı döndür','Bu çatı parçası hangi cisme benziyor?','ridge',['ridge','cube','box'],150,1.05,14]
    ].map(([id,title,prompt,key,ids,r,z,t],i)=>{
      const start=base(id,title,prompt,'Kenarları, köşeleri ya da yüzleri başta ve sonda karşılaştır.',
        'Dokunup geri çevir. '+names[key]+' biçimini koruyor.',names[key]+' aynı biçimde kaldı. Yönü, yeri veya boyu değişebilir.',key,
        i===3||i===5?'cisim':'şekil',{assessed:i!==0,transfer:i===5});
      const art=btn('move',svg('<g class="gx-moving">'+group(key,70,20,100,100,(seed+i)%5)+'</g>','0 0 240 140')+'<span>Dokun ve incele</span>','Değişimi izle','gx-move');
      return choice(start,shift(ids,seed),art,k=>icon(k,(seed+i+2)%5),names,(el,api)=>{
        const m=one(el,'move'),g=q(el,'.gx-moving');
        let on=false, manual=false;
        function toggle(){on=!on;g.style.transform=on?'translateX('+t+'px) rotate('+r+'deg) scale('+z+')':'none';}
        m.onclick=()=>{manual=true;toggle();};
        api.after(()=>{if(!manual)toggle();},420);
        return ()=>{toggle();api.after(toggle,950);};
      });
    });
  }

  function glass(size=1,level=1,mug=false){
    const w=63*size, x=60-w/2, top= mug?44:12;
    return svg(`<g stroke="#275786" stroke-width="3">
      ${mug?'':'<path d="M90 33Q124 23 111 62Q104 83 88 78" stroke-width="8"/>'}
      <rect x="${x}" y="${top}" width="${w}" height="${105-top}" rx="8" fill="#c8efff"/>
      ${level?`<rect x="${x+3}" y="${102-(95-top)*level}" width="${w-6}" height="${(95-top)*level}" rx="4" fill="#23aefa" stroke="none"/>`:''}
      <path d="M${x+9} ${top+10}v${76-top}" stroke="#fff" stroke-width="5" opacity=".7"/>
      <path d="M${x-3} ${top+4}h${w+6}"/></g>`);
  }
  function liquid(seed) {
    const relation=(guess,total)=>guess<total?'low':guess>total?'high':'same';
    function pour(id,title,total,assessed=true,transfer=false) {
      // Eş derinlikli kapların iç kesitleri. Aynı sürahiye küçükten 6,
      // büyükten 3 ölçek sığar. Her bardak aynı seviyeye kadar doludur.
      const size=(6+57*83/(total*51))/63;
      const labels={low:'Az',same:'Tam',high:'Fazla'};
      const s=base(id,title,'Kaç bardak sığar? Tahmin et, sonra dök.',
        'Bir bardak seçip sürahi dolana kadar aynı bardakla devam et.','Tahminin ölçümden küçükse az, büyükse fazla, eşitse tam.',
        'Önce tahmin ettin, sonra ölçümle karşılaştırdın.',{guess:3,pours:total,result:relation(3,total)},'ölçüm',{assessed,transfer});
      s.check=v=>{
        const ok=!!v&&Number.isInteger(v.guess)&&v.guess>=1&&v.guess<=8&&v.pours===total&&v.result===relation(v.guess,total);
        return {ok,success:ok?'Tahminin '+v.guess+' bardaktı. Ölçünce '+v.pours+' bardak buldun.':s.success,
          hint:'Tahminin ile dolan bardak sayısını karşılaştır.'};
      };
      s.mount=api=>{
        const st=api.state;
        st.pours??=0;
        const el=root(api,'<div class="gx-jug"></div><div class="gx-tools"></div>','gx-water');
        const jug=q(el,'.gx-jug'),line=q(el,'.gx-tools');
        function show(){
          jug.innerHTML='<div class="gx-jar">'+glass(1,st.pours/total)+'</div>'+
            '<div class="gx-meter">'+(st.guess?'<b>Tahminim '+st.guess+'</b><b>Ölçtüm '+st.pours+'</b>':'<b>Kaç bardak?</b>')+'</div>'+
            '<div class="gx-glass">'+glass(size,1,true)+'</div>';
          if(!st.guess){
            line.innerHTML=repeat(8,i=>btn('n'+(i+1),i+1,(i+1)+' bardak'));
            bind(line,k=>{st.guess=+k.slice(1);show();api.save();});
          }else if(st.pours<total){
            line.innerHTML=btn('pour','Bir bardak dök','Bir bardak dök')+btn('reset','Baştan','Ölçümü yeniden başlat');
            bind(line,k=>{
              if(k==='reset'){st.guess=null;st.pours=0;}
              else {st.pours++;api.tick();}
              show();api.save();
              if(k==='pour')q(el,'.gx-glass').classList.add('gx-tilt');
            });
          }else {
            line.innerHTML='<span>Tahminim...</span>'+buttons(['low','same','high'],id=>labels[id],labels);
            mark(line,api.value?.result);
            bind(line,k=>{mark(line,k);api.select({guess:st.guess,pours:st.pours,result:k});});
          }
        }
        show();
        return support(n=>{
          const target=st.pours===total?one(line,relation(st.guess,total)):st.guess?one(line,'pour'):null;
          if(target&&(n>1||st.pours!==total))target.classList.add('gx-tip');
          else jug.classList.add('gx-look');
        });
      };
      return s;
    }
    const glasses=svg('<path d="M10 107H238" stroke="#784635" stroke-width="5"/>','0 0 250 120');
    function compare(id,prompt,answer,hint,demo,success){
      return choice(base(id,'Aynı sürahi',prompt,hint,demo,success,answer,'karşılaştırma',{transfer:true}),
        shift(['small','big'],seed),'<div class="gx-water-pair">'+glass(1,1)+glasses+'</div>',
        k=>glass(k==='small'?.34:.586,1,true),{small:'Küçük bardak',big:'Büyük bardak'});
    }
    return [
      pour('dene','Benimle ölç',3,false),pour('mini','Küçük bardak',6),
      pour('iri','Büyük bardak',3),
      compare('hiz','Hangi bardakla daha az dökersin?','big','Bir seferde daha çok su alanı ara.',
        'Büyük bardak her seferinde daha fazla su taşır.','Büyük bardakla aynı sürahiye daha az kez su dökersin.'),
      pour('yeni','Kamp mutfağı',4+seed%2,true,true),
      compare('tekrar','Hangi bardakla daha çok kez dökersin?','small','Bir seferde daha az su alanı ara.',
        'Küçük bardağı daha çok kez doldurursun.','Aynı miktar su için küçük bardaktan daha çok gerekir.')
    ];
  }

  // Yalnızca ilk bulunan yol değil, kurala uyan her en kısa yol geçerlidir.
  function routes(seed) {
    const adjacent=(a,b)=>Math.abs(a%4-b%4)+Math.abs(Math.floor(a/4)-Math.floor(b/4))===1;
    const cells=seq(12);
    function route(id,title,start,end,rocks,star=-1,assessed=true,transfer=false){
      const includes=p=>star<0||p.includes(star);
      const atEnd=p=>p.at(-1)===end && includes(p);
      const options=p=>cells.filter(i=>!rocks.includes(i)&&adjacent(p.at(-1),i));
      const queue=[[start]],seen=new Set();
      let best;
      while(queue.length){
        const path=queue.shift();
        if(atEnd(path)){best=path;break;}
        const state=path.at(-1)+'-'+includes(path);
        if(seen.has(state))continue;
        seen.add(state);options(path).forEach(i=>queue.push([...path,i]));
      }
      const prompt=!assessed?'Sarı kareye, sonra sağdaki çadıra dokun.':star<0?'Bayraktan çadıra en kısa yolu çiz.':'Yıldıza uğrayıp çadıra en kısa yoldan git.';
      const s=base(id,title,prompt,'Sadece komşu karelere geç. Kayalardan uzak dur.',
        'Sarı izi takip et. Gerekirse son adımını geri al.','Kurala uyan en kısa yolu çizdin.',
        best,star<0?'yön':'uğrak',{assessed,transfer});
      s.check=v=>{
        if(!Array.isArray(v)||v[0]!==start||v.some((i,k)=>!cells.includes(i)||rocks.includes(i)||(k>0&&!adjacent(v[k-1],i))))return {ok:false};
        if(!includes(v))return {ok:false,hint:'Yıldız yolunun üstünde olmalı. Önce oraya uğra.'};
        if(!atEnd(v))return {ok:false,hint:'Yolun son noktası çadır olmalı.'};
        return {ok:v.length===best.length,hint:'Çadıra ulaştın! Daha az adımla gidebilir misin?',
          success:(v.length-1)+' adımda çadıra vardın. Başka bir kısa yol da olabilir.'};
      };
      s.mount=api=>{
        let path=api.state.path||[start], preview=0;
        const el=root(api,'<div class="gx-field">'+repeat(12,i=>btn('p'+i,'',(1+Math.floor(i/4))+'. sıra, '+(1+(i%4))+'. sütun'))+'</div>'+
          '<div class="gx-nav"><b></b>'+btn('undo','Geri','Bir adım geri')+btn('clear','Baştan','Rotayı temizle')+'</div>','gx-path');
        const field=q(el,'.gx-field');
        function show(){
          cells.forEach(i=>{
            const b=one(field,'p'+i), obstacle=rocks.includes(i), here=path.at(-1)===i;
            const obj=obstacle?'stone':i===end?'tent':i===start?'flag':i===star?'star':'';
            b.innerHTML=(obj?icon(obj,2):'')+(path.includes(i)?'<span>'+(here?'●':path.indexOf(i))+'</span>':'');
            b.classList.toggle('gx-now',here);
            b.classList.toggle('gx-tip',!!preview && best.slice(1,preview+1).includes(i));
            b.classList.toggle('gx-near',adjacent(path.at(-1),i)&&!obstacle);
            b.setAttribute('aria-pressed',String(path.includes(i)));
            b.disabled=obstacle;
            b.setAttribute('aria-label',(1+Math.floor(i/4))+'. sıra, '+(1+i%4)+'. sütun '+(names[obj]||'')+(here?', buradasın':''));
          });
          q(el,'b').textContent=(path.length-1)+' adım';
          q(el,'b').setAttribute('aria-label',path.slice(1).map((p,i)=>({1:'sağ',4:'aşağı','-4':'yukarı','-1':'sol'})[p-path[i]]).join(', ')||'Başlangıç');
          one(el,'undo').disabled=one(el,'clear').disabled=path.length===1;
        }
        function apply(next){
          path=next;api.state.path=path;show();api.select(path.at(-1)===end?[...path]:null);
        }
        function visit(i){
          if(!adjacent(path.at(-1),i)||rocks.includes(i))return;
          if(path.at(-2)===i && path.at(-1)!==star)apply(path.slice(0,-1));
          else apply([...path,i]);
        }
        bind(field,key=>visit(+key.slice(1)));
        one(el,'undo').onclick=()=>apply(path.slice(0,-1));
        one(el,'clear').onclick=()=>apply([start]);
        let drag=false,moved=false;
        field.onpointerdown=e=>{ if(e.isPrimary){drag=true;moved=false;field.setPointerCapture(e.pointerId);} };
        field.onpointermove=e=>{
          if(!drag)return;
          const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-gx]');
          if(!b||!field.contains(b))return;
          const before=path;visit(Number(b.dataset.gx.slice(1)));
          if(before!==path){moved=true;api.tick();}
        };
        field.onpointerup=e=>{
          if(!drag)return;
          drag=false;
          const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-gx]');
          if(!moved&&b&&field.contains(b))visit(Number(b.dataset.gx.slice(1)));
        };
        field.onpointercancel=()=>{drag=false;};
        field.addEventListener('click',e=>{if(e.detail>0)e.stopImmediatePropagation();},true);
        if(!assessed)preview=1;
        show();
        return support(n=>{preview=n>1?best.length:1;show();});
      };
      return s;
    }
    return [
      route('ilk','İlk adım',8,10,[],-1,false),
      route('serbest','Birçok kısa yol',8,3,[]),
      route('engel','Kaya düştü',8,3,[9,5]),
      route('ters','Dönüş yolu',3,8,[6,10]),
      route('yildiz','Yeni bir kural',8,11,[5],1),
      route('ziyaret','Gezi planı',seed%2?3:0,seed%2?8:11,[5,6],seed%2?11:8,true,true)
    ];
  }

  function symmetry(seed) {
    const labels={yes:'Örtüşür',no:'Örtüşmez'};
    function fold(i,same){
      const s=base('kat-'+i,i?'Katlayıp dene':'Kelebeğin kanatları',
        'İki kanat katlanınca tam üst üste gelir mi?',
        'Kanatların şekline ve beneklerin yerine bak.','Katla düğmesine dokun. Beneklerin tam üst üste gelip gelmediğini izle.',
        same?'Kanatlar ve benekler üst üste geldi. İki taraf birbirinin yansıması.':'Beneklerin yerleri farklı. Bu desen tam örtüşmüyor.',
        same?'yes':'no','katlama',{assessed:i!==0});
      const wing=(mirror,dy)=>`<g transform="translate(110 0) scale(${mirror?-1:1} 1)">
        <path d="M0 65C-98 -40 -120 52 -65 78C-110 140 -22 155 0 88Z" fill="${colors[(i+4)%6]}" stroke="#362d55" stroke-width="4"/>
        <path d="M-7 72L-63 52M-7 84L-43 105" stroke="#ffffff70" stroke-width="6"/>
        <circle cx="-61" cy="${41+dy}" r="13" fill="#ffef8d" stroke="#533a59" stroke-width="3"/>
        <circle cx="-40" cy="105" r="10" fill="#9af1dc" stroke="#533a59" stroke-width="3"/></g>`;
      const art=btn('fold',svg(wing(true,0)+'<g class="gx-wing">'+wing(false,same?0:22)+'</g>'+
        '<path d="M110 6V145" stroke="#313053" stroke-dasharray="5 5" stroke-width="3"/><path d="M110 59V105" stroke="#372a4a" stroke-width="12"/>','0 0 220 150')+'<span>Katla</span>','Kanatları katla','gx-move');
      return choice(s,['yes','no'],art,k=>labels[k],labels,(el,api)=>{
        const foldButton=one(el,'fold');
        function toggle(){
          const closed=foldButton.classList.toggle('gx-folded');
          q(foldButton,'span').textContent=closed?'Aç':'Katla';
        }
        foldButton.onclick=toggle;
        if(!i)api.after(()=>{if(!foldButton.classList.contains('gx-folded'))toggle();},820);
        return ()=>{if(!foldButton.classList.contains('gx-folded'))toggle();};
      });
    }
    function mirror(i,left) {
      const reflected=k=>4*Math.floor(k/4)+3-k%4;
      const target=left.map(reflected);
      const s=base('ayna-'+i,i===2?'Yansıyan kilim':'Ayna oyunu','Soldaki desenin yansımasını sağa yerleştir.',
        'Çizgiye yakın kare sağda da yakın olmalı.','Aynı satırda çizgiden eşit uzaklıktaki kareleri seç.',
        'Deseni çizginin iki yanında eşit uzaklığa yerleştirdin.',target,'yansıma',{transfer:i===2});
      s.check=v=>({ok:Array.isArray(v)&&v.length===target.length&&target.every(k=>v.includes(k))});
      s.mount=api=>{
        let selected=api.state.chosen||[],preview=0;
        const el=root(api,'<div class="gx-field">'+repeat(12,i=>btn('p'+i,'','Satır '+(1+Math.floor(i/4))+' sütun '+(i%4+1)))+'</div>'+
          '<div class="gx-nav">'+btn('fold','Katla','Şekli çizgi boyunca katla')+btn('clear','Temizle','Sağ tarafı temizle')+'</div>','gx-path gx-mirror');
        const field=q(el,'.gx-field');
        function show(){
          seq(12).forEach(k=>{
            const b=one(field,'p'+k);
            b.disabled=k%4<2;
            const filled=left.includes(k)||selected.includes(k);
            b.setAttribute('aria-pressed',String(filled));b.classList.toggle('gx-tip',target.slice(0,preview).includes(k));
            b.innerHTML=filled?icon('star',2):'';
          });
        }
        function update(v){
          selected=api.state.chosen=v;show();api.select(v.length?[...v]:null);
        }
        bind(field,id=>{const n=+id.slice(1);update(selected.includes(n)?selected.filter(k=>k!==n):[...selected,n]);});
        one(el,'clear').onclick=()=>update([]);
        one(el,'fold').onclick=()=>{
          const closed=field.classList.toggle('gx-check');
          one(el,'fold').textContent=closed?'Aç':'Katla';
          preview=closed?target.length:0;show();
        };
        show();
        return support(n=>{preview=n===1?1:target.length;show();});
      };
      return s;
    }
    return [fold(0,true),fold(1,!!(seed%2)),fold(2,!(seed%2)),mirror(0,[1,8]),mirror(1,[0,5,8]),mirror(2,[1,4,5,9])];
  }

  function survey(seed) {
    const a=seed%2?2:4,b=seed%2?4:2, totals=[a,b];
    const fruits=['apple','pear'], votes=shift([...Array(a).fill(0),...Array(b).fill(1)],2+seed);
    const labels={team:'Piknik grubu',one:'Sadece ben',fruit:'Hangi meyveyi seçer?',time:'Saat kaç?'};
    const topic=base('soru','Piknik hazırlığı','Grubun meyve seçimini öğrenmek için soru kur.',
      'Kime soracağız? Neyi öğrenmek istiyoruz?','Piknik grubunu ve meyve seçimini birleştir.',
      'Araştırma sorunu kurdun. Şimdi herkesin seçimini öğrenelim.',['team','fruit'],'plan',{assessed:false});
    topic.check=v=>({ok:Array.isArray(v)&&v.length===2&&v[0]==='team'&&v[1]==='fruit'});
    topic.mount=api=>{
      let pair=api.state.pair||[null,null];
      const el=root(api,'<div class="gx-question"></div><div class="gx-line">'+buttons(['team','one'],k=>labels[k],labels)+'</div>'+
        '<div class="gx-line">'+buttons(['time','fruit'],k=>labels[k],labels)+'</div>','gx-sentence');
      function show(){
        all(el,'button').forEach(b=>b.setAttribute('aria-pressed',String(pair.includes(b.dataset.gx))));
        q(el,'.gx-question').textContent=(labels[pair[0]]||'Kim')+' · '+(labels[pair[1]]||'Hangi soru?');
      }
      bind(el,k=>{pair=[...pair];pair[k==='team'||k==='one'?0:1]=k;api.state.pair=pair;show();api.select(pair.every(Boolean)?pair:null);});
      show();return support(()=>one(el,pair[0]==='team'?'fruit':'team').classList.add('gx-tip'));
    };
    const gather=base('oylar','Her kişiye bir oy','Altı karta dokun. Herkesin seçimini topla.',
      'Yüzü kapalı kartlara dokun.','Her kart bir arkadaşın seçimini gösteriyor.',
      'Herkesin seçimini bir kez kaydettin.',seq(votes.length),'toplama',{assessed:false});
    gather.check=v=>({ok:Array.isArray(v)&&v.length===votes.length&&seq(votes.length).every(k=>v.includes(k))});
    gather.mount=api=>{
      const seen=api.state.seen||[];
      const el=root(api,repeat(votes.length,i=>btn(i,'','Arkadaş '+(i+1))),'gx-votes');
      function show(){
        all(el,'button').forEach((b,i)=>{
          b.innerHTML=seen.includes(i)?icon(fruits[votes[i]]):'<b>'+(i+1)+'</b>';
          b.setAttribute('aria-pressed',String(seen.includes(i)));
        });
      }
      bind(el,id=>{if(!seen.includes(+id))seen.push(+id);api.state.seen=seen;show();api.select(seen.length===votes.length?[...seen]:null);});
      show();return support(()=>{const i=seq(votes.length).find(i=>!seen.includes(i));if(i!==undefined)one(el,i).classList.add('gx-tip');});
    };
    function unit(k,n) {
      if(k==='freq')return '<b>'+n+'</b>';
      if(k==='tally')return svg(repeat(Math.min(4,n),i=>'<path d="M'+(11+i*15)+' 8v36" stroke="currentColor" stroke-width="5"/>')+
        (n>=5?'<path d="M5 41L62 10" stroke="currentColor" stroke-width="5"/>':'')+
        (n>=6?'<path d="M81 8V44" stroke="currentColor" stroke-width="5"/>':''),'0 0 106 52');
      return repeat(n,()=>icon('star',2));
    }
    const pairs=(kind,counts)=>fruits.map((f,i)=>'<div class="gx-data-row">'+icon(f)+'<span>'+unit(kind,counts[i])+'</span></div>').join('');
    function enter(id,title,prompt,hint,demo,success,prior=null) {
      const s=base(id,title,prompt,hint,demo,success,totals,id);
      s.check=v=>({ok:Array.isArray(v)&&v.length===2&&v[0]===a&&v[1]===b});
      s.mount=api=>{
        let counts=api.state.counts||[0,0];
        const example=prior?'<div class="gx-summary">'+pairs(prior,totals)+'</div>':'<div class="gx-samples">'+votes.map(k=>icon(fruits[k])).join('')+'</div>';
        const el=root(api,example+'<div class="gx-entries '+(id==='chart'?'gx-chart':'')+'">'+fruits.map((f,i)=>
          '<div class="gx-edit">'+icon(f)+btn('m'+i,'−',names[f]+' azalt')+'<span></span>'+btn('p'+i,'+',names[f]+' artır')+'</div>').join('')+'</div>','gx-evidence');
        function show(){
          all(el,'.gx-edit span').forEach((t,i)=>{
            t.innerHTML=unit(id,counts[i]);one(el,'m'+i).disabled=!counts[i];one(el,'p'+i).disabled=counts[i]>=votes.length;
          });
        }
        bind(el,k=>{
          const i=+k[1]; counts=[...counts];counts[i]+=k[0]==='m'?-1:1;api.state.counts=counts;show();
          api.select(counts.some(Boolean)?counts:null);
        });
        show();return support(level=>{
          const i=counts.findIndex((n,j)=>n!==totals[j]);if(i<0)return;
          all(el,'.gx-edit')[i].classList.add('gx-look');
          if(level>=2)one(el,(counts[i]<totals[i]?'p':'m')+i).classList.add('gx-tip');
        });
      };
      return s;
    }
    const best=a>b?'apple':'pear';
    const table=(counts)=>'<div class="gx-summary gx-chart">'+pairs('chart',counts)+'</div>';
    const choose=(id,title,text,counts,target,success,transfer)=>choice(base(id,title,text,
      'Her yıldız bir kişinin seçimi. Satırları yan yana düşün.',
      'Uzun satır daha çok seçilen meyveyi gösterir.',success,target,'yorum',{transfer}),fruits,table(counts));
    return [topic,gather,
      enter('tally','Çetele','Her oy için doğru satıra bir çizgi ekle.','Elmalar üst sıraya, armutlar alt sıraya.','Kartlara tek tek bak. Artı düğmesine her kart için bir kez dokun.','Her kişiyi bir çizgi ile gösterdin.'),
      enter('freq','Sıklık tablosu','Çizgi sayısını kendi satırına yaz.','Her satırı ayrı say.','Üstteki çizgiler elmaya, alttakiler armuda ait.','Çeteledeki çizgileri sayı ile gösterdin.','tally'),
      enter('chart','Şekil grafiği','Her kişi için bir yıldız ekle.','Tablodaki sayıya bak. Her yıldız bir kişiyi gösterir.','Meyveye bakıp kendi satırına o sayı kadar yıldız ekle.','Her oyu bir yıldız ile gösterdin.','freq'),
      choose('az','Grafiği oku','Hangi meyve daha az seçilmiş?',totals,best==='apple'?'pear':'apple','Daha kısa satırı buldun. Bu meyve daha az seçilmiş.',false),
      choose('karar','Pikniğe gidelim','Pikniğe hangi meyveden daha çok götürelim?',totals,best,
        names[best]+' daha çok seçildi. Piknik kararını grafiğe göre verdin.',true),
      choose('baska','Başka bir grup','Yeni grubun en çok seçtiği meyve hangisi?',[b,a],best==='apple'?'pear':'apple',
        'Bu grupta seçim değişti. Her grup aynı meyveyi seçmeyebilir.',true)
    ];
  }
  const lessons={'MAT.2.3.2':structure,'MAT.2.3.3':design,'MAT.2.3.4':transforms,'MAT.2.3.5':liquid,'MAT.2.3.6':routes,'MAT.2.3.7':symmetry,'MAT.2.4.1':survey};
  window.MathGeo=(code,seed=0)=>lessons[code]?.(seed)||[];
})();
