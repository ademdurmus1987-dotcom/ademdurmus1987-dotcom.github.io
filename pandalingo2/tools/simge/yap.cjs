/* Uygulama simgesi: kitaplı panda (Adem seçti, 2027-01-01). Çizim bu dosyadadır; icons/ ve android/res içindeki PNG'ler buradan çıkar.
   node tools/simge/yap.cjs        (sonra tools/pack-hash.js; simge değişirse manifest ve index.html'deki ?sürüm de artar) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), R = path.join(__dirname, '../../');
const INK = '#332a5c', GOZ = '#1c1538', s2 = f => [-1, 1].map(f).join('');
const defs = `<defs>
<linearGradient id="bg" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#ffd865"/><stop offset=".55" stop-color="#ffb524"/><stop offset="1" stop-color="#f68f05"/></linearGradient>
<radialGradient id="head" cx=".42" cy=".24" r=".92"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff8ee"/><stop offset="1" stop-color="#ecdccb"/></radialGradient>
<radialGradient id="dk" cx=".38" cy=".25" r=".9"><stop offset="0" stop-color="#5a4d8c"/><stop offset=".5" stop-color="${INK}"/><stop offset="1" stop-color="#241c47"/></radialGradient>
<radialGradient id="in" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#ffb3c1"/><stop offset="1" stop-color="#ee7f98"/></radialGradient>
<linearGradient id="kap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c62ff"/><stop offset="1" stop-color="#4a2fc9"/></linearGradient>
<linearGradient id="sol"><stop offset="0" stop-color="#fff"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#ded6f7"/></linearGradient>
<linearGradient id="sag"><stop offset="0" stop-color="#d8cff5"/><stop offset=".25" stop-color="#f4f0ff"/><stop offset="1" stop-color="#fff"/></linearGradient>
<filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="18" stdDeviation="22" flood-color="#5a2b00" flood-opacity=".34"/></filter></defs>`;
/** Panda ve kitap, 1024'lük karede; kitap kabı aşağı doğru uzar, yuvarlak kesimde altı boş kalmaz */
const panda = `<g filter="url(#sh)">${s2(s => `<circle cx="${512 + s * 270}" cy="262" r="126" fill="url(#dk)"/><circle cx="${512 + s * 264}" cy="276" r="64" fill="url(#in)"/>`)}</g>
<path filter="url(#sh)" d="M512 168 C794 168 904 357 904 553 C904 760 747 856 512 856 C277 856 120 760 120 553 C120 357 230 168 512 168Z" fill="url(#head)"/>
${s2(s => { const x = 512 + s * 163; return `<ellipse cx="${512 + s * 176}" cy="474" rx="118" ry="146" transform="rotate(${s * -26} ${512 + s * 176} 474)" fill="url(#dk)"/><circle cx="${x}" cy="466" r="70" fill="#fff"/><circle cx="${x - s * 5}" cy="470" r="52" fill="${GOZ}"/><circle cx="${x - s * 5 + 18}" cy="449" r="20" fill="#fff"/><circle cx="${x - s * 5 - 18}" cy="490" r="8.5" fill="#fff" opacity=".8"/>`; })}
<path transform="translate(512 596) scale(1.18)" d="M-40 -20 Q0 -40 40 -20 Q38 18 0 28 Q-38 18 -40 -20Z" fill="${GOZ}"/><ellipse cx="499" cy="583" rx="15" ry="7" fill="#fff" opacity=".45"/>
<g filter="url(#sh)"><path d="M92 716 Q312 642 512 720 Q712 642 932 716 V1500 H92Z" fill="url(#kap)" stroke="url(#kap)" stroke-width="44" stroke-linejoin="round"/></g>
<path d="M116 690 Q318 618 512 700 V962 Q318 884 116 934Z" fill="url(#sol)" stroke="#fff" stroke-width="12" stroke-linejoin="round"/><path d="M908 690 Q706 618 512 700 V962 Q706 884 908 934Z" fill="url(#sag)" stroke="#fff" stroke-width="12" stroke-linejoin="round"/>
<g fill="none" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"><path d="M234 850 L304 702 L374 850 M264 798 H344" stroke="#ff5f52"/><path d="M678 748 L730 708 V850 M680 850 H780" stroke="#0fa392"/></g>
${s2(s => `<ellipse cx="${512 + s * 412}" cy="806" rx="58" ry="80" fill="url(#dk)"/>`)}`;
const svg = (k, { zemin = true, oran = 1, dy = 0 } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" width="${k}" height="${k}" viewBox="0 0 1024 1024" style="display:block">${defs}${zemin ? '<rect width="1024" height="1024" fill="url(#bg)"/>' : ''}<g transform="translate(512 ${512 + dy}) scale(${oran}) translate(-512 -512)">${panda}</g></svg>`;
// Android: 108 birimlik tuvalin yalnız ortadaki 72'si görünür, 66'lık daire hiç kesilmez. Maskeli: ortadaki %80'lik daire hiç kesilmez (kulaklar içinde)
const CIK = [['icons/icon-180.png', 180, {}], ['icons/icon-192.png', 192, {}], ['icons/icon-512.png', 512, {}], ['icons/icon-maske-512.png', 512, { oran: .82, dy: 10 }], ['android/res/drawable-nodpi/panda_on.png', 432, { zemin: false, oran: .6, dy: 8 }]];
module.exports = { svg, CIK };
if (require.main === module) (async () => {
  const b = await chromium.launch(), p = await b.newPage();
  for (const [f, k, o] of CIK) { await p.setViewportSize({ width: k, height: k }); await p.setContent(`<body style="margin:0;background:transparent">${svg(k, o)}`); fs.mkdirSync(path.dirname(R + f), { recursive: true }); await p.screenshot({ path: R + f, omitBackground: true }); console.log(f, fs.statSync(R + f).size); }
  await b.close();
})();
