// İngilizce testleri için: uygulama ders seçimiyle açılır, bu ek İngilizce kartına geçer.
//   node -r ./tools/test/ingilizce-ac.cjs tools/test/play.cjs …
const { chromium } = require('playwright'), launch = chromium.launch.bind(chromium);
const gec = p => p.evaluate(() => { if (typeof Subjects !== 'undefined' && Subjects.mode === 'home') Subjects.english(); }).catch(() => {});
const sar = p => { if (p.__ing) return p; p.__ing = 1; for (const k of ['goto', 'reload']) { const f = p[k].bind(p); p[k] = async (...a) => { const r = await f(...a); await gec(p); return r; }; } return p; };
chromium.launch = async (...a) => { const b = await launch(...a), ctx = b.newContext.bind(b); const c1 = c => { const np = c.newPage.bind(c); c.newPage = async () => sar(await np()); return c; };
  b.newContext = async (...x) => c1(await ctx(...x)); const bp = b.newPage.bind(b); b.newPage = async (...x) => sar(await bp(...x)); return b; };
