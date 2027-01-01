// Uygulama simgesi adayları (A–I). Adem henüz seçmedi; canlıdaki simge icons/ altında.
const INK='#332a5c', DARK='#241c47';
const defs=(a,b,c)=>`<defs>
<linearGradient id="bg" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>
<radialGradient id="glow" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="head" cx=".42" cy=".24" r=".92"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fff8ee"/><stop offset="1" stop-color="#ecdccb"/></radialGradient>
<radialGradient id="dk" cx=".38" cy=".25" r=".9"><stop offset="0" stop-color="#5a4d8c"/><stop offset=".5" stop-color="${INK}"/><stop offset="1" stop-color="${DARK}"/></radialGradient>
<radialGradient id="in" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffb3c1"/><stop offset="1" stop-color="#ee7f98"/></radialGradient>
<linearGradient id="tl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2ce0c4"/><stop offset="1" stop-color="#0fa392"/></linearGradient>
<filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="22" stdDeviation="26" flood-color="#1b1048" flood-opacity=".38"/></filter></defs>`;
const svg=(d,x)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${d}<rect width="1024" height="1024" fill="url(#bg)"/><rect width="1024" height="1024" fill="url(#glow)"/>${x}</svg>`;
const ear=(x,y,r,s)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#dk)"/><circle cx="${x+s*r*.06}" cy="${y+r*.1}" r="${r*.5}" fill="url(#in)"/>`;
// göz, burun, ağız: merkez (cx,cy), ölçek k
const yuz=(cx,cy,k,{agiz='gul',bak=0}={})=>`<g transform="translate(${cx} ${cy}) scale(${k})">
${[-1,1].map(s=>`<ellipse cx="${s*150}" cy="0" rx="98" ry="122" transform="rotate(${s*-26} ${s*150} 0)" fill="url(#dk)"/>
<circle cx="${s*138}" cy="-6" r="58" fill="#fff"/><circle cx="${s*134+bak}" cy="-2" r="43" fill="#1c1538"/><circle cx="${s*134+bak+15}" cy="-19" r="16" fill="#fff"/><circle cx="${s*134+bak-15}" cy="15" r="7" fill="#fff" opacity=".8"/>
<ellipse cx="${s*226}" cy="138" rx="46" ry="30" fill="#ff8fa6" opacity=".75"/>`).join('')}
<path d="M-38 82 Q0 62 38 82 Q36 118 0 126 Q-36 118 -38 82Z" fill="#1c1538"/><ellipse cx="-10" cy="86" rx="13" ry="6.5" fill="#fff" opacity=".5"/>
${agiz==='gul'?`<path d="M-76 150 Q0 184 76 150 Q72 246 0 250 Q-72 246 -76 150Z" fill="#7c1f45"/><path d="M-46 224 Q0 184 46 224 Q26 249 0 250 Q-26 249 -46 224Z" fill="#ff6d86"/>`:`<path d="M0 124 V146 M-62 146 Q-34 186 0 150 Q34 186 62 146" fill="none" stroke="#1c1538" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>`}</g>`;
const kafa=(cx,cy,w,h)=>`<path d="M${cx} ${cy-h} C${cx+w*.72} ${cy-h} ${cx+w} ${cy-h*.45} ${cx+w} ${cy+h*.12} C${cx+w} ${cy+h*.72} ${cx+w*.6} ${cy+h} ${cx} ${cy+h} C${cx-w*.6} ${cy+h} ${cx-w} ${cy+h*.72} ${cx-w} ${cy+h*.12} C${cx-w} ${cy-h*.45} ${cx-w*.72} ${cy-h} ${cx} ${cy-h}Z" fill="url(#head)"/>`;
const mor=['#8f78ff','#6548ee','#4226bd'];
const atki=`<path d="M176 764 Q512 980 848 764 Q930 850 960 1060 H64 Q94 850 176 764Z" fill="url(#tl)"/><path d="M122 866 Q512 1056 902 866" fill="none" stroke="#08806f" stroke-opacity=".35" stroke-width="16"/>`;
const kirp=(d,x)=>`<clipPath id="kk">${d}</clipPath><g clip-path="url(#kk)">${x}</g>`;
const A=()=>svg(defs(...mor),`<g filter="url(#sh)">${ear(222,262,130,1)}${ear(802,262,130,-1)}</g><g filter="url(#sh)">${atki}</g><g filter="url(#sh)">${kafa(512,528,404,352)}</g>${yuz(512,512,1.2)}`);
const balon='M372 196 H652 Q862 196 862 406 V554 Q862 764 652 764 H596 Q520 872 330 916 Q300 922 312 894 Q346 826 340 762 Q162 744 162 554 V406 Q162 196 372 196Z';
const B=()=>svg(defs(...mor),`<g transform="translate(0 -22)"><g filter="url(#sh)">${ear(262,236,122,1)}${ear(762,236,122,-1)}</g><g filter="url(#sh)"><path d="${balon}" fill="url(#head)"/></g>${yuz(512,440,1.08)}</g>`);
const C=()=>svg(defs('#35d6bf','#12ab9c','#08736f'),`<g filter="url(#sh)">${ear(196,392,150,1)}${ear(828,392,150,-1)}</g><g filter="url(#sh)">${kafa(512,812,590,502)}</g>${yuz(512,690,1.42,{agiz:'kucuk'})}`);

