/* Küçük yardımcılar, ikonlar, kelime resimleri, parçacık efektleri */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms)), pick = a => a[Math.random() * a.length | 0];
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
/* Cihazın ya da oyunun “hareketi azalt” ayarı */
const lessMove = matchMedia('(prefers-reduced-motion: reduce)'), calm = { get matches() { return lessMove.matches || !!Store.d.set.lessMotion; } };
document.documentElement.dataset.calm = !!Store.d.set.lessMotion;
// adoptNode: şablonun içi ayrı bir belgedir ve saati işlemez. Oradayken başlatılan hareket (animate) sonradan sayfaya konsa da hiç oynamaz, öğe ilk karede donar
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return document.adoptNode(t.content.firstElementChild); };
const spring = 'cubic-bezier(.2,1.5,.4,1)', out = 'cubic-bezier(.2,.8,.2,1)';
const trUp = s => s.toLocaleUpperCase('tr-TR');

const I = (b, v = 24) => `<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${b}</svg>`;
const ICON = {
  x: I('<path d="M5 5 L19 19 M19 5 L5 19" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>'),
  ok: I('<circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M6.8 12.6 L10.5 16 L17.3 8.6" stroke="var(--panel)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>'),
  no: I('<circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M8 8 L16 16 M16 8 L8 16" stroke="var(--panel)" stroke-width="3.2" stroke-linecap="round"/>'),
  say: I('<path d="M3 9.2 Q3 8.4 3.8 8.4 H7 L12 4 Q13.4 3 13.4 4.8 V19.2 Q13.4 21 12 20 L7 15.6 H3.8 Q3 15.6 3 14.8Z" fill="currentColor"/><path class="w1" d="M16.3 8.8 Q18.4 12 16.3 15.2" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" fill="none"/><path class="w2" d="M19.2 6 Q23 12 19.2 18" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" fill="none"/>'),
  slow: I('<path d="M3.5 16.5 Q3 8 10.5 8 Q17.5 8 17.6 16.5Z" fill="currentColor"/><path d="M17 12.5 Q17.6 8.4 20.4 8.6 Q23.2 9 22.6 12 Q22 14.6 17 16.4Z" fill="currentColor"/><circle cx="20.6" cy="11" r=".95" fill="var(--card)"/><path d="M6.4 17 V19.4 M14 17 V19.4" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M8 11.5 L10.5 13.5 L13 11.5" stroke="var(--card)" stroke-width="1.6" fill="none" stroke-linecap="round"/>'),
  mic: I('<rect x="8.4" y="2.5" width="7.2" height="12" rx="3.6" fill="currentColor"/><path d="M5 11.5 Q5 18 12 18 Q19 18 19 11.5 M12 18 V21.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/>'),
  bamboo: I('<path d="M8.6 22 L10.4 2.5 H14.8 L13.4 22Z" fill="#58c65b"/><path d="M9 16.2 H14.4 M9.7 9.4 H14.8" stroke="#2f9140" stroke-width="1.9" stroke-linecap="round"/><path d="M14.2 9 Q17 3.4 22.4 5 Q20.4 10.4 14.2 9Z" fill="#8be36d"/><path d="M9.4 15.6 Q7.4 10.4 2 11.6 Q3.4 17.2 9.4 15.6Z" fill="#8be36d"/>'),
  sun: I('<g stroke="#ff9d2e" stroke-width="2.7" stroke-linecap="round"><path d="M12 1.8 V4 M12 20 V22.2 M1.8 12 H4 M20 12 H22.2 M4.8 4.8 L6.3 6.3 M17.7 17.7 L19.2 19.2 M4.8 19.2 L6.3 17.7 M17.7 6.3 L19.2 4.8"/></g><circle cx="12" cy="12" r="6.3" fill="#ffc93d"/><circle cx="9.8" cy="11.4" r=".95" fill="#8a4b00"/><circle cx="14.2" cy="11.4" r=".95" fill="#8a4b00"/><path d="M10 13.6 Q12 15.5 14 13.6" stroke="#8a4b00" stroke-width="1.1" fill="none" stroke-linecap="round"/>'),
  gear: I('<path d="M10 2.4 H14 L14.6 5.2 L16.9 6.5 L19.6 5.6 L21.6 9.1 L19.5 11 V13.2 L21.6 15 L19.6 18.4 L16.9 17.6 L14.6 18.9 L14 21.7 H10 L9.4 18.9 L7.1 17.6 L4.4 18.4 L2.4 15 L4.5 13.2 V11 L2.4 9.1 L4.4 5.6 L7.1 6.5 L9.4 5.2Z" fill="currentColor"/><circle cx="12" cy="12" r="3.5" fill="var(--bg)"/>'),
  star: I('<path d="M12 2 Q13 2 13.6 3.4 L15.8 8.2 L21 8.9 Q23 9.3 21.6 10.9 L17.8 14.5 L18.8 19.8 Q19 21.8 17.2 21 L12 18.4 L6.8 21 Q5 21.8 5.2 19.8 L6.2 14.5 L2.4 10.9 Q1 9.3 3 8.9 L8.2 8.2 L10.4 3.4 Q11 2 12 2Z" fill="currentColor"/>'),
  lock: I('<rect x="4.5" y="10.4" width="15" height="11" rx="3.2" fill="currentColor"/><path d="M8 11 V7.6 Q8 3.6 12 3.6 Q16 3.6 16 7.6 V11" stroke="currentColor" stroke-width="2.8" fill="none"/>'),
  balon: I('<path d="M4 3.4 H20 Q22 3.4 22 5.4 V14.6 Q22 16.6 20 16.6 H11.6 L6.6 21 V16.6 H4 Q2 16.6 2 14.6 V5.4 Q2 3.4 4 3.4Z" fill="currentColor"/><path d="M7 8 H17 M7 12 H13.5" stroke="#fff" stroke-width="1.9" stroke-linecap="round"/>'),
  book: I('<path d="M12 6 Q8 3 2.6 4 V18.6 Q8 17.6 12 20.6 Q16 17.6 21.4 18.6 V4 Q16 3 12 6Z" fill="currentColor"/><path d="M12 6.6 V20" stroke="#000" opacity=".25" stroke-width="1.6"/>'),
  cup: I('<path d="M6.5 3 H17.5 V9.5 Q17.5 15 12 15 Q6.5 15 6.5 9.5Z" fill="currentColor"/><path d="M6.8 5 H3 Q2.6 10.6 7.6 11 M17.2 5 H21 Q21.4 10.6 16.4 11" stroke="currentColor" stroke-width="2" fill="none"/><path d="M10.4 14.5 H13.6 L14.2 18 H16.4 Q17.4 18 17.4 19 V21 H6.6 V19 Q6.6 18 7.6 18 H9.8Z" fill="currentColor"/>'),
  retry: I('<path d="M19.4 9.4 A8 8 0 1 0 20 13.5" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M21 3.4 V10 H14.4Z" fill="currentColor"/>'),
  target: I('<circle cx="12" cy="12" r="8.3" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>'),
  tabPath: I('<path d="M7 28 Q2 22 10 18 Q19 14 13 9 Q10 6 15 3" stroke="#ffc93d" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="22" cy="21" r="6.5" fill="#2fd3a0"/><path d="M19.2 21.2 L21.4 23.2 L25 19" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="23" cy="7" r="4" fill="#ff6b8f"/>', 32),
  tabRepeat: I('<rect x="4" y="8" width="17" height="20" rx="4.5" fill="#6a5af0" transform="rotate(-9 12 18)"/><rect x="11" y="5" width="17" height="20" rx="4.5" fill="#a899ff"/><path d="M15.4 15.4 L18.4 18.3 L23.6 12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>', 32),
  tabQuest: I('<path d="M8 3 V29" stroke="#b98255" stroke-width="3.6" stroke-linecap="round"/><path d="M9.5 5 Q17 1.6 21 6 Q25 9 29 6 V18 Q24 21 20.4 17.6 Q16 14 9.5 17.6Z" fill="#ff6b7d"/><path d="M18.8 7.4 l1.3 2.6 2.8.4 -2 2 .5 2.8 -2.6 -1.4 -2.5 1.4 .5 -2.8 -2 -2 2.8 -.4Z" fill="#fff"/>', 32),
  tabAlbum: I('<rect x="4" y="4" width="24" height="25" rx="5" fill="#2ba7f0"/><rect x="4" y="4" width="6" height="25" rx="3" fill="#1b7fc0"/><path d="M19 9 l2 4 4.4.6 -3.2 3 .8 4.4 -4 -2.1 -4 2.1 .8 -4.4 -3.2 -3 4.4 -.6Z" fill="#ffd93d"/>', 32),
  tabWear: I('<path d="M11 4.5 L4 8.6 L6.6 14.6 L9.4 13.4 V27 Q9.4 28.4 11 28.4 H21 Q22.6 28.4 22.6 27 V13.4 L25.4 14.6 L28 8.6 L21 4.5 Q16 9.6 11 4.5Z" fill="#ff9d2e"/><path d="M9.4 18 H22.6 V22 H9.4Z" fill="#fff" opacity=".8"/>', 32),
  chest: I('<path d="M5 26 H59 V50 Q59 56 53 56 H11 Q5 56 5 50Z" fill="#b8733d"/><g class="lid"><path d="M5 28 Q5 9 20 9 H44 Q59 9 59 28Z" fill="#d58d4c"/><path d="M14 10.5 V28 M50 10.5 V28" stroke="#ffc93d" stroke-width="5"/></g><path d="M14 28 V56 M50 28 V56" stroke="#ffc93d" stroke-width="5"/><path d="M3.5 28 H60.5" stroke="#8a4f22" stroke-width="4.6"/><rect x="25" y="22" width="14" height="16" rx="4" fill="#ffc93d"/><circle cx="32" cy="29" r="2.7" fill="#8a4f22"/><path d="M32 30 V34" stroke="#8a4f22" stroke-width="2.4" stroke-linecap="round"/>', 64),
};

