/* Kayıt: cihazda saklanır (hesap yok, sunucuya bilgi gitmez) */
const Store = (() => {
  const KEY = 'pandalingo2', FRESH = () => ({ v: 1, name: '', bamboo: 0, xp: 0, days: {}, streak: 0, lastDay: '', done: {}, chests: {}, w: {}, met: {}, part: {}, wear: { hat: 'none', specs: 'none', scarf: '#16b8a6' }, own: ['h:none', 's:none', 'c:#16b8a6'], quests: {}, goal: 3, set: { sfx: true, haptic: true, speak: true, theme: 'auto', unlock: false }, tips: {}, spoken: 0, secs: 0 });
  let d = FRESH(); try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { d = { ...d, ...s, set: { ...d.set, ...s.set }, wear: { ...d.wear, ...s.wear } }; } } catch (_) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (_) {} };
  const day = (o = 0) => { const x = new Date(); x.setDate(x.getDate() + o); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  return {
    d, save, day, today() { return d.days[day()] ||= { l: 0, xp: 0, ok: 0, no: 0, say: 0, best: 0, perfect: 0 }; },
    reset() { Object.keys(d).forEach(k => delete d[k]); Object.assign(d, FRESH()); save(); },
    streak() { return d.lastDay === day() || d.lastDay === day(-1) ? d.streak : 0; },
    /** kelime hafızası: kutu 0-5, aralıklı tekrar */
    word(en, ok) { const x = d.w[en] ||= { b: 0, ok: 0, no: 0, t: 0 }; ok ? (x.ok++, x.b = Math.min(5, x.b + 1)) : (x.no++, x.b = Math.max(0, x.b - 2)); x.t = Date.now(); },
    due() { const gap = [0, .2, 1, 3, 7, 16].map(x => x * 864e5); return Object.keys(d.w).filter(k => WORDS[k]).map(k => [k, (Date.now() - d.w[k].t) / (gap[d.w[k].b] + 36e5) + d.w[k].no * .3 - d.w[k].b * .1]).sort((a, b) => b[1] - a[1]).map(x => x[0]); },
  };
})();
