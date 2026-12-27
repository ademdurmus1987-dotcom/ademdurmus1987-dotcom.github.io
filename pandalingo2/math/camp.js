/* Kamp Çantası. Modeller dik izdüşümle çizilir. Dönüş, renk ve boyut
   cevaptan bağımsızdır. Bir nesneyi döndürmek cevap vermek sayılmaz. */
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const paints = {
    coral: [255, 85, 104], mint: [28, 207, 164], lake: [48, 165, 252],
    honey: [255, 183, 31], iris: [135, 99, 248], milk: [255, 247, 222],
    pine: [22, 112, 117], bark: [109, 63, 99], peach: [252, 124, 45]
  };
  // ad, cisim, renk, kaplama, boy, yatay ve düşey açılar
  const toys = {
    ball: ['Plaj topu', 'orb', 'coral', 'beach', 1, .35, -.66],
    bead: ['Misket', 'orb', 'lake', 'swirl', .74, .45, .34],
    marble: ['Cam bilye', 'orb', 'mint', 'swirl', .8, .32, .34],
    globe: ['Küre modeli', 'orb', 'iris'],
    bubble: ['Boncuk', 'orb', 'honey', 'swirl', .72, -.6, .6],
    red: ['Kırmızı top', 'orb', 'coral', 'seam', .95],
    tennis: ['Tenis topu', 'orb', 'mint', 'seam', .88, .4, -.4],
    paper: ['Kâğıt daire', 'sheet', 'mint', '', .91, -.32, 0],
    dot: ['Yuvarlak etiket', 'sheet', 'coral', '', .83, .22, .25],
    block: ['Oyuncak küp', 'cube', 'honey', 'block'],
    dice: ['Oyun zarı', 'cube', 'coral', 'dots', .9, -.58, -.42],
    cube: ['Küp modeli', 'cube', 'lake'],
    cup: ['Kutu', 'cylinder', 'mint', 'jar'],
    drum: ['Davul', 'cylinder', 'coral', 'drum', .87, .18, -.34],
    jar: ['Kalem kutusu', 'cylinder', 'lake', 'jar', 1, .28, -.47],
    cylinder: ['Silindir modeli', 'cylinder', 'honey'],
    long: ['Kare prizma modeli', 'square', 'iris'],
    pack: ['Kare tabanlı kutu', 'square', 'lake', 'pack', .94, -.45, -.62],
    book: ['Kitap', 'rect', 'iris', 'book', .92, -.8, -.35],
    rect: ['Dikdörtgen prizma modeli', 'rect', 'mint'],
    case: ['İlk yardım kutusu', 'rect', 'coral', 'first', 1, -.38, -.22],
    tent: ['Çadır', 'tri', 'honey', 'tent', 1, -.69, -.21],
    tri: ['Üçgen prizma modeli', 'tri', 'coral'],
    roof: ['Çatı', 'tri', 'lake', 'roof', .92, .87, -.48]
  };
  const half = {cube:[.62,.62,.62], square:[.45,.89,.45], rect:[.84,.57,.31],
                tri:[.78,.67,.58], sheet:[.94,.94,.024], cylinder:[.66,.81,.66]};
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  // Ortonormal yerel eksenler. Her pikselde önden gelen ışının en yakın
  // kesişimi hesaplanır. Küre, silindir, düz daire ve prizma ayrı yüzeylerdir.
  // Tekrarlanan modele, aynı boyutta yeni tuval açıldığında yeniden ışın göndermeyiz.
  // Önbellekte yalnızca sabit ilk görünüşler kalır (en çok 10 küçük tuval).
  const stills=new Map();
  function draw(canvas, id, yaw, pitch, moving = false) {
    const [,shape,color,skin,scale=1] = toys[id];
    const side = moving ? clamp(Math.round(canvas.clientWidth*.84),128,208) : clamp(Math.ceil(Math.min(canvas.clientWidth||110,canvas.clientHeight||110)*1.9),160,430);
    if (canvas.width !== side) canvas.width = canvas.height = side;
    const ctx=canvas.getContext('2d'), cacheKey=id+'-'+side;
    const cacheable=!moving&&yaw===(toys[id][5]??.57)&&pitch===(toys[id][6]??-.35);
    if(cacheable && stills.has(cacheKey)) {ctx.putImageData(stills.get(cacheKey),0,0);return;}
    const cos = Math.cos(yaw), sin = Math.sin(yaw), c = Math.cos(pitch), s = Math.sin(pitch);
    const X = [cos, sin*s, -sin*c], Y = [0, c, s], Z = [sin, -cos*s, cos*c];
    const [a,b,d] = half[shape] || [1,1,1];
    const round = shape === 'orb', tube = shape === 'cylinder', flat = shape === 'sheet';
    const triangular = shape === 'tri';
    const planes = [];
    function plane(i,j,k,dist,face) {
      const len = Math.hypot(i,j,k);
      const x=(i*X[0]+j*Y[0]+k*Z[0])/len, y=(i*X[1]+j*Y[1]+k*Z[1])/len, z=(i*X[2]+j*Y[2]+k*Z[2])/len;
      planes.push([x,y,z,dist/len,face]);
    }
    if (tube) { plane(0,1,0,b,1); plane(0,-1,0,b,1); }
    else if (flat) { plane(0,0,1,d,2); plane(0,0,-1,d,2); }
    else if (!round) {
      for (const sign of [-1,1]) {
        plane(0,0,sign,d,2);
        if (triangular) plane(sign,-a/(2*b),0,a/2,0);
        else { plane(sign,0,0,a,0); plane(0,sign,0,b,1); }
      }
      if (triangular) plane(0,1,0,b,1);
    }
    const data=ctx.createImageData(side,side), pix=data.data;
    const unit = 2.36 / side / scale, center = (side - 1) / 2;
    const axis = flat ? Z : Y;
    const radial = Math.max(0,1-axis[2]*axis[2]);
    const radius = round ? .974 : a;
    const stripes = [paints.coral,paints.milk,paints.honey,paints.milk,paints.lake,paints.milk,paints.mint,paints.milk];
    const base = paints[color];
    for (let j=0;j<side;j++) {
      const y=(j-center)*unit;
      for (let i=0;i<side;i++) {
        const x=(i-center)*unit, rr=x*x+y*y;
        let front=10, back=-10, face=-1, nx=0,ny=0,nz=0;
        if (round) {
          if (rr>radius*radius) continue;
          front=Math.sqrt(radius*radius-rr);
          nx=x/radius; ny=y/radius; nz=front/radius;
        } else {
          if (tube || flat) {
            const offset = x*axis[0] + y*axis[1], h = offset*axis[2], f = rr-offset*offset-radius*radius;
            if (radial < 1e-7) { if (f>0) continue; }
            else {
              const delta = h*h-radial*f;
              if (delta<0) continue;
              const z=Math.sqrt(delta);
              front=(h+z)/radial; back=(h-z)/radial;
              const t=offset+front*axis[2];
              nx=(x-t*axis[0])/radius; ny=(y-t*axis[1])/radius; nz=(front-t*axis[2])/radius;
            }
          }
          for (let k=0;k<planes.length;k++) {
            const p=planes[k], r=p[3]-x*p[0]-y*p[1];
            if (Math.abs(p[2])<1e-7) { if (r<0) { front=-11; break; } }
            else if (p[2]>0) {
              const z=r/p[2];
              if (z<front) { front=z; nx=p[0]; ny=p[1]; nz=p[2]; face=p[4]; }
            } else back=Math.max(back,r/p[2]);
          }
          if (front<back || front>=10) continue;
        }
        const u=x*X[0]+y*X[1]+front*X[2], v=y*Y[1]+front*Y[2], w=x*Z[0]+y*Z[1]+front*Z[2];
        const U=u/a,V=v/b,W=w/d;
        let paint=base, shine=0, edge=1, gloss=1;
        if (round) {
          if (skin==='beach') {
            const p=(Math.atan2(u,w)/TAU+1)*8;
            paint=Math.abs(v)>.942 ? paints.coral : stripes[Math.floor(p)%8];
            if ((Math.abs(p-Math.round(p))<.015 && Math.abs(v)<.942) || Math.abs(Math.abs(v)-.942)<.008) edge=.84;
          } else if (skin==='seam') {
            if (Math.abs(Math.abs(v)-.43-.35*(u*u-w*w))<.044) paint=paints.milk;
          } else if (skin==='swirl') {
            const band=v+.46*Math.sin(u*3.3+w*1.9);
            if (Math.abs(band)<.16) paint=band<0 ? paints.milk : paints.iris;
            gloss=1.7;
            shine=65*Math.max(0,1-4*Math.abs(.76-nz))*Math.max(0,y+x);
          }
        } else if (tube) {
          if (face===1) {
            const r=Math.hypot(u,w)/a;
            if (skin) paint=skin==='drum'?paints.milk:paints.honey;
            if (r>.93) shine=28;
            if (r>.80 && r<.87) edge=.86;
          } else {
            if (skin==='jar') {
              if (V<-.72 || V>.8) paint=paints.honey;
              if (V<-.72 && Math.cos(42*Math.atan2(u,w))>.1) edge=.94;
              if (Math.abs(V+.72)<.035 || Math.abs(V-.8)<.033) edge=.7;
              if (Math.abs(V)<.28 && Math.abs(U)<.58 && W>0 && Math.abs(U*1.4)+Math.abs(V*2.6)<.77) paint=paints.milk;
            } else if (skin==='drum') {
              if (Math.abs(V)>.71) paint=paints.honey;
              else if (Math.abs(V-.72*Math.sin(Math.atan2(u,w)*6))<.09) paint=paints.milk;
            }
            shine+=Math.max(0,Math.abs(V)-.925)*410;
          }
        } else if (flat) {
          if (face===-1) edge=.62;
          else if (Math.hypot(U,V)>.963) shine=26;
        } else {
          const A=face===0 ? W : U, B=face===1 ? W : V;
          const m=triangular ? Math.max(face===2?Math.abs(U)+(1-V)*.5:Math.abs(W),Math.abs(V)):Math.max(Math.abs(A),Math.abs(B));
          if (m>.91) edge=.89;
          if (m>.86 && m<.92) shine+=26;
          if (skin==='dots') {
            const ax=Math.abs(A), ay=Math.abs(B);
            if ((face===0 && Math.hypot(ax-.43,ay-.43)<.16)
             || (face===1 && Math.hypot(ax,ay)<.19)
             || (face===2 && (Math.hypot(A-.4,B+.4)<.165 || Math.hypot(A+.4,B-.4)<.165))) paint=paints.milk;
          } else if (skin==='block') {
            if (m>.7 && m<.82) paint=paints.peach;
            if (Math.hypot(A,B)<.48+.13*Math.cos(5*Math.atan2(A,-B))) paint=paints.milk;
          } else if (skin==='book') {
            if (face!==2 && Math.abs(W)<.68 && !(face===0 && U<0)) paint=paints.milk;
            if (face===2 && Math.abs(U)<.6 && (Math.abs(V+.49)<.095 || Math.abs(V+.21)<.05)) paint=paints.milk;
          } else if (skin==='pack') {
            if (Math.abs(A)<.17 || Math.abs(B)<.1) paint=paints.honey;
          } else if (skin==='tent') {
            if (face===2 && Math.abs(U)<.39*(V+.63)) paint=paints.pine;
            if (face===0 && Math.abs(W)>.81) paint=paints.peach;
            if (V>.8) paint=paints.peach;
          } else if (skin==='first' && face===2 && ((Math.abs(U)<.11 && Math.abs(V)<.58) || (Math.abs(U)<.4 && Math.abs(V)<.16))) paint=paints.milk;
          else if (skin==='roof' && face===0 && Math.abs((V+1)*4%1)<.14) edge=.8;
        }
        const light = -.47*nx-.73*ny+.5*nz;
        const k=(.77+.23*light-.068*y+.035*front)*edge;
        const spec=Math.max(0,-.31*nx-.44*ny+.842*nz);
        shine+= Math.max(light-.46,0)*68 + (round ? gloss*161*Math.pow(spec,67):46*Math.pow(spec,16));
        const idx=4*(j*side+i);
        pix[idx]=paint[0]*k+shine+10;
        pix[idx+1]=paint[1]*k+shine+4;
        pix[idx+2]=paint[2]*k+shine+22-15*light;
        pix[idx+3]=255;
      }
    }
    ctx.putImageData(data,0,0);
    if(cacheable) {
      if(stills.size>=10) stills.delete(stills.keys().next().value);
      stills.set(cacheKey,data);
    }
  }

  function pine(x,y,scale,color){
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path d="M-4 0L0 -52L4 0Z" fill="#945248"/>
      <path d="M-21 -16Q-26 -16 -21 -23L-12 -35H-15Q-19 -35 -15 -41L-8 -52H-10Q-13 -52 -10 -57L-3 -72Q0 -77 3 -72L11 -57Q13 -52 10 -52H8L15 -41Q19 -35 15 -35H12L21 -23Q26 -16 21 -16Q0 -10 -21 -16" fill="${color}"/>
      <path d="M-21 -16Q-26 -16 -21 -23L-12 -35H-15Q-19 -35 -15 -41L-8 -52H-10Q-13 -52 -10 -57L-3 -72Q-1 -75 0 -74L-2 -48L3 -45L-3 -30L2 -28L-1 -14Z" fill="#d4ff8b" opacity=".28"/></g>`;
  }
  const sky = `<svg class="cmp-sky" viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true">
    <g fill="white" opacity=".8">
      <path d="M23 44Q21 29 39 31Q42 12 62 14Q80 15 82 30Q93 25 104 36Q111 47 96 47H35Q23 47 23 44"/>
      <path d="M468 54Q471 40 484 44Q489 28 504 30Q518 30 520 45Q539 42 539 55Q538 61 526 61H477Q468 61 468 54"/>
    </g>
    <path d="M0 149L78 79Q92 65 104 79L128 97L177 40Q189 24 201 39L275 130L334 101L432 54Q444 44 455 56L540 127L600 95V180H0Z" fill="#89c7e7"/>
    <path d="M151 70L177 40Q189 24 201 39L226 70L201 60L190 71L174 59Z" fill="#e3faff"/>
    <path d="M0 82Q104 83 181 115Q270 150 389 101Q499 61 600 84V180H0Z" fill="#83d9b0"/>
    <path d="M0 130Q156 105 300 127Q496 97 600 130V180H0Z" fill="#b9e678"/>
    ${pine(65,132,1,'#36ad83')}${pine(106,120,.65,'#54bc97')}${pine(526,131,1.12,'#36ad83')}${pine(490,120,.68,'#54bc97')}
    <path d="M0 116Q73 143 159 140Q398 150 600 108V180H0Z" fill="#84cf6b"/>
    ${pine(16,150,1.45,'#188475')}${pine(580,142,1.32,'#188475')}${pine(558,157,.89,'#209672')}
    <path d="M0 159Q153 125 326 145Q422 156 600 145V180H0Z" fill="#d3ef8b"/>
    <path d="M99 174Q194 137 273 141Q334 138 504 171Q302 183 99 174" fill="#f7e39b"/>
    <path d="M66 159l-6 -7m6 7l3 -10m8 10l4 -5m434 12l-4 -7m9 5l3 -11m0 10l6 -5" stroke="#53ae55" stroke-width="4" stroke-linecap="round"/>
    <g fill="#fffbdd"><circle cx="124" cy="156" r="4"/><circle cx="137" cy="161" r="3"/><circle cx="550" cy="162" r="4"/></g></svg>`;
  const bag = `<svg class="cmp-pack" viewBox="0 0 170 170" aria-hidden="true">
    <defs>
      <linearGradient id="cmp-teal" x2=".26" y2="1"><stop stop-color="#64eedc"/><stop offset=".51" stop-color="#1bc99f"/><stop offset="1" stop-color="#009374"/></linearGradient>
      <linearGradient id="cmp-gold" x2=".1" y2="1"><stop stop-color="#ffefac"/><stop offset=".41" stop-color="#ffcc47"/><stop offset="1" stop-color="#f78e24"/></linearGradient>
    </defs>
    <ellipse fill="#77442b" cx="85" cy="155" rx="73" ry="8" opacity=".23"/>
    <g stroke-width="4.2" stroke-linejoin="round" stroke="#195365">
      <path fill="#08716e" d="M37 55Q8 50 13 118Q15 143 35 135L137 138Q168 138 151 69Q144 44 132 54Z"/>
      <g class="cmp-flap"><path fill="none" stroke-width="11" d="M66 38C60 7 110 7 104 38"/>
        <rect x="20" y="32" width="130" height="61" rx="20" fill="url(#cmp-teal)"/>
        <path d="M30 40Q57 29 117 38" stroke="#9effec" fill="none" stroke-linecap="round"/>
        <path fill="url(#cmp-gold)" d="M49 34H66V75H49ZM105 34H122V75H105Z"/>
      </g>
      <path d="M30 63Q23 144 35 149Q84 161 131 149Q148 143 140 64Z" fill="url(#cmp-teal)"/>
      <ellipse cx="85" cy="64" rx="57" ry="14" fill="#133e52" stroke="#0b8070"/>
      <path d="M27 64Q83 95 142 64" fill="none" stroke="#fdf1bf" stroke-width="6" stroke-dasharray="5 3"/>
      <path d="M13 102L34 98L36 147Q13 148 13 138ZM136 98L157 102V138Q157 148 134 147Z" fill="url(#cmp-gold)"/>
      <rect x="42" y="91" width="86" height="54" rx="13" fill="url(#cmp-gold)"/>
      <path d="M47 104H123" stroke="#aa5422" stroke-width="4"/><rect x="56" y="101" width="8" height="13" rx="3" fill="#fff9db" stroke-width="2"/>
      <path d="M83 115Q75 104 67 114Q60 120 74 127M101 127Q111 116 103 111Q94 105 88 115" fill="#3e3458" stroke="none"/>
      <ellipse cx="86" cy="125" rx="17" ry="14" fill="#fffbed" stroke-width="2.5"/>
      <path d="M78 125l1 -3m14 3l-1 -3M85 129h2" stroke="#3e3458" stroke-width="5" stroke-linecap="round"/>
    </g></svg>`;
  const basket=`<svg class="cmp-wicker" viewBox="0 0 260 82" aria-hidden="true">
    <defs><linearGradient id="cmp-cane" x2=".15" y2="1"><stop stop-color="#ffcb71"/><stop offset="1" stop-color="#e98c2f"/></linearGradient></defs>
    <path d="M8 16Q15 65 37 73Q131 84 223 73Q244 65 252 16" fill="url(#cmp-cane)" stroke="#884720" stroke-width="5"/>
    <path d="M13 29Q130 44 246 29M19 48Q135 63 240 48" fill="none" stroke="#ab5c1c" stroke-width="4"/>
    <path d="M28 21L35 48M60 21L63 50M95 21L96 52M128 21V53M164 21L163 52M198 21L195 50M230 21L223 49M48 53L51 69M82 56L84 74M114 56L115 74M148 56L146 74M181 56L179 74M212 56L210 69" fill="none" stroke="#ffe6aa" stroke-width="13" opacity=".74"/>
    <path d="M10 10Q130 24 250 10" fill="none" stroke="#824523" stroke-width="19" stroke-linecap="round"/>
    <path d="M10 9Q130 23 250 9" fill="none" stroke="#ffca56" stroke-width="11" stroke-linecap="round"/></svg>`;
  const tick = '<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill="currentColor"/><path d="m7 14 5 5 9-10" fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/></svg>';
  const turn = '<svg viewBox="0 0 36 32" aria-hidden="true"><path d="M12 9C2 10 -1 19 10 23C17 26 32 25 33 18Q34 12 23 9M28 4L21 9L26 15" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const toy = id => `<span class="cmp-toy" data-camp-toy="${id}"><canvas aria-hidden="true" width="210" height="210"></canvas></span>`;
  const model = id => `<button type="button" class="cmp-model" aria-label="${toys[id][0]} nesnesini çevir">${toy(id)}<span class="cmp-turn">${turn}</span></button>`;
  const choice = id => `<button type="button" data-camp-item="${id}" aria-label="${toys[id][0]}" aria-pressed="false">${toy(id)}<span class="cmp-tick">${tick}</span></button>`;

  function board(api, step) {
    const {root,state,save,select,after,tick:tap} = api;
    const {ref,items,solution,basket:sort,example} = step;
    const reduced = calm.matches;
    const multi=Array.isArray(solution), first=step.id==='bag';
    let selected=api.value ?? (multi?[]:null), picked=sort ? state.picked : null, done=false;
    const scene = sort ?
      `<button type="button" class="cmp-bin" data-camp-basket aria-label="Sepete koy">${toy('ball')}<span class="cmp-space"></span>${basket}</button>`
      : (first ? bag : '')+model(ref)+(example?'<span class="cmp-becomes" aria-hidden="true"></span>'+model('globe'):'');
    root.innerHTML=`<div class="pcamp${first?' cmp-first':''}${example?' cmp-example':''}${sort?' cmp-sort':''}">
      <div class="cmp-show">${sky}${scene}</div>
      ${example?'<button class="cmp-spin" data-camp-item="pair">'+turn+' Birlikte çevir</button>':
        '<div class="cmp-deck">'+items.map(choice).join('')+'</div>'}
      </div>`;
    const el=root.firstElementChild;
    const frameMap=new Map(), controls = new Map();
    let gest=null, ghost=null, alive=true;
    const find = id => el.querySelector('[data-camp-item="'+id+'"]');
    function refresh() {
      for(const id of items) {
        const b=find(id);
        const active=sort?id===(picked || selected):multi?selected.includes(id):selected===id;
        b.setAttribute('aria-pressed',String(active));
        b.classList.toggle('cmp-good',active && done);
      }
      if (sort) {
        const space=el.querySelector('.cmp-space');
        if (selected) {
          space.innerHTML=toy(selected);
          const [, , , , , y=.57,p=-.35]=toys[selected];
          draw(space.querySelector('canvas'), selected, y, p);
          el.classList.add('cmp-inside');
        } else { space.replaceChildren(); el.classList.remove('cmp-inside'); }
        el.classList.toggle('cmp-ready',!!picked);
      }
    }
    function put(id) {
      if(!id || done || selected===id) return;
      selected=id; state.picked=picked=null;
      select(id); refresh();
    }
    function pick(id) {
      if(done) return;
      if (sort) {
        selected=null;
        state.picked=picked=picked===id?null:id;
        select(null); save(); refresh(); return;
      }
      if (multi) {
        selected=selected.includes(id)?selected.filter(v=>v!==id):[...selected.slice(1-solution.length),id];
        select(selected.length===solution.length?[...selected]:null);
        state.group=[...selected]; save();
      } else {
        selected=id; select(id);
      }
      refresh();
    }
    function view(id) {
      const ctl=controls.get(id);
      if(ctl) ctl.show(ctl.yaw+TAU*.46,ctl.pitch-.74,820);
    }
    function compare() {
      if (done) return;
      for (const id of [ref,'globe']) {
        const ctl=controls.get(id); ctl.show(ctl.yaw+TAU*.68,ctl.pitch-.86,1220);
      }
      el.classList.add('cmp-align');
      selected='pair';select(selected);
    }
    function sideBySide() {
      for (const [id,ctl] of controls) {
        if (toys[id][1]==='sheet') ctl.show(Math.PI*.485,0,890);
        else if (toys[id][1]==='orb') ctl.show(ctl.yaw+1.64,ctl.pitch-.68,890);
      }
    }
    function support(level=1) {
      if(example) { compare(); return; }
      if (sort) {
        el.querySelector('.cmp-bin').classList.add('cmp-peek');
        if(level>1) find(solution).classList.add('cmp-peek');
        return;
      }
      if (items.some(id=>toys[id][1]==='sheet')) sideBySide();
      else {
        const target=controls.get(ref);
        if (target) target.show(.88,-.68,860);
        for (const id of items) controls.get(id).show(.88,-.68,860);
      }
      if(level>1) for (const id of multi?solution:[solution]) find(id).classList.add('cmp-peek');
    }
    function stop(ctl) {
      if(frameMap.has(ctl)) cancelAnimationFrame(frameMap.get(ctl));
      frameMap.delete(ctl);
    }
    function clearDrag(){
      if (ghost) ghost.remove();
      ghost=null; gest=null;
      el.classList.remove('cmp-dragging');
    }
    for (const box of el.querySelectorAll('[data-camp-toy]')) {
      const id=box.dataset.campToy;
      const canvas=box.querySelector('canvas'), b=box.closest('button');
      const [, , , , , y=.57,p=-.35]=toys[id];
      const ctl={yaw:y,pitch:p,show(yaw,pitch,ms=0){
        stop(this);
        if (!ms || reduced) {
          this.yaw=yaw; this.pitch=pitch;
          draw(canvas,id,yaw,pitch); return;
        }
        const start=performance.now(),y0=this.yaw,p0=this.pitch;
        const paint=now=>{
          if(!alive || !canvas.isConnected) return;
          const t=clamp((now-start)/ms), ease=t*t*(3-2*t);
          this.yaw=y0+(yaw-y0)*ease; this.pitch=p0+(pitch-p0)*ease;
          draw(canvas,id,this.yaw,this.pitch,t<1);
          if(t<1) frameMap.set(this,requestAnimationFrame(paint)); else frameMap.delete(this);
        };
        frameMap.set(this,requestAnimationFrame(paint));
      }};
      controls.set(id,ctl); ctl.show(y,p);
      if(b.hasAttribute('data-camp-basket')) continue;
      let moved=false;
      const fromDeck=b.hasAttribute('data-camp-item');
      b.addEventListener('pointerdown',e=>{
        if(gest || !e.isPrimary || e.button!==0 || done) return;
        stop(ctl); moved=false;
        gest={n:e.pointerId,x:e.clientX,y:e.clientY,yaw:ctl.yaw,pitch:ctl.pitch};
        b.setPointerCapture(e.pointerId);
      });
      b.addEventListener('pointermove',e=>{
        if(!gest || gest.n!==e.pointerId || done) return;
        const dx=e.clientX-gest.x,dy=e.clientY-gest.y;
        if(!moved && Math.hypot(dx,dy)<7) return;
        moved=true;
        if (sort && fromDeck) {
          if(!ghost) {
            ghost=canvas.cloneNode();
            ghost.getContext('2d').drawImage(canvas,0,0);
            ghost.className='cmp-flying'; el.append(ghost);
            el.classList.add('cmp-dragging');
          }
          const r=el.getBoundingClientRect();
          ghost.style.left=(e.clientX-r.left)+'px';
          ghost.style.top=(e.clientY-r.top)+'px';
        } else {
          ctl.yaw=gest.yaw+dx*.025; ctl.pitch=gest.pitch-dy*.025;
          if (!frameMap.has(ctl)) frameMap.set(ctl,requestAnimationFrame(()=>{
            frameMap.delete(ctl); if (alive) draw(canvas,id,ctl.yaw,ctl.pitch,true);
          }));
        }
      });
      b.addEventListener('pointerup',e=>{
        if(!gest || gest.n!==e.pointerId) return;
        if (moved && !done) {
          if(ghost) {
            const rect=el.querySelector('.cmp-bin').getBoundingClientRect();
            if(e.clientX>=rect.left && e.clientX<=rect.right && e.clientY>=rect.top && e.clientY<=rect.bottom){
              put(id); tap();
            }
          } else { ctl.show(ctl.yaw,ctl.pitch); if(example) compare(); }
        }
        clearDrag();
      });
      b.addEventListener('pointercancel',clearDrag);
      b.addEventListener('lostpointercapture',e=>{if (gest?.n===e.pointerId) clearDrag();});
      b.addEventListener('click',e=>{
        if(done || (moved && e.detail!==0)) { moved=false; return; }
        if(example) compare();
        else if(fromDeck) pick(id);
        else view(id);
      });
    }
    if(multi && !api.value && Array.isArray(state.group)) selected=state.group;
    if(sort) el.querySelector('[data-camp-basket]').onclick=()=>put(picked || selected);
    if(example) {
      find('pair').onclick=compare;
      if (selected) el.classList.add('cmp-align');
      else after(()=>{ if(alive && !selected) view('ball'); },280);
    }
    refresh();
    if (api.attempts && !example && !sort) support(api.attempts);
    api.onCleanup(()=>{
      alive=false; for(const n of frameMap.values()) cancelAnimationFrame(n);
      frameMap.clear(); clearDrag();
    });
    return {
      wrong(value,attempts){support(attempts);},
      help(level){support(level);},
      correct(){done=true; refresh(); el.classList.add('cmp-solved');}
    };
  }
  window.MathCampProof=value=>(Array.isArray(value)?value:[value]).filter(id=>Object.hasOwn(toys,id)).map(toy).join('');
  window.MathCampPaint=canvas=>{
    const id=canvas.parentElement.dataset.campToy, [, , , , , y=.57,p=-.35]=toys[id];
    draw(canvas,id,y,p);
  };
  function make(spec) {
    const step={rep:'nesneden-modele',assessed:true,transfer:false,items:[],...spec};
    const {solution}=step;
    step.mount=api=>board(api,step);
    step.check=value=>{
      const group=Array.isArray(solution);
      const ok=group?Array.isArray(value) && value.length===solution.length && solution.every(k=>value.includes(k)):value===solution;
      if(ok) return {ok:true, success:step.success};
      const hasSheet=(Array.isArray(value)?value:[value]).some(id=>toys[id]?.[1]==='sheet');
      return {ok:false,hint:hasSheet?'Kâğıt yandan ince görünür. Top her yönden yuvarlak. Top hangisine benziyor?':step.hint};
    };
    return step;
  }
  window.MathCamp=(seed=0)=>[
    make({id:'bag',title:'Kamp çantası',prompt:'Topla aynı biçimde olanı bul.',
      ref:'ball',items:['block','globe','cup'],solution:'globe',assessed:false,
      hint:'Topu parmağınla çevir. Düz bir yüzü var mı?',
      demo:'Küpün köşeleri var. Kutunun altı düz. Top ise her yandan yuvarlak.',
      success:'Top her yönden yuvarlak. Biçimi küreye benziyor.'}),
    make({id:'spin',title:'Ben göstereyim',prompt:'Topu ve küreyi birlikte çevirelim.',
      ref:'ball',example:true,solution:'pair',assessed:false,rep:'inceleme',
      hint:'Topu parmağınla çevir ya da düğmeye dokun.',
      demo:'İkisi de her yönden yuvarlak kalıyor.',
      success:'Renkler değişse de ikisinin biçimi aynı.'}),
    make({id:'basket',title:'Birlikte yapalım',prompt:'Miskete, sonra topun sepetine dokun.',
      items:['bead','dice','jar'],basket:true,solution:'bead',assessed:false,rep:'gruplama',
      hint:'Topun yanında onun gibi yuvarlak bir nesne olmalı.',
      demo:'Küçük mavi misketi alıp sepete bırakalım.',
      success:'Büyük top da küçük misket de küreye benziyor.'}),
    make({id:'round',title:'Şimdi sen',prompt:'Top gibi olan iki nesneyi seç.',
      ref:'ball',items:['paper','red','drum','marble'],solution:['red','marble'],rep:'gruplama',
      hint:'Biri küçük, diğeri büyük. İkisi de her yönden yuvarlak.',
      demo:'Daireyi yandan incele. Misket ve topun biçimi nasıl?',
      success:'Renklerine bakmadan iki küreyi buldun.'}),
    make({id:'dice',title:'Oyun zamanı',prompt:'Zarla aynı biçimdeki modeli bul.',
      ref:'dice',items:['cube','long','tri'],solution:'cube',
      hint:'Zarın üstüne, önüne, yanına bak. Yüzleri birbirine benziyor mu?',
      demo:'Zarın bütün yüzleri eş kareler. Küpün de öyle.',
      success:'Zar bir küpe benziyor. Altı yüzü de kare.'}),
    make({id:'jar',title:'Kamp mutfağı',prompt:'Kutunun biçimi hangi modele benziyor?',
      ref:'cup',items:['globe','rect','cylinder'],solution:'cylinder',
      hint:'Kutuyu eğ. Altı ve üstü nasıl görünüyor?',
      demo:'Üstü ve altı düz, yan yüzü eğri. Bir silindir bul.',
      success:'Kutunun iki düz dairesel yüzünü gördün. Bu bir silindir.'}),
    make({id:'drum',title:'Nereden anladın?',prompt:'İki düz dairesel yüzü olan nesneyi seç.',
      ref:'cylinder',items:['dice','drum','red'],solution:'drum',rep:'modelden-nesneye',
      hint:'Davulu, zarı ve topu çevir. İki düz daireyi ara.',
      demo:'Silindirin üst ve alt yüzleri düz birer daire. Davulu incele.',
      success:'Davulun altı ve üstü düz, yanı eğri. O da silindire benziyor.'}),
    make({id:'parcel',title:'Kamp malzemeleri',prompt:'Uzun kutunun iki ucu kare. Eşini bul.',
      ref:'pack',items:['tri','long','cube'],solution:'long',
      hint:'Kutunun iki ucu kare, yanları ise uzun.',
      demo:'Bu bir kare prizma. Küpteki gibi her yüzü kare değil.',
      success:'İki kare ucu ve uzun yan yüzleriyle kare prizmayı buldun.'}),
    make({id:'book',title:'Masal vakti',prompt:'Kitap hangi modele benziyor?',
      ref:'book',items:['rect','cube','cylinder'],solution:'rect',transfer:true,
      hint:'Kitabın kapağına ve ince yanlarına bak.',
      demo:'Kapak ve yan yüzler dikdörtgen. Kitap, dikdörtgen prizmaya benziyor.',
      success:'Kitabı inceleyerek dikdörtgen prizmayı buldun.'}),
    make({id:'tent',title:'Çadırı kuralım',prompt:'Çadırın gövdesine benzeyen modeli bul.',
      ref:'tent',items:['long','cylinder','tri'],solution:'tri',transfer:true,
      hint:'Çadıra kapıdan ve arkadan bak. İki uçtaki şekli bul.',
      demo:'İki ucu üçgen, yan yüzleri dikdörtgen. Bu bir üçgen prizma.',
      success:'Çadırın üçgen uçlarını fark ettin. Üçgen prizmayı buldun.'}),
    make({id:'trail',title:'Yeni bir keşif',prompt:'Küreye benzeyen iki nesneyi bul.',
      ref:'globe',items:['bubble','dot','block','tennis'],solution:['bubble','tennis'],rep:'modelden-nesneye',transfer:true,
      hint:'İki nesne de döndüğünde her yandan yuvarlak kalıyor.',
      demo:'Etiketi yandan incele. Ardından boncuğu ve tenis topunu çevir.',
      success:'Boncuğu ve tenis topunu biçimlerine göre grupladın.'})
  ].map((s,i)=>{
    if(s.assessed){
      const pairs=[['dice','block','cube'],['cup','jar','drum'],['book','case','rect'],['tent','roof','tri'],['ball','red','marble']];
      const j=seed%5;
      if(j){
        const multi=Array.isArray(s.solution);
        const k=(i+j)%pairs.length;
        const [ref,first,second]=pairs[k];
        const solution=multi?[first,second]:second;
        const distractors=[1,2,3,4].map(d=>pairs[(k+d)%pairs.length][1]);
        s=make({id:s.id,rep:s.rep,transfer:s.transfer,title:'Biçim avı',ref,solution,
          items:[...distractors.slice(0,multi?3:4),...[solution].flat()],
          prompt:toys[ref][0]+' ile aynı biçimde '+(multi?'iki nesne seç.':'bir nesne seç.'),
          hint:'Nesneleri çevir. Düz ve eğri yüzlerine bak.',demo:'Üstteki nesnenin yüzlerini aşağıdakilerle karşılaştır.',
          success:'Aynı biçimi farklı nesnelerde tanıdın.'});
      }else{
        const shapes=new Set([s.ref,...s.items].map(k=>toys[k][1]));
        for(const k of ['cube','cylinder','tri','long','rect','globe']){
          if(s.items.length>=5)break;
          if(!shapes.has(toys[k][1])){s.items.push(k);shapes.add(toys[k][1]);}
        }
      }
    }
    // Çocuk tekrar çalışırken bir önceki kartın konumunu ezberlemesin.
    if(seed && s.items.length){
      const n=1+((seed+i)%(s.items.length-1));
      s.items=s.items.slice(n).concat(s.items.slice(0,n));
    }
    return s;
  });
})();