/* Kelime resmi */
const HEX = { red: '#f5384c', blue: '#2f80ff', yellow: '#ffd02e', green: '#35c24f', pink: '#ff8cc6', orange: '#ff8a1f', purple: '#9450e8', brown: '#8f5a33', black: '#2f2c3d', white: '#ffffff' };
const TRDAY = { Mon: [0, 'PAZARTESİ'], Tue: [1, 'SALI'], Wed: [2, 'ÇARŞAMBA'], Thu: [3, 'PERŞEMBE'], Fri: [4, 'CUMA'], Sat: [5, 'CUMARTESİ'], Sun: [6, 'PAZAR'] }; // takvimde Türkçesi yazar: "TUE" yazsaydı çocuk anlamını bilmeden harflerinden eşlerdi
const ART = 4; // resimler değişince artır: telefonlar eski resmi önbellekten göstermesin
let artId = 0;
function art(code) { const a = flatArt(code); return /^[cndh]:/.test(code || '') ? Clay.paint(a, 'a' + ++artId) : a; }
function flatArt(code) {
  if (!code) return '';
  if (code[0] === '@') return `<i class="art" style="background-image:url(art/${code.slice(1)}.webp?${ART});background-size:contain"></i>`;
  const [t, a, b] = code.split(':');
  if (t === 'c') return `<i class="art"><svg viewBox="0 0 100 100"><path d="M50 8 C68 4 74 20 85 28 C99 38 92 52 90 64 C88 80 74 78 64 88 C52 99 40 88 28 86 C12 84 14 68 9 56 C3 42 16 36 22 25 C29 12 38 11 50 8Z" fill="${HEX[a]}"${a === 'white' ? ' stroke="#cfc8de" stroke-width="2.5"' : ''}/><path d="M26 34 Q32 21 46 20" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/><circle cx="90" cy="16" r="6" fill="${HEX[a]}"${a === 'white' ? ' stroke="#cfc8de" stroke-width="2"' : ''}/><circle cx="12" cy="88" r="5" fill="${HEX[a]}"${a === 'white' ? ' stroke="#cfc8de" stroke-width="2"' : ''}/></svg></i>`;
  if (t === 'n') { // sayı + sayılabilir noktalar
    const n = +a, cs = ['#ff6b7d', '#ff9d2e', '#2fc98f', '#2ba7f0', '#9450e8'], col = cs[n % 5]; let dots = ''; for (let i = 0; i < n; i++) dots += `<circle cx="${50 + ((i % 10) - (Math.min(n - (i / 10 | 0) * 10, 10) - 1) / 2) * (n > 9 ? 7.4 : 8.6)}" cy="${n > 10 ? 76.5 + (i / 10 | 0) * 9 : 82}" r="${n > 9 ? 3 : 3.4}" fill="#fff"/>`; // noktalar köşe yuvarlağının içinde kalmalı: çocuk sayıyor
    return `<i class="art"><svg viewBox="0 0 100 100"><rect x="4" y="6" width="92" height="90" rx="24" fill="${col}"/><rect x="4" y="6" width="92" height="84" rx="24" fill="#fff" opacity=".13"/><text x="50" y="65" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="56" fill="#fff">${n}</text>${dots}</svg></i>`;
  }
  if (t === 'd') { const [i, ad] = TRDAY[a], boy = ad.length < 5 ? 19 : ad.length < 6 ? 17 : 12.6; return `<i class="art"><svg viewBox="0 0 100 100"><rect x="8" y="12" width="84" height="80" rx="16" fill="#fff"/><path d="M8 40 V28 Q8 12 24 12 H76 Q92 12 92 28 V40Z" fill="#ff5d73"/><path d="M30 6 V20 M70 6 V20" stroke="#4a3f6b" stroke-width="6" stroke-linecap="round"/><text x="50" y="${(29.5 + boy * .35).toFixed(1)}" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="${boy}" fill="#fff">${ad}</text>${[0, 1, 2, 3, 4, 5, 6].map(j => `<rect x="${15 + (j % 4) * 18.4 + (j > 3 ? 9 : 0)}" y="${47 + (j / 4 | 0) * 20}" width="15" height="16" rx="5" fill="${j === i ? '#ffc93d' : '#e8e2f4'}"/>${j === i ? `<path d="M${19 + (j % 4) * 18.4 + (j > 3 ? 9 : 0)} ${55 + (j / 4 | 0) * 20} l3 3.4 5.4 -6.4" stroke="#8a4b00" stroke-width="2.8" fill="none" stroke-linecap="round"/>` : ''}`).join('')}</svg></i>`; }
  if (t === 'h') return `<i class="art"><svg viewBox="0 0 100 100"><rect x="10" y="12" width="80" height="82" rx="15" fill="#fff"/><path d="M10 37 V27 Q10 12 25 12 H75 Q90 12 90 27 V37Z" fill="#e30a17"/><text x="50" y="31" text-anchor="middle" font-family="Fredoka" font-weight="600" font-size="15" fill="#fff">${b}</text><text x="50" y="68" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="34" fill="#3a3157">${a}</text>${a === '23' ? '<g><circle cx="24" cy="80" r="7" fill="#ff9d2e"/><circle cx="41" cy="83" r="7" fill="#2ba7f0"/><circle cx="59" cy="83" r="7" fill="#35c24f"/><circle cx="76" cy="80" r="7" fill="#ff6b8f"/></g>' : '<path d="M18 78 L82 78 L74 90 H26Z" fill="#e30a17"/><path d="M50 79.5 l1.5 3 3.3.4 -2.4 2.2 .6 3.2 -3 -1.6 -3 1.6 .6 -3.2 -2.4 -2.2 3.3 -.4Z" fill="#fff"/>'}</svg></i>`;
  if (t === 'i') { // b, a'nın içinde: "Annem oturma odasında". Sonda sayı varsa o kadar tane, çocuk sayabilsin diye üst üste binmeden: odada yerde, ağaçta dalların arasında
    const n = +code.split(':')[3] || 1, one = art(b), Y = n < 2 ? null : a === 'touch10' ? n > 2 ? [[26, 10, 48], [26, 61, 52], [26, 36, 70]] : [[31, 14, 50], [31, 54, 58]] : { 2: [[45, 3, 0], [45, 52, 0]], 3: [[37, 0, 0], [37, 31.5, 0], [37, 63, 0]], 5: [[32, 17, 29], [32, 51, 29], [32, 0, 0], [32, 34, 0], [32, 68, 0]] }[n];
    return `<i class="art icinde ${Y ? 'say' : ''}">${art(a)}${Y ? Y.map(([w, x, y]) => `<b style="width:${w}%;left:${x}%;bottom:${y}%">${one}</b>`).join('') : `<b>${one}</b>`}</i>`;
  }
  if (t === 'z') { const big = a === 'big' || a === 'tall', v = a === 'tall' || a === 'short'; return `<i class="art duo ${v ? 'vert' : ''}"><b class="L ${big ? '' : 'dim'}">${art(b)}</b><b class="S ${big ? 'dim' : ''}">${art(b)}</b></i>`; }
  if (t === 'x') { // aynı nesneden n tane: çocuk sayınca cümledeki sayıyı bulmalı
    const n = +a, f = code.split(':')[3], one = art(b), c = n < 4 ? n : n === 5 ? 3 : n === 12 ? 4 : 5, r = Math.ceil(n / c), s = f ? 50 : n < 3 ? 62 : n < 4 ? 58 : n < 11 ? 36 : n < 13 ? 34 : 30, dx = c > 1 ? (100 - s) / (c - 1) : 0, dy = Math.min(n < 11 ? 40 : 100, r > 1 ? (100 - s) / (r - 1) : 0), y0 = (100 - s - dy * (r - 1)) / 2;
    return `<i class="art cok">${Array.from({ length: n }, (_, k) => `<b style="width:${s}%;left:${(k % c + (n === 5 && k > 2 ? .5 : 0)) * dx}%;top:${y0 + (k / c | 0) * dy}%${f && k === +f ? ';transform:scaleX(-1)' : ''}">${one}</b>`).join('')}</i>`;
  }
  const m = code.match(/^([a-z]+)(\d+)$/), i = +m[2]; return `<i class="art" style="background-image:url(art/${m[1]}.webp?${ART});background-size:400%;background-position:${(i % 4) / 3 * 100}% ${(i >> 2) / 3 * 100}%"></i>`;
}

