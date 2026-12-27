// İngilizce testleri için: uygulama ders seçimiyle açılır, bu ek her açılışta İngilizce kartına dokunmuş gibi yapar.
//   node -r ./tools/test/ingilizce-ac.cjs tools/test/play.cjs …
const { chromium } = require('playwright');
const gec = () => addEventListener('load', () => { if (typeof Subjects !== 'undefined' && Subjects.mode === 'home') Subjects.english(); });
// Bazı testlerde adres sabit yazılı (localhost:8765); URL verilince onlar da o adresi dener, yoksa eski kopyayı ölçüp "geçti" derler
const SABIT = 'http://localhost:8765/pandalingo2/', URL_ = process.env.URL;
const adres = p => { if (URL_ && !p.__adres) { p.__adres = 1; const g = p.goto.bind(p); p.goto = (u, o) => g(String(u).replace(SABIT, URL_), o); } return p; };
const sar = c => { if (!c.__ing) { c.__ing = 1; const np = c.newPage.bind(c), once = c.addInitScript(gec); c.newPage = async () => { await once; return adres(await np()); }; } return c; };
const tara = b => { const ctx = b.newContext.bind(b); b.newContext = async (...x) => sar(await ctx(...x)); b.newPage = async (...x) => { const p = await (await b.newContext(...x)).newPage(); const kapat = p.close.bind(p); p.close = async () => { await kapat(); }; return p; }; return b; };
const launch = chromium.launch.bind(chromium), kalici = chromium.launchPersistentContext.bind(chromium);
chromium.launch = async (...a) => tara(await launch(...a)); chromium.launchPersistentContext = async (...a) => { const c = sar(await kalici(...a)); await c.addInitScript(gec); return c; };
