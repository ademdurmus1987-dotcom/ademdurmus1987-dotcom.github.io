/* Mevsimlik giysiler (js/mevsim.js): kışın mont, bere, eldiven, bot; ilkbaharda ince giysi ve çiçek; yazın kısa kollu, şapka; sonbaharda yağmurluk, kazak.
   Beş karakterin de kendi giysisi var, kişiyi tanıtan şeyler (Kedi’nin gözlüğü, Kaplumbağa’nın kabuğu) kalır. Panda’da çocuğun dolaptan seçtiği şapka ve atkı rengi önceliklidir.
   Ölçü: şapka için başın ortası 0,0 · yaka (wear) için boyun 0,0 · gövde (govde) kuklanın kendi ölçüsü, gövde biçimiyle kırpılır */
Rig.giysi = (() => {
  const L = (d, c, w, x = '') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${x}/>`, P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const cicek = (x, y, s, c, o = '#ffc93d') => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-7.500" rx="5.600" ry="7" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="4.600" fill="${o}"/></g>`;
  /* --- Baş --- */
  const bere = (c, kenar, ponpon) => C(0, -82, 13, ponpon) + P('M-53 -27 Q-47 -79 0 -79 Q47 -79 53 -27 Q0 -45 -53 -27Z', c) + L('M-38 -54 L-28 -62 L-18 -54 L-8 -63 L2 -54 L12 -63 L22 -54 L32 -61 L40 -53', kenar, 4.5) + P('M-57 -22 Q0 -47 57 -22 L55 -39 Q0 -62 -55 -39Z', kenar) + L('M-40 -42 L-41 -31 M-24 -48 L-25 -37 M-8 -51 V-39 M8 -51 V-39 M24 -48 L25 -37 M40 -42 L41 -31', Clay.lo(kenar), 2.4, 'opacity=".5"');
  const kulaklik = (c, y = 55) => L(`M${-y} 2 Q${-y - 4} -60 0 -61 Q${y + 4} -60 ${y} 2`, Clay.lo(c), 8) + [-1, 1].map(s => C(s * y, 6, 17, c) + C(s * y, 6, 9, Clay.hi(c))).join('');
  const yagmurluk = c => P('M-74 -20 Q-56 -46 0 -48 Q56 -46 74 -20 Q42 -13 0 -23 Q-42 -13 -74 -20Z', Clay.lo(c)) + P('M-44 -35 Q-44 -84 0 -84 Q44 -84 44 -35 Q0 -46 -44 -35Z', c) + L('M-42 -40 Q0 -51 42 -40', Clay.lo(c), 5) + L('M0 -83 V-50 M-24 -76 Q-29 -60 -29 -47 M24 -76 Q29 -60 29 -47', Clay.lo(c), 2.4, 'opacity=".55"');
  const kova = (c, k) => P('M-66 -20 Q-48 -44 0 -45 Q48 -44 66 -20 Q34 -29 0 -30 Q-34 -29 -66 -20Z', Clay.lo(c)) + P('M-42 -35 L-33 -75 Q0 -86 33 -75 L42 -35 Q0 -47 -42 -35Z', c) + P('M-41 -39 L-38 -51 Q0 -63 38 -51 L41 -39 Q0 -50 -41 -39Z', k) + L('M-52 -29 Q0 -45 52 -29', '#ffffff', 2, 'opacity=".6" stroke-dasharray="5 6"');
  const hasir = c => P('M-68 -27 Q-52 -49 0 -50 Q52 -49 68 -27 Q40 -20 0 -27 Q-40 -20 -68 -27Z', '#e3b75f') + P('M-37 -36 Q-38 -80 0 -80 Q38 -80 37 -36 Q0 -45 -37 -36Z', '#f6d68b') + P('M-38 -47 Q0 -57 38 -47 L37 -35 Q0 -45 -37 -35Z', c) + L('M-26 -64 Q0 -72 26 -64', '#d9a94e', 2.2);
  const tac = R => L('M-47 -31 Q0 -61 47 -31', '#4fae62', 6) + [[-40, -26, 60], [-16, -58, -20], [16, -58, 20], [40, -26, -60]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="4" transform="rotate(${r} ${x} ${y})" fill="#6fc274"/>`).join('') + [[-46, -32, .95], [-25, -46, 1.1], [0, -52, 1.25], [25, -46, 1.1], [46, -32, .95]].map(([x, y, s], i) => cicek(x, y, s, R[i % R.length])).join('');
  const kalpak = (c, k) => `<g transform="rotate(-8)">${P('M-58 -36 Q-62 -72 -4 -77 Q56 -75 56 -42 Q48 -28 0 -33 Q-46 -26 -58 -36Z', c)}${P('M-44 -31 Q0 -46 46 -31 L45 -23 Q0 -38 -43 -23Z', k)}${L('M-3 -76 Q-5 -86 3 -89', k, 5.5)}</g>`;
  const gunesli = `<g transform="translate(0 -36) rotate(-3)">${P('M-41 -8 H41 V-2 Q38 14 22 14 Q8 14 4 0 H-4 Q-8 14 -22 14 Q-38 14 -41 -2Z', '#2b2844')}${L('M-31 -3 L-22 8 M13 -3 L22 8', '#ffffff', 3.6, 'opacity=".45"')}</g>`;
  const dalgic = `<g transform="translate(0 -38)">${L('M-50 6 Q0 -18 50 6', '#2f8fd6', 8)}${P('M-37 -14 Q0 -24 37 -14 Q42 12 22 14 Q9 14 0 6 Q-9 14 -22 14 Q-42 12 -37 -14Z', '#ffb52e')}${P('M-30 -9 Q0 -17 30 -9 Q33 7 20 8 Q9 8 0 0 Q-9 8 -20 8 Q-33 7 -30 -9Z', '#bfeaff')}${L('M-22 -5 L-15 3', '#ffffff', 4, 'opacity=".8"')}</g>`;
  /* --- Boyun: atkı, fular, kürk yaka. c Panda'da çocuğun seçtiği renktir --- */
  const atki = (c, k) => P('M-40 -5 Q0 21 40 -5 Q47 5 40 15 Q0 39 -40 15 Q-47 5 -40 -5Z', c) + L('M-26 5 L-24 21 M-8 11 L-7 27 M10 11 L10 27 M28 4 L26 20', k, 5) + `<g data-tail2 transform="translate(-24 18)">${P('M-9 0 L9 2 L6 38 L-3 33 L-13 37Z', c)}${L('M-10 13 L7 15 M-11 26 L6 28', k, 5)}</g>`;
  const fular = c => P('M-39 -6 Q0 16 39 -6 L41 5 Q22 17 9 20 L0 41 L-9 20 Q-22 17 -41 5Z', c) + L('M-38 4 Q0 24 38 4', '#000', 2.6, 'opacity=".14"') + C(0, 19, 5.5, c) + L('M-4 27 L0 36 L4 27', '#ffffff', 2.2, 'opacity=".5"');
  const kurk = c => [-38, -27, -14, 0, 14, 27, 38].map(x => C(x, 13 - x * x / 95, 11, c)).join('');
  const yaka = c => P('M-36 -4 Q-20 8 0 12 L-10 27 Q-32 18 -40 6Z M36 -4 Q20 8 0 12 L10 27 Q32 18 40 6Z', c);
  /* --- Gövde --- */
  const mont = (c, kenar) => L('M-60 163 Q0 173 60 163 M-60 187 Q0 197 60 187 M-60 209 Q0 218 60 209', Clay.lo(c), 3.4, 'opacity=".7"') + L('M0 130 V230', kenar, 5) + L('M-40 199 L-24 202 M40 199 L24 202', kenar, 4) + P('M-60 217 Q0 228 60 217 V240 H-60Z', kenar);
  const kapson = (c, k) => L('M0 130 V230', Clay.lo(c), 3) + [160, 178, 196].map(y => C(0, y, 4.2, k)).join('') + P('M-41 190 h22 v14 q-11 6 -22 0Z M41 190 h-22 v14 q11 6 22 0Z', Clay.lo(c), 'opacity=".55"') + L('M-60 220 Q0 229 60 220', k, 4);
  const kazak = (c, k) => L('M-54 176 l9 -9 9 9 9 -9 9 9 9 -9 9 9 9 -9 9 9 9 -9 9 9 9 -9 9 9', k, 5) + [-36, -18, 0, 18, 36].map(x => C(x, 189, 3, k)).join('') + P('M-60 215 Q0 226 60 215 V240 H-60Z', Clay.lo(c));
  const cizgi = c => [154, 172, 190, 208].map(y => L(`M-60 ${y} Q0 ${y + 9} 60 ${y}`, c, 8)).join('');
  const cicekli = (c, o) => [[-32, 166], [-8, 178], [24, 164], [38, 192], [6, 206], [-28, 200]].map(([x, y], i) => cicek(x, y, .9, i % 2 ? c : '#ffffff', o)).join('') + L('M0 130 V230', '#000', 2, 'opacity=".16"');
  const karpuz = P('M-60 206 Q0 216 60 206 V240 H-60Z', '#f3ffe9') + P('M-60 213 Q0 223 60 213 V240 H-60Z', '#3fae5c') + [[-28, 164], [-8, 178], [14, 162], [30, 180], [-30, 190], [8, 196]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.600" ry="4" fill="#43243a"/>`).join('');
  const yelek = c => P('M-14 126 Q-20 176 -13 240 H-64 V120Z M14 126 Q20 176 13 240 H64 V120Z', c) + L('M-15 134 Q-20 178 -14 230 M15 134 Q20 178 14 230', Clay.lo(c), 3) + P('M-41 188 h17 v14 h-17Z M41 188 h-17 v14 h17Z', Clay.lo(c), 'opacity=".5"');
  const balik = P('M-20 186 Q0 166 20 184 L33 173 V197 L20 187 Q0 206 -20 186Z', '#ff9d5c') + C(-9, 184, 2.6, '#2b2540') + L('M4 178 Q9 186 4 193', '#ffffff', 2.6, 'opacity=".7"') + L('M-60 214 q8 -7 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0', '#ffffff', 4);

  const D = {
    kis: {
      panda: () => ({ shirt: '#ff7d5a', govde: mont('#ff7d5a', '#fff3e2'), hand: '#ffd257', eldiven: 1, bot: '#8a5a3c', sapka: bere('#ff7d5a', '#fff3e2', '#ffd257') }),
      fox: () => ({ shirt: '#3f7be0', govde: mont('#3f7be0', '#e9f3ff'), hand: '#e2474f', bot: '#5a3a2e', sapka: bere('#ffd257', '#3f7be0', '#ffffff'), wear: () => atki('#e2474f', '#ffffff') }),
      rabbit: s => ({ shirt: '#d9588a', govde: mont('#d9588a', '#ffffff'), hand: '#ffffff', bot: '#8a5bb0', sapka: s.top + kulaklik('#ffb7cd', 54), wear: () => kurk('#ffffff') }),
      turtle: () => ({ shirt: '#e8673f', govde: mont('#e8673f', '#fff3e2'), hand: '#2f9e6e', bot: '#6b4630', sapka: bere('#2f9e6e', '#f3f7e6', '#ffb52e'), wear: () => atki('#2f9e6e', '#f3f7e6') }),
      cat: () => ({ shirt: '#2ba693', govde: mont('#2ba693', '#ffffff'), hand: '#ff8fa8', bot: '#4c4a78', sapka: bere('#9a63ec', '#efe5ff', '#ffffff'), wear: () => atki('#ff8fa8', '#ffffff') }),
    },
    bahar: {
      panda: s => ({ shirt: s.torso, kol: s.limb, govde: yelek('#7ab4f0'), sapka: tac(['#ff9dbb', '#ffffff', '#b79cff']), wear: () => fular('var(--scarf,#16b8a6)') }),
      fox: s => ({ shirt: '#3fb488', govde: L('M-60 184 H60 M-60 204 H60', '#ffffff', 7, 'opacity=".3"') + '<rect x="-24" y="190" width="48" height="26" rx="12" fill="#2f9670"/>', sapka: s.top + cicek(27, -40, 1.35, '#ffffff'), wear: () => s.wear().replace('#5b4bd6', '#2f9670') }),
      rabbit: () => ({ shirt: '#a98bf5', sapka: tac(['#ffffff', '#ff9dbb', '#ffd98a']) }),
      turtle: s => ({ sapka: s.top + cicek(-26, -44, 1.3, '#ff9dbb') }),
      cat: s => ({ sapka: cicek(-27, -40, 1.35, '#ff9dbb'), wear: () => s.wear() + cicek(-25, 28, .8, '#ff9dbb') }),
    },
    yaz: {
      panda: s => ({ shirt: '#ffffff', kol: s.limb, govde: cizgi('#ff7d8c'), sapka: kova('#4fb8ee', '#ffffff'), wear: () => fular('var(--scarf,#16b8a6)') }),
      fox: s => ({ shirt: '#17b0a4', kol: s.limb, govde: cicekli('#ffe066', '#ff8a47'), sapka: s.top + gunesli, wear: () => yaka('#0f8f86') }),
      rabbit: s => ({ shirt: '#ff6b7d', kol: s.limb, govde: karpuz, sapka: hasir('#ff6b7d'), wear: () => L('M-30 2 L-26 26 M30 2 L26 26', '#3fae5c', 8) }),
      turtle: s => ({ sapka: dalgic, wear: () => fular('#ff8a47') }),
      cat: s => ({ shirt: '#58bdf0', kol: s.limb, govde: balik, sapka: kova('#ffb52e', '#ffffff'), wear: () => '' }),
    },
    guz: {
      panda: () => ({ shirt: '#ffc83d', govde: kapson('#ffc83d', '#ffffff'), bot: '#ef6350', sapka: yagmurluk('#ffc83d') }),
      fox: s => ({ shirt: '#4c8f63', govde: kazak('#4c8f63', '#f6dfae'), sapka: kalpak('#a8404e', '#7d2b3a'), wear: () => atki('#c9572f', '#f6dfae') }),
      rabbit: s => ({ shirt: '#f0609a', govde: kapson('#f0609a', '#ffffff'), bot: '#ffb52e', wear: () => yaka('#ffffff') }),
      turtle: s => ({ shirt: '#e0a02c', kol: '#e0a02c', govde: kazak('#e0a02c', '#8f3d28'), wear: () => atki('#8f3d28', '#f6dfae') }),
      cat: () => ({ shirt: '#4a90e2', govde: kapson('#4a90e2', '#ffffff'), bot: '#ffb52e', sapka: yagmurluk('#4a90e2'), wear: () => yaka('#ffffff') }),
    },
  };
  const bul = (kind, skin, m = Mevsim.simdi) => D[m]?.[kind]?.(skin) || {};
  bul.sapka = () => bul('panda', { top: '' }).sapka; // dolap rafındaki resim
  return bul;
})();
