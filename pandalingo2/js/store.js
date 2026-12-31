/* Kayıt: cihazda saklanır (hesap yok, sunucuya bilgi gitmez) */
const Store = (() => {
  /* Çocuk denemesi (deneme/index.html): adresin sonunda ?deneme=1g, 1y ya da 1e yazar. Sayı çocuğun sırasıdır, ad yazılmaz.
     g: gözlem, oyun baştan ve olduğu gibi. y: şimdiki akış, e: eski akış (ertesi gün hatırlama ve üç günlük tekrar yok; tek fark bu),
     ikisinde de bütün dersler açık. Kaydı ayrıdır, telefondaki asıl kayda dokunmaz. */
  const [TRY, , FLOW] = /[?&]deneme=(\d)([gye])(?![a-z0-9])/.exec(location.search) || [];
  const KEY = 'pandalingo2' + (TRY ? '-' + TRY.slice(1).replace('=', '-') : ''), FRESH = () => ({ v: 1, name: '', bamboo: 0, xp: 0, days: {}, streak: 0, lastDay: '', done: {}, chests: {}, games: {}, badge: {}, w: {}, met: {}, sen: {}, part: {}, wear: { hat: 'none', specs: 'none', scarf: '#16b8a6', back: 'none' }, own: ['h:none', 's:none', 'c:#16b8a6'], quests: {}, goal: 3, set: { sfx: true, haptic: true, narrate: true, lessMotion: false, speak: true, theme: 'auto', unlock: false, daily: 3, mevsim: 'oto' }, tips: {}, spoken: 0, secs: 0, shows: [], open: {}, yeni: {}, borc: {}, serbest: {}, kart: {}, yl: 1 });
  const dateKey = x => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  const day = (o = 0, d = null) => { const x = d ? new Date(d) : new Date(); x.setDate(x.getDate() + o); return dateKey(x); };
  const gapOf = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5); // iki gün arası, takvim günü
  const get = k => { try { return localStorage.getItem(k); } catch (_) { return null; } }, isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
  /** Adı değişen sözler: v21 “on the tree” → “in the tree”; v25 Amerikan sözleri MEB'in sözlerine döndü. Eski kayıtta ve yedekte geçtiği her yerde (cümlelerde de) yeni adını alır, emek kaybolmaz */
  const ESKI = { 'on the tree': 'in the tree', student: 'pupil', principal: 'headmaster', eraser: 'rubber', gym: 'sports hall', 'living room': 'sitting room' }, CUMLE = /^(?:i am a student|he is a student|this is my eraser|the eraser is pink|what colour is the eraser|it's an eraser|my mother is in the living room|the coffee table is in the living room|there are five cats in the living room|she is a student|the eraser is blue|my father is in the living room)[.?!]?$/i;
  /* Öğretmenin adı Hopkins idi, Adem'in isteğiyle Kaya oldu (2026-12-28): söz öğrenilmiş kalır */
  const yeniAd = t => typeof t !== 'string' ? t : /\bmrs? hopkins\b/i.test(t) ? t.replace(/hopkins/gi, x => x[0] === 'H' ? 'Kaya' : 'kaya') : (Object.hasOwn(ESKI, t) && ESKI[t]) || (CUMLE.test(t) ? t.replace(/\ban eraser\b/i, 'a rubber').replace(/eraser|student|living room/i, x => ESKI[x.toLowerCase()]) : t);
  const ad = (_, v) => { if (typeof v === 'string') return yeniAd(v); if (isObj(v)) for (const k of Object.keys(v)) { const y = yeniAd(k); if (y !== k) { v[y] ??= v[k]; delete v[k]; } } return v; };
  const read = raw => { try { const s = JSON.parse(raw, ad); return isObj(s) && s.v === 1 ? s : null; } catch (_) { return null; } };
  /** Eksik ya da türü bozuk alanlar varsayılanla tamamlanır */
  const fill = s => { const f = FRESH(), o = { ...f, ...s }; if (!('yl' in s)) o.yl = 0; for (const k in f) if (Array.isArray(f[k]) !== Array.isArray(o[k]) || typeof f[k] !== typeof o[k] || o[k] === null) o[k] = f[k]; o.set = { ...f.set, ...o.set }; o.wear = { ...f.wear, ...o.wear };
    // v20: yıldızlar artık günler sonra hatırlamaya bakar. Önceden kazanılmış yıldız geri alınmaz.
    if (!o.yl) { for (const x of Object.values(o.w)) if (isObj(x) && x.b > 0) x.st = x.b > 4 ? 3 : x.b > 2 ? 2 : 1; o.yl = 1; } return o; };
  /* note: 'yedek' kayıt bozuktu, son yedekten dönüldü · 'bozuk' yedek de yoktu, baştan başladı (bozuk kayıt kenarda durur) · 'dolu' cihaz yazmaya izin vermiyor */
  let seen = get(KEY), note = '', s0 = seen && read(seen);
  if (seen && !s0) { try { localStorage.setItem(KEY + '-bozuk', seen); } catch (_) {} s0 = read(get(KEY + '-yedek')); note = s0 ? 'yedek' : 'bozuk'; }
  const d = fill(s0 || {}); if (!s0) d.yl = 1;
  if (FLOW === 'y' || FLOW === 'e') d.set.unlock = true;
  /** İki sekme birden açıksa hiçbirinin çalışması kaybolmasın. a: ortak başlangıç, m: bu sekme, t: öteki sekme */
  const eq = (x, y) => x === y || JSON.stringify(x) === JSON.stringify(y), TOP = /^(w\..+\.(b|q|g|t|st)|days\.[^.]+\.best|done\.[^.]+\.(best|t)|(sen|yeni)\..+\.(b|t|g)|serbest\..+\.t|badge\..+|streak)$/;
  const merge = (a, m, t, k = '') => {
    if (k === 'half') return m; // yarım ders bölünmez: bu sekmedeki geçerli
    if (eq(m, a)) return t; if (eq(t, a)) return m; // yalnızca biri değiştiyse onunki geçerli
    if (/^math\.(runs|records|practice|bank\.lv|bank\.son)\.|^math\.bank\.[hg]$/.test(k)) return m === undefined ? t : m; // matematik dersi de bölünmez: adım numaraları toplanmaz
    if (/(^|\.)([a-z]+Day|qd)$/.test(k) && typeof m === 'string' && typeof t === 'string') return (m < t) === /firstDay$/.test(k) ? m : t; // günler: ilk gün en eskisi, ötekiler en yenisi
    if (typeof m === 'number' && typeof t === 'number') return TOP.test(k) ? Math.max(m, t) : /^(set|goal|v|yl)/.test(k) ? m : t + m - (typeof a === 'number' ? a : 0); // sayaçlar toplanır
    if (Array.isArray(m) && Array.isArray(t)) return [...m, ...t].every(x => typeof x === 'number') ? m.map((x, i) => x + (t[i] || 0) - (a?.[i] || 0)) : [...t, ...m.filter(x => !t.some(y => eq(x, y)))];
    if (isObj(m) && isObj(t)) { const o = {}; for (const x of new Set([...Object.keys(t), ...Object.keys(m)])) { const v = merge(isObj(a) ? a[x] : undefined, m[x], t[x], k ? k + '.' + x : x); if (v !== undefined) o[x] = v; } return o; }
    return m === undefined ? t : m;
  };
  // Yerinde değiştirir: ekranların elindeki D.w, D.part gibi bağlantılar kopmaz
  const into = (x, y) => { for (const k of Object.keys(x)) if (!(k in y)) delete x[k]; for (const k of Object.keys(y)) isObj(x[k]) && isObj(y[k]) ? into(x[k], y[k]) : x[k] = y[k]; };
  const put = o => { into(d, o); d.bamboo = Math.max(0, d.bamboo); };
  /** Öteki sekme bir şey yazdıysa içeri al. → true: değişiklik oldu */
  const sync = () => { const raw = get(KEY); if (!raw || raw === seen) return false; const t = read(raw); if (!t) return false; put(fill(merge(read(seen) || {}, JSON.parse(JSON.stringify(d)), t))); seen = raw; return true; };
  let backed = '';
  const save = () => {
    sync(); const s = JSON.stringify(d), D = day();
    try { if (backed !== D) { const y = get(KEY + '-yedekgun'); if (y !== D && seen && read(seen)) { localStorage.setItem(KEY + '-yedek', seen); localStorage.setItem(KEY + '-yedekgun', D); } backed = D; } } catch (_) {} // her günün başında bir önceki hâl yedeklenir
    try { localStorage.setItem(KEY, s); seen = s; if (note === 'dolu') note = ''; return true; } catch (_) { if (note !== 'dolu') { note = 'dolu'; dispatchEvent(new Event('kayityok')); } return false; }
  };
  // Eski kayıtta ilk gün yoksa son çalışmayı güvenli alt sınır olarak kullan.
  const firstDay = x => x.firstDay || (x.t ? dateKey(new Date(x.t)) : x.qd) || day();
  let away = 0, hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) hid = Date.now(); else if (hid) { away += Date.now() - hid; hid = 0; } });
  return {
    d, save, sync, day, gapOf, KEY, get note() { return note; }, set note(x) { note = x; }, today() { return d.days[day()] ||= { l: 0, xp: 0, ok: 0, no: 0, say: 0, best: 0, perfect: 0 }; },
    reset() { seen = get(KEY); put(FRESH()); save(); try { localStorage.removeItem(KEY + '-yedek'); localStorage.removeItem(KEY + '-bozuk'); } catch (_) {} },
    /** Yedek dosyasının içi. Çocuğun adı ya da sesi zaten kayıtta yok; cihaza bağlı bilgiler çıkarılır */
    pack() { const { ears, kulak, ton, half, ...x } = d; return JSON.stringify({ oyun: 'pandalingo2', gun: day(), kayit: x }); },
    /** Yedeği yükler. Dosya bu oyunun değilse hiçbir şeye dokunmaz. → true: yüklendi */
    unpack(text) {
      let o; try { o = JSON.parse(text, ad); } catch (_) { return false; } if (!isObj(o) || o.oyun !== 'pandalingo2' || !isObj(o.kayit) || o.kayit.v !== 1) return false;
      const F = FRESH(), ok = { ...F, dialogs: {}, math: {} }, clean = x => typeof x === 'string' ? (/[<>&"`]/.test(x) || x.length > 80 ? undefined : x) : typeof x === 'number' ? (Number.isFinite(x) ? x : 0) : typeof x === 'boolean' ? x : Array.isArray(x) ? x.slice(0, 500).map(clean).filter(v => v !== undefined) : isObj(x) ? Object.fromEntries(Object.entries(x).filter(([k]) => !/[<>&"`]|__proto__/.test(k)).map(([k, v]) => [k, clean(v)]).filter(e => e[1] !== undefined)) : undefined;
      const x = {}; for (const k in ok) if (k in o.kayit) { const v = clean(o.kayit[k]); if (v !== undefined && typeof v === typeof ok[k]) x[k] = v; } x.v = 1; if (!('yl' in x)) x.yl = 0;
      try { if (seen) { localStorage.setItem(KEY + '-yedek', seen); localStorage.setItem(KEY + '-yedekgun', day()); } } catch (_) {} // yanlış dosya seçildiyse eskisi kenarda dursun
      put(fill(x)); return save();
    },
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
      // Yıldız: 1 doğru bildi, 2 başka bir gün hatırladı, 3 en az üç gün sonra hatırladı. Kazanılan yıldız geri alınmaz.
      // Veli paneli için günün ilk yardımsız sorusu: arada 1-2 gün (h) ya da daha çok (u) varken hatırladı mı?
      const seen = x.t ? dateKey(new Date(x.t)) : D, gap = seen < D ? gapOf(seen, D) : 0;
      if (probe && gap) { const T = this.today(), k = (gap > 2 ? 'u' : 'h') + (ok ? 'ok' : 'no'); T[k] = (T[k] || 0) + 1; }
      if (ok) x.st = Math.max(x.st || 0, probe && gap > 2 ? 3 : probe && gap ? 2 : 1);
      x.q ??= Math.min(x.b, 1); if (ok) { x.ok++; x.b = Math.min(5, x.b + 1); if (x.qd !== D) { x.q = Math.min(5, x.q + 1); x.g = (x.g || 0) + 1; x.qd = D; } } else { x.no++; x.b = Math.max(0, x.b - 2); x.q = Math.max(0, x.q - 1); } x.t = Date.now(); if (kind) this.skill(en, kind, ok);
    },
    /** Resme bakıp, ipucu almadan kendisi söyledi (p: kaç kez). Tanımaktan güçlü kanıttır; cümle de olabilir */
    said(en) { const x = d.w[en], D = day(); if (!x) { const y = d.sen[en] ||= { ok: 0, no: 0, b: 0, t: 0, k: {} }; y.p = (y.p || 0) + 1; return; } const gap = x.t ? gapOf(dateKey(new Date(x.t)), D) : 0; x.p = (x.p || 0) + 1; x.st = Math.max(x.st || 0, gap > 2 ? 3 : gap > 0 ? 2 : 1); if (firstDay(x) < D) x.recallDay = D; },
    skill(en, kind, ok) { const x = d.w[en]; if (!x) return; const k = (x.s ||= {})[kind] ||= [0, 0]; k[ok ? 0 : 1]++; },
    /** cümle hafızası — ok/no: ilk denemede doğru/yanlış; b: son yanlıştan beri doğru; k: yanlışın nedeni → sayı; g: doğru yaptığı farklı gün, qd: sonuncusu */
    line(en, ok, why) { const x = (d.sen ||= {})[en] ||= { ok: 0, no: 0, b: 0, t: 0, k: {} }, D = day(); if (ok) { x.ok++; x.b++; if (x.qd !== D) { x.g = (x.g || 0) + 1; x.qd = D; } } else { x.no++; x.b = 0; x.k[why] = (x.k[why] || 0) + 1; } x.t = Date.now(); },
    /** Uygulama arkadayken durmuş sayılan saat; süre hem toplama hem güne yazılır */
    clock() { return (hid || Date.now()) - away; },
    spend(t0, most = 1800) { const s = Math.max(0, Math.min(most, (this.clock() - t0) / 1000)), T = this.today(); d.secs += s; T.secs = (T.secs || 0) + s; },
    /** Veli paneli için günün becerileri, ilk denemeler → [doğru, yanlış]. d dinleme · o okuma · k konuşma · y yazma · c cümle kurma */
    bec(k, ok) { const b = this.today().bec ||= {}; (b[k] ||= [0, 0])[ok ? 0 : 1]++; },
    /** Hiç görmediği cümleyi yardımsız kurdu mu? b: son yanlıştan beri doğru */
    yeni(en, ok) { const x = d.yeni[partKey(en)] ||= { ok: 0, no: 0, b: 0, t: '' }; ok ? (x.ok++, x.b++) : (x.no++, x.b = 0); x.t = day(); },
    /** Konuşma borcu: çocuk “şimdi konuşamam” deyip geçtiği sözü başka bir gün söyler. Bir kez denemesi borcu siler, telaffuz şartı yoktur. En çok on iki söz birikir, fazlası yazılmaz */
    owe(en) { if (!d.borc[en] && Object.keys(d.borc).length < 12) d.borc[en] = day(); },
    paid(en) { delete d.borc[en]; },
    /** Borçlar, eskisi önce. old: yalnızca önceki günlerden kalanlar */
    debts(old) { const D = day(); return Object.keys(d.borc).filter(en => (WORDS[en] || SOZ.has(en) || PARTS[partKey(en)]) && (!old || d.borc[en] < D)).sort((a, b) => d.borc[a].localeCompare(d.borc[b])); },
    help(en) { const x = d.w[en]; if (x) x.h = (x.h || 0) + 1; },
    /** Bugünden önceki bir günden mi kaldı? */
    old(en) { const x = d.w[en]; return !!x?.t && dateKey(new Date(x.t)) < day(); },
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
    /** Kelimenin tekrar günü geldi mi? */
    vakti(en) { const x = d.w[en]; return !x?.t || Date.now() - x.t >= [0, .5, 1, 3, 7, 16][x.q ?? Math.min(x.b, 1)] * 864e5; },
    due() { const gap = [0, .5, 1, 3, 7, 16].map(x => x * 864e5), now = Date.now(), q = x => x.q ?? Math.min(x.b, 1); return Object.keys(d.w).filter(k => WORDS[k]).map(k => { const x = d.w[k], a = now - x.t; return [k, a < 72e5 ? a / 72e5 - 9 : a / (gap[q(x)] + 36e5) + Math.min(3, x.no) * .15]; }).sort((a, b) => b[1] - a[1]).map(x => x[0]); },
  };
})();
