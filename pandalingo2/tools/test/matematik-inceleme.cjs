// Aynı URL üzerinden hem başlangıç sürümünü hem çalışma dalını denetler.
// Bir bulgu diğerlerinin ölçülmesini engellemez. Tek hata bile çıkışı 1 yapar.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:1024,height:768},reducedMotion:'reduce',locale:'tr-TR'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.goto(process.env.URL||'http://127.0.0.1:8765/pandalingo2/');
  await p.waitForSelector('[data-subject=math]');
  const report=await p.evaluate(()=>{
    const log=[],issues=[],check=(valid,info)=>{log.push(info);if(!valid)issues.push(info)};
    const M=MathSchool,all=M.catalog(),get=(c,n=0)=>M.lessons('MAT.2.'+c,n);
    D.set.daily=0;D.set.narrate=false;
    const d=M.data(),root=document.createElement('div');
    function mount(s){
      root.replaceChildren();const state={},api={root,state,value:null,after(){},onCleanup(){},save(){},say(){},tick(){},assist(){api.helped=true},select(v){api.value=v}};
      api.handler=s.mount(api);return api;
    }
    const one=q=>root.querySelector(q),men=q=>Array.from(root.querySelectorAll(q));
    const plus=(k,v)=>one('[data-'+k+'="'+v+'"]').click();
    const clean=x=>x.replace(/#[a-f0-9]{3,8}\b/gi,'').replace(/(?:fill|stroke)="[^"]*"/g,'');
    const bank=new Set(),sorted=new Set(),models=new Map(),mul=new Set(),div=new Set(),prompts=new Set(),first=new Set(),plain=new Set();
    let fixed=[],poor=[],probes=0,buttons=0,reads=0,leaks=0,skips=0,examples=0,detected=0;
    for(const {code} of all){
      const variants=new Map();
      for(let seed=0;seed<8;seed++){
        const steps=M.lessons(code,seed);
        for(const [i,s] of steps.entries()){
          if(!seed){
            first.add(s.prompt);M.start(code,i);
            const b=document.querySelector('[data-repeat]');
            buttons+=b.getAttribute('aria-label')==='Tekrar dinle';
            reads+=Number(!!window.MathClips?.[s.prompt]);
            const frame=document.querySelector('.mx-zone');
            if(s.assessed!==false&&frame.querySelector('.op-clue,.gx-tip,.cmp-peek,.pik-max,.pik-min'))leaks++;
          }
          if(s.assessed===false)continue;
          const api=mount(s);
          // Şıklar ve renkler hariç ilk görünüm. Bir cevabın sırası yalnızca sıralama görevinde anlamlıdır.
          const view=one('.pn-stage,.gx-scene,.op-head,.pik-groups,.gx-summary')?.innerHTML||'';
          const answer=s.id.startsWith('ayna')?s.solution.slice().sort():s.solution;
          const key=JSON.stringify([s.prompt,answer,s.question,s.ref,clean(view),
             men('.gx-line button').map(b=>b.textContent).sort().join('|')]);
          if(!variants.has(s.id))variants.set(s.id,new Set());
          variants.get(s.id).add(key);
          if(!seed){
            if(one('[data-pn=show]:enabled,[data-op=fix]:enabled'))skips++;
            if(['n11-pen','n11-sack','n11-ribbon','n11-apple'].includes(s.id)&&men('text').some(x=>/^(1 cm|1 kg|1 m|100 g)$/.test(x.textContent)))examples++;
          }
          if(s.id==='n8-exchange'&&s.rep==='banknot')bank.add(s.solution);
          if(s.id==='n8-value'&&Array.isArray(s.solution)&&s.solution.every((x,j,a)=>!j||(x-a[j-1])*(a[1]-a[0])>0))s.solution.forEach(x=>sorted.add(x));
          if(s.id.startsWith('kat-')){
            const key=one('.gx-wing path').getAttribute('d');
            if(!models.has(key))models.set(key,new Set());models.get(key).add(s.solution);
          }
        }
      }
      for(const [id,variantsOfStep] of variants){
        probes++;if(variantsOfStep.size===1)fixed.push(id);
        if(variantsOfStep.size<4)poor.push(id+'='+variantsOfStep.size);
      }
      delete d.runs[code];
    }
    const stats=set=>[set.size,[...set].join('').match(/\p{L}/gu).length,[...set].join('').length];
    for(let n=0;n<150;n++)for(const {code} of all){
      for(const s of M.lessons(code,n)){
        prompts.add(s.prompt);for(const k of ['prompt','hint','demo','success'])if(s[k])plain.add(s[k]);
        if(!s.assessed)continue;
        const f=s.success?.match(/^(\d+) (×|÷) (\d+) =/);
        if(f)(f[2]==='×'?mul:div).add((f[2]==='×'?[+f[1],+f[3]].sort((a,b)=>a-b):[+f[1],+f[3]]).join('/'));
        if(s.id==='op6-bol')div.add([s.question[0][0],s.question[0][2]].join('/'));
        if(s.id==='pik-pay')div.add([s.solution.length*s.solution[0],s.solution.length].join('/'));
      }
    }
    let misses=[];
    for(let b=2;b<=5;b++){
      for(let a=b;a<=10;a++)if(!mul.has(b+'/'+a))misses.push(a+'×'+b);
      for(let t=b;t<=20;t+=b)if(!div.has(t+'/'+b))misses.push(t+'÷'+b);
    }
    check(!misses.length,'İşlemler '+mul.size+'/30, '+div.size+'/25. Eksikler '+misses.join(' '));
    check(probes===141&&!poor.length,'Çeşit '+probes+', sabit '+fixed.length+', 4 altı '+poor.length+' '+poor.join(' '));
    check(!buttons&&first.size&&prompts.size&&!reads,'Dinle düğmesi '+buttons+', kayıt '+reads+'/184. Metin/harf/karakter ilk '+stats(first)+' tüm yönergeler '+stats(prompts)+' dört alan '+stats(plain));
    mount(get('1.3').find(s=>s.id==='n3-line2'));plus('pn','plus');plus('pn','plus');
    check(!men('text').some(x=>x.textContent==='42'),'Sayı yolunda işaret değeri kontrol öncesinde gizli');
    mount(get('1.2').find(s=>s.id==='n2-pack'));plus('pn','tie');plus('pn','tie');
    check(!root.textContent.includes('2 bağ'),'Puanlı bağlamada otomatik toplam yok');
    const basket=mount(get('2.4').find(s=>s.id==='pik-pay'));plus('pik','round');
    check(basket.helped,'Birer dağıt yardımlı '+!!basket.helped);
    check(!leaks,'Başlangıçta açık ipucu '+leaks);
    check(!skips&&examples===4,'Hazır tahmin '+skips+' · örnek '+examples+'/4');
    let scales=0,teaching=false;
    for(const s of get('2.6')){
      const api=mount(s);
      let visible=false;
      for(const v of [s.solution,...s.choices]){
        plus('op',v);
        if(one('.op-equal')||one('.op-pivot').textContent==='='||one('.op-scale').style.getPropertyValue('--tilt')!=='0deg')visible=true;
      }
      if(!s.assessed)teaching=visible;
      else{
        scales+=Number(visible);
        plus('op',s.solution);api.handler.correct?.(s.solution);
        if(!one('.op-equal'))detected++;
      }
    }
    check(scales===0&&teaching&&!detected,'Terazi sızıntısı '+scales+'/6, öğretim '+teaching+', kontrol sonrası eksik '+detected);
    let folded=0,aid=0;
    for(const s of get('3.7').slice(1)){
      const api=mount(s);
      if(s.id.startsWith('ayna')){
        const k=[2,3,6,7,10,11].find(x=>!s.solution.includes(x));plus('gx','p'+k);
        plus('gx','fold');folded+=Number(!!one('.gx-tip')||men('.gx-field button:enabled svg').length!==1);
      }else plus('gx','fold');
      if(api.helped)aid++;
    }
    check(!folded&&aid===5,'Katla sızıntısı '+folded+'/3, yardımlı '+aid+'/5');
    mount(get('3.7')[0]);const butterfly=one('.gx-wing path').getAttribute('d');
    models.delete(butterfly);
    check(models.size>=4&&[...models.values()].every(v=>v.size===2),'Kelebek dışında her iki türde şekil '+[...models.values()].filter(x=>x.size===2).length+' / '+models.size);
    mount(get('3.2')[0]);const cube=one('[data-gx=cube] rect');
    mount(get('3.3')[0]);const rect=one('.gx-scene rect[width="106"]'),scale=rect.parentElement.parentElement.transform.baseVal.consolidate().matrix;
    const ratio=+rect.getAttribute('width')*scale.a/(+rect.getAttribute('height')*scale.d);
    check(cube.getAttribute('width')===cube.getAttribute('height')&&Math.max(ratio,1/ratio)>=1.5,'Küp '+cube.getAttribute('width')+'×'+cube.getAttribute('height')+' · dikdörtgen '+Math.max(ratio,1/ratio).toFixed(2));
    check(get('1.7')[2].prompt.includes('iki eş parçaya kesilmiş'),'Pizza '+get('1.7')[2].prompt);
    const prices=new Map(),conflicts=[];
    for(let n=0;n<8;n++)for(const s of get('1.8',n)){
      const m=s.prompt.match(/^(.+) için tam (.+) öde/);
      const add=(key,value)=>{if(prices.has(key)&&prices.get(key)!==value)conflicts.push(key);prices.set(key,value);};
      if(m)add(m[1],m[2]);
      mount(s);for(const el of men('[data-pn^=pick]')){
        const t=el.textContent.match(/^(Kalem|Defter) (.+ TL)$/);if(t)add(t[1],t[2]);
      }
    }
    check(!conflicts.length,'Fiyat çelişkisi '+new Set(conflicts).size);
    const budget=get('1.8').at(-1);mount(budget);
    check(!/Kalem 2 TL|Defter 5 TL/.test(root.textContent)&&/ihtiyaç/.test(budget.prompt)&&/istek/.test(budget.success),'İhtiyaç/istek ve fiyatlar '+root.textContent);
    check([10,20,50,100,200].every(x=>bank.has(x)&&sorted.has(x)),'Tanıma '+bank.size+', sıralama '+sorted.size);
    const survey=get('4.1',1),n=survey[2].solution.reduce((a,b)=>a+b);
    mount(survey[2]);for(let i=0;i<n;i++)plus('gx','p0');
    const lines=men('.gx-edit span path').length,grouped=!!one('.gx-edit path[d*="L62"]');
    let full=true;for(let j=0;j<8;j++){
      const a=get('4.1',j);
      mount(a[2]);const total=a[1].solution.length;
      for(let i=0;i<total;i++)plus('gx','p0');
      if(men('.gx-edit span path').length!==total)full=false;
    }
    const votes=Array.from({length:8},(_,i)=>get('4.1',i));
    check(full&&lines===n&&grouped&&votes.every(a=>Math.max(...a[2].solution)>=5&&a[1].prompt.includes(String(a[1].solution.length))),'Çetele '+survey[2].solution+', '+lines+'/'+n+' çizgi, beşli '+grouped);
    d.records['MAT.2.4.1']={answers:['tally','freq','chart'].map(rep=>({attempts:1,rep}))};
    const parent=MathParent.view();
    check(!/tally|freq|chart/.test(parent)&&parent.includes('Çetele, Sıklık tablosu, Şekil grafiği'),'Ham veli etiketi '+(parent.match(/tally|freq|chart/g)||[]).length);
    // Geçerli bir kapanıştan yalnızca yardımsız yanıt sayısını değiştir.
    const code='MAT.2.3.2';
    function finish(count){
      const r={rev:2,seed:0,answers:[],step:{state:{},i:0}};
      const seq=M.sequence?.(code,r)||get('3.2');r.step.i=seq.length;
      r.answers=seq.map(s=>({id:s.id,rep:s.rep,test:s.assessed,independent:!!s.assessed&&count-->0,first:s.follow?s.solution:undefined,answer:s.follow?.solution??s.solution}));
      d.runs[code]=r;M.start(code);const retry=!!document.querySelector('[data-retry]');
      M.map();return [!!d.records[code],D.bamboo,retry,!!document.querySelector('.mx-stop.visited[data-math-code="'+code+'"]')];
    }
    D.bamboo=0;const zero=finish(0);delete d.records[code];D.bamboo=0;
    const below=finish(2);delete d.records[code];D.bamboo=0;
    const pass=finish(3),again=finish(0);
    check([zero,below].every(a=>!a[0]&&a[1]===0&&a[2]&&!a[3])&&pass[0]&&pass[1]===15&&pass[3]&&again[0]&&again[1]===15,'Bitiş/bambu/tekrar/işaret '+JSON.stringify({zero,below,pass,again}));
    const oldRecord=d.records[code];
    check(!!oldRecord&&oldRecord.independent===3&&oldRecord.total===5,'Başarısız tekrarda eski sonuç korunur');
    const old={seed:0,answers:[{id:'ayir',rep:'parçalama',answer:'box'},{id:'cati',rep:'parçalama',answer:'ridge'}],step:{state:{},id:'fener',i:2,attempts:0}};
    d.runs[code]=old;M.start(code);check(M.validRun(code,old)&&old.step.id==='fener'&&old.answers.length===2,'Eski oturum '+old.step.id);
    const legacyCode='MAT.2.1.8', legacy={seed:0,answers:[{id:'n8-intro',rep:'kuruş',answer:[25,25]},{id:'n8-together',rep:'lira',answer:[50,50]},{id:'n8-exchange',rep:'lira',answer:[25,25,25,25]}],step:{state:{},id:'n8-ticket',i:3,attempts:0}};
    const valid=M.validRun(legacyCode,legacy);d.runs[legacyCode]=legacy;M.start(legacyCode);
    check(valid&&M.validRun(legacyCode,legacy)&&legacy.step.id==='n8-ticket'&&legacy.answers[2].answer.length===4,'Değişen Kumbara örneğinde eski yanıt duruyor');
    const fruit='MAT.2.1.6';
    M.start(fruit,5);
    const press=s=>document.querySelector(s).click();
    for(let i=0;i<34;i++)press('[data-pn=minus]');
    press('[data-pn=show]');press('[data-pn=pick0]');press('[data-check]');
    const feedback=document.querySelector('.mx-feedback').innerText;
    if(d.runs[fruit].step.first){
      press('[data-pn=plus]');press('[data-pn=show]');press('[data-pn=pick0]');press('[data-check]');
    }
    const result=d.runs[fruit].answers.at(-1);
    check(!result?.independent&&result?.estimates?.[0]?.near===false&&feedback.includes('49')&&MathParent.view().includes('Yakın tahmin'),'50 yerine 1, yardımsız '+result?.independent+', '+feedback);
    check(M.distance&&[24,25,100,101].every((g,i)=>M.distance({actual:50},[g]).near===[false,true,true,false][i]),'Tahmin sınırları');
    // Çocuğun yanıtı doğru olsa da katlamayla sağladığı kontrol bağımsız sayılmaz.
    const sym='MAT.2.3.7';M.start(sym,3);
    for(const v of get('3.7')[3].solution)press('[data-gx=p'+v+']');
    press('[data-gx=fold]');press('[data-check]');
    const answer=d.runs[sym].answers.at(-1);
    check(answer?.help&&!answer.independent,'Katlama yardımı kayda geçiyor');
    return {log,issues};
  });
  console.log(report.log.join('\n'));assert.deepEqual(errors,[]);assert.deepEqual(report.issues,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
