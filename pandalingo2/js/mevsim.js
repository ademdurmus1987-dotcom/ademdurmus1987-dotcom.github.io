/* Mevsim süsleri: kışın kar, ilkbaharda çiçek yaprağı ve kelebek, yazın baloncuk ve kelebek, sonbaharda yaprak.
   Yalnız açılışta ve haritalarda; ders, oyun ve veli panelinde durur. Bayram ve özel gün yok, yalnız dört mevsim.
   Ağaçların ve zeminin mevsime göre çizimi js/scene.js'te. “Hareketi azalt” açıksa hiçbir şey düşmez, harita yine mevsimindedir */
const Mevsim = (() => {
  const AD = { oto: 'Kendiliğinden', kis: 'Kış', bahar: 'İlkbahar', yaz: 'Yaz', guz: 'Sonbahar', yok: 'Kapalı' }, SIRA = ['kis', 'bahar', 'yaz', 'guz'];
  /** Okulda öğretildiği gibi: aralık, ocak, şubat kış; mart, nisan, mayıs ilkbahar… */
  const ay = (d = new Date()) => SIRA[Math.floor((d.getMonth() + 1) % 12 / 3)];
  const simdi = () => { const s = Store.d.set.mevsim; return s === 'yok' ? '' : SIRA.includes(s) ? s : ay(); };
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);

  /* --- Küçük çizimler, 48 birimlik karede, ortası 0,0. a: açık zemin (kar beyazı görünsün diye mavi kenar) --- */
  const cizgi = (g, c, w, ...n) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); n.forEach(([x0, y0, x1, y1]) => { g.moveTo(x0, y0); g.lineTo(x1, y1); }); g.stroke(); };
  const oval = (g, x, y, a, b, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
  const top = (g, a) => { oval(g, 0, 0, 9, 9, 0, a ? '#86b7e8' : '#ffffff55'); oval(g, 0, 0, a ? 7 : 6.5, a ? 7 : 6.5, 0, '#fff'); };
  const tane = (g, a) => { const kol = (c, w) => { for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); cizgi(g, c, w, [0, 0, 0, -17], [0, -10, -5, -14], [0, -10, 5, -14]); g.restore(); } oval(g, 0, 0, w * .95, w * .95, 0, c); }; if (a) kol('#86b7e8', 6.4); kol('#fff', a ? 3 : 3.8); };
  const petal = (c, d) => g => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-15, 5, -11, -13, -3, -13); g.lineTo(0, -9); g.lineTo(3, -13); g.bezierCurveTo(11, -13, 15, 5, 0, 14); g.fill(); cizgi(g, d, 1.6, [0, 9, 0, -3]); };
  const cicek = g => { for (let i = 0; i < 5; i++) { g.save(); g.rotate(i * TAU / 5); oval(g, 0, -8, 5.6, 7, 0, i % 2 ? '#ffc4d8' : '#ffb1cb'); g.restore(); } oval(g, 0, 0, 4, 4, 0, '#ffcf4a'); };
  const balon = (g, a) => { oval(g, 0, 0, 17, 17, 0, a ? '#7cc4f22e' : '#ffffff26'); g.lineWidth = 2; g.strokeStyle = a ? '#5aaee6b0' : '#ffffffc0'; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.stroke(); g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = '#ffffffe6'; g.beginPath(); g.arc(0, 0, 11.5, 3.5, 4.6); g.stroke(); g.strokeStyle = '#ff9dbba0'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 13, .5, 1.4); g.stroke(); oval(g, 8, -8, 2, 2, 0, '#ffffffe6'); };
  const kelebek = (c, d) => g => { [-1, 1].forEach(s => { oval(g, s * 8.5, -6, 8.5, 9.5, s * .5, c); oval(g, s * 7, 8, 6.2, 6.8, -s * .4, d); oval(g, s * 9.5, -7, 3, 3.4, 0, '#ffffffcc'); }); cizgi(g, '#4a3b63', 3.4, [0, -8, 0, 11]); cizgi(g, '#4a3b63', 1.5, [0, -8, -4, -16], [0, -8, 4, -16]); };
  const yaprak = (c, d) => g => { g.fillStyle = c; g.beginPath(); g.moveTo(0, -17); g.bezierCurveTo(13, -9, 12, 8, 0, 14); g.bezierCurveTo(-12, 8, -13, -9, 0, -17); g.fill(); cizgi(g, d, 1.9, [0, -11, 0, 20], [0, -2, 6, -6], [0, -2, -6, -6], [0, 6, 6, 1], [0, 6, -6, 1]); };
  const cinar = (c, d) => g => { g.fillStyle = c; g.beginPath(); [[0, -18], [4, -9], [11, -12], [9, -4], [17, -1], [10, 4], [11, 10], [2, 8], [0, 12], [-2, 8], [-11, 10], [-10, 4], [-17, -1], [-9, -4], [-11, -12], [-4, -9]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.strokeStyle = c; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke(); cizgi(g, d, 1.8, [0, -10, 0, 20], [0, 4, 9, -1], [0, 4, -9, -1]); };
  /* [çizim, pay, en küçük, en büyük boy (px), hız (px/sn, eksi: yukarı), salınım, dönüş, kanat] */
  const TUR = {
    kis: [[top, 5, 9, 17, 30, 9, 0], [tane, 3, 17, 28, 38, 14, .5]],
    bahar: [[petal('#ffb3cb', '#f08fb0'), 5, 15, 23, 30, 22, 1.1], [cicek, 2, 17, 24, 26, 16, .7], [kelebek('#a78bfa', '#ffd166'), 1, 26, 32, 7, 30, 0, 1]],
    yaz: [[balon, 5, 15, 34, -20, 14, 0], [kelebek('#ff9d5c', '#ffd166'), 1, 28, 34, 7, 32, 0, 1], [kelebek('#5fb5f5', '#a7e3ff'), 1, 24, 30, 6, 34, 0, 1]],
    guz: [[yaprak('#f09a3e', '#b8641c'), 3, 20, 29, 30, 30, 1], [cinar('#e4663f', '#a83f22'), 3, 22, 31, 34, 26, .9], [yaprak('#f2c33f', '#b98a16'), 2, 17, 25, 27, 32, 1.2]],
  };

  /* --- Uçuşan katman: 30 kare/sn, az parça; görünmediği yerde durur --- */
  let c, g, sayac = 0, W = 0, H = 0, R = 1, P = [], RES = {}, hal = '', son = 0, ort = 33, kare = 0, kademe = 0, SIKLIK = { kis: 1, bahar: .8, yaz: .6, guz: .65 }, kay = 0;
  const mod = () => typeof Subjects === 'undefined' ? '' : Subjects.mode;
  /** Süsün göründüğü yerler: açılış, İngilizce yolu, matematik haritası. Üstte ders, oyun, sandık, panel varsa durur */
  const yer = () => $('.choose') || $('.mx-field') || ($('#view > .path') && $('#view'));
  const acikMi = () => kademe < 2 && !document.hidden && !calm.matches && !!simdi() && !!yer() && !$('section.lesson,.vp,.kazan,.chestview,.welcome,.mx-frame,.mx-end');
  let V, M = ''; // bakılan ekran ve mevsim: bütün sayfayı arayan denetim her karede değil, 10 karede bir yapılır
  const resim = (i, acik) => { const k = M + i + acik + R; if (RES[k]) return RES[k]; const o = document.createElement('canvas'); o.width = o.height = Math.round(48 * R); const q = o.getContext('2d'); q.scale(R, R); q.translate(24, 24); TUR[M][i][0](q, acik); return RES[k] = o; };
  const yeni = ilk => { const L = TUR[M], n = L.reduce((a, x) => a + x[1], 0); let k = Math.random() * n, i = 0; while ((k -= L[i][1]) > 0) i++; if (L[i][7] && P.some(p => p && p.i === i)) i = 0; /* her kelebekten bir tane */ const [, , b0, b1, hiz, sal, don, kanat] = L[i], u = Math.random(), b = b0 + (b1 - b0) * u, v = hiz * (.75 + u * .5); return { i, b, v, sal, don: don * rnd(-1, 1), kanat, x: rnd(0, W), y: ilk ? rnd(0, H) : v > 0 ? -b : H + b, r: don ? rnd(0, TAU) : 0, f: rnd(0, TAU), t: rnd(0, 9), ix: 0, iy: 0 }; };
  const olc = v => { const ev = v.matches('.choose') ? v : $('#app'); if (c.parentNode !== ev) ev.append(c); /* açılışta yazıların ve Panda'nın arkasında */ const b = v.getBoundingClientRect(), a = ev.getBoundingClientRect(), w = v.clientWidth, y = v.clientHeight, r = Math.min(1.5, devicePixelRatio || 1); c.style.top = b.top - a.top + 'px'; c.style.left = b.left - a.left + 'px'; if (w === W && y === H && r === R) return; W = w; H = y; if (r !== R) RES = {}; R = r; c.width = Math.round(W * R); c.height = Math.round(H * R); c.style.width = W + 'px'; c.style.height = H + 'px'; P = []; };
  const sil = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); };
  const dur = () => { if (P.length) { sil(); P = []; } hal = ''; setTimeout(() => requestAnimationFrame(ciz), 400); };
  function ciz(an) {
    if (hal && an - son < (kademe ? 55 : 30)) return void requestAnimationFrame(ciz);
    if (!hal || document.hidden || calm.matches || !V.isConnected || ++sayac % 10 === 0) {
      if (!acikMi()) return dur(); V = yer(); M = simdi(); if (M !== document.documentElement.dataset.mevsim) { applyTheme(); return dur(); } // oyun açıkken ay döndü
      olc(V); const h2 = M + mod(); if (h2 !== hal) { hal = h2; P = []; kay = V.scrollTop; son = an - 33; }
    }
    requestAnimationFrame(ciz); const gec = an - son; son = an; const dt = Math.min(.06, gec / 1000);
    // Yavaş telefon: önce parça ve kare sayısı yarıya iner, yine yetmezse o açılışta hiçbir şey uçuşmaz (harita mevsiminde kalır)
    if (gec < 500) { ort = ort * .96 + gec * .04; if (++kare > 60 && ort > (kademe ? 90 : 42)) { kademe++; kare = 0; ort = kademe > 1 ? 0 : 60; P.length = P.length >> 1; if (kademe > 1) return; } }
    if (!W || !H) return;
    const n = Math.round(Math.max(12, Math.min(34, W * H / 14500)) * SIKLIK[M] / (kademe + 1)), acik = mod() !== 'home' && document.documentElement.dataset.theme !== 'dark'; while (P.length < n) P.push(yeni(P.length < n && !P.dolu)); P.dolu = true; if (P.length > n) P.length = n;
    const s = V.scrollTop, dk = Math.max(-60, Math.min(60, s - kay)) * .3; kay = s; sil(); const ev = mod() === 'home';
    P.forEach((p, k) => { p.t += dt; p.r += p.don * dt; p.ix *= 1 - 2.2 * dt; p.iy *= 1 - 2.2 * dt; p.x += (Math.sin(p.t * 1.1 + p.f) * p.sal + p.ix) * dt; p.y += ((p.kanat ? Math.sin(p.t * .9 + p.f) * 16 + p.v : p.v) + p.iy) * dt - dk;
      if (p.y > H + p.b * 1.2 || p.y < -p.b * 1.2) { const q = P[k] = yeni(); if (p.y < 0 && p.v > 0) q.y = -q.b; else if (p.y > H && p.v < 0) q.y = H + q.b; } if (p.x < -p.b) p.x = W + p.b * .9; else if (p.x > W + p.b) p.x = -p.b * .9;
      const o = p.b / 48 * 1.25, e = p.don ? p.r : Math.sin(p.t * 1.1 + p.f) * .16; g.globalAlpha = ev ? .85 : .95 * Math.max(0, Math.min(1, (p.y - p.b * .7 - 60) / 30)); /* tema başlığının yazısı örtülmesin */ g.setTransform(R, 0, 0, R, p.x * R, p.y * R); g.rotate(e); g.scale(o * (p.kanat ? .35 + .65 * Math.abs(Math.cos(p.t * 7)) : 1), o); g.drawImage(resim(p.i, acik), -24, -24, 48, 48); });
  }
  /** Dokununca yakındaki taneler savrulur */
  const savur = e => { if (!P.length) return; const b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; P.forEach(p => { const dx = p.x - x, dy = p.y - y, m = Math.hypot(dx, dy) || 1; if (m < 120) { const k = (1 - m / 120) * 420; p.ix += dx / m * k; p.iy += dy / m * k; } }); };

  /* --- Sekmelerin üstündeki ince şerit: kar yığını, çimen, kumsal, yaprak --- */
  const SERIT = {
    kis: n => { const a = n ? '#c4d3ee' : '#ffffff', b = n ? '#8fa5cd' : '#b9d6f0'; return [240, `<path d="M0 22V13Q14 5 34 10T74 9T116 11T160 7T204 11T240 13V22Z" fill="${b}"/><path d="M0 22V16Q14 8 34 13T74 12T116 14T160 10T204 14T240 16V22Z" fill="${a}"/>`]; },
    bahar: n => { const y = n ? '#3f8a5c' : '#6fc274', k = n ? '#57a874' : '#8ed68a', f = (x, h, c) => `<path d="M${x} 22V${h}" stroke="${y}" stroke-width="2"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(x + 3 * Math.cos(a / 57.3)).toFixed(1)}" cy="${(h + 3 * Math.sin(a / 57.3)).toFixed(1)}" r="2.3" fill="${c}"/>`).join('')}<circle cx="${x}" cy="${h}" r="1.8" fill="#ffc93d"/>`; let o = ''; for (let i = 0; i < 40; i++) o += `<path d="M${i * 6} 22Q${i * 6 + 1} ${13 + i * 7 % 5} ${i * 6 + (i % 2 ? 5 : -2)} ${11 + i * 5 % 6}Q${i * 6 + 4} 16 ${i * 6 + 6} 22Z" fill="${i % 3 ? y : k}"/>`; return [240, o + f(30, 8, '#ff9dbb') + f(92, 10, '#ffffff') + f(150, 7, '#b79cff') + f(206, 10, '#ff9dbb')]; },
    yaz: n => { const a = n ? '#b89a63' : '#ffe2a0', b = n ? '#94794a' : '#f1c874'; return [240, `<path d="M0 22V15Q30 7 62 13T126 12T188 13T240 15V22Z" fill="${b}"/><path d="M0 22V18Q30 10 62 16T126 15T188 16T240 18V22Z" fill="${a}"/><path d="M52 6l2.200 4.600 5 .5-3.700 3.400 1 5-4.500-2.500-4.500 2.500 1-5-3.700-3.400 5-.5z" fill="#ff8a66"/><path d="M158 17a8 8 0 0 1 16 0z" fill="#fff4f0"/><path d="M166 17v-7M166 17l-4.500-5.500M166 17l4.500-5.500" stroke="#ff9db0" stroke-width="1.400"/><circle cx="104" cy="17" r="1.200" fill="${b}"/><circle cx="214" cy="18" r="1.200" fill="${b}"/>`]; },
    guz: n => { const C = n ? ['#a8642c', '#93442b', '#a5842f'] : ['#f09a3e', '#e4663f', '#f2c33f']; let o = ''; for (let i = 0; i < 34; i++) { const x = i * 7.1 + 2, y = 18 - i * 11 % 7, r = i * 53 % 180; o += `<path transform="translate(${x.toFixed(1)} ${y}) rotate(${r})" d="M-8 0Q0 -7 8 0Q0 7 -8 0Z" fill="${C[i % 3]}"/>`; } return [240, `<rect y="17" width="240" height="5" fill="${C[0]}"/>` + o]; },
  };
  /** Şeridi ve sayfanın mevsimini kurar; mevsim değiştiyse true */
  function kur() {
    const e = document.documentElement, t = simdi(), n = e.dataset.theme === 'dark', degisti = (e.dataset.mevsim || '') !== t; if (!t) { delete e.dataset.mevsim; e.style.removeProperty('--mevsim'); return degisti; }
    const [w, s] = SERIT[t](n); e.dataset.mevsim = t; e.style.setProperty('--mevsim', `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 22" width="${w}" height="22">${s}</svg>`)}")`); return degisti;
  }
  function basla() { c = document.createElement('canvas'); c.id = 'mev'; c.setAttribute('aria-hidden', 'true'); $('#app').append(c); g = c.getContext('2d'); kur(); addEventListener('pointerdown', savur, { passive: true }); requestAnimationFrame(ciz); }
  return { AD, ay, kur, basla, get simdi() { return simdi(); }, get parca() { return P.length; }, get kademe() { return kademe; } };
})();
