// "ol." — her şey bir çember (o) ve bir çizgiden (l) yaratılır.
import * as THREE from 'three';
const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1920), H = +(Q.get('h') || 1080), K = +(Q.get('k') || 4), FPS = 30;
export const DUR = 92;
const V3 = THREE.Vector3, PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const lin = (a, b, x) => clamp((x - a) / (b - a));
const mix = (a, b, x) => a + (b - a) * x;
const outExpo = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
const outBack = (x, s = 1.7) => { x = clamp(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const spring = (x, f = 9, d = 5) => x <= 0 ? 0 : 1 - Math.exp(-d * x) * Math.cos(f * x);
function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// monotone cubic keyframes: [[t, ...values]]
function track(keys) {
  const n = keys.length, d = keys[0].length - 1, m = keys.map(() => new Float64Array(d));
  for (let j = 0; j < d; j++) for (let i = 1; i < n - 1; i++) {
    const a = (keys[i][j + 1] - keys[i - 1][j + 1]) / (keys[i][0] - keys[i - 1][0]), b = (keys[i + 1][j + 1] - keys[i][j + 1]) / (keys[i + 1][0] - keys[i][0]);
    m[i][j] = a * b <= 0 ? 0 : 2 * a * b / (a + b);
  }
  return t => {
    if (t <= keys[0][0]) return keys[0].slice(1); if (t >= keys[n - 1][0]) return keys[n - 1].slice(1);
    let i = 0; while (t > keys[i + 1][0]) i++;
    const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u, o = [];
    for (let j = 0; j < d; j++) o.push((2 * u3 - 3 * u2 + 1) * keys[i][j + 1] + (u3 - 2 * u2 + u) * h * m[i][j] + (-2 * u3 + 3 * u2) * keys[i + 1][j + 1] + (u3 - u2) * h * m[i + 1][j]);
    return o;
  };
}

/* ───────────── palettes ───────────── */
const F = ['top', 'mid', 'hor', 'sun', 'line', 'low', 'land', 'high', 'c1', 'c2', 'c3', 'c4', 'trail', 'ink', 'bark', 'amb'];
const pal = s => { const o = {}; s.trim().split(/\s+/).forEach((h, i) => o[F[i]] = new THREE.Color('#' + h)); return o; };
//            top    mid    hor    sun    line   low    land   high   c1     c2     c3     c4     trail  ink    bark   amb
const PK = [
[9.6,  pal('000000 000000 000000 ffe9c0 000000 000000 000000 000000 ff5d6c ff9a8b ffd166 ffe8dc 000000 fff4e0 000000 ffffff')],
[12.0, pal('03040c 07081c 1c0f30 ffe9c0 1a1030 010208 010208 010208 ff5d6c ff9a8b ffd166 ffe8dc 000000 fff4e0 000000 ffffff')],
[14.2, pal('101545 5a2570 ff6538 fff0c0 ffa56b 0a0f34 0a0f34 0a0f34 ff5d6c ff9a8b ffd166 ffe8dc 000000 fff4e0 000000 ffffff')],
[18.0, pal('28549f e58a86 ffc98a ffe79a ffe6bf 0c3560 0c3560 0c3560 ff5d6c ff9a8b ffd166 ffe8dc 000000 fff4e0 000000 ffffff')],
[23.0, pal('1a78bb 8accd6 ffeccb ffdf7a dffcf2 075a78 07566e 1a7f8a ff5d6c ff9a8b ffd166 ffe8dc 000000 fff4e0 000000 ffffff')],
[27.0, pal('2787bf 9fd6cd fdebc6 ffdf7a fff4d2 0b6560 2b9560 f7efdc ff5d6c ff9a8b ffd166 ffe8dc 000000 fff4e0 3a1b2c ffffff')],
[34.0, pal('1f86c4 8fd3dc ffe3b0 ffdf7a fff4d2 0a625c 25935c fff3e2 ff4d63 ff8f86 ffcf5c ffeee2 000000 fff4e0 3a1b2c ffffff')],
[41.0, pal('2f93d6 ffae9e ffd9a8 ffdf7a fff1cf 0d5f5c 2f9a62 ffd9c8 ff4d63 ff8f86 ffcf5c ffeee2 000000 fff4e0 3a1b2c ffffff')],
[45.0, pal('3a4aa0 ff8268 ffc164 fff0b8 ffd59a 2c1f63 8f2f68 ff9a7c ff4d63 ff8f86 ffcf5c ffeee2 000000 fff4e0 2a1030 ffe2cc')],
[48.6, pal('0d113c 48226c ee4c66 ffd090 c0608a 100d32 2a164c 6a2c62 ff4d63 ff8f86 ffcf5c ffeee2 8fa8ff fff4e0 0c0720 c09ac0')],
[52.5, pal('02040e 07102c 1b2f68 ffd090 4a6fc4 040817 081230 1a2a58 ff4d63 ff8f86 ffcf5c ffeee2 cfe0ff fff4e0 02040c 5a70b0')]];
const WORLDS = [null,
  pal('d8243f ff6a4c ffc67e fff0b8 ffdca6 540d36 8c1b45 ffd49a fff3dc ffcf5c ffa63d ffffff ffe9c9 fff8ea 3a0626 ffffff'),
  pal('efe9dc f6f1e6 fffdf8 ffffff 1b1a1c f1ebde e9e0cf fffdf6 e3122f f04a3c 1b1a1c c8102e 2a282b 141315 141315 ffffff'),
  pal('011d1c 045a4c a8ec78 fff6b0 ffd257 01211f 04463c e8c04a ffd257 ffe9a0 ff9d2e fff6d0 ffd257 fff3c4 000d0c ffffff'),
  pal('1d0757 7426e4 ff78d2 ffffff 77ecff 14043f 3a0f8c ff9ae6 77ecff ff4fd0 ffffff b5a0ff ffb4f2 ffffff 0b0228 ffffff'),
  pal('0526c0 0f45ff 6f9bff ffffff ffffff 0626a4 0c3df0 dce8ff ffffff ff5a1f ffffff a9c4ff ffffff ffffff 03104f ffffff'),
  pal('000000 000000 040404 ffffff 2a2926 000000 000000 0a0a0a fff4e0 fff4e0 fff4e0 fff4e0 6a655c fff4e0 000000 ffffff')];
function palette(t) {
  if (t <= PK[0][0]) return PK[0][1]; const n = PK.length; if (t >= PK[n - 1][0]) return PK[n - 1][1];
  let i = 0; while (t > PK[i + 1][0]) i++; const u = ss(PK[i][0], PK[i + 1][0], t), o = {};
  for (const f of F) { const a = PK[i][1][f], b = PK[i + 1][1][f], r = new THREE.Color();
    for (const c of 'rgb') r[c] = Math.pow(mix(Math.pow(a[c], 1 / 2.2), Math.pow(b[c], 1 / 2.2), u), 2.2); o[f] = r; }
  return o;
}

/* ───────────── shared uniforms ───────────── */
const U = { uT: { value: 0 }, uSea: { value: 0 }, uMtn: { value: 0 }, uHill: { value: 0 }, uSeed: { value: 0 }, uReveal: { value: 0 },
  uSun: { value: new V3(0, 0, -1) }, uSunR: { value: .072 }, uSunA: { value: 0 }, uPole: { value: new V3(0, 0, -1) }, uTrail: { value: 0 }, uStar: { value: 0 }, uCloud: { value: 0 },
  uPx: { value: 1 }, uAng: { value: .0007 }, uXR: { value: new THREE.Vector2(-1, 1) }, uGrow: { value: 0 }, uWind: { value: 1 }, uGlit: { value: 0 }, uFog: { value: 1 },
  uBeat: { value: 0 }, uInkE: { value: 1.6 }, uRes: { value: new THREE.Vector2(W, H) }, uKeep: { value: 0 } };
for (const f of F) U['p_' + f] = { value: new THREE.Color() };
const HILL = new V3(0, 14, -230);
const COMMON = /*glsl*/`
precision highp float;
uniform float uT,uSea,uMtn,uHill,uSeed,uPx,uAng,uGrow,uWind,uGlit,uFog,uReveal,uSunR,uSunA,uTrail,uStar,uCloud,uBeat,uInkE,uKeep;
uniform vec2 uXR,uRes; uniform vec3 uSun,uPole;
uniform vec3 ${F.map(f => 'p_' + f).join(',')};
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float hillM(vec2 p){float d=length(p-vec2(${HILL.x.toFixed(1)},${HILL.z.toFixed(1)}));return 1.-smoothstep(17.,82.,d);}
float height(vec2 p){
 float s=0.; 
 s+=sin(p.x*.11+uT*.9+p.y*.05)*.9; s+=sin(p.x*.07-uT*.7+p.y*.13)*1.1; s+=sin(p.x*.31+uT*1.6-p.y*.22)*.35; s+=(vn(p*vec2(.22,.3)+vec2(uT*.5,uT*.3))-.5)*2.2;
 s*=uSea;
 float m=0.;
 if(uMtn>0.001){
  vec2 q=p*.0125+uSeed; float a=1.,w=1.;
  for(int i=0;i<4;i++){float n=1.-abs(vn(q)*2.-1.);n*=n;m+=n*a*w;w=clamp(n*1.4,0.,1.);a*=.46;q=q*2.13+17.3;}
  float side=smoothstep(8.,75.,abs(p.x+sin(p.y*.03)*8.)); float back=smoothstep(-290.,-390.,p.y)*smoothstep(12.,130.,abs(p.x-13.));side*=mix(1.,smoothstep(6.,120.,abs(p.x-13.)),smoothstep(-235.,-300.,p.y));
  m=m*(3.+44.*max(side,back*.85))*uMtn;
 }
 return mix(s+m,${HILL.y.toFixed(1)}*uHill,hillM(p)*uHill);
}
vec3 fogc(vec3 c,float d,float y){float f=1.-exp(-pow(d*.0036*uFog,1.5));f*=mix(1.,.55,clamp(y*.018,0.,1.));return mix(c,mix(p_hor,p_mid,.25),clamp(f,0.,.96));}
`;
const mat = (vs, fs, o = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: { ...U, ...(o.u || {}) },
  vertexShader: COMMON + 'uniform mat4 modelViewMatrix,projectionMatrix,viewMatrix;uniform vec3 cameraPosition;\n' + vs, fragmentShader: COMMON + 'uniform vec3 cameraPosition;out vec4 O;\n' + fs, ...(o.m || {}) });

const scene = new THREE.Scene(); const add = m => { m.frustumCulled = false; scene.add(m); return m; };
const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 1; return g; };
const inst = (g, n, a, s) => g.setAttribute(n, new THREE.InstancedBufferAttribute(a, s));

