/* Kayıt: cihazda saklanır (hesap yok, sunucuya bilgi gitmez) */
const Store = (() => {
  const KEY = 'pandalingo2', FRESH = () => ({ v: 1, name: '', bamboo: 0, xp: 0, days: {}, streak: 0, lastDay: '', done: {}, chests: {}, w: {}, met: {}, part: {}, wear: { hat: 'none', specs: 'none', scarf: '#16b8a6' }, own: ['h:none', 's:none', 'c:#16b8a6'], quests: {}, goal: 3, set: { sfx: true, haptic: true, speak: true, theme: 'auto', unlock: false, daily: 3 }, tips: {}, spoken: 0, secs: 0 });
  let d = FRESH(); try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { d = { ...d, ...s, set: { ...d.set, ...s.set }, wear: { ...d.wear, ...s.wear } }; } } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) {} };
  const day = (o = 0) => { const x = new Date(); x.setDate(x.getDate() + o); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  return {
    d, save, day, today() { return d.days[day()] ||= { l: 0, xp: 0, ok: 0, no: 0, say: 0, best: 0, perfect: 0 }; },
    reset() { Object.keys(d).forEach(k => delete d[k]); Object.assign(d, FRESH()); save(); },
    streak() { return d.lastDay === day() || d.lastDay === day(-1) ? d.streak : 0; },
    /** kelime hafızası — b: çıkartma yıldızları; q: tekrar kutusu (günde en çok bir basamak); s: beceri → [kendi başına doğru, yanlış]; h: Panda'nın yardımı; g: doğru yaptığı farklı gün */
    word(en, ok, kind) {
      const x = d.w[en] ||= { b: 0, ok: 0, no: 0, t: 0 }, D = day(); x.q ??= Math.min(x.b, 1); if (ok) { x.ok++; x.b = Math.min(5, x.b + 1); if (x.qd !== D) { x.q = Math.min(5, x.q + 1); x.g = (x.g || 0) + 1; x.qd = D; } } else { x.no++; x.b = Math.max(0, x.b - 2); x.q = Math.max(0, x.q - 1); } x.t = Date.now(); if (kind) this.skill(en, kind, ok);
    },
    skill(en, kind, ok) { const x = d.w[en]; if (!x) return; const k = (x.s ||= {})[kind] ||= [0, 0]; k[ok ? 0 : 1]++; },
    help(en) { const x = d.w[en]; if (x) x.h = (x.h || 0) + 1; },
    /** Tekrar sırası: önce zamanı gelenler; son iki saatte görülenler en sona */
    due() { const gap = [0, .5, 1, 3, 7, 16].map(x => x * 864e5), now = Date.now(), q = x => x.q ?? Math.min(x.b, 1); return Object.keys(d.w).filter(k => WORDS[k]).map(k => { const x = d.w[k], a = now - x.t; return [k, a < 72e5 ? a / 72e5 - 9 : a / (gap[q(x)] + 36e5) + Math.min(3, x.no) * .15]; }).sort((a, b) => b[1] - a[1]).map(x => x[0]); },
  };
})();
