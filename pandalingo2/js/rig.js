/* Canlı vektör kukla: her karakter aynı iskelet + yaylı (spring) hareket motoru.
   new Rig(el, 'panda') · rig.play('cheer') · rig.level = 0..1 (konuşma sesi → ağız) · rig.look(x,y) */
/* Hacim: düz renkleri ışığı sol üstten alan yumuşak geçişlere çevirir; karakterler ve çizim kartlar 3B kelime resimleriyle aynı dünyadan görünür. */
const Clay = (() => {
  const mix = (h, t, k) => { h = h.slice(1); if (h.length === 3) h = [...h].map(c => c + c).join(''); return '#' + [0, 2, 4].map((i, j) => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 - k) + t[j] * k).toString(16).padStart(2, '0')).join(''); };
  const lum = h => { h = h.slice(1); if (h.length === 3) h = [...h].map(c => c + c).join(''); return (parseInt(h.slice(0, 2), 16) * .3 + parseInt(h.slice(2, 4), 16) * .59 + parseInt(h.slice(4, 6), 16) * .11) / 255; };
  const hi = h => mix(h, [255, 250, 240], lum(h) > .85 ? .7 : lum(h) < .3 ? .2 : .34), lo = h => mix(h, [58, 28, 84], lum(h) > .85 ? .17 : .27);
  return { hi, lo, paint(svg, id) { const seen = {}; const out = svg.replace(/fill="(#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?)"(?! data-flat)/g, (_, c) => { seen[c] ||= id + 'c' + Object.keys(seen).length; return `fill="url(#${seen[c]})"`; });
    const defs = Object.entries(seen).map(([c, n]) => `<radialGradient id="${n}" cx=".36" cy=".24" r=".86"><stop offset="0" stop-color="${hi(c)}"/><stop offset=".46" stop-color="${c}"/><stop offset="1" stop-color="${lo(c)}"/></radialGradient>`).join('');
    return out.replace(/(<svg[^>]*>)/, `$1<defs>${defs}</defs>`); } };
})();
const Rig = (() => {
  let uid = 0; const live = new Set();
  const INK = '#2b2540';
  /* --- Karakter çizimleri ------------------------------------------------ */
  const SKIN = {
    panda: { limb: '#443b66', limbHi: '#5d5385', torso: '#fff6ea', belly: '#ffffff', shade: '#e9dccb', head: '#fff9f0', headShade: '#eadfd2', lid: '#443b66', arc: '#fff6ea', eyeX: 23, eyeY: -2, er: 11.5, nose: '#2b2540', noseW: 8, muz: 0, cheek: '#ff9db0', w: 66, h: 53,
      ears: s => `<g data-ear="${s}"><circle r="19" fill="#443b66"/><circle r="9.5" cy="1" fill="#ff9db0" opacity=".75"/></g>`, earAt: [46, -42],
      under: `<ellipse cx="-25" cy="0" rx="19.5" ry="23" transform="rotate(24 -25 0)" fill="#443b66"/><ellipse cx="25" cy="0" rx="19.5" ry="23" transform="rotate(-24 25 0)" fill="#443b66"/>`,
      top: `<path d="M-12 -50 Q-15 -70 -2 -66 Q0 -80 12 -70 Q24 -72 14 -52 Z" fill="#fff9f0"/><path d="M-1 -66 Q-3 -58 0 -53 M12 -69 Q8 -60 8 -54" stroke="#eadfd2" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
      wear: () => `<g data-scarf><path d="M-40 -5 Q0 21 40 -5 Q47 5 40 15 Q0 39 -40 15 Q-47 5 -40 -5Z" fill="var(--scarf,#16b8a6)"/><path d="M-38 10 Q0 33 38 10" stroke="#000" opacity=".13" stroke-width="4" fill="none"/><g data-tail2 transform="translate(-24 18)"><path d="M-9 0 L9 2 L6 38 L-3 33 L-13 37 Z" fill="var(--scarf,#16b8a6)"/><path d="M-9 28 L6 30" stroke="#fff" opacity=".45" stroke-width="4"/></g><path d="M22 10 q9 -12 18 -3 q-3 14 -18 3Z" fill="#ffc93d"/><path d="M22 10 q8 -1 13 -4" stroke="#d9971a" stroke-width="1.8" fill="none"/></g>` },
    fox: { limb: '#e8692a', limbHi: '#ff8a47', hand: '#4b2a35', foot: '#4b2a35', torso: '#f57c35', belly: '#fff1de', shade: '#d95f22', head: '#ff8740', headShade: '#e8692a', lid: '#e8692a', arc: INK, eyeX: 22, eyeY: 0, er: 11, nose: INK, noseW: 8, cheek: '#ff6f59', w: 62, h: 47,
      ears: s => `<g data-ear="${s}"><path d="M-17 16 Q-12 -28 ${s * 4} -31 Q14 -18 18 14Z" fill="#ff8740"/><path d="M-8 12 Q-5 -13 ${s * 3} -18 Q8 -8 9 11Z" fill="#4b2a35"/></g>`, earAt: [38, -42],
      under: `<path d="M-62 4 Q-46 0 -30 14 Q-14 26 0 12 Q14 26 30 14 Q46 0 62 4 Q56 46 0 50 Q-56 46 -62 4Z" fill="#fff1de"/>`,
      top: `<path d="M-10 -46 Q-4 -62 4 -58 Q14 -62 12 -45Z" fill="#ff8740"/>`,
      tail: `<path d="M0 0 Q48 6 62 -36 Q72 -76 44 -92 Q52 -56 26 -44 Q2 -34 -8 -8Z" fill="#f57c35"/><path d="M44 -92 Q74 -78 62 -40 Q50 -46 47 -60 Q50 -78 44 -92Z" fill="#fff1de"/>`,
      wear: () => `<path d="M-39 -4 Q0 16 39 -4 L45 18 Q0 40 -45 18Z" fill="#5b4bd6"/><path d="M-14 12 Q0 18 14 12 L10 34 Q0 40 -10 34Z" fill="#fff" opacity=".0"/><path d="M-10 13 L-12 34 M10 13 L12 34" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>`,
      shirt: '#5b4bd6' },
    rabbit: { limb: '#e9defa', limbHi: '#fff', torso: '#f5eeff', belly: '#fff', shade: '#d3c3ec', head: '#f8f2ff', headShade: '#dccdf2', lid: '#e4d6f7', arc: INK, eyeX: 21, eyeY: 0, er: 11.5, nose: '#ff7f9f', noseW: 6.5, cheek: '#ffa3c0', w: 56, h: 48, teeth: 1,
      ears: s => `<g data-ear="${s}"><path d="M-13 12 Q-20 -52 ${-s * 1} -66 Q20 -52 13 12Z" fill="#f8f2ff"/><path d="M-6 6 Q-10 -42 0 -52 Q10 -42 6 6Z" fill="#ffb7cd"/></g>`, earAt: [22, -42],
      under: `<ellipse cx="0" cy="22" rx="26" ry="17" fill="#fff"/>`, top: `<g transform="translate(26 -40) rotate(16)"><path d="M0 0 Q-20 -14 -18 2 Q-18 14 0 3 Q18 14 18 0 Q18 -14 0 0Z" fill="#ff5d8f"/><circle r="5" cy="1" fill="#d93a70"/></g>`,
      shirt: '#ff7aa5', wear: () => `<path d="M-30 6 L-24 44 M30 6 L24 44" stroke="#e14f82" stroke-width="9" stroke-linecap="round"/><circle cx="-24" cy="42" r="4" fill="#ffe08a"/><circle cx="24" cy="42" r="4" fill="#ffe08a"/>`, tail: `<circle cx="34" cy="-18" r="15" fill="#fff"/>` },
    turtle: { limb: '#6fb544', limbHi: '#8fd05d', torso: '#f3dc9a', belly: '#f8e8b8', shade: '#cda85a', head: '#86cc55', headShade: '#66ab3b', lid: '#6fb544', arc: INK, eyeX: 21, eyeY: -4, er: 12, nose: 0, noseW: 0, cheek: '#5fa437', w: 52, h: 50, lidRest: .3,
      ears: () => '', earAt: [0, 0], under: `<ellipse cx="-14" cy="-32" rx="9" ry="6" fill="#a4e070" opacity=".7"/><circle cx="-4" cy="14" r="1.8" fill="#4a8527"/><circle cx="4" cy="14" r="1.8" fill="#4a8527"/>`,
      top: `<path d="M-44 -30 Q-38 -66 4 -64 Q42 -60 45 -30 Q0 -44 -44 -30Z" fill="#b4543a"/><path d="M-46 -29 Q0 -47 58 -24 Q50 -13 28 -20 Q-4 -34 -46 -29Z" fill="#8f3d28"/><circle cy="-64" cx="2" r="5" fill="#8f3d28"/>`,
      glasses: '#5a3a2e', shell: `<path d="M-64 -8 Q-70 -98 0 -102 Q70 -98 64 -8 Q0 14 -64 -8Z" fill="#9a5b34"/><path d="M-64 -8 Q0 14 64 -8 L62 -22 Q0 0 -62 -22Z" fill="#7b4425"/>`,
      wear: () => `<path d="M0 12 L-20 1 L-20 24Z M0 12 L20 1 L20 24Z" fill="#ff5d5d"/><circle cy="12" r="6" fill="#cf3f3f"/>` },
    cat: { limb: '#7f8fb3', limbHi: '#9fb0d3', hand: '#fff', foot: '#fff', torso: '#8c9cc0', belly: '#e8eefb', shade: '#6d7da2', head: '#94a5ca', headShade: '#7787ad', lid: '#7f8fb3', arc: INK, eyeX: 22, eyeY: 0, er: 11.5, nose: '#ff8fa8', noseW: 6.5, cheek: '#ff9db0', w: 60, h: 47,
      ears: s => `<g data-ear="${s}"><path d="M-18 16 Q-16 -18 ${s * 8} -27 Q17 -12 18 14Z" fill="#94a5ca"/><path d="M-9 12 Q-7 -8 ${s * 5} -14 Q9 -6 10 11Z" fill="#ffb1c0"/></g>`, earAt: [38, -38],
      under: `<path d="M-9 -47 L-6 -30 M0 -48 L0 -28 M9 -47 L6 -30" stroke="#66759b" stroke-width="5" stroke-linecap="round"/><ellipse cy="21" rx="24" ry="16" fill="#eef3ff"/><path d="M-36 14 L-60 9 M-36 20 L-61 21 M36 14 L60 9 M36 20 L61 21" stroke="#5d6b90" stroke-width="2.2" stroke-linecap="round"/>`,
      top: '', glasses: '#8a4be0', tail: `<path d="M0 -6 Q54 0 52 -44 Q50 -72 66 -80" stroke="#8c9cc0" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M63 -76 Q65 -80 66 -80" stroke="#e8eefb" stroke-width="15" stroke-linecap="round"/>`,
      shirt: '#ffb52e', wear: () => `<path d="M-38 -3 Q-20 10 -6 34 L-20 40 Q-40 24 -43 10Z M38 -3 Q20 10 6 34 L20 40 Q40 24 43 10Z" fill="#fff"/><circle cy="58" r="3.2" fill="#c27a00"/><circle cy="72" r="3.2" fill="#c27a00"/>` },
  };
  /* --- Panda'nın dolabı --------------------------------------------------- */
  const HATS = {
    none: '', party: `<g transform="translate(0 -50) rotate(-6)"><path d="M-21 6 L2 -50 L23 4 Q0 14 -21 6Z" fill="#ff5d8f"/><path d="M-13 -13 L15 -18 M-18 0 L20 -6" stroke="#ffd93d" stroke-width="6"/><circle cx="2" cy="-50" r="8" fill="#ffd93d"/></g>`,
    crown: `<g transform="translate(0 -50)"><path d="M-31 9 L-36 -26 L-17 -9 L0 -34 L17 -9 L36 -26 L31 9 Q0 19 -31 9Z" fill="#ffc93d"/><path d="M-31 9 Q0 19 31 9 L32 1 Q0 11 -32 1Z" fill="#e39d12"/><circle cx="0" cy="-3" r="5" fill="#ff5d8f"/><circle cx="-18" cy="0" r="3.6" fill="#3fb8ff"/><circle cx="18" cy="0" r="3.6" fill="#3fb8ff"/></g>`,
    beanie: `<g><path d="M-52 -27 Q-46 -76 0 -76 Q46 -76 52 -27 Q0 -45 -52 -27Z" fill="#4c7dff"/><path d="M-55 -23 Q0 -47 55 -23 L53 -38 Q0 -60 -53 -38Z" fill="#fff"/><circle cy="-80" r="12" fill="#fff"/></g>`,
    cap: `<g><path d="M-50 -28 Q-44 -74 2 -73 Q46 -70 50 -28 Q0 -46 -50 -28Z" fill="#ff6a3d"/><path d="M8 -41 Q56 -44 82 -22 Q60 -14 34 -25 Q20 -31 6 -34Z" fill="#d94b22"/><path d="M-6 -62 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1Z" fill="#fff"/></g>`,
    grad: `<g transform="translate(0 -52)"><path d="M-34 14 Q-32 -8 0 -8 Q32 -8 34 14 Q0 2 -34 14Z" fill="#33305e"/><path d="M0 -34 L58 -14 L0 6 L-58 -14Z" fill="#46427e"/><path d="M0 -14 L44 -8 L44 14" stroke="#ffc93d" stroke-width="3.5" fill="none"/><circle cx="44" cy="17" r="5" fill="#ffc93d"/></g>`,
    flower: `<g transform="translate(-30 -40)">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-13" rx="9" ry="12" transform="rotate(${a})" fill="#ff8fc0"/>`).join('')}<circle r="8" fill="#ffd93d"/></g>`,
    pirate: `<g><path d="M-66 -28 Q-50 -84 0 -72 Q50 -84 66 -28 Q0 -58 -66 -28Z" fill="#2f2b46"/><path d="M-60 -31 Q0 -62 60 -31" stroke="#ffc93d" stroke-width="4" fill="none"/><circle cy="-60" r="8" fill="#fff"/><path d="M-9 -46 L9 -50 M9 -46 L-9 -50" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`,
  };
  const SPECS = {
    none: '', round: `<g fill="none" stroke="#8a4be0" stroke-width="4.5"><circle cx="-23" cy="-2" r="19"/><circle cx="23" cy="-2" r="19"/><path d="M-4 -4 Q0 -8 4 -4"/></g>`,
    cool: `<g><path d="M-46 -17 H46 V-9 Q43 14 24 14 Q8 14 4 -6 H-4 Q-8 14 -24 14 Q-43 14 -46 -9Z" fill="#26233d"/><path d="M-36 -10 L-24 6 M14 -10 L26 6" stroke="#fff" stroke-width="4" opacity=".35" stroke-linecap="round"/></g>`,
    star: `<g fill="#ffc93d" stroke="#e39d12" stroke-width="2.5" fill-opacity=".38">${[-24, 24].map(x => `<path transform="translate(${x} -2)" d="M0 -23 L7 -8 23 -6 11 5 14 21 0 13 -14 21 -11 5 -23 -6 -7 -8Z"/>`).join('')}</g>`,
  };
  /* --- SVG kurulumu ------------------------------------------------------- */
  function build(kind, o) {
    const back = Rig.BACKS?.[o.back] || ['', ''], pat = Rig.SCARFS?.[o.scarf], s0 = SKIN[kind], k = { ...s0, ...Rig.giysi?.(kind, s0) }, id = 'r' + ++uid, foot = k.foot || k.limb, top = k.shirt || k.torso;
    const tube = (c, w, at) => `<path ${at} stroke="${Clay.lo(c)}" stroke-width="${w}" fill="none" stroke-linecap="round"/><path ${at} transform="translate(${-w * .07} ${-w * .06})" stroke="${c}" stroke-width="${w * .8}" fill="none" stroke-linecap="round"/><path ${at} transform="translate(${-w * .17} ${-w * .12})" stroke="${Clay.hi(c)}" stroke-width="${w * .3}" opacity=".55" fill="none" stroke-linecap="round"/>`;
    const eye = s => `<g data-eye="${s}" transform="translate(${s * k.eyeX} ${k.eyeY})"><g data-open><clipPath id="${id}e${s}"><ellipse rx="${k.er}" ry="${k.er * 1.14}"/></clipPath><g clip-path="url(#${id}e${s})"><ellipse rx="${k.er}" ry="${k.er * 1.14}" fill="#fff"/><g data-pupil><circle r="${k.er * .66}" fill="${INK}"/><circle r="${k.er * .23}" cx="${k.er * .24}" cy="${-k.er * .26}" fill="#fff"/><circle r="${k.er * .1}" cx="${-k.er * .22}" cy="${k.er * .24}" fill="#fff" opacity=".8"/></g><rect data-lid x="-20" y="-46" width="40" height="32" fill="${k.lid}"/><rect data-low x="-20" y="14" width="40" height="30" rx="14" fill="${k.lid}"/></g></g><path data-arc fill="none" stroke="${k.arc}" stroke-width="4.6" stroke-linecap="round"/></g>`;
    const brow = s => `<path data-brow="${s}" d="M-8 0 Q0 -5 8 0" stroke="${kind === 'panda' ? '#8d8199' : INK}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    const arm = s => `<g data-arm="${s}">${tube(k.kol || k.shirt || k.limb, 22, 'data-limb')}<g data-hand><circle r="12.5" fill="${k.hand || k.limb}"/><path data-thumb d="M-4 -6 Q-6 -24 2 -25 Q9 -24 7 -6Z" fill="${k.hand || k.limb}" stroke="#000" stroke-opacity=".12" stroke-width="1.5"/>${kind === 'panda' && !k.eldiven ? `<g data-pad fill="#ff9db0" opacity=".9"><ellipse cy="2" rx="5.4" ry="4.4"/><circle cx="-5.5" cy="-4.5" r="2.1"/><circle cy="-6.8" r="2.1"/><circle cx="5.5" cy="-4.5" r="2.1"/></g>` : ''}</g></g>`;
    return Clay.paint(`<svg viewBox="-110 -14 220 276" class="rig rig-${kind}" aria-hidden="true"><ellipse data-shadow cx="0" cy="251" rx="58" ry="9" fill="#000" opacity=".2"/>
<g data-root><g data-back>${back[0]}</g><g data-tailg transform="translate(26 222)">${k.tail || ''}</g>
${[-1, 1].map(s => `<g data-leg="${s}">${tube(k.limb, 27, `d="M${s * 22} 205 V238"`)}${k.bot ? `<rect x="${s * 22 - 15.5}" y="221" width="31" height="24" rx="6" fill="${k.bot}"/><rect x="${s * 22 - 17}" y="219" width="34" height="7" rx="3.500" fill="${Clay.hi(k.bot)}"/>` : ''}<ellipse cx="${s * 26}" cy="243" rx="21" ry="10.5" fill="${k.bot || foot}"/></g>`).join('')}
<g data-torso>${k.shell ? `<g transform="translate(0 226)">${k.shell}</g>` : ''}
<clipPath id="${id}t"><path data-tp d="M0 130 C36 130 46 156 50 184 C54 214 36 228 0 228 C-36 228 -54 214 -50 184 C-46 156 -36 130 0 130Z"/></clipPath>
<g clip-path="url(#${id}t)"><rect x="-60" y="120" width="120" height="116" fill="${k.shirt || k.torso}"/>${kind === 'panda' && !k.shirt ? `<path d="M-60 120 H60 V160 Q0 178 -60 160Z" fill="${k.limb}"/>` : `<ellipse cy="196" rx="33" ry="${k.shirt ? 0 : 44}" fill="${k.belly}"/>`}${k.shell && !k.shirt ? `<path d="M-40 168 H40 M-46 188 H46 M-42 208 H42" stroke="${k.shade}" stroke-width="3" opacity=".55"/>` : ''}<path d="M30 120 Q62 190 20 240 H70 V120Z" fill="#000" opacity=".07"/>${k.govde || ''}${kind === 'fox' && !k.govde ? `<path d="M-60 184 H60 M-60 204 H60" stroke="#fff" stroke-width="7" opacity=".22"/><rect x="-24" y="190" width="48" height="26" rx="12" fill="#4a3bbd"/>` : ''}${kind === 'cat' && !k.govde ? `<path d="M0 160 V240" stroke="#c27a00" stroke-width="3"/>` : ''}</g>
<g data-head><g data-ears="-1">${k.ears(-1)}</g><g data-ears="1">${k.ears(1)}</g>
<g><path d="M0 ${-k.h} C${k.w * .72} ${-k.h} ${k.w} ${-k.h * .42} ${k.w} ${k.h * .12} C${k.w} ${k.h * .78} ${k.w * .55} ${k.h} 0 ${k.h} C${-k.w * .55} ${k.h} ${-k.w} ${k.h * .78} ${-k.w} ${k.h * .12} C${-k.w} ${-k.h * .42} ${-k.w * .72} ${-k.h} 0 ${-k.h}Z" fill="${k.head}"/>
<path d="M${-k.w * .8} ${k.h * .55} Q${-k.w * .45} ${k.h} 0 ${k.h} Q${k.w * .45} ${k.h} ${k.w * .8} ${k.h * .55} Q${k.w * .4} ${k.h * .84} 0 ${k.h * .84} Q${-k.w * .4} ${k.h * .84} ${-k.w * .8} ${k.h * .55}Z" fill="${k.headShade}" opacity=".35"/></g>
<g data-face><g>${k.under}</g><g data-cheeks fill="${k.cheek}" opacity=".6"><ellipse cx="${-k.w * .68}" cy="17" rx="9" ry="6.5"/><ellipse cx="${k.w * .68}" cy="17" rx="9" ry="6.5"/></g>${eye(-1)}${eye(1)}
${k.glasses && !o.specs ? `<g fill="#fff" fill-opacity=".12" stroke="${k.glasses}" stroke-width="4"><circle cx="${-k.eyeX}" cy="${k.eyeY}" r="17"/><circle cx="${k.eyeX}" cy="${k.eyeY}" r="17"/><path d="M-4 ${k.eyeY - 3} Q0 ${k.eyeY - 7} 4 ${k.eyeY - 3}" fill="none"/></g>` : ''}
${brow(-1)}${brow(1)}${k.nose ? `<path d="M${-k.noseW} 11 Q0 7 ${k.noseW} 11 Q${k.noseW * .8} 19 0 20 Q${-k.noseW * .8} 19 ${-k.noseW} 11Z" fill="${k.nose}"/><ellipse cx="-2" cy="12" rx="2.6" ry="1.4" fill="#fff" opacity=".6"/>` : ''}
<g data-mouth transform="translate(0 25)"><path data-mline fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/><clipPath id="${id}m"><path data-mclip/></clipPath><path data-mfill fill="#7a1f3d"/><g clip-path="url(#${id}m)"><ellipse data-tongue rx="11" ry="9" fill="#ff7088"/><rect data-teeth x="${k.teeth ? -6 : -15}" y="-4" width="${k.teeth ? 12 : 30}" height="${k.teeth ? 9 : 7}" rx="2" fill="#fff"/></g></g>
<g data-specs>${SPECS[o.specs] || ''}</g></g><g data-top>${o.hat === 'bos' ? s0.top : o.hat ? HATS[o.hat] || '' : k.sapka ?? k.top}</g></g>
<g>${back[1]}</g><g transform="translate(0 134)">${k.wear()}</g>${arm(-1)}${arm(1)}</g></g></svg>`, id).replace('<defs>', `<defs>${pat ? Rig.weave(pat, id + 's') : ''}`).replace(/var\(--scarf,#16b8a6\)/g, pat ? `url(#${id}s)` : 'var(--scarf,#16b8a6)');
  }
  /* --- Hareket tarifleri: t saniye → hedef değerler ------------------------ */
  // aL/aR omuz, eL/eR dirsek (derece; 0 = aşağı, + = dışa/yukarı)
  const REST = { hop: 0, sq: 1, lean: 0, hx: 0, hy: 0, hr: 0, lx: 0, ly: 0, open: 1, joy: 0, smile: .7, mouth: 0, aL: 14, eL: 14, aR: 14, eR: 14, brow: 0, brt: 0, ear: 0, tail: 0, thumb: 0, legs: 0, low: 0, cheek: .5 };
  const S = Math.sin, bump = (t, a, b) => t < a || t > b ? 0 : S((t - a) / (b - a) * Math.PI), ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const STATE = {
    idle: t => ({}),
    talk: (t, r) => ({ hy: -r.level * 5, hr: S(t * 2.3) * 3, aR: 34 + S(t * 3.1) * 16, eR: 74 + S(t * 4.3) * 22, aL: 20 + S(t * 2.2) * 8, eL: 34 + S(t * 2.9) * 14, brow: r.level * 5, smile: .75 }),
    listen: t => ({ hr: 10, lean: 3, aR: 138, eR: 34, ly: -.2, lx: -.5, brow: 4, smile: .5, ear: 8 + S(t * 6) * 3, aL: 16 }),
    think: t => ({ hr: -8, lx: .7, ly: -.9, aR: 42, eR: 118, aL: 40, eL: 74, smile: .12, brow: 3, brt: 6, hy: S(t * 1.6) * 1.5 }),
    happy: t => { const h = Math.abs(S(t * 7)) * Math.max(0, 1 - t / 1.7); return { hop: h * 24, sq: 1 + h * .06, joy: t < 2.2 ? 1 : 0, smile: 1, mouth: t < 1.8 ? .75 : .1, aL: 118 + S(t * 14) * 12, aR: 118 - S(t * 14) * 12, eL: 30, eR: 30, hr: S(t * 7) * 5, ear: h * 14, tail: S(t * 12) * 12, cheek: 1 }; },
    thumbs: t => ({ aR: 58 + bump(t, 0, .5) * 24, eR: 84, thumb: 1, hr: -6, joy: t > .35 && t < 1.5 ? 1 : 0, smile: 1, mouth: .22, hop: bump(t, .05, .4) * 12, brow: 5, tail: S(t * 9) * 8, cheek: 1 }),
    clap: t => { const c = S(t * 17) * 13; return { aL: 34 + c * .4, aR: 34 + c * .4, eL: 112 + c, eR: 112 + c, joy: 1, smile: 1, mouth: .5, hop: Math.abs(S(t * 8.5)) * 6, hr: S(t * 4) * 5, cheek: 1 }; },
    cheer: t => { const p = (t % 1.05) / 1.05, h = Math.max(0, S(p * Math.PI * 1.25)); return { hop: h * 36, sq: p > .82 ? .9 : 1 + h * .07, joy: 1, smile: 1, mouth: .9, aL: 150 + S(t * 12) * 9, aR: 150 - S(t * 12) * 9, eL: 14, eR: 14, legs: h * 14, ear: h * 20, tail: S(t * 10) * 16, cheek: 1, hr: S(t * 6) * 4 }; },
    dance: t => { const b = t * 5.4; return { lean: S(b) * 9, hr: -S(b) * 11, hx: S(b) * 5, hop: Math.abs(S(b)) * 10, aL: 70 + S(b) * 58, aR: 70 - S(b) * 58, eL: 60 - S(b) * 24, eR: 60 + S(b) * 24, joy: S(t * 1.3) > .2 ? 1 : 0, smile: 1, mouth: .4, legs: S(b) * 7, tail: S(b) * 18, ear: S(b) * 9, cheek: 1 }; },
    wave: t => ({ aR: 142, eR: 22 + S(t * 10) * 26, hr: -7, smile: 1, mouth: t < 1.4 ? .55 : .12, brow: 5, hop: bump(t, 0, .35) * 10, tail: S(t * 8) * 8, aL: 18, cheek: .9 }),
    oops: t => ({ hr: S(t * 16) * Math.max(0, 9 - t * 9), hy: 5, open: t < .4 ? 1.1 : .72, brt: -11, brow: 3, smile: -.55, aL: 12, eL: 10, aR: 42, eR: 124, ly: .5, ear: -13, sq: .97, tail: -8 }),
    point: t => ({ aR: 96, eR: -4 + S(t * 5) * 4, hr: 6, lx: .9, ly: .1, smile: .9, mouth: .1, brow: 4, lean: 4 }),
    sleep: t => ({ open: 0, hy: 8 + S(t * 1.5) * 3, hr: 9, smile: .3, mouth: .12 + S(t * 1.5) * .1, ear: -8 }),
  };
  /* --- Motor ---------------------------------------------------------------- */
  const KEYS = Object.keys(REST);
  const STIFF = { hop: [520, 30], sq: [420, 17], open: [900, 58], joy: [900, 60], mouth: [1500, 72], ear: [120, 7], tail: [90, 7], hr: [130, 13], hy: [160, 13], aL: [170, 15], aR: [170, 15], eL: [190, 14], eR: [190, 14], lx: [300, 30], ly: [300, 30], lean: [110, 12] };
  class Rig {
    constructor(el, kind = 'panda', o = {}) {
      this.el = el; this.kind = kind; this.k = SKIN[kind]; this.level = 0; this.t = 0; this.state = 'idle'; this.after = 'idle'; this.p = { ...REST }; this.v = {}; KEYS.forEach(x => this.v[x] = 0);
      this.blink = 1 + Math.random() * 2; this.glance = 2; this.gx = this.gy = 0; this.seed = Math.random() * 9;
      this.dress(o); live.add(this); run();
    }
    dress(o = {}) {
      this.el.innerHTML = build(this.kind, { hat: o.hat && o.hat !== 'none' ? o.hat : '', specs: o.specs && o.specs !== 'none' ? o.specs : '', back: o.back, scarf: o.scarf }); if (o.scarf && o.scarf[0] === '#') this.el.style.setProperty('--scarf', o.scarf);
      const q = s => this.el.querySelector(s), k = this.n = {};
      for (const x of ['root', 'torso', 'back', 'head', 'face', 'shadow', 'mline', 'mfill', 'mclip', 'tongue', 'teeth', 'tailg', 'cheeks', 'tail2', 'mouth']) k[x] = q(`[data-${x}]`);
      for (const s of [-1, 1]) { const e = q(`[data-eye="${s}"]`), a = q(`[data-arm="${s}"]`); k[s] = { open: e.querySelector('[data-open]'), pupil: e.querySelector('[data-pupil]'), lid: e.querySelector('[data-lid]'), low: e.querySelector('[data-low]'), arc: e.querySelector('[data-arc]'), brow: q(`[data-brow="${s}"]`), limb: a.querySelectorAll('[data-limb]'), hand: a.querySelector('[data-hand]'), thumb: a.querySelector('[data-thumb]'), pad: a.querySelector('[data-pad]'), ears: q(`[data-ears="${s}"]`), leg: q(`[data-leg="${s}"]`) }; }
      this.draw();
    }
    /** hareketi başlat; secs verilirse sonra `after` durumuna döner */
    play(state, secs = 0, after = 'idle') { this.state = STATE[state] ? state : 'idle'; this.t = 0; this.until = secs; this.after = after; return this; }
    look(x, y) { this.gx = x; this.gy = y; this.glance = 1.4; }
    destroy() { live.delete(this); this.el.innerHTML = ''; }
    step(dt) {
      this.t += dt; if (this.until && this.t > this.until) this.play(this.after);
      const T = { ...REST, ...STATE[this.state](this.t, this) }, now = performance.now() / 1000 + this.seed, k = this.k;
      T.sq *= 1 + S(now * 2.1) * .012; T.hy += S(now * 2.1 - .5) * 1.3; T.tail += S(now * 1.7) * 5;            // nefes
      if (this.state === 'idle') { T.hr += S(now * .7) * 2.4; T.aL += S(now * 2.1) * 2; T.aR += S(now * 2.1 + .4) * 2; T.lean += S(now * .55) * 1.2; }
      if ((this.blink -= dt) < 0) { T.open = 0; if (this.blink < -.09) this.blink = Math.random() < .18 ? .16 : 1.6 + Math.random() * 3.2; }
      if ((this.glance -= dt) < 0) { this.gx = (Math.random() - .5) * 1.5; this.gy = (Math.random() - .5) * .9; this.glance = 1 + Math.random() * 2.6; if (Math.random() < .3) this.v.ear += 90 * (Math.random() < .5 ? -1 : 1); }
      if (!T.lx && !T.ly) { T.lx = this.gx; T.ly = this.gy; }
      if (this.level > .02) T.mouth = Math.max(.12, this.level); T.hx += T.lx * 2.5; T.hy += T.ly * 1.5;
      if (k.lidRest && T.open > .5 && this.state !== 'cheer') T.open = Math.min(T.open, 1 - k.lidRest * (T.brow > 3 ? .3 : 1));
      const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n;
      for (const x of KEYS) { const [ks, d] = STIFF[x] || [180, 18]; for (let i = 0; i < n; i++) { this.v[x] += ((T[x] - this.p[x]) * ks - this.v[x] * d) * h; this.p[x] += this.v[x] * h; } }
      this.draw();
    }
    draw() {
      const p = this.p, n = this.n, k = this.k, f = x => x.toFixed(2);
      n.root.setAttribute('transform', `translate(0 ${f(250 - p.hop)}) scale(${f(2 - p.sq)} ${f(p.sq)}) translate(0 -250)`);
      n.shadow.setAttribute('rx', f(58 - p.hop * .7)); n.shadow.setAttribute('opacity', f(Math.max(.05, .2 - p.hop * .003)));
      n.torso.setAttribute('transform', `rotate(${f(p.lean)} 0 236)`); n.back.setAttribute('transform', `rotate(${f(p.lean)} 0 236)`); n.tailg.setAttribute('transform', `translate(26 222) rotate(${f(p.tail)})`);
      n.head.setAttribute('transform', `translate(${f(p.hx)} ${f(86 + p.hy)}) rotate(${f(p.hr)} 0 44)`);
      n.face.setAttribute('transform', `translate(${f(p.lx * 3)} ${f(p.ly * 2)})`); n.cheeks.setAttribute('opacity', f(Math.max(0, Math.min(1, p.cheek))));
      if (n.tail2) n.tail2.setAttribute('transform', `translate(-24 18) rotate(${f(-p.tail * .9 + p.lean - p.hop * .5)})`);
      const joy = p.joy > .5, open = Math.max(0, Math.min(1.12, p.open)), shut = !joy && open < .13;
      for (const s of [-1, 1]) {
        const e = n[s], a = s < 0 ? p.aL : p.aR, b = s < 0 ? p.eL : p.eR;
        e.open.style.display = joy || shut ? 'none' : ''; e.arc.style.display = joy || shut ? '' : 'none';
        if (joy) e.arc.setAttribute('d', 'M-10 4 Q0 -11 10 4'); else if (shut) e.arc.setAttribute('d', 'M-9 1 Q0 7 9 1');
        e.pupil.setAttribute('transform', `translate(${f(p.lx * k.er * .3 - s * 1.2)} ${f(p.ly * k.er * .3)})`);
        e.lid.setAttribute('transform', `translate(0 ${f((1 - open) * k.er * 2.1 - 1)})`); e.low.setAttribute('transform', `translate(0 ${f(-Math.max(0, 1 - open) * 3)})`);
        e.brow.setAttribute('transform', `translate(${f(s * (k.eyeX + 1))} ${f(k.eyeY - k.er * 1.14 - (this.kind === 'panda' ? 13 : 8) - p.brow)}) rotate(${f(s * p.brt * -1.6 + s * 6)})`);
        e.ears.setAttribute('transform', `translate(${s * k.earAt[0]} ${f(k.earAt[1] - (this.kind === 'rabbit' ? 0 : p.ear * .1))}) rotate(${f(s * (this.kind === 'rabbit' ? 10 - p.ear * .7 : -p.ear * .5))})`);
        e.leg.setAttribute('transform', `rotate(${f(-s * p.legs)} ${s * 22} 205)`);
        const A = a * Math.PI / 180, B = (a + b) * Math.PI / 180, x0 = s * 36, y0 = 153, x1 = x0 + s * S(A) * 29, y1 = y0 + Math.cos(A) * 29, x2 = x1 + s * S(B) * 25 * (b > 95 ? -1 * Math.min(1, (b - 95) / 12) + (1 - Math.min(1, (b - 95) / 12)) : 1), y2 = y1 + Math.cos(B) * 25;
        const D = `M${f(x0)} ${f(y0)} Q${f(x1)} ${f(y1)} ${f(x2)} ${f(y2)}`; e.limb.forEach(l => l.setAttribute('d', D));
        const up = b > 70 || a > 110; e.hand.setAttribute('transform', `translate(${f(x2)} ${f(y2)}) rotate(${f(up ? s * (a > 110 ? (a + b - 180) : 0) : 0)})`);
        e.thumb.style.display = s > 0 && p.thumb > .4 ? '' : 'none'; if (e.pad) e.pad.style.display = a > 100 && !(p.thumb > .4) ? '' : 'none';
      }
      // ağız
      const o = Math.max(0, Math.min(1, p.mouth)), sm = p.smile, wd = 13 - o * 1.5 + sm * 3, c = sm * 7;
      const line = `M${f(-wd)} ${f(-c * .35)} Q0 ${f(c * 1.25)} ${f(wd)} ${f(-c * .35)}`;
      if (o < .09) { n.mline.style.display = ''; n.mfill.style.display = n.tongue.style.display = n.teeth.style.display = 'none'; n.mline.setAttribute('d', line); }
      else { n.mline.style.display = 'none'; n.mfill.style.display = n.tongue.style.display = n.teeth.style.display = ''; const d = `M${f(-wd)} ${f(-c * .3)} Q0 ${f(c * .35)} ${f(wd)} ${f(-c * .3)} C${f(wd * 1.02)} ${f(o * 17)} ${f(wd * .55)} ${f(o * 23)} 0 ${f(o * 23)} C${f(-wd * .55)} ${f(o * 23)} ${f(-wd * 1.02)} ${f(o * 17)} ${f(-wd)} ${f(-c * .3)}Z`; n.mfill.setAttribute('d', d); n.mclip.setAttribute('d', d); n.tongue.setAttribute('transform', `translate(0 ${f(o * 23)})`); n.teeth.style.opacity = o > .3 ? 1 : 0; }
    }
  }
  // Tek döngü: biri giderken öteki gelince ikinci bir döngü başlarsa karakterler iki kat hızlı oynar, pil boşa gider.
  // Ana sayfadaki karakter ders açıkken durur (sayfa o sırada gizli, app.css), boş dururken yarı hızda çizilir: yavaş tablet yorulmasın.
  let last = 0, raf = 0; const run = () => { raf ||= requestAnimationFrame(loop); };
  function loop(now) {
    raf = 0; if (!live.size) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const ders = document.body.classList.contains('in-lesson');
    for (const r of live) { if (!r.el.isConnected) { live.delete(r); continue; } if (r.home ??= !!r.el.closest('#view')) { if (ders) continue; r.wait = (r.wait || 0) + dt; if (r.state === 'idle' && r.wait < .028) continue; r.step(Math.min(.05, r.wait)); r.wait = 0; } else r.step(dt); }
    run();
  }
  Rig.HATS = HATS; Rig.SPECS = SPECS; return Rig;
})();