/* ───────────── sky ───────────── */
const sky = add(new THREE.Mesh(quad(), mat(`in vec3 position;uniform mat4 uPI,uCW;out vec3 vD;void main(){vec4 v=uPI*vec4(position.xy,1.,1.);vD=mat3(uCW)*(v.xyz/v.w);gl_Position=vec4(position.xy,.99999,1.);}`, `
in vec3 vD;
void trails(vec3 d,float N,float seed,float amt,inout vec3 c){
 vec3 up=normalize(cross(vec3(1,0,0),uPole)),rt=cross(uPole,up);
 float th=acos(clamp(dot(d,uPole),-1.,1.)),ph=atan(dot(d,up),dot(d,rt));
 float r=th*N,id=floor(r); float R=(id+.5)/N;
 for(int k=0;k<2;k++){
  float h=h11(id*7.13+seed+float(k)*31.7),h2=h11(id*3.7+seed*2.+float(k)*11.3),h3=h11(id*5.9+seed+float(k)*77.);
  float R2=(id+.3+.4*h2)/N; float L=uTrail*(.5+1.3*h3);
  float a=ph-(h*6.28318+uT*.05+uTrail*.55); a=-a; a=mod(a+.35,6.28318)-.35;
  float da=max(max(-a,a-L),0.)*sin(R2+.0001); float dr=th-R2;
  float w=uAng*(.45+1.5*h3*h3); float dist=length(vec2(da,dr))-w;
  float m=1.-smoothstep(0.,uAng*1.2,dist); float fade=mix(1.,.2+.8*(1.-clamp(a/max(L,.001),0.,1.)),step(.02,uTrail));
  float head=exp(-pow(length(vec2(a*sin(R2),dr))/(uAng*3.),2.));
  c+=p_trail*amt*(m*fade*(.18+.95*h3)+head*.7*h3)*step(.12,h2);
 }}
void main(){
 vec3 d=normalize(vD); float y=d.y;
 float u=clamp(y,0.,1.);
 vec3 c=mix(p_hor,p_mid,smoothstep(0.,.24,u)); c=mix(c,p_top,smoothstep(.1,.72,u));
 float az=atan(d.x,-d.z);
 // güneş: içi dolu bir "o"
 float sd=acos(clamp(dot(d,uSun),-1.,1.));
 float glow=(exp(-sd*5.5)*.55+exp(-sd*17.)*.5)*mix(1.,.42,clamp(uCloud*1.3,0.,1.));
 c+=p_sun*p_hor*glow*uSunA;
 float pxa=uAng;
 for(int i=0;i<7;i++){float ph=float(i)+fract(uBeat);float R=uSunR*(1.35+ph*.62+ph*ph*.05);float w=pxa*(1.1+.0*ph);
  c+=p_sun*(1.-smoothstep(w,w+pxa*1.3,abs(sd-R)))*.42*uSunA*(1.-ph/7.)*smoothstep(0.,.6,ph);}
 float disc=1.-smoothstep(uSunR-pxa,uSunR+pxa,sd); float ring=disc*smoothstep(uSunR*.80-pxa,uSunR*.80+pxa,sd);
 c=mix(c,p_sun*1.05,disc*.96*clamp(uSunA,0.,1.)); c+=vec3(1.,.96,.86)*ring*.9*uSunA;
 // bulutlar: yatay çizgiler
 if(uCloud>.001&&y>.0){ float row=floor(y*95.);float ry=(row+.5)/95.; 
  float x=az*3.2+uT*.012*(1.+h11(row)); float n=vn(vec2(x*1.1,row*.21+3.))*.62+vn(vec2(x*3.1+row*1.7,row*.9))*.38;
  float band=smoothstep(.05,.14,ry)*(1.-smoothstep(.34,.6,ry));
  float m=smoothstep(.56,.60,n*(.55+.45*band)+.03); float hw=.0021*(.6+.6*n); float l=1.-smoothstep(hw,hw+pxa*1.2,abs(y-ry));
  c=mix(c,mix(vec3(1.,.97,.9),p_hor,.4)*1.03,m*l*band*.72*uCloud*(1.-disc));}
 if(uStar>.001){float a=uStar*smoothstep(-.02,.12,y); trails(d,62.,1.3,a,c); trails(d,117.,9.1,a*.6,c);}
 O=vec4(c,1.);}`, { u: { uPI: { value: new THREE.Matrix4() }, uCW: { value: new THREE.Matrix4() } }, m: { depthWrite: false } })));
sky.renderOrder = 4;