// ---- ikinci tur ----
const C1='#1c1538', goz=(s,x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x-s*r*.07}" cy="${y+r*.06}" r="${r*.74}" fill="${C1}"/><circle cx="${x-s*r*.07+r*.26}" cy="${y-r*.24}" r="${r*.28}" fill="#fff"/>`;
const burun=(x,y,k)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M-40 -20 Q0 -40 40 -20 Q38 18 0 28 Q-38 18 -40 -20Z" fill="${C1}"/>`;
const yay=(x,y,w,h,k,c='#fff')=>`<path d="M${x-w} ${y+h/2} Q${x} ${y-h} ${x+w} ${y+h/2}" fill="none" stroke="${c}" stroke-width="${k}" stroke-linecap="round"/>`;
const gulus=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-80 0 Q0 34 80 0 Q76 104 0 108 Q-76 104 -80 0Z" fill="#7c1f45"/><path d="M-50 80 Q0 36 50 80 Q28 107 0 108 Q-28 107 -50 80Z" fill="#ff6d86"/></g>`;
const yama=(s,x,y,a,b,r=26,f='url(#dk)')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${s*-r} ${x} ${y})" fill="${f}"/>`;
const yanak=(x,y,a)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${a*.66}" fill="#ff8fa6" opacity=".8"/>`;
// D: simgenin tamamı pandanın yüzü
const D=()=>svg(defs('#ffffff','#fff8ee','#f1e2d0'),`<circle cx="92" cy="92" r="236" fill="url(#dk)"/><circle cx="932" cy="92" r="236" fill="url(#dk)"/>${[-1,1].map(s=>yama(s,512+s*214,520,142,182)+goz(s,512+s*198,508,86)+yanak(512+s*352,742,70)).join('')}${burun(512,660,1.5)}<path d="M512 700 V742 M404 742 Q458 812 512 748 Q566 812 620 742" fill="none" stroke="${C1}" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>`);
// E: düz, iki renk, gülen gözler
const E=()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="#5b3df0"/><circle cx="252" cy="288" r="136" fill="#1f1745"/><circle cx="772" cy="288" r="136" fill="#1f1745"/><rect x="132" y="206" width="760" height="660" rx="318" fill="#fff"/>${[-1,1].map(s=>yama(s,512+s*178,520,118,146,26,'#1f1745')+yay(512+s*168,520,54,62,28)).join('')}<path d="M462 640 H562 Q556 696 512 700 Q468 696 462 640Z" fill="#1f1745"/><path d="M420 742 Q512 826 604 742" fill="none" stroke="#1f1745" stroke-width="28" stroke-linecap="round"/></svg>`;
// F: P harfi, yuvarlağı panda
const F=()=>svg(defs('#7b61ff','#5234e0','#351ba6'),`<g filter="url(#sh)"><circle cx="392" cy="172" r="98" fill="url(#dk)"/><circle cx="762" cy="172" r="98" fill="url(#dk)"/></g><g filter="url(#sh)"><path d="M250 420 Q250 130 577 130 Q880 130 880 424 Q880 716 577 716 H446 V842 Q446 916 348 916 Q250 916 250 842Z" fill="url(#head)"/></g>${[-1,1].map(s=>yama(s,577+s*130,402,84,106)+goz(s,577+s*121,396,50)+yanak(577+s*205,522,40)).join('')}${burun(577,492,.92)}${gulus(577,546,.84)}`);
// G: kitabın üstünden bakan panda
const G=()=>svg(defs('#ffd35c','#ffb020','#f48a00'),`<g filter="url(#sh)">${ear(236,270,128,1)}${ear(788,270,128,-1)}</g><g filter="url(#sh)">${kafa(512,520,392,344)}</g>${[-1,1].map(s=>yama(s,512+s*176,486,116,144)+goz(s,512+s*163,478,68)).join('')}${burun(512,604,1.15)}<g filter="url(#sh)"><path d="M84 716 Q310 640 512 716 Q714 640 940 716 V1100 H84Z" fill="#6548ee" stroke="#6548ee" stroke-width="40" stroke-linejoin="round"/><path d="M112 668 Q318 606 512 690 V960 Q318 880 112 930Z" fill="#fff"/><path d="M912 668 Q706 606 512 690 V960 Q706 880 912 930Z" fill="#f0ebff"/><path d="M512 690 V960" stroke="#cfc4f7" stroke-width="12"/></g><path d="M230 838 L292 700 L354 838 M254 792 H330" fill="none" stroke="#ff6b57" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/><path d="M690 738 L736 704 V836 M690 838 H782" fill="none" stroke="#12ab9c" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>${[-1,1].map(s=>`<ellipse cx="${512+s*416}" cy="800" rx="62" ry="82" fill="url(#dk)"/>`).join('')}`);
// H: göz kırpan, turkuaz
const H=()=>svg(defs('#56c8ff','#1f93f2','#0c5fc4'),`<g transform="rotate(-7 512 540)"><g filter="url(#sh)">${ear(226,266,138,1)}${ear(798,266,138,-1)}</g><g filter="url(#sh)">${kafa(512,552,410,364)}</g>${yama(-1,330,516,124,154)+yama(1,694,516,124,154)+goz(-1,344,508,74)+yay(684,522,58,66,30)+yanak(232,700,58)+yanak(792,700,58)}${burun(512,646,1.24)}${gulus(512,716,1.08)}</g>`);
// I: kulaklıklı panda
const Ik=()=>svg(defs('#ff9a8b','#ff6a6f','#e23d68'),`<g filter="url(#sh)">${ear(262,262,122,1)}${ear(762,262,122,-1)}</g><path d="M128 560 V520 Q128 150 512 150 Q896 150 896 520 V560" fill="none" stroke="#2b2250" stroke-width="58" stroke-linecap="round"/><g filter="url(#sh)">${kafa(512,566,366,330)}</g>${[-1,1].map(s=>yama(s,512+s*164,540,108,134)+goz(s,512+s*152,532,64)+yanak(512+s*236,690,44)).join('')}${burun(512,650,1.05)}${gulus(512,712,.95)}<g filter="url(#sh)">${[-1,1].map(s=>`<rect x="${512+s*392-72}" y="446" width="144" height="268" rx="68" fill="#ffc93d"/><rect x="${512+s*420-30}" y="494" width="60" height="172" rx="30" fill="#e59f0c"/>`).join('')}</g>`);
module.exports={A,B,C,D,E,F,G,H,I:Ik};
