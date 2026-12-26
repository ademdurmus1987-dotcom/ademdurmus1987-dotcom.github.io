/* Kayıt: cihazda saklanır (hesap yok, sunucuya bilgi gitmez) */
const Store = (() => {
  /* Çocuk denemesi (deneme/index.html): adresin sonunda ?deneme=1g, 1y ya da 1e yazar. Sayı çocuğun sırasıdır, ad yazılmaz.
     g: gözlem, oyun baştan ve olduğu gibi. y: şimdiki akış, e: eski akış (ertesi gün hatırlama ve üç günlük tekrar yok; tek fark bu),
     ikisinde de bütün dersler açık. Kaydı ayrıdır, telefondaki asıl kayda dokunmaz. */
  const [TRY, , FLOW] = /[?&]deneme=(\d)([gye])(?![a-z0-9])/.exec(location.search) || [];
  const KEY = (location.search.includes('mathtest=')?'math-demo':'pandalingo2') + (TRY ? '-' + TRY.slice(1).replace('=', '-') : ''), FRESH = () => ({ v: 1, name: '', bamboo: 0, xp: 0, days: {}, streak: 0, lastDay: '', done: {}, chests: {}, games: {}, badge: {}, w: {}, met: {}, sen: {}, part: {}, wear: { hat: 'none', specs: 'none', scarf: '#16b8a6', back: 'none' }, own: ['h:none', 's:none', 'c:#16b8a6'], quests: {}, goal: 3, set: { narrate:true, lessMotion:false, sfx: true, haptic: true, speak: true, theme: 'auto', unlock: false, daily: 3 }, tips: {}, spoken: 0, secs: 0 });
  let d = FRESH(); try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { d = { ...d, ...s, set: { ...d.set, ...s.set }, wear: { ...d.wear, ...s.wear } }; } } catch (_) {}
  if (FLOW === 'y' || FLOW === 'e') d.set.unlock = true;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) {} };
  const dateKey = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  const day = (o = 0) => { const x = new Date(); x.setDate(x.getDate() + o); return dateKey(x); };
  // Eski kayıtta ilk gün yoksa son çalışmayı güvenli alt sınır olarak kullan.
  const firstDay = x => x.firstDay || (x.t ? dateKey(new Date(x.t)) : x.qd) || day();
  let away = 0, hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) hid = Date.now(); else if (hid) { away += Date.now() - hid; hid = 0; } });
  return {
    d, save, day, replace(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true;}catch(_){return false;}}, today() { return d.days[day()] ||= { l: 0, xp: 0, ok: 0, no: 0, say: 0, best: 0, perfect: 0 }; },
    reset() { Object.keys(d).forEach(k => delete d[k]); Object.assign(d, FRESH()); save(); },
    streak() { return d.lastDay === day() || d.lastDay === day(-1) ? d.streak : 0; },
    /** kelime hafızası — b: çıkartma yıldızları; q: tekrar kutusu (günde en çok bir basamak); s: beceri → [kendi başına doğru, yanlış]; h: Panda'nın yardımı; g: doğru yaptığı farklı gün */
    // probe yalnızca yardımsız, ilk resim seçiminde true. Telafi ve eşleştirme
    // yıldız verebilir ama ertesi gün hatırlamayı tek başına kanıtlamaz.
    word(en, ok, kind, probe = false) {
      const x = d.w[en] ||= { b: 0, ok: 0, no: 0, t: 0 }, D = day();
      if (!x.firstDay) {
        // Önceki sürümün mevcut değerlendirmesini yeni bir başarı gibi kaydetme.
        if (x.b > 3 && (x.g == null || x.g >= 2)) x.legacyGood = true;
        x.firstDay = firstDay(x);
        // Gün sayısı yokken önceki doğruya ancak ayrı bir günden kanıt varsa gün ekle.
        if (x.g == null && x.ok > 0 && x.firstDay < D) x.g = 1;
      }
      if (probe && x.firstDay < D && x.probeDay !== D) {
        x.probeDay = D;
        if (ok) x.recallDay = D;
      }
      x.q ??= Math.min(x.b, 1); if (ok) { x.ok++; x.b = Math.min(5, x.b + 1); if (x.qd !== D) { x.q = Math.min(5, x.q + 1); x.g = (x.g || 0) + 1; x.qd = D; } } else { x.no++; x.b = Math.max(0, x.b - 2); x.q = Math.max(0, x.q - 1); } x.t = Date.now(); if (kind) this.skill(en, kind, ok);
    },
    skill(en, kind, ok) { const x = d.w[en]; if (!x) return; const k = (x.s ||= {})[kind] ||= [0, 0]; k[ok ? 0 : 1]++; },
    /** cümle hafızası — ok/no: ilk denemede doğru/yanlış; b: son yanlıştan beri doğru; k: yanlışın nedeni → sayı */
    line(en, ok, why) { const x = (d.sen ||= {})[en] ||= { ok: 0, no: 0, b: 0, t: 0, k: {} }; if (ok) { x.ok++; x.b++; } else { x.no++; x.b = 0; x.k[why] = (x.k[why] || 0) + 1; } x.t = Date.now(); },
    /** Uygulama arkadayken durmuş sayılan saat; süre hem toplama hem güne yazılır */
    clock() { return (hid || Date.now()) - away; },
    spend(t0) { const s = Math.max(0, Math.min(1800, (this.clock() - t0) / 1000)), T = this.today(); d.secs += s; T.secs = (T.secs || 0) + s; },
    help(en) { const x = d.w[en]; if (x) x.h = (x.h || 0) + 1; },
    /** İlk fırsatı bekleyenler önce. Daha önce zorlanılanlar sonraki günlerde döner. */
    pending() {
      if (FLOW === 'e') return [];
      const D = day(), fresh = [], retry = [];
      for (const w of Object.keys(d.w)) {
        const x = d.w[w];
        if (!WORDS[w] || x.recallDay || x.legacyGood || firstDay(x) >= D || x.probeDay >= D) continue;
        if (!x.firstDay && x.b > 3 && (x.g == null || x.g >= 2)) continue;
        (x.probeDay ? retry : fresh).push(w);
      }
      const oldest = (a, b) => (d.w[a].probeDay || firstDay(d.w[a])).localeCompare(d.w[b].probeDay || firstDay(d.w[b]));
      return fresh.sort(oldest).concat(retry.sort(oldest));
    },
    /** Uzun aralık: ilk hatırlaması bitmiş ve en az üç gündür hiç sorulmamış sözler. En çok geciken önce. */
    later() { if (FLOW === 'e') return []; const wait = new Set(this.pending()), last = day(-3); return this.due().filter(w => !wait.has(w) && d.w[w].t && dateKey(new Date(d.w[w].t)) <= last); },
    /** Tekrar sırası: önce zamanı gelenler; son iki saatte görülenler en sona */
    due() { const gap = [0, .5, 1, 3, 7, 16].map(x => x * 864e5), now = Date.now(), q = x => x.q ?? Math.min(x.b, 1); return Object.keys(d.w).filter(k => WORDS[k]).map(k => { const x = d.w[k], a = now - x.t; return [k, a < 72e5 ? a / 72e5 - 9 : a / (gap[q(x)] + 36e5) + Math.min(3, x.no) * .15]; }).sort((a, b) => b[1] - a[1]).map(x => x[0]); },
  };
})();
