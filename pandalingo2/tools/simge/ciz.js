// Uygulama simgesi adayları (A atkılı, B konuşma balonu, C yakın yüz). Adem henüz seçmedi; canlıdaki simge icons/ altında.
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
module.exports={A,B,C};