/* Parçacıklar: tek tuval, düşük maliyet */
const FX = (() => {
  let c, g, ps = [], stalks = [], raf = 0, last = 0, R = 1, W = 0, H = 0;
  // Ölçü tuvalin kendi kutusundan alınır: iPad innerHeight'ı açılışta uzun, sonra haber vermeden kısa bildiriyor; öyle olunca en alt şerit silinmeden kalıyordu
  const size = () => { const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (r === R && w === W && h === H) return; R = r; W = w; H = h; c.width = Math.round(W * R); c.height = Math.round(H * R); };
  const wipe = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(R, 0, 0, R, 0, 0); };
  const init = () => { if (!c) { c = $('#fx'); g = c.getContext('2d'); } size(); };
  const COL = ['#ff6b7d', '#ffc93d', '#2fd3a0', '#2ba7f0', '#a899ff', '#ff9d2e'];
  function shape(p) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = Math.min(1, p.life * 2.2); g.fillStyle = p.c; const s = p.s;
    if (p.k === 'leaf') { g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .95, s, 0); g.quadraticCurveTo(0, s * .95, -s, 0); g.fill(); g.strokeStyle = '#0002'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s * .7, 0); g.stroke(); }
    else if (p.k === 'star') { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? s * .36 : s; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); }
    else if (p.k === 'dot') { g.beginPath(); g.arc(0, 0, s * .6, 0, 7); g.fill(); }
    else { g.scale(1, Math.cos(p.t * 9 + p.f)); g.beginPath(); g.roundRect ? g.roundRect(-s, -s * .6, s * 2, s * 1.2, 2) : g.rect(-s, -s * .6, s * 2, s * 1.2); g.fill(); }
    g.restore();
  }
  function stalk(s) { // seri yapınca fışkıran bambu
    const t = s.t, up = t < .28 ? (x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * (x - 1) * (x - 1))(t / .28) : t > 1.15 ? Math.max(0, 1 - (t - 1.15) / .3) : 1, L = s.h * up, seg = s.w * 3.6, y0 = H + 8;
    g.save(); g.translate(s.x, y0); g.rotate(s.a + Math.sin(t * 9) * .012 * (1 - Math.min(1, t)));
    for (let y = 0; y < L; y += seg) { const q = Math.min(seg - 3, L - y); if (q < 4) break; g.fillStyle = s.c[0]; g.beginPath(); g.roundRect ? g.roundRect(-s.w / 2, -y - q, s.w, q, s.w * .28) : g.rect(-s.w / 2, -y - q, s.w, q); g.fill(); g.fillStyle = '#ffffff40'; g.fillRect(-s.w * .28, -y - q + 5, s.w * .16, Math.max(0, q - 10)); const d = (y / seg | 0) % 2 ? 1 : -1; if (y + seg < L && y > seg) { g.save(); g.translate(d * s.w / 2, -y - 2); g.rotate(d < 0 ? Math.PI + .5 : -.5); g.fillStyle = s.c[1]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s.w * 1.2, -s.w * .9, s.w * 2.5, 0); g.quadraticCurveTo(s.w * 1.2, s.w * .7, 0, 0); g.fill(); g.restore(); } }
    g.restore();
  }
  function loop(now) {
    const dt = Math.min(.033, (now - last) / 1000 || .016); last = now; size(); wipe();
    stalks = stalks.filter(s => (s.t += dt) < 1.5); stalks.forEach(s => s.t > 0 && stalk(s));
    ps = ps.filter(p => (p.life -= dt * p.d) > 0 && p.y < H + 40); for (const p of ps) { p.t += dt; p.vy += p.g * dt; p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; p.x += (p.vx + Math.sin(p.t * 3 + p.f) * p.sway) * dt; p.y += p.vy * dt; p.r += p.vr * dt; shape(p); }
    if (ps.length || stalks.length) raf = requestAnimationFrame(loop); else { raf = 0; wipe(); }
  }
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const add = o => ps.push({ t: 0, f: Math.random() * 7, r: Math.random() * 7, vr: (Math.random() - .5) * 10, life: 1, d: .9, g: 900, drag: 1.2, sway: 0, s: 6, k: 'conf', c: pick(COL), ...o });
  return {
    burst(x, y, n = 18, o = {}) { if (calm.matches) return; init(); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = 140 + Math.random() * (o.v || 330); add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, k: o.k ? pick(o.k) : 'conf', c: pick(o.c || COL), s: 4 + Math.random() * (o.s || 6), d: 1.1 }); } go(); },
    leaves(y) { if (calm.matches) return; init(); for (let i = 0; i < 12; i++) add({ x: Math.random() * W, y: y - 4, vx: (Math.random() - .5) * 260, vy: -260 - Math.random() * 330, k: 'leaf', c: pick(['#2fd3a0', '#8be36d', '#58c65b']), s: 6 + Math.random() * 7, d: .85, g: 780 }); go(); },
    rain(n = 130) { if (calm.matches) return; init(); for (let i = 0; i < n; i++) add({ x: Math.random() * W, y: -20 - Math.random() * H * .8, vx: 0, vy: 160 + Math.random() * 160, g: 60, drag: .2, sway: 60, d: .24, s: 5 + Math.random() * 5, k: pick(['conf', 'conf', 'leaf', 'star']) }); go(); },
    bamboo(n = 5) { if (calm.matches) return; init(); const sp = n > 5 ? 7 : 5; for (let i = 0; i < sp; i++) { const edge = i % 2, x = edge ? W - (8 + i * W * .035) : 8 + i * W * .035; stalks.push({ t: -i * .045, x, a: (edge ? -1 : 1) * (.03 + Math.random() * .07), h: H * (.45 + Math.random() * .5), w: 15 + Math.random() * 11, c: pick([['#3fb657', '#8be36d'], ['#2fa36b', '#5fdc9d'], ['#6cc24a', '#b2ee7a']]) }); } for (let i = 0; i < 26; i++) add({ x: W * Math.random(), y: H, vx: 0, vy: -500 - Math.random() * 700, k: pick(['star', 'leaf']), c: pick(['#ffc93d', '#ffe58a', '#8be36d']), s: 5 + Math.random() * 8, d: .8 }); go(); },
  };
})();
const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

/** Sayıyı tıkırdayarak yukarı saydır */
async function countUp(el, to, { ms = 700, pre = '', post = '' } = {}) { const t0 = performance.now(); let lastN = -1, lt = 0; await new Promise(ok => { const f = t => { const k = Math.min(1, (t - t0) / ms), n = Math.round(to * (1 - (1 - k) ** 3)); if (n !== lastN) { el.textContent = pre + n + post; lastN = n; if (t - lt > 45) { sfx('tick', .9 + k * .5); Haptic('tick'); lt = t; } } k < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); }); }
