'use strict';
const Access = {
  key:'pandalingo.access.v1',
  defaults(){
    return {speed:1, voice:100, effects:100, mic:true, listenMs:5500, tap:false,
      large:false, contrast:false, motion:window.matchMedia('(prefers-reduced-motion: reduce)').matches};
  },
  audio(el){
    el.muted=!this.p.voice;
    el.preservesPitch=true;
    el.playbackRate=this.p.speed;
    try { el.volume=this.p.voice/100; } catch {}
  },
  apply(){
    for(const key of ['large','contrast','motion'])
      document.documentElement.classList.toggle('pl-'+key,this.p[key]);
    if(Sfx.bus) Sfx.bus.gain.value=.54*this.p.effects/100;
    if(this.welcome){
      this.audio(this.welcome);
      if(!this.welcome.paused && this.welcome.readyState>=3)PV.talk(!this.welcome.muted,this.p.speed);
    }
  },
  mount(){
    this.p=this.defaults();
    const box=document.createElement('dialog');
    box.id='preferences';
    box.setAttribute('aria-labelledby','prefTitle');
    box.innerHTML='<form method="dialog"><header><h2 id="prefTitle">Ayarlar</h2><button>Tamam</button></header><div class="choices"></div><button type="reset">Varsayılana dön</button></form>';
    document.body.append(box);
    let saved;
    try { saved=JSON.parse(localStorage.getItem(this.key)); } catch {}
    const fields=[
      ['speed','Panda konuşma hızı',[[.75,'Yavaş'],[.9,'Biraz yavaş'],[1,'Normal'],[1.1,'Hızlı']]],
      ['listenMs','Dinleme üst sınırı',[[5500,'5,5 saniye'],[8000,'8 saniye'],[12000,'12 saniye']]],
      ['voice','Konuşma sesi'],['effects','Efekt sesi'],
      ['mic','Mikrofonla kontrol'],['tap','Dokunarak cevapla'],
      ['large','Büyük ders yazıları'],['contrast','Yüksek kontrast'],['motion','Hareketi azalt']
    ];
    const sync=()=>{
      for(const [k] of fields){
        const input=box.querySelector('[name="'+k+'"]');
        if(input.type==='checkbox') input.checked=this.p[k];
        else input.value=this.p[k];
        if(input.type==='range') input.nextElementSibling.textContent='%'+this.p[k];
        if(k==='listenMs') input.disabled=!this.p.mic;
      }
      this.apply();
    };
    const save=()=>{
      sync();
      try { localStorage.setItem(this.key,JSON.stringify(this.p)); } catch {}
    };
    for(const [k,title,options] of fields){
      const flag=typeof this.p[k]==='boolean';
      const label=document.createElement('label');
      label.textContent=title;
      const input=document.createElement(options?'select':'input');
      input.name=k;
      label.append(input);
      if(options) for(const [value,text] of options) input.add(new Option(text,value));
      else if(flag) input.type='checkbox';
      else {
        input.type='range'; input.step=5;
        label.append(document.createElement('output'));
      }
      const val=saved?.[k];
      if(options?options.some(([n])=>n===val):flag?typeof val==='boolean':Number.isInteger(val)&&val>=0&&val<=100)
        this.p[k]=val;
      input.oninput=()=>{
        this.p[k]=flag?input.checked:Number(input.value);
        if(k==='mic' && input.checked)Mic.blocked=false;
        save();
      };
      box.querySelector('.choices').append(label);
    }
    box.querySelector('.choices').append(box.querySelector('button[type=reset]'));
    box.querySelector('form').onreset=e=>{ e.preventDefault(); this.p=this.defaults(); Mic.blocked=false; save(); };
    box.onclose=()=>{
      if(this.p.motion) PV.pause();
      const node=document.querySelector('.screen.on .panda');
      if(node) Panda.set(node,node.dataset.pose||'idle');
      if(!this.p.motion) PV.resume();
    };
    for(const selector of ['#start','#map .mapTools']){
      const button=document.createElement('button');
      button.className='round-btn pl-settings';
      button.setAttribute('aria-label','Ayarlar');
      button.textContent='⚙';
      button.onclick=()=>box.showModal();
      document.querySelector(selector).prepend(button);
    }
    sync();
  },
  p:{}
};