/* ───────────── terrain: her satır tek bir çizgi ───────────── */
const SEG = 300, ROWS = 285;
{ const g = new THREE.InstancedBufferGeometry(), p = new Float32Array((SEG + 1) * 2 * 3), ix = [];
  for (let i = 0; i <= SEG; i++) { p.set([i / SEG, 0, 0], i * 6); p.set([i / SEG, 1, 0], i * 6 + 3); if (i < SEG) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); inst(g, 'iz', new Float32Array(ROWS * 3), 3); g.instanceCount = ROWS;
  var terrain = add(new THREE.Mesh(g, mat(`in vec3 position;in vec3 iz;out float vB,vH,vL;out vec3 vP;out float vF;
float vL_(float a,float b,float e){return (b-a)/e;}
void main(){float D=cameraPosition.z-iz.x;float x=cameraPosition.x+(D+3.)*mix(uXR.x,uXR.y,position.x);
 float h=height(vec2(x,iz.x));float e=.6+D*.006;float h2=height(vec2(x+e,iz.x));
 float cd=-iz.z;if(iz.z>0.){cd=0.;if(position.y>.5){float hn=height(vec2(x,iz.x+iz.z));cd=max(0.,h-hn)+.4+iz.z*(.35+1.3*max(cameraPosition.y-h,0.)/D+1.3*abs(vL_(h,h2,e))*(.15+abs(x-cameraPosition.x)/D));}}
 vB=position.y*cd;vH=h;vL=(h2-h)/e;vF=iz.y;vP=vec3(x,h-vB,iz.x);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, `
in float vB,vH,vL,vF;in vec3 vP;
void main(){float d=length(vP-cameraPosition);
 float y=vP.y; float land=clamp(uMtn*1.2,0.,1.);
 vec3 c=mix(p_low,p_land,smoothstep(1.,15.,vH)*land); c=mix(c,p_high,smoothstep(24.,37.,vH+(vH>16.?vn(vP.xz*.2)*7.:0.))*land);
 float lit=clamp(.5-vL*.55*sign(uSun.x+.001),0.,1.); c*=mix(1.,.62+.62*lit,land);
 c*=1.-.32*(1.-exp(-vB*.35));
 float g=length(vec2(dFdx(vB),dFdy(vB)));
 float w=uPx*mix(1.9,.9,smoothstep(20.,240.,d)); float l=1.-smoothstep(w-.6,w+.6,vB/max(g,1e-5));
 float a=mix(.95,.42,smoothstep(10.,260.,d))*vF;
 vec3 lc=p_line;
 float rv=smoothstep(uReveal,uReveal+60.,d); a*=rv;
 c=mix(c,lc,l*a);
 // güneş yolu
 if(uGlit>.001){float sx=vP.x-cameraPosition.x-uSun.x*d; float gw=2.2+d*.055; float gl=exp(-sx*sx/(gw*gw));
 float sp=vn(vec2(vP.x*.55+uT*.8,vP.z*1.3-uT*.6)); gl*=smoothstep(.42,.72,sp+.22*exp(-sx*sx/(gw*gw*.2)));
 c+=p_sun*gl*uGlit*l*1.3*rv;}
 c=fogc(c,d,y); O=vec4(c,1.);}`, { m: { side: THREE.DoubleSide } }))); }
function setRows(cam, yaw, hw) {
  const a = terrain.geometry.attributes.iz; let n = 0, z0 = cam.z - .8; const bands = [[1, 90], [2, 220], [4, 460], [8, 900]];
  let z = Math.floor(z0);
  for (let b = 0; b < 4; b++) { const dz = bands[b][0], end = Math.floor((cam.z - bands[b][1]) / (dz * 2)) * dz * 2;
    z = Math.floor(z / dz) * dz;
    for (; z > end && n < ROWS; z -= dz) { const odd = Math.abs(z / dz) % 2 === 1, d = cam.z - z; a.array[n * 3] = z; a.array[n * 3 + 1] = odd ? 1 - ss(bands[b][1] * .6, bands[b][1] * .97, d) : 1; a.array[n * 3 + 2] = n < 2 ? -60 : dz; n++; } }
  terrain.geometry.instanceCount = n; a.needsUpdate = true;
  U.uXR.value.set(Math.tan(clamp(yaw - hw, -1.4, 1.4)), Math.tan(clamp(yaw + hw, -1.4, 1.4)));
}

/* ───────────── strokes: kapsül veya çember ───────────── */
const STROKE_V = `in vec3 position;in vec4 iA,iB;in vec4 iC;in vec4 iD;out vec2 vQ;out vec4 vC;flat out vec4 vS;out float vDist;
// iA.xyz,r0  iB.xyz,r1  iC rgb,emis  iD type,arc,birth,_   type0 kapsül, 1 çember(kameraya dönük), 2 çember(yatay), 3 dolu disk
`;
const STROKE_F = `in vec2 vQ;in vec4 vC;flat in vec4 vS;in float vDist;
void main(){float d;float ty=vS.x;
 if(ty<.5){float L=vS.y;float x=clamp(vQ.x,0.,L);float r=mix(vS.z,vS.w,L>0.?x/L:0.);d=length(vec2(vQ.x-x,vQ.y))-r;}
 else if(ty<2.5){float R=vS.z,w=vS.w;float a=atan(vQ.x,vQ.y);if(a<0.)a+=6.28318;float A=vS.y*6.28318;d=abs(length(vQ)-R)-w;
  if(vS.y<.9999){float e=min(length(vQ-R*vec2(0,1)),length(vQ-R*vec2(sin(A),cos(A))))-w;d=a>A?e:min(d,e);}}
 else d=length(vQ)-vS.z;
 float aa=fwidth(d);float m=1.-smoothstep(-aa*.5,aa*.5,d); if(m<.02)discard; vec3 c=vC.rgb; `;
const NS = 40;
{ const g = quad(); for (const n of ['iA', 'iB', 'iC', 'iD']) inst(g, n, new Float32Array(NS * 4), 4);
  var strokes = add(new THREE.Mesh(g, mat(STROKE_V + `void main(){vS=vec4(iD.x,iD.y,iA.w,iB.w);vC=iC;
 if(iD.x<.5){vec3 a=(viewMatrix*vec4(iA.xyz,1.)).xyz,b=(viewMatrix*vec4(iB.xyz,1.)).xyz;vec3 ax=b-a;float L=length(ax);vec3 dir=L>1e-5?ax/L:vec3(0,1,0);
  vec3 sd=normalize(cross(dir,normalize(a+b)));float r=max(iA.w,iB.w)*1.3+.004*length(a);float x=mix(-r,L+r,position.x*.5+.5);vec3 p=a+dir*x+sd*position.y*r;vQ=vec2(x,position.y*r);vS.y=L;gl_Position=projectionMatrix*vec4(p,1.);vDist=length(p);}
 else if(iD.x>1.5&&iD.x<2.5){float e=iA.w+iB.w*1.5+.1;vQ=position.xy*e;vec4 p=viewMatrix*vec4(iA.xyz+vec3(vQ.x,0.,vQ.y),1.);vDist=length(p.xyz);gl_Position=projectionMatrix*p;}
 else{float e=iA.w+iB.w*1.5+.02;vQ=position.xy*e;vec4 p=viewMatrix*vec4(iA.xyz,1.);p.xy+=vQ;vDist=length(p.xyz);gl_Position=projectionMatrix*p;}}`,
    STROKE_F + `O=vec4(c*vC.a,m*iAlpha);}`.replace('*iAlpha', ''), { m: { transparent: true, depthWrite: false, side: THREE.DoubleSide } }))); strokes.renderOrder = 5; }
let sn = 0; const sA = n => strokes.geometry.attributes[n];
function stroke(type, a, b, r0, r1, col, em = 1, arc = 1) { if (sn >= NS) return; const i = sn++;
  sA('iA').setXYZW(i, a.x, a.y, a.z, r0); sA('iB').setXYZW(i, b ? b.x : 0, b ? b.y : 0, b ? b.z : 0, r1); sA('iC').setXYZW(i, col.r, col.g, col.b, em); sA('iD').setXYZW(i, type, arc, 0, 0); }

/* ───────────── tree ───────────── */
const tips = [];
{ const R = rng(11), A = [], B = [], D = [];
  const up = new V3(0, 1, 0);
  function branch(p, dir, len, r, depth, t0) {
    const n = depth > 5 ? 5 : 3; let q = p.clone(), d = dir.clone(), t = t0; const sl = len / n, dt = (.052 + .012 * depth / 8) / n * 1.7;
    for (let i = 0; i < n; i++) {
      d.add(new V3(R() - .5, R() * .28 - .04, R() - .5).multiplyScalar(depth > 6 ? .16 : .42)).normalize();
      const e = q.clone().addScaledVector(d, sl), ra = r * mix(1, .74, i / n), rb = r * mix(1, .74, (i + 1) / n);
      A.push(q.x, q.y, q.z, ra); B.push(e.x, e.y, e.z, rb); D.push(t, dt, 0, 0); q = e; t += dt;
      if (depth < 4) tips.push([q.clone().add(new V3(R() - .5, R() - .5, R() - .5).multiplyScalar(1.1)), t]);
      if (depth < 7 && depth > 1 && i > 0 && i < n - 1 && R() < .5) side(q, d, len * .62, rb * .6, depth - 2, t);
    }
    if (depth <= 0) return;
    const k = depth > 6 ? 3 : 2, ph = R() * 6.28;
    for (let j = 0; j < k; j++) { const sp = (depth > 6 ? .62 : .5) + R() * .3, a = ph + j * 6.283 / k + (R() - .5) * .7; const s = new V3(1, 0, 0).applyAxisAngle(up, a); const nd = d.clone().multiplyScalar(Math.cos(sp)).addScaledVector(s, Math.sin(sp)).normalize(); nd.y += .06; nd.normalize(); branch(q, nd, len * (.76 + R() * .12), r * .74 * (.82 + R() * .12), depth - 1, t); }
  }
  function side(q, d, len, r, depth, t) { const a = R() * 6.28, s = new V3(Math.cos(a), .25, Math.sin(a)); branch(q, d.clone().multiplyScalar(.6).addScaledVector(s, .8).normalize(), len, r, Math.max(depth, 0), t); }
  branch(new V3(0, -1.6, 0), up.clone(), 7.6, .62, 8, 0);
  const n = D.length / 4, mx = Math.max(...tips.map(x => x[1])); for (let i = 0; i < n; i++) { D[i * 4] /= mx; D[i * 4 + 1] /= mx; } tips.forEach(x => x[1] /= mx);
  console.log('dal', n, 'uç', tips.length);
  const g = quad(); inst(g, 'iA', new Float32Array(A), 4); inst(g, 'iB', new Float32Array(B), 4); inst(g, 'iD', new Float32Array(D), 4); g.instanceCount = n;
  var SWAY = `vec3 sway(vec3 p){float k=max(p.y,0.)/26.;k=k*k*uWind;p.x+=(sin(uT*1.1+p.y*.12+p.z*.1)*.7+sin(uT*2.3+p.x*.4)*.18)*k;p.z+=sin(uT*.9+p.x*.2)*.4*k;return p;}`;
  var tree = add(new THREE.Mesh(g, mat(`in vec3 position;in vec4 iA,iB,iD;out vec2 vQ;out float vL,r0_,r1_,vY,vDd;${SWAY}
void main(){float k=clamp((uGrow-iD.x)/iD.y,0.,1.);float th=smoothstep(0.,.55,uGrow-iD.x)*.85+.15;
 vec3 w0=sway(iA.xyz),w1=sway(iB.xyz);vec3 o=vec3(${HILL.x.toFixed(1)},${HILL.y.toFixed(1)},${(HILL.z+.5).toFixed(1)});
 vec3 a=(viewMatrix*vec4(w0+o,1.)).xyz,b=(viewMatrix*vec4(mix(w0,w1,k)+o,1.)).xyz;vec3 ax=b-a;float L=length(ax);vec3 d=L>1e-5?ax/L:vec3(0,1,0);vec3 s=normalize(cross(d,normalize(a+b)));
 float mn=uAng*.55*length(a);r0_=max(iA.w*th,mn);r1_=max(iB.w*th,mn);float r=max(r0_,r1_)*1.1+mn;if(k<=0.)r=0.;float x=mix(-r,L+r,position.x*.5+.5);vec3 p=a+d*x+s*position.y*r;vQ=vec2(x,position.y*r);vL=L;vY=iA.y;vDd=length(p);gl_Position=projectionMatrix*vec4(p,1.);}`,
    `in vec2 vQ;in float vL,r0_,r1_,vY,vDd;void main(){float x=clamp(vQ.x,0.,vL);float r=mix(r0_,r1_,vL>0.?x/vL:0.);float d=length(vec2(vQ.x-x,vQ.y))-r;float aa=fwidth(d);float m=1.-smoothstep(-aa*.5,aa*.5,d);if(m<.05)discard;
 float e=vQ.y/r;vec3 c=mix(p_bark,p_line,.10+.16*smoothstep(.1,1.,e)+.0*vY);c=fogc(c,vDd,20.);O=vec4(c,m);}`, { m: { alphaToCoverage: true, side: THREE.DoubleSide } }))); }

/* ───────────── çiçek → kuş ───────────── */
const NB = 15000;
{ const R = rng(5), P = new Float32Array(NB * 4), S = new Float32Array(NB * 4);
  for (let i = 0; i < NB; i++) { const [p, t] = tips[(R() * tips.length) | 0]; const j = .75; P.set([p.x + (R() - .5) * j * 2, p.y + (R() - .5) * j * 2, p.z + (R() - .5) * j * 2, t], i * 4); S.set([R(), R(), R(), R()], i * 4); }
  const g = quad(); inst(g, 'iP', P, 4); inst(g, 'iS', S, 4); g.instanceCount = NB;
  var birds = add(new THREE.Mesh(g, mat(`in vec3 position;in vec4 iP,iS;uniform float uBloom,uFly;out vec2 vQ;out vec3 vC;out float vM,vFl,vR,vDd;${SWAY}
vec3 flock(vec4 s,float t){float u=s.x,v=s.y;float a=u*6.2832+t*(.75+.35*v)+1.4*sin(v*3.+t*.6);
 float rad=(7.+20.*sqrt(s.z))*(1.+.38*sin(a*2.+t*.9+v*4.))*(1.+.12*max(t-3.,0.)*max(t-3.,0.)*.55);
 float y=20.+(v-.5)*15.+6.5*sin(a+t*.8)+3.*sin(a*3.-t*1.3+s.z*3.)+ (t<0.?0.:t*t*1.15);
 return vec3(cos(a)*rad,y,sin(a)*rad*.8);}
void main(){vec3 o=vec3(${HILL.x.toFixed(1)},${HILL.y.toFixed(1)},${HILL.z.toFixed(1)});
 float bl=clamp((uBloom*1.35-iP.w*.9-iS.x*.3)*5.,0.,1.);bl=bl*bl*(3.-2.*bl)*(1.+.35*sin(bl*3.14159));
 float tf=uFly-(iS.w*1.5+ (1.-clamp(iP.y/28.,0.,1.))*.9); if(iS.z<uKeep)tf=-1.; float f=smoothstep(0.,2.4,tf);
 vec3 p0=sway(iP.xyz); vec3 q=flock(iS,uFly),q2=flock(iS,uFly+.06);
 vec3 p=mix(p0,q,f)+vec3(0.,sin(f*3.14159)*2.,0.); vec3 vel=(q2-q);
 vec4 v=viewMatrix*vec4(p+o,1.); vec3 vv=mat3(viewMatrix)*vel;
 float sz=mix(.17,.44,iS.y*iS.y)*bl; sz=mix(sz,.62+.35*iS.y,smoothstep(0.,.5,f)); sz=max(sz,uAng*1.1*length(v.xyz)*step(.01,bl));
 vM=smoothstep(.0,.35,f); vFl=sin(uT*(9.+5.*iS.y)+iS.x*40.)*(.55+.45*sin(uT*.8+iS.z*9.)); vR=iS.w;
 sz*=1.-smoothstep(7.2,9.9,uFly+iS.x*.8)*vM;
 float roll=clamp(vv.x*.35,-.5,.5)*vM; vec2 e=mat2(cos(roll),sin(roll),-sin(roll),cos(roll))*position.xy; v.xy+=e*sz*1.15; vQ=position.xy*1.15;
 float k=iS.x; vC=k<.34?p_c1:k<.62?p_c2:k<.8?p_c3:p_c4; float dep=clamp(length(iP.xyz-vec3(0,17.,0))/12.,0.,1.); 
 vec3 sh=vC*mix(.5,1.08,dep*.6+.4*clamp(iP.y/28.,0.,1.)); vC=mix(sh,mix(vC,p_c4,.45),vM)*p_amb; vC=mix(vC,p_trail*1.2,smoothstep(5.,7.5,uFly)*vM);
 vDd=length(v.xyz); if(sz<=0.||uFly>10.&&vM>.5)v=vec4(0,0,9,1); gl_Position=projectionMatrix*v;}`,
    `in vec2 vQ;in vec3 vC;in float vM,vFl,vR,vDd;float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
void main(){float r=length(vQ);float ci=vR<.3?abs(r-.72)-.2:r-.92; vec2 p=vec2(abs(vQ.x),vQ.y);
 vec2 el=vec2(.42,.28*vFl+.06),ti=vec2(.95,.62*vFl-.08);float bi=min(seg(p,vec2(0.),el),seg(p,el,ti))-.085; float d=mix(ci,bi,vM);
 float aa=fwidth(d);float m=1.-smoothstep(-aa*.5,aa*.5,d);if(m<.05)discard;vec3 c=fogc(vC,vDd*.7,30.);O=vec4(c,m);}`, { u: { uBloom: { value: 0 }, uFly: { value: 0 } }, m: { alphaToCoverage: true } }))); }

/* ───────────── orman: "o" + "l" ağaçlar ───────────── */
const NF = 5200;
{ const R = rng(77), P = new Float32Array(NF * 4), S = new Float32Array(NF * 4); let i = 0;
  while (i < NF) { const z = -95 - R() * 400, x = (R() - .5) * 420; const d = Math.hypot(x - HILL.x, z - HILL.z); if (d < 27 || (Math.abs(x) < 15 && z > -200) || (z > -212 && d < 40)) continue;
    P.set([x, z, 39 + d / 75 + R() * .5, 1.6 + R() * R() * 5.2], i * 4); S.set([R(), R(), R(), R()], i * 4); i++; }
  const g = quad(); inst(g, 'iP', P, 4); inst(g, 'iS', S, 4); g.instanceCount = NF;
  var forest = add(new THREE.Mesh(g, mat(`in vec3 position;in vec4 iP,iS;uniform float uFT;out vec2 vQ;out vec3 vC,vK;out float vR,vDd;flat out float vRing;
void main(){float x=(uFT-iP.z)*1.6;float g=x<=0.?0.:1.-exp(-4.5*x)*cos(7.5*x);float h=iP.w*g;float y=height(iP.xy);float s=h*.62;
 vR=.42+.24*iS.x; vec4 v=viewMatrix*vec4(iP.x,y-.15,iP.y,1.);float D=length(v.xyz);s=max(s,g>0.?uAng*1.5*D:0.);
 vQ=vec2(position.x*1.02,position.y+1.);vec2 e=vQ*s;e.x+=sin(uT*1.3+iP.x*.1)*.05*e.y*uWind;v.xy+=e;
 float k=iS.y;vC=k<.3?p_c1:k<.55?p_c2:k<.72?p_c3:k<.84?p_c4:mix(p_land,p_line,.35);vC*=p_amb*(.8+.25*iS.z);vK=p_bark;vRing=step(iS.w,.22);vDd=D;if(g<=0.||y>33.)v=vec4(0,0,9,1);gl_Position=projectionMatrix*v;}`,
    `in vec2 vQ;in vec3 vC,vK;in float vR,vDd;flat in float vRing;void main(){vec2 c0=vec2(0.,2.-vR-.03);float r=length(vQ-c0);float a=fwidth(vQ.y)*.8;float dc=vRing>.5?abs(r-vR+.09)-.09:r-vR;float ds=max(abs(vQ.x)-max(.045,a),max(-vQ.y,vQ.y-c0.y+(vRing>.5?vR:0.)));
 float mc=1.-smoothstep(-a,a,dc),ms=1.-smoothstep(-a,a,ds);float m=max(mc,ms);if(m<.05)discard;vec3 c=mix(vK,vC*(.86+.2*smoothstep(-.6,.6,(vQ.y-c0.y)+vQ.x*.4)),mc);
 if(vRing<.5)c=mix(c,vK,.8*ms*mc*step(vQ.y,c0.y));O=vec4(fogc(c,vDd,8.),m);}`, { u: { uFT: { value: 0 } }, m: { alphaToCoverage: true } }))); }

/* ───────────── 2B katman (açılış / kapanış) ───────────── */
const oScene = new THREE.Scene();
const oMat = mat(`in vec3 position;out vec2 q;void main(){q=position.xy*vec2(uRes.x/uRes.y,1.);gl_Position=vec4(position.xy,0.,1.);}`, `
in vec2 q;uniform vec4 uO,uL,uLs;uniform vec3 uCol;uniform vec4 uV;uniform float uClip;
float cap(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a,h=p-a;return length(h-d*clamp(dot(h,d)/max(dot(d,d),1e-8),0.,1.))-r;}
void main(){float px=2./uRes.y;
 float dO=abs(length(q-uO.xy)-uO.z)-uV.x; float mO=(1.-smoothstep(-px*.6,px*.6,dO))*uO.w; mO*=mix(1.,smoothstep(-px,px,q.y),uClip);
 float env=exp(-q.x*q.x*.9);float w=0.,dw=0.;
 w=uV.z*env*sin(q.x*9.+.4)*sin(uT*21.)+uV.z*.6*env*sin(q.x*17.)*cos(uT*34.); dw=uV.z*env*(9.*cos(q.x*9.+.4)*sin(uT*21.)+10.*cos(q.x*17.)*cos(uT*34.));
 vec2 p=q-vec2(0.,w);float dL=cap(p,uL.xy,uL.zw,uLs.x);if(uV.z>0.)dL/=sqrt(1.+dw*dw);
 float wide=max(uLs.x,0.);float mL=(1.-smoothstep(-px*.6,px*.6,dL))*uLs.y;
 float g=exp(-max(dL,0.)*26.)*.10*uLs.y+exp(-max(dO,0.)*20.)*.08*uO.w*mix(1.,step(0.,q.y),uClip)+uV.w*exp(-abs(p.y)*(7.+3.*abs(q.x)))*.6;
 float m=max(mO,mL);O=vec4(uCol*(m*1.35+g),m);}`, { u: { uO: { value: new THREE.Vector4() }, uL: { value: new THREE.Vector4() }, uLs: { value: new THREE.Vector4() }, uV: { value: new THREE.Vector4() }, uCol: { value: new THREE.Color('#fff0d6') }, uClip: { value: 0 } },
  m: { transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } });
{ const m = new THREE.Mesh(quad(), oMat); m.frustumCulled = false; oScene.add(m); }

/* ───────────── kamera ───────────── */
const CF = new V3(7.2, 15.75, -207.6), HM = new V3(6.42, 14, -217), RC = new V3(7.42, 16.62, -217), RR = .37;
const camT = track([
  // t   px  py  pz     lx   ly   lz     fov roll
  [0, 0, 6, 60, 0, 6, -100, 45, 0], [12.5, 0, 6, 60, 0, 6, -100, 45, 0], [18, 0, 5.2, 51, 0, 8, -109, 46, 0],
  [21, 2, 3.4, 22, 0, 8, -140, 52, .05], [24, -3, 6.5, -22, 1, 14, -170, 56, -.07], [27, 5, 27, -78, -3, 20, -210, 54, .08],
  [30, -4, 27, -133, 0, 19, -230, 48, -.03], [33, 0, 17.8, -186, .5, 18.5, -230, 42, 0], [36, -9, 18.5, -184, 0, 23, -230, 45, 0],
  [39, -17, 25, -180, 0, 28, -230, 47, .02], [42, -5, 38, -158, 0, 28, -235, 52, 0], [45, 15, 27, -170, 0, 40, -230, 56, -.04],
  [48, 16, 20, -178, 1, 60, -230, 60, -.02], [51, 14, 17.5, -186, 6, 62, -230, 60, 0], [54, 12, 17, -194, 7, 27, -226, 50, 0],
  [57.5, 8.6, 15.9, -203.5, 7, 16.8, -217, 40, 0], [61, CF.x, CF.y, CF.z + .5, CF.x, CF.y + .30, -217, 33, 0], [64, CF.x, CF.y, CF.z, CF.x, CF.y + .30, -217, 32, 0], [92, CF.x, CF.y, CF.z, CF.x, CF.y + .30, -217, 32, 0]]);
const cam = new THREE.PerspectiveCamera(45, W / H, .1, 1500); let camYaw = 0;
function setCam(t) { const k = camT(t); cam.position.set(k[0], k[1], k[2]); cam.up.set(Math.sin(k[7]), Math.cos(k[7]), 0); cam.lookAt(k[3], k[4], k[5]); cam.fov = k[6]; cam.aspect = W / H; cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); camYaw = Math.atan2(k[3] - k[0], -(k[5] - k[2])); }

/* ───────────── zaman → dünya ───────────── */
const sunEl = track([[12, -5.5], [15, 1.5], [18, 6.5], [24, 12], [30, 12], [36, 13.5], [42, 12.5], [45, 6], [48.5, -7]]);
const sunAz = track([[12, 0], [24, 0], [30, 4], [34, 5], [42, 9], [48, 12]]);
const DIVE0 = 69, DIVE1 = 81, NL = 5;
export const tau = t => { const u = lin(DIVE0, DIVE1, t); if (u <= 0) return 0; const a = 1.75; return NL * mix(Math.pow(u, a), ss(0, 1, u), .28); };
const ringP = new THREE.Vector2(); let ringR = .1;
function world(t, level) {
  const p = level === 0 ? palette(t) : WORLDS[Math.min(level, WORLDS.length - 1)]; for (const f of F) U['p_' + f].value.copy(p[f]);
  U.uT.value = t; U.uSeed.value = level * 3.7;
  U.uSea.value = mix(0, .5, ss(13.5, 17, t)) + .55 * ss(18, 22, t) - .93 * ss(24, 27, t);
  let m = 0; [24, 24.75, 25.5, 26.25].forEach((b, i) => m += [.22, .22, .26, .30][i] * spring((t - b) * 1.5, 6, 4.2)); U.uMtn.value = m * (level === 5 ? 1.25 : 1); U.uHill.value = ss(24, 27, t);
  U.uReveal.value = mix(640, -70, Math.pow(ss(12.6, 17.2, t), .55));
  const el = sunEl(t)[0] * PI / 180, az = sunAz(t)[0] * PI / 180; U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  U.uSunA.value = level ? 0 : ss(11.6, 13, t) * (1 - ss(47.5, 49.5, t)); U.uSunR.value = mix(.0715, .085, ss(14, 24, t)); U.uBeat.value = (t - 12) / 1.5;
  U.uGlit.value = ss(13, 16, t) * (1 - ss(24, 26.5, t)); U.uCloud.value = (level && level !== 3 && level !== 6 ? .55 : ss(16, 21, t) * (1 - ss(46, 49, t))); if (level === 2) U.uCloud.value = 0;
  U.uFog.value = level ? .55 : mix(1, .5, ss(24, 28, t));
  U.uStar.value = level ? 1 : ss(48.5, 52, t); U.uTrail.value = level ? 1.0 : 1.02 * ss(51, 60.5, t);
  if (level === 2) U.uStar.value = 1;
  U.uPole.value.copy(RC).sub(CF).normalize();
  const g = lin(33.1, 41.2, t); U.uGrow.value = g <= 0 ? -.01 : mix(g, ss(0, 1, g), .5) * 1.12; U.uWind.value = 1;
  birds.material.uniforms.uBloom.value = lin(34.6, 41.3, t); birds.material.uniforms.uFly.value = level ? -5 : (t > 56 ? 20 : t - 42); U.uKeep.value = .12;
  forest.material.uniforms.uFT.value = t; forest.visible = t > 38.9; tree.visible = birds.visible = t > 33; terrain.visible = t > 12; U.uInkE.value = 1;
  sn = 0; actors(t, level, p);
  strokes.geometry.instanceCount = sn; for (const n of ['iA', 'iB', 'iC', 'iD']) sA(n).needsUpdate = true;
}
const v = (x, y, z) => new V3(x, y, z);
function ik(a, b, l1, l2, s) { const d = b.clone().sub(a); let L = d.length(); const M = (l1 + l2) * .999; if (L > M) { d.multiplyScalar(M / L); L = M; } const e = a.clone().add(d), c = (l1 * l1 + L * L - l2 * l2) / (2 * L), h = Math.sqrt(Math.max(l1 * l1 - c * c, 0)); d.divideScalar(L); const n = v(-d.y * s, d.x * s, 0); return [a.clone().addScaledVector(d, c).addScaledVector(n, h), e]; }
export const DRAW = { o0: 64.5, o1: 66.75, l0: 67.3, l1: 68.3 };
const LX = RC.x + RR * 1.72, LB = RC.y - RR * 1.1, LT = RC.y + RR * 2.1;
function actors(t, level, p) {
  const ink = p.ink, glow = level === 2 ? 1 : 1.45;
  // güneşten düşen tohum
  if (t > 30.75 && t < 33.03) { const u = lin(30.75, 33, t), e = u * u, el = Math.asin(U.uSun.value.y) - U.uSunR.value, D = cam.position.z + 262, az = Math.atan2(U.uSun.value.x, -U.uSun.value.z);
    const S = v(cam.position.x + Math.tan(az) * D, cam.position.y + Math.tan(el) * D / Math.cos(az), -262), P = S.clone().lerp(v(0, 14.6, -229.5), e), r = .6 * ss(0, .15, u), sc = new THREE.Color(1, .95, .8);
    const up = S.clone().sub(P), L0 = up.length(); if (L0 > r + .3) { up.normalize(); stroke(0, P.clone().addScaledVector(up, Math.min(L0, r + .2 + 12 * u)), P.clone().addScaledVector(up, r + .2), .01, .1, sc, 1.8); }
    stroke(1, P, null, r, .17 * ss(0, .15, u), sc, 2.3); }
  if (t > 33) for (let i = 0; i < 5; i++) { const u = (t - 33 - i * .28) / 2.6; if (u > 0 && u < 1) stroke(2, v(0, 14.12, -230), null, 1 + 26 * (1 - Math.pow(1 - u, 2.2)), .16 * (1 - u) + .001, p.sun, 1.5 * (1 - u) + .3); }
  // insan
  if (t > 55.4) human(t, ink, glow);
  // çizilen "ol"
  const ao = ss(DRAW.o0, DRAW.o1, t), al = ss(DRAW.l0, DRAW.l1, t), w = RR * .1;
  const pu = 1 + .5 * Math.exp(-Math.max(t - DRAW.l1, 0) * 3) * (t > DRAW.l1 ? 1 : 0);
  if (ao > 0) stroke(1, RC, null, RR, w, ink, glow * 1.15 * pu, ao);
  if (al > 0) stroke(0, v(LX, LT - w, RC.z), v(LX, mix(LT - w, LB + w, al), RC.z), w, w, ink, glow * 1.15 * pu);
}
function human(t, ink, E) {
  const g = HM, R = .19, w = .037, fallT = 55.5, land = 56.25;
  let hy; const topY = 12.5;
  if (t < land) hy = mix(topY, R, Math.pow(lin(fallT, land, t), 2)); else { const a = t - land; hy = R + (a < .42 ? 2.0 * a * (.42 - a) * 4 : a < .66 ? (a - .42) * (.66 - a) * 6 : 0); }
  const rise = outBack(lin(57, 57.7, t), 2.2); const lx = t < 57 ? mix(-.55, 0, ss(land, 56.95, t)) : 0;
  const breathe = Math.sin(t * 1.7) * .008; const H0 = 1.36 * rise;
  const legs = outBack(lin(58.5, 59, t), 2.5), arms = outBack(lin(59.25, 59.8, t), 2.5);
  const lookL = ss(60, 60.4, t) - 2 * ss(60.75, 61.15, t) + ss(61.5, 62, t), up = ss(61.5, 62.4, t);
  // çizim noktası
  const ao = ss(DRAW.o0, DRAW.o1, t), al = ss(DRAW.l0, DRAW.l1, t), A = ao * 2 * PI;
  const start = v(RC.x, RC.y + RR, 0); let pen = v(RC.x + Math.sin(A) * RR, RC.y + Math.cos(A) * RR, 0);
  const mv = ss(DRAW.o1 + .08, DRAW.l0 - .04, t); pen.lerp(v(LX, LT, 0), mv); if (al > 0) pen = v(LX, mix(LT, LB, al), 0);
  const raise = ss(62.6, 64.1, t), lower = ss(68.5, 69.6, t);
  const lean = raise * (.05 + .10 * clamp((pen.x - RC.x) / RR * .5 + .3, 0, 1.4)) * (1 - lower);
  const hip = v(g.x + lean * .5, g.y + mix(H0 * .56, .76, legs) + breathe, g.z), neck = v(g.x + lean * 1.6, g.y + H0 + breathe, g.z);
  const hd = t < 57 ? v(g.x + lx, g.y + hy, g.z) : v(neck.x + lookL * -.06 + up * .055 * (1 - lower * .3), neck.y + R * .97 + w * .5, g.z);
  if (t >= 57) {
    stroke(0, hip, neck, w, w, ink, E);
    const kn = legs * .2; stroke(0, hip, v(g.x - kn + .0, g.y + .03, g.z), w, w, ink, E); stroke(0, hip, v(g.x + kn + lean * .3, g.y + .03, g.z), w, w, ink, E);
    if (arms > 0) { const sh = v(neck.x - (neck.x - hip.x) * .14, neck.y - .13, g.z), l = .33 * arms;
      const [e1, h1] = ik(sh, v(sh.x - .27 - lookL * .03, sh.y - .5 * arms + .02 * Math.sin(t * 1.7), g.z), l, l, 1); stroke(0, sh, e1, w * .92, w * .92, ink, E); stroke(0, e1, h1, w * .92, w * .92, ink, E);
      const rest = v(sh.x + .27, sh.y - .5 * arms, g.z), penZ = v(pen.x, pen.y, g.z), dir = penZ.clone().sub(sh), D = dir.length(); dir.normalize();
      const tgt = rest.clone().lerp(sh.clone().addScaledVector(dir, Math.min(.56, D * .55)), raise * (1 - lower));
      const [e2, h2] = ik(sh, tgt, l, l, -1); stroke(0, sh, e2, w * .92, w * .92, ink, E); stroke(0, e2, h2, w * .92, w * .92, ink, E);
      const tw = ss(63.2, 64.3, t) * (1 - lower); if (tw > .01) stroke(0, h2, h2.clone().lerp(penZ, tw), .012, .008, ink, E * 1.5); }
  }
  stroke(1, hd, null, R, w, ink, E);
  if (t > land && t < land + 1) { const u = t - land; stroke(2, v(g.x - .5, g.y + .02, g.z), null, .2 + 2.2 * outExpo(u), .03 * (1 - u) + .001, ink, 1.1 * (1 - u)); }
}

/* ───────────── render ───────────── */
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false); renderer.setPixelRatio(1); renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; document.body.appendChild(renderer.domElement);
renderer.debug.checkShaderErrors = true; THREE.ColorManagement.enabled = true;
const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
const L = [0, 1, 2].map(() => rt(W, H, { samples: 4, depthBuffer: true })), acc = rt(W, H), ldr = rt(W, H, { type: THREE.UnsignedByteType });
const fsCam = new THREE.Camera(), fsScene = new THREE.Scene(), fsMesh = new THREE.Mesh(quad()); fsMesh.frustumCulled = false; fsScene.add(fsMesh);
const fmat = (fs, u, m = {}) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'precision highp float;in vec3 position;out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;in vec2 u;out vec4 O;\n' + fs, ...m });
function pass(m, target, clear) { fsMesh.material = m; renderer.setRenderTarget(target); if (clear) { renderer.setClearColor(0, 1); renderer.clear(); } renderer.render(fsScene, fsCam); }
const val = x => ({ value: x });
const accM = fmat(`uniform sampler2D a,b,c;uniform vec4 c1,c2;uniform float w,asp;void main(){vec3 r=texture(a,u).rgb;vec2 q=(u*2.-1.)*vec2(asp,1.);
 if(c1.z>0.){float px=${(2 / H).toFixed(6)};float m=1.-smoothstep(-px,px,length(q-c1.xy)-c1.z);vec3 s=texture(b,u).rgb;if(c2.z>0.){float m2=1.-smoothstep(-px,px,length(q-c2.xy)-c2.z);s=mix(s,texture(c,u).rgb,m2);}r=mix(r,s,m*c1.w);}
 O=vec4(min(r,vec3(12.))*w,1.);}`, { a: val(null), b: val(null), c: val(null), c1: val(new THREE.Vector4()), c2: val(new THREE.Vector4()), w: val(1), asp: val(W / H) }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const NBL = 7, mips = []; for (let i = 0; i < NBL; i++) mips.push(rt(Math.max(2, W >> i + 1), Math.max(2, H >> i + 1)));
const downM = fmat(`uniform sampler2D a;uniform vec2 px;uniform float th;vec3 S(vec2 o){vec3 c=texture(a,u+o*px).rgb;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th,th+.9,l);}return c;}
 void main(){vec3 c=S(vec2(0))*.125*1.;c+=(S(vec2(-1,-1))+S(vec2(1,-1))+S(vec2(-1,1))+S(vec2(1,1)))*.125;c+=(S(vec2(-2,-2))+S(vec2(2,-2))+S(vec2(-2,2))+S(vec2(2,2)))*.03125;c+=(S(vec2(-2,0))+S(vec2(2,0))+S(vec2(0,2))+S(vec2(0,-2)))*.0625;O=vec4(c,1.);}`, { a: val(null), px: val(new THREE.Vector2()), th: val(0) });
const upM = fmat(`uniform sampler2D a;uniform vec2 px;uniform float g;void main(){vec3 c=vec3(0);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=w*texture(a,u+vec2(x,y)*px).rgb;}O=vec4(c/16.*g,1.);}`, { a: val(null), px: val(new THREE.Vector2()), g: val(1) }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const outM = fmat(`uniform sampler2D a,b;uniform float t,bl;uniform vec2 res;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 vec3 sh(vec3 x){vec3 k=vec3(.78);vec3 e=max(x-k,0.);vec3 y=min(x,k)+(1.-k)*(1.-exp(-e/(1.-k)*.8));float l=max(x.r,max(x.g,x.b));return mix(y,vec3(max(y.r,max(y.g,y.b))),smoothstep(1.4,5.,l)*.6);}
 void main(){vec2 d=u-.5;float ca=dot(d,d)*.0022;vec3 c=vec3(texture(a,u+d*ca).r,texture(a,u).g,texture(a,u-d*ca).b);c+=texture(b,u).rgb*bl;
 c*=1.-.30*smoothstep(.25,.95,length(d*vec2(1.15,1.)));c=sh(c);c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));
 float n=h(gl_FragCoord.xy+fract(t*7.13)*917.)+h(gl_FragCoord.xy+fract(t*3.7)*411.+7.)-1.;c+=n*mix(.010,.022,smoothstep(0.,.25,c.g));O=vec4(c,1.);}`, { a: val(null), b: val(null), t: val(0), bl: val(.09), res: val(new THREE.Vector2(W, H)) });
const glyM = fmat(`uniform sampler2D a,tx;uniform vec2 res;uniform float cell,desat,ta;void main(){vec3 c;
 if(cell>0.){vec2 cs=vec2(cell);vec2 p=gl_FragCoord.xy-res*.5;p.y+=cell*.5;vec2 id=floor(p/cs),f=(fract(p/cs)-.5);vec3 s=vec3(0);for(int i=0;i<5;i++)for(int j=0;j<5;j++)s+=texture(a,((id+(vec2(i,j)+.5)/5.)*cs-vec2(0.,cell*.5))/res+.5).rgb;s/=25.;
  float l=dot(s,vec3(.3,.6,.1));float bt=cell/res.y*1080.<50.?step(.5,.5+(l-.5)*.5+(fract(sin(dot(id,vec2(12.9,78.2)))*43758.5)-.5)*.75):mod(id.x,2.);float px=1./cell;float w=.055+.05*l;
  float o=abs(length(f*vec2(1.,1.))-.30)-w;vec2 q=vec2(f.x,max(abs(f.y)-.36,0.));float li=length(q)-w;float d=mix(li,o,bt);float m=1.-smoothstep(-px,px,d);
  vec3 col=mix(s*1.25+.12,vec3(1.,.957,.878)*(.35+.75*l),desat);c=col*m+s*.10*(1.-desat);}
 else c=texture(a,u).rgb; if(ta>0.)c+=texture(tx,u).rgb*ta;O=vec4(c,1.);}`, { a: val(null), tx: val(null), res: val(new THREE.Vector2(W, H)), cell: val(0), desat: val(0), ta: val(0) });
// kapanış yazısı
const tc = document.createElement('canvas'); tc.width = W; tc.height = H; const tctx = tc.getContext('2d'); const ttex = new THREE.CanvasTexture(tc); ttex.colorSpace = THREE.NoColorSpace; let lastTxt = null;
export const TYPE = { at: 86.25, dt: .13, str: 'sıra sende' };
function text(t) {
  const n = clamp(Math.floor((t - TYPE.at) / TYPE.dt) + 1, 0, TYPE.str.length), s = TYPE.str.slice(0, n), typing = t < TYPE.at + TYPE.dt * 11, cur = t > 85.5 && t < 91.4 && (typing && n > 0 || Math.floor((t - 85.5) / .5) % 2 === 0), key = s + cur;
  if (key === lastTxt) return; lastTxt = key; const S = H / 1080; tctx.fillStyle = '#000'; tctx.fillRect(0, 0, W, H); tctx.font = `300 ${60 * S}px J`; tctx.letterSpacing = `${11 * S}px`; tctx.fillStyle = '#f0e4cc'; tctx.textBaseline = 'alphabetic';
  const full = tctx.measureText(TYPE.str).width, x = W / 2 - full / 2 + 4 * S, y = H * .5 + 345 * S; tctx.fillText(s, x, y); const cx = x + (n ? tctx.measureText(s).width : 0) + 4 * S; if (cur) { tctx.beginPath(); tctx.roundRect(cx, y - 46 * S, 3.8 * S, 58 * S, 2 * S); tctx.fill(); } ttex.needsUpdate = true;
}

const hd = Math.hypot(W, H) / 2;
function drawLevel(level, target, t, scale, jx, jy, sc) {
  world(t, level); setRows(cam.position, camYaw, Math.atan(Math.tan(cam.fov * PI / 360) * W / H) * 1.0 + .16 + (Math.abs(cam.up.x) * .4));
  const w = W * scale, h = H * scale, fx = ringP.x / (1 - ringR), fy = ringP.y / (1 - ringR); const cx = fx * (1 - scale), cy = fy * (1 - scale);
  cam.setViewOffset(W, H, W / 2 + cx * hd - w / 2 + jx * scale, H / 2 - cy * hd - h / 2 + jy * scale, w, h); cam.updateProjectionMatrix();
  U.uAng.value = 2 * Math.tan(cam.fov * PI / 360) / H * scale; U.uPx.value = (H / 1080) / Math.pow(Math.max(1, scale), .75);
  sky.material.uniforms.uPI.value.copy(cam.projectionMatrixInverse); sky.material.uniforms.uCW.value.copy(cam.matrixWorld);
  target.scissorTest = !!sc; if (sc) target.scissor.set(...sc); target.viewport.set(0, 0, W, H);
  renderer.setRenderTarget(target); renderer.setClearColor(0, 1); renderer.clear(); for (const k in window.HIDE) window.P[k].visible = false; renderer.render(scene, cam); cam.clearViewOffset(); cam.updateProjectionMatrix();
}
// opening overlay state
function overlay(t) {
  const u = oMat.uniforms, r = .17, sw = .0168, base = -.187, xl = .15, xo = -.15, lh = .545; let on = true;
  u.uClip.value = 0; u.uV.value.set(sw, 0, 0, 0); u.uO.value.set(xo, 0, r, 0); u.uLs.value.set(sw, 0, 0, 0);
  if (t < 12.8) {
    const blink = t < 4.5 ? (Math.floor(t / .75) % 2 === 0 ? 1 : 0) : 1; const cx = t < 3 ? -.32 : xl; const vis = t < 3 ? blink : (t < 3.75 ? 1 : t < 4.5 ? 0 : 1);
    let a = v(cx, base + sw, 0), b = v(cx, base + lh - sw, 0), lw = sw, by = base;
    const FT = 6, TH = 7.2; let th = 0; if (t > FT) { const q = lin(FT, TH, t); th = Math.pow(q, 3.2) * PI / 2; if (t > TH) { const z = t - TH; th = PI / 2 - (z < .34 ? z * (.34 - z) * 3.2 : z < .52 ? (z - .34) * (.52 - z) * 3 : 0); } }
    const mv = ss(TH + .1, TH + 1.6, t); by = mix(base, 0, mv); const ext = outExpo(lin(TH + .35, TH + 1.75, t)); lw = mix(sw, .0032, ss(TH + .3, TH + 1.6, t));
    const L0 = lh - 2 * sw; const bx = cx, ey = by + sw * (1 - mv);
    a = v(bx - ext * 3.2, ey, 0); b = v(bx + Math.sin(th) * L0 + ext * 3.2, ey + Math.cos(th) * L0, 0); if (t <= FT) b = v(cx, ey + L0, 0);
    u.uL.value.set(a.x, a.y, b.x, b.y); u.uLs.value.set(lw, vis, 0, 0);
    if (t >= 3) { let oy = by + r + sw * (1 - mv) + lw + sw * .0, ox = xo; const z = t - TH; if (z > 0) { oy += z < .5 ? z * (.5 - z) * 2.6 : z < .74 ? (z - .5) * (.74 - z) * 2.4 : 0; ox = mix(xo, 0, ss(TH + .5, TH + 1.7, t)); }
      const k = ss(8.7, 10, t); oy -= k * .46; u.uClip.value = t > 8.6 ? 1 : 0; u.uO.value.set(ox, t < TH ? 0 : oy, r, 1); if (t > 10.1) u.uO.value.w = 0; }
    let am = 0; for (const p of [9.75, 10.5, 11.25]) if (t > p) am += .034 * Math.exp(-(t - p) * 3.2) * (p === 11.25 ? 1.5 : 1); u.uV.value.z = am;
    u.uV.value.w = ss(9.6, 12.4, t) * .28 * (1 - ss(12.2, 12.8, t)); u.uLs.value.y *= 1 - ss(12, 12.8, t);
  } else if (t >= 84) { const br = Math.exp(-(t - 84) * 3); u.uL.value.set(xl, base + sw, xl, base + lh - sw); u.uLs.value.set(sw, t >= 84.375 ? 1 : 0, 0, 0); u.uO.value.set(xo, 0, r, 1); const f = 1 - ss(91.4, 91.95, t); u.uO.value.w *= f; u.uLs.value.y *= f; }
  else on = false;
  return on;
}
const JIT = [[-.375, -.125], [.125, -.375], [.375, .125], [-.125, .375], [0, 0], [.25, -.25], [-.25, .25], [.4, .4]];
const CELLS = [12, 20, 30, 54, 90, 135, 180, 360];
Object.assign(window, { P: { sky, terrain, tree, birds, forest, strokes }, HIDE: {}, L });
window.renderFrame = function (t) {
  renderer.setRenderTarget(acc); renderer.setClearColor(0, 1); renderer.clear();
  const dark = t < 10 || t >= 84, kk = K;
  for (let k = 0; k < kk; k++) {
    const ts = Math.max(0, t + (k + .5) / kk * (kk > 3 ? .55 : t > 68.9 ? .1 : .3) / FPS), J = JIT[k % 8]; setCam(ts);
    const c1 = accM.uniforms.c1.value.set(0, 0, 0, 0), c2 = accM.uniforms.c2.value.set(0, 0, 0, 0);
    if (dark) { renderer.setRenderTarget(L[0]); renderer.clear(); }
    else if (ts < DRAW.l1) { ringP.set(0, 0); ringR = .1; drawLevel(0, L[0], ts, 1, J[0], J[1]); }
    else {
      const p = RC.clone().project(cam), q = RC.clone().add(new V3().setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(RR * .9)).project(cam);
      ringP.set(p.x * W / 2 / hd, p.y * H / 2 / hd); ringR = (q.x - p.x) * W / 2 / hd;
      const tt = tau(ts), n = Math.floor(tt + 1e-6), s = Math.pow(ringR, tt - n), open = ss(DRAW.l1, DRAW.l1 + .8, ts);
      const fx = ringP.x / (1 - ringR), fy = ringP.y / (1 - ringR), S = hd / (H / 2);
      const circ = m => { const sm = s / Math.pow(ringR, m), R = ringR / sm; return [(fx + (ringP.x - fx) / sm) * S, (fy + (ringP.y - fy) / sm) * S, R * S]; };
      const A = circ(0), B = circ(1); const box = c => { const pd = 3, x0 = Math.max(0, Math.floor((c[0] - c[2]) * H / 2 + W / 2 - pd)), y0 = Math.max(0, Math.floor((c[1] - c[2]) * H / 2 + H / 2 - pd)), x1 = Math.min(W, Math.ceil((c[0] + c[2]) * H / 2 + W / 2 + pd)), y1 = Math.min(H, Math.ceil((c[1] + c[2]) * H / 2 + H / 2 + pd)); return [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)]; };
      drawLevel(n, L[0], ts, s, J[0], J[1]); drawLevel(n + 1, L[1], ts, s / ringR, J[0], J[1], box(A)); c1.set(A[0], A[1], A[2] * open, 1);
      if (B[2] * H / 2 > 2) { drawLevel(n + 2, L[2], ts, s / ringR / ringR, J[0], J[1], box(B)); c2.set(B[0], B[1], B[2], 1); }
    }
    if (overlay(ts)) { U.uT.value = ts; oMat.uniforms.uRes.value.set(W, H); renderer.setRenderTarget(L[0]); renderer.render(oScene, fsCam); }
    accM.uniforms.a.value = L[0].texture; accM.uniforms.b.value = L[1].texture; accM.uniforms.c.value = L[2].texture; accM.uniforms.w.value = 1 / kk; pass(accM, acc);
  }
  let src = acc; for (let i = 0; i < NBL; i++) { downM.uniforms.a.value = src.texture; downM.uniforms.px.value.set(1 / src.width, 1 / src.height); downM.uniforms.th.value = i ? 0 : .85; pass(downM, mips[i], true); src = mips[i]; }
  for (let i = NBL - 1; i > 0; i--) { upM.uniforms.a.value = mips[i].texture; upM.uniforms.px.value.set(1 / mips[i].width, 1 / mips[i].height); upM.uniforms.g.value = .95; pass(upM, mips[i - 1]); }
  outM.uniforms.a.value = acc.texture; outM.uniforms.b.value = mips[0].texture; outM.uniforms.t.value = t; outM.uniforms.bl.value = dark || t < 12 ? .22 : mix(.16, .08, ss(17, 22, t) * (1 - ss(44, 49, t))); pass(outM, ldr, true);
  let ci = -1; if (t >= 81 && t < 84) ci = Math.floor((t - 81) / .375); glyM.uniforms.cell.value = ci >= 0 ? CELLS[ci] * H / 1080 : 0; glyM.uniforms.desat.value = ci >= 0 ? ci / 7 : 0;
  if (t > 85) { text(t); glyM.uniforms.tx.value = ttex; glyM.uniforms.ta.value = 1 - ss(91.4, 91.95, t); } else glyM.uniforms.ta.value = 0;
  glyM.uniforms.a.value = ldr.texture; pass(glyM, null, true);
};
window.shoot = async (t, url) => { window.renderFrame(t); const b = await new Promise(r => renderer.domElement.toBlob(r, 'image/jpeg', .97)); await fetch(url, { method: 'POST', body: b }); };
await document.fonts.load('300 40px J', 'sıra sende'); window.READY = true;
if (Q.has('play')) { const t0 = performance.now(); (function f() { window.renderFrame((performance.now() - t0) / 1000 % DUR); requestAnimationFrame(f); })(); }
