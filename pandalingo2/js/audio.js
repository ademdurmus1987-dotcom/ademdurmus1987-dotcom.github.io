/* Ses, titreşim ve konuşma motoru */
const Sound = (() => {
  let ctx, sfxBus, voiceBus, analyser, packs = {}, index, sfxIx, sfxBuf = {}, voice = null, meter; const cache = new Map();
  const cfg = () => Store.d.set;
  function boot() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume(); loadSfx(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
    ctx = new AC({ latencyHint: 'interactive' }); const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -5; comp.knee.value = 4; comp.ratio.value = 8; comp.attack.value = .003; comp.release.value = .12; // yalnızca üst üste binmede devreye girer, konuşmayı kısmaz
    comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = .75; sfxBus.connect(comp);
    voiceBus = ctx.createGain(); voiceBus.gain.value = 1.3; analyser = ctx.createAnalyser(); analyser.fftSize = 512; voiceBus.connect(analyser); analyser.connect(comp); meter = new Float32Array(512);
    ctx.resume(); loadSfx();
  }
  const slice = async (buf, [o, n]) => { const part = buf.slice(o, o + n); return new Promise((ok, no) => { const p = ctx.decodeAudioData(part, ok, no); if (p && p.catch) p.catch(no); }); };
  let uiEnd = 0; // düğme sesi kelimenin başını örtmesin
  let sfxJob = null, sfxAt = 0; // yüklenemezse sonraki dokunuşta yeniden dener
  function loadSfx() { if (sfxJob || Date.now() - sfxAt < 3000) return; sfxAt = Date.now(); sfxJob = loadSfxNow().then(ok => { if (!ok) sfxJob = null; }); }
  async function loadSfxNow() { try { const [b, ix] = await Promise.all([bin('sfx'), fetch('audio/sfx.json').then(r => r.json())]); sfxIx = ix; await Promise.all(Object.keys(ix).map(async k => { sfxBuf[k] = await slice(b, ix[k]); })); return true; } catch (_) { return false; } }
  // Paketin sürümü adresine yazılır: dizin ile paket hep aynı sürümden gelir (tools/pack-hash.js)
  const bin = p => packs[p] ||= ready().catch(() => ({})).then(ix => fetch(`audio/${p}.bin${ix['#']?.[`audio/${p}.bin`] ? '?' + ix['#'][`audio/${p}.bin`][0] : ''}`)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete packs[p]; throw e; });
  let keys = null; const ready = () => index ||= fetch('audio/index.json').then(r => r.json()).then(ix => { keys = new Set(Object.values(ix).flatMap(p => Object.keys(p))); return ix; }).catch(e => { index = null; throw e; });
  /** Panda bu Türkçe sözü kaydetmiş mi? Kaydı olmayan yazının yanına hoparlör konmaz */
  const has = t => !!t && (!keys || keys.has(clipKey('panda', 'tr', t, 0)));
  const playing = new Set(); // ders değişince süren efektler susar
  function sfx(name, rate = 1, vol = 1, delay = 0) {
    if (!ctx || !cfg().sfx || !sfxBuf[name]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = sfxBuf[name]; s.playbackRate.value = rate; g.gain.value = vol; playing.add(s); s.onended = () => playing.delete(s); s.connect(g); g.connect(sfxBus); s.start(ctx.currentTime + delay); if (name === 'lift') uiEnd = ctx.currentTime + .11;
  }
  async function find(key) { const ix = await ready(); for (const p in ix) if (ix[p][key]) return [p, ix[p][key]]; return null; }
  /** Bu sözü hangi karakter kaydetmiş? (veli paneli, karakter seçmeden okutur) */
  async function voiceOf(en) { if (WORDS[en]) return 'panda'; try { for (const c of [speakerOf(en), ...FRIENDS, 'panda']) if (await find(clipKey(c, 'en', en, 0))) return c; } catch (_) {} return 'panda'; }
  async function buffer(key) { if (cache.has(key)) return cache.get(key); let f = await find(key); if (!f) return null; let b; try { b = await slice(await bin(f[0]), f[1]); } catch (_) { index = null; delete packs[f[0]]; f = await find(key); if (!f) return null; b = await slice(await bin(f[0]), f[1]); } // paket güncellendiyse dizinle birlikte tazele
    cache.set(key, b); if (cache.size > 90) cache.delete(cache.keys().next().value); return b; }
  function stop() { if (voice) { const v = voice; voice = null; try { v.src && v.src.stop(); } catch (_) {} v.end(); } }
  /** Yavaş kaydı olmayan söz (Panda'nın kelimeleri) ton değişmeden uzatılır: ses kısa parçalara bölünür, her parça bir öncekine en iyi oturduğu yerden eklenir */
  function stretch(b, k = 1.42) {
    const r = b.sampleRate, x = b.getChannelData(0), N = Math.round(r * .03) & ~1, H = N / 2, S = Math.round(r * .008), out = ctx.createBuffer(1, Math.ceil(x.length * k) + N, r), y = out.getChannelData(0), w = Float32Array.from({ length: N }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / N)); let last = 0;
    for (let t = 0, n = 0; t + N < y.length; t += H, n++) {
      const want = Math.round(t / k), next = last + H; let at = Math.min(want, x.length - N); if (at < 0) break;
      if (n && next + N < x.length) { let best = -Infinity; for (let d = -S; d <= S; d += 2) { const p = want + d; if (p < 0 || p + N > x.length) continue; let c = 0, e = 1e-6; for (let i = 0; i < N; i += 4) { c += x[p + i] * x[next + i]; e += x[p + i] ** 2; } c /= Math.sqrt(e); if (c > best) { best = c; at = p; } } }
      for (let i = 0; i < N; i++) y[t + i] += x[at + i] * w[i]; last = at;
    }
    return out;
  }
  /** Bütün kaydı olmayan cümleyi Panda parçalarından okur: baştaki ve sondaki sessizlik atılır, parçalar kısa bir solukla uç uca eklenir */
  const joins = new Map();
  async function joined(text) {
    const S = joinOf(text); if (!S.length) return null; if (joins.has(text)) return joins.get(text); const B = []; for (const t of S) { const b = await buffer(clipKey('panda', 'en', t, 0)); if (!b) return null; B.push(b); }
    const r = B[0].sampleRate, cut = B.map(b => { const x = b.getChannelData(0), n = Math.round(r * .01); let top = 0; for (const v of x) top = Math.max(top, Math.abs(v)); const loud = k => { let e = 0; for (let i = k; i < k + n && i < x.length; i++) e = Math.max(e, Math.abs(x[i])); return e > top * .035; }; let i = 0, j = x.length - n; while (i < j && !loud(i)) i += n; while (j > i && !loud(j)) j -= n; return x.slice(Math.max(0, i - 2 * n), Math.min(x.length, j + 5 * n)); });
    const gap = Math.round(r * .045), out = ctx.createBuffer(1, cut.reduce((a, c) => a + c.length + gap, 0), r), y = out.getChannelData(0), f = Math.round(r * .008); let at = 0; for (const c of cut) { for (let i = 0; i < f && i < c.length; i++) { c[i] *= i / f; c[c.length - 1 - i] *= i / f; } y.set(c, at); at += c.length + gap; }
    joins.set(text, out); if (joins.size > 30) joins.delete(joins.keys().next().value); return out;
  }
  /** Karakter konuşur. rig verilirse dudakları oynar: yalnızca ekrandaki karakterin kendi sesiyse. Panda'nın ağzından tilki sesi çıkmaz. onWord(oran) ile balondaki sözcükler sırayla yanar. */
  async function say(who, lang, text, { slow = 0, rig = null, onTick = null, loud = 1 } = {}) {
    stop(); if (!ctx) return void (onTick && onTick(1)); /* ses hiç açılamadıysa balondaki yazı soluk kalmasın */ let done; const v = { end: () => { cancelAnimationFrame(v.raf); if (rig) { rig.el?.classList.remove('sesli'); rig.level = 0; if (rig.state === 'talk') rig.play('idle'); } onTick && onTick(1); done && done(); } }; const fin = new Promise(r => done = r); voice = v;
    let buf = null, lost = false, kim = who; const get = async w => await buffer(clipKey(w, lang, text, slow)) || (slow && (b => b && stretch(b))(await buffer(clipKey(w, lang, text, 0)))); try { buf = await get(who) || (who !== 'panda' && await get(kim = 'panda')); if (!buf && lang === 'en' && (buf = await joined(text))) { kim = 'panda'; if (slow) buf = stretch(buf, 1.3); } } catch (_) { lost = true; }
    if (voice !== v) return; if (rig && rig.kind !== kim) rig = null;
    if (lost) { voice = null; v.end(); dispatchEvent(new Event('sesyok')); return fin; } // ses var ama inemedi: robot sesle yanlış okumaktansa söylenir (app.js)
    if (!buf) { voice = null; v.end(); if (lang === 'en') dispatchEvent(new Event('sesyok')); return fin; } // Kayıt yoksa susar: karakter hiçbir zaman cihazın robot sesiyle ya da başka sesle konuşmaz. Eksik kayıt check-teach, check-yeni ve yuz.cjs'te yakalanır
    const s = v.src = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = loud; s.connect(g); g.connect(voiceBus); const t0 = Math.max(ctx.currentTime, uiEnd), dur = buf.duration;
    if (rig) rig.el?.classList.add('sesli'); if (rig && !['cheer', 'happy', 'clap', 'dance', 'wave', 'thumbs'].includes(rig.state)) rig.play('talk');
    const tick = () => { analyser.getFloatTimeDomainData(meter); let e = 0; for (const x of meter) e += x * x; e = Math.sqrt(e / meter.length); if (rig) rig.level = Math.min(1, Math.max(0, (e - .012) * 5.2)); onTick && onTick(Math.max(0, Math.min(1, (ctx.currentTime - t0) / dur))); v.raf = requestAnimationFrame(tick); };
    s.onended = () => { if (voice === v) { voice = null; v.end(); } }; s.start(t0); tick(); setTimeout(() => { if (voice === v) { voice = null; v.end(); } }, dur * 1000 + 1010); return fin;
  }
  const preload = pack => { if (!ctx) return; ready().catch(() => {}); bin(pack).catch(() => {}); };
  return { boot, sfx, say, stop, hush() { for (const s of playing) try { s.stop(); } catch (_) {} playing.clear(); }, preload, voiceOf, has, index: ready, get ctx() { return ctx; }, get talking() { return !!voice; } };
})();
const sfx = Sound.sfx;

/* Titreşim: Android'de gerçek desenler; iPhone'da desteklenen sürümlerde anahtar hilesiyle tek dokunuş */
const Haptic = (() => {
  const P = { tap: 22, drop: 13, ok: [16, 55, 26], bad: [34, 60, 34], match: [12, 30, 14], combo: [14, 36, 18, 36, 24, 36, 44], win: [30, 60, 30, 60, 30, 90, 90], tick: 5, chest: [10, 60, 14, 60, 18, 60, 22, 90, 80], big: 38 };
  let label; const ios = () => { if (!label) { label = document.createElement('label'); label.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none'; label.innerHTML = '<input type="checkbox" switch tabindex="-1">'; label.ariaHidden = 'true'; document.body.append(label); } label.click(); };
  return n => { if (!Store.d.set.haptic) return; const p = P[n] || 9; try { if (window.NativePanda?.touch) NativePanda.touch(n); else if (navigator.vibrate) navigator.vibrate(p); else if (/iP(hone|ad)/.test(navigator.userAgent) && n !== 'tick') ios(); } catch (_) {} };
})();

/* Panda'nın kulağı: konuşma tanıma telefonun içinde çalışır (Vosk, Apache-2.0). Ses hiçbir yere gönderilmez.
   Yalnızca beklenen cümle + uzak çeldiriciler dinlenir; ince çocuk sesi için kayıt birkaç perdede yeniden denenir. */
const Ears = {
  model: null, state: 'off', job: null, IZ: 'ears', sira: { son: null }, FILE: 'ears/model.tar.gz?5', // sözcükler değişince sondaki sayıyı artır
  /** Telefonda kalan ESKİ PandaLingo 2 modelini kaldırır (yoksa ikisi birden yer kaplar); başka oyunların dosyasına dokunmaz */
  tidy(url) {
    return new Promise(ok => { const tm = setTimeout(ok, 4000), end = () => { clearTimeout(tm); ok(); }, key = u => '/vosk/' + u.replace(/[\W]/g, '_'), now = key(url), base = key(url.split('?')[0]), mine = k => typeof k === 'string' && (k === base || k.startsWith(base + '/') || k.startsWith(base + '__')) && k !== now && !k.startsWith(now + '/');
      try { const q = indexedDB.open('/vosk'); q.onupgradeneeded = () => q.transaction.abort(); q.onerror = q.onblocked = end;
        q.onsuccess = () => { const db = q.result; try { const t = db.transaction('FILE_DATA', 'readwrite'), st = t.objectStore('FILE_DATA'), a = st.getAllKeys(); a.onsuccess = () => a.result.filter(mine).forEach(k => st.delete(k)); t.oncomplete = t.onerror = t.onabort = () => { db.close(); end(); }; } catch (_) { db.close(); end(); } }; } catch (_) { end(); } });
  },
  /** Kulağın dosyası sorulmadan inebilir mi? Cihazda ya da uygulama paketindeyse evet; mobil veride hayır */
  inebilir() { const c = navigator.connection; return Store.d[this.IZ] === this.FILE || location.hostname === 'appassets.androidplatform.net' || !(c && (c.saveData || c.type === 'cellular')); },
  load() {
    if (this.job) return this.job; this.state = 'loading';
    return this.job = (async () => {
      if (!window.Vosk) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'ears/vosk.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
      // İki kulak (İngilizce ve kartların Türkçesi) aynı veritabanını kullanır: sırayla açılır, yoksa biri ötekinin dosyasını siler
      const url = new URL(this.FILE, document.baseURI).href, once = this.sira.son, is = this.sira.son = (async () => { await once?.catch(() => {}); await this.tidy(url); return Promise.race([Vosk.createModel(url, -1), new Promise((_, no) => setTimeout(no, 120000))]); })();
      this.model = await is; this.state = 'ready'; if (Store.d[this.IZ] !== this.FILE) { Store.d[this.IZ] = this.FILE; Store.save(); } return true;
    })().catch(() => { this.state = 'fail'; this.job = null; return false; });
  },
  plain: t => t.toLowerCase().replace(/’/g, "'").replace(/[^\s]*[çğıöşü][^\s]*/g, ' ').replace(/-/g, ' ').replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim(),
  ALIAS: {},
  /** beklenen → rakipleri. Sesi yakın olduğu için "uzak" listesine girmeyen ama ayırt edilmesi gereken ders kelimeleri; bunlar da dinlenir ki "father" denince "mother" sanılmasın.
      Elle ekleme: her çift kayıtlarla ve Türkçe aksanlı sesle ölçüldü, doğru söyleneni reddettirenler (three/tree gibi) bilerek dışarıda. Değişince tools/test/rakip.cjs çalıştırılır. */
  RIVAL: Object.fromEntries(`arm:ear car park|baby:boy bag paw|bag:boy book ear leg hat sad baby bed cat dog paw beak egg car bus bike|beak:bag book desk ear head big bed pear tea bread meat bike|beans:beak|bed:boy red ten leg head body big pet beak potato tea bread bus|bedroom:bathroom|big:boy hi book six leg bed dog bird egg bus bike|bike:fine bag book blue five nine big kite cake bird beak|bird:girl board tired big bed bread bike|black:book clock look play|blue:glue bus bike|board:bird bread|body:boy book baby bed pet potato|book:boy look door foot body big beak bike zoo|bookcase:face|boy:bag book body hot baby big bed dog paw bus zoo|bread:board bed beak|broccoli:bread|brother:mother|bus:boy blue big sun|cake:name face cat car bike|car:bag chair ear arm hair hat coat scarf sad cake cat paw pear cherry park garlic coffee|carrot:kid|cat:bag coat sad hot kite cake pet meat car kid|cauliflower:flower|chair:hair cherry car|chalk:clock|cherry:car|claw:draw clock play paw|clock:black claw chalk cat cake|close:nose glasses claw|cloud:close cold|coat:foot hat hot cold kite cat meat car|coffee:happy|cold:hot coat cloud|courgette:pet carrot cat|crayon:green|dad:sad bed cat dance bread red bag kid|dance:dad desk|daughter:door doorbell dog|desk:dress beak|dog:boy bag door leg touch hot big egg zoo dad|dollhouse:house|door:look three four foot zoo tree daughter doorbell|ear:bag eye arm head hair hat sad cat paw beak pear tea egg meat car park|egg:bag eye ear leg big dog|eight:white write|eleven:seven|eye:one ear egg|face:name fine five cake|father:mother water|fifteen:sixteen|fine:pink one five nine face kite fish bike|fish:fine five|five:nine face kite fish bike|flower:cauliflower|foot:book look door four coat hot robot zoo|four:door foot|garden:green|garlic:girl|gift:girl|girl:gift bird|glasses:close|grandfather:grandmother|grandmother:grandfather|grapes:write|green:garden crayon tree|hair:hi chair hand hat car|hand:head hair hat sad handsome|hat:hi bag ear hand coat sad cat meat car|head:red ear hand hat sad bed beak pear tea bread meat kid|hello:yellow|hi:six hair hat hot big|hot:cold boy hi foot coat short cat dog pet zoo|house:nose dollhouse|hungry:angry|jump:lamp|kid:cake bed kitchen|kitchen:kid|kite:fine five nine coat cat bike write|lamp:name jump|leg:bag red look ten big bed dog pet tea egg garlic|lion:look run|listen:sister|look:door foot leg lion zoo|meat:ear mouth head hat coat cat pet beak pear tea|milk:pink|monday:sunday monkey|monkey:monday|mother:father brother|mouth:touch meat|name:nine nose face cake lamp|nine:name fine pink one five nose kite bike|nose:name close one nine house|one:fine open eye nose swim|open:one ten pet|park:pink ear arm paw pear car chalk|paw:boy bag ear hat sad baby cat pet pear car park claw|pear:ear head pet beak tea meat car park|pepper:pear pet|pet:red open ten leg body hat hot bed cat paw potato tea meat pepper|pink:fine nine milk park|play:playground|playground:play|potato:body bed pet tomato|purple:puzzle turtle|rabbit:robot|red:ten leg head sad tired bed pet tea bread tree|robot:foot rabbit|run:one|sad:bag red six ear hand hat bed cat paw car sun|scarf:car|seven:eleven sing son|shoes:short zoo|short:shoes hot chalk|sing:six|sister:listen|six:hi sun sing|sixteen:sing|small:tall wall|socks:six|son:sing|sun:six ten sad bus sing|sunday:monday son|table:tablet tall tail|tablet:table|tail:hair tall train table|tall:small table tail chalk dollhouse wall|tea:red ten ear leg head bed pet beak pear meat tree|ten:red open two leg bed pet tea sun tree|three:door tired|thursday:thirsty|tired:red three bird tree|tomato:potato|touch:mouth|train:tail play|tree:red green door ten tired|tuesday:thursday|turtle:purple|two:ten tea zoo|wall:tall small cold|water:father wall lettuce|white:kite lion hi write one|write:red run white bike|yellow:hello|zoo:boy book look door two foot shoes hot dog`.split('|').map(x => x.split(':')).map(([k, v]) => [k, v.split(' ')])),
  /** Çeldirici de yapılmayanlar: Türkçe ağızda doğru söylenen "mouth" ("maut") "mother" diye duyuluyor. "socks", "bus" ve "sixteen", 1.314 doğru kaydın her biri bütün öteki kelimelere karşı dinletilerek bulundu: ince "socks" "chalk" ya da "short" oluyordu. "there" Türkçe ağızda "der": "dad is a dog" duyuluyor */
  KARISIR: { mouth: ['mother'], tree: ['meat'], socks: ['chalk', 'short'], bus: ['bird'], sixteen: ['eighteen'], there: ['dad', 'dog', 'door', 'doorbell', 'daughter', 'zoo', 'bed'], computer: ['beak', 'big'], garlic: ['leg'] },
  /** Aynı kalıptaki öteki cümlelerin ve sözlerin (long hair, blond hair) o yere gelen kelimeleri: "This is my bag" beklenirken "nose", "desk", "hand" de dinlenir. Yoksa kulak duymadığı kelimeyi beklenene benzetir */
  slot(p) {
    const T = p.split(' '); this.lines ||= [...new Set([...Object.keys(WORDS), ...UNITS.flatMap(u => u.lessons.flatMap(l => [...l.sentences.map(s => s[0]), ...l.dialogs.flatMap(d => [d[0], d[2], ...d.slice(4)])]))].map(s => this.plain(s)))].map(x => x.split(' ')); if (T.length < 2) return [];
    return [...new Set(this.lines.filter(x => x.length === T.length).flatMap(x => { const d = x.filter((w, i) => w !== T[i]); return d.length === 1 ? d : []; }))];
  },
  /** Aynı dersin öteki cümlelerindeki ders kelimeleri: çocuğun en çok karıştıracağı sözler (“five cats” beklenirken “two birds”). he/she, his/her hep birlikte dinlenir */
  KARSI: { he: 'she', she: 'he', his: 'her', her: 'his' },
  mates(p) {
    const z = this.soz().get(p); if (z) return [...SOZ.values()].filter(o => o !== z && (o.ders === z.ders || this.plain(o.en).split(' ').some(w => w.length > 2 && p.split(' ').includes(w)))).map(o => this.plain(o.en)); // günlük söz: karışabilecek öteki sözler bütün olarak dinlenir
    const l = UNITS.flatMap(u => u.lessons).find(l => l.sentences.some(s => this.plain(s[0]) === p)), c = p.split(' ').map(w => this.KARSI[w]).filter(Boolean);
    return l ? [...c, ...new Set([...l.sentences.map(s => s[0]), ...l.dialogs.map(d => d[2])].flatMap(t => this.plain(t).split(' ')).filter(taught))] : c;
  },
  soz() { return this.sozler ||= new Map([...SOZ.values()].map(z => [this.plain(z.en), z])); },
  /** Cümlenin bir anlamlı sözcüğü ya da sonu eksik hâlleri (“the is in the bowl”). Onlar da bütün olarak dinlenir; yoksa kulak yutulan sözcüğü en kolay söze, cümlenin tamamına benzetir */
  yarim(p) { const T = p.split(' '), az = T.length < 4; return T.length < 3 ? [] : T.flatMap((w, i) => (i === T.length - 1 ? w === 'please' : ARTICLES.has(w) || !az && (SMALL.has(w) || /'(ve|s|m|re)$/.test(w))) ? [] : [T.filter((_, j) => j !== i).join(' ')]); }, // üç sözcüklüde (“Yes, he is”) hiçbir söz kaçamaz
  /** Bay ile Bayan (“Mr Kaya” / “Mrs Kaya”): karşıtı bütün olarak dinlenir, yoksa kulak birini ötekine benzetir */
  hitap: p => /\bmrs?\b/.test(p) ? [p.replace(/\bmrs?\b/, x => x === 'mr' ? 'mrs' : 'mr')] : [],
  grammar(text) {
    const p = this.plain(text), one = p.split(' '), far = []; for (const w of shuffle(Object.keys(WORDS))) { const x = this.plain(w); if (x && !x.includes(' ') && !this.ALIAS[x] && !one.some(o => this.KARISIR[o]?.includes(x)) && !one.some(o => editDistance(o, x) < 3 || soundKey(o) === soundKey(x)) && !far.includes(x)) far.push(x); if (far.length >= (one.length > 1 ? 14 : 24)) break; }
    return [...(this.ALIAS[p] || [p]), ...this.hitap(p), ...(one.length > 3 ? this.yarim(p) : []), ...(one.length > 1 ? new Set(one) : []), ...[...new Set([...this.slot(p), ...this.mates(p), ...one.flatMap(w => this.RIVAL[w] || this.RIVAL[w.replace(/s$/, '')] || [])])].filter(w => !far.includes(w) && !one.includes(w)), ...far, '[unk]'];
  },
  run(pcm, grammar, raw) { // tek geçiş. raw: tanınmayan sesin yeri de ([unk]) geri verilir
    return new Promise(ok => { const r = new this.model.KaldiRecognizer(16000, JSON.stringify(grammar)), out = []; let n = 0; const end = () => { clearTimeout(tm); r.remove(); ok(out.join(' ').replace(/\[unk\]/g, raw ? '[unk]' : ' ').replace(/\s+/g, ' ').trim()); }, tm = setTimeout(end, 7000), got = m => { if (m.result && m.result.text) out.push(m.result.text); if (++n === 2) end(); };
      r.on('result', got); r.on('partialresult', got); r.acceptWaveformFloat(pcm, 16000); r.retrieveFinalResult(); });
  },
  /** Serbest konuşmanın dinleme sözlüğü: kabul edilen cümleler, sözleri, öteki eşya ve renkler (“ruler” denince “rubber” sanılmasın), başka derslerin cümleleri ve ilgisiz sözler. Ötekiler olmazsa kulak her sesi kabul edilen bir cümleye benzetir */
  acik(any) {
    const P = [...new Set(any.map(a => this.plain(a)))], W = new Set(P.flatMap(p => p.split(' '))); this.slot('a b'); const L = this.lines.map(x => x.join(' ')).filter(x => !P.includes(x));
    return [...P, ...[...W].filter(w => !ARTICLES.has(w) && !/'/.test(w)), ...shuffle(L.filter(x => x.includes(' '))).slice(0, 60), ...[...Serbest.TANE, ...Object.keys(Serbest.RENKI)].map(w => this.plain(w)).filter(w => !W.has(w)), ...shuffle(L.filter(x => !x.includes(' ') && !W.has(x))).slice(0, 24), '[unk]'];
  },
  /** Karşılaştırma için: “a, an, the” düşer, gerisi olduğu gibi kalır (Türkçede tanımlık yok, unutulması cümleyi bozmuş sayılmaz) */
  yalin(t) { return soundWords(t).filter(w => !/^(an?|the)$/.test(w)).join(' '); },
  /** Çocuk “It's” sözünü yutar: “it bag”, “is bag” da “It's a bag” sayılır */
  ozet(t) { return this.yalin(t).replace(/^(it'?s|it is|it|is) (?=.)/, 'it is '); },
  /** Birden çok doğru cevabı olan soru: hepsi aynı anda dinlenir. ad: “My name is …” kalıbı sınanır, isim serbesttir ve hiçbir yere yazılmaz. → { ok, heard, which, half } half: ismi söylemedi */
  async checkAny(base, { any, ad, serbest }, dead) {
    const G = serbest ? this.acik(any) : [...new Set((ad ? ['My name is'] : any).flatMap(a => this.grammar(a)))], heard = []; let half = false; const R = [1, .86, .75, .66], ton = R.includes(Store.d.ton) ? Store.d.ton : 1;
    for (const r of [ton, ...R.filter(x => x !== ton)]) { if (dead()) break; const h = await this.run(this.tune(base, r), G, ad); if (!h) continue;
      if (ad) { const T = h.split(' '), at = T.indexOf('name'); if (at > 0 && T[at - 1] === 'my' && T[at + 1] === 'is') { if (T.length > at + 2) { Store.d.ton = r; return { heard: ['my name is'], ok: true, which: any[0] }; } half = true; } heard.push(h.replace(/\[unk\]/g, ' ').trim()); continue; }
      if (serbest) { heard.push(h); const y = this.ozet(h), a = any.find(a => this.ozet(a) === y) || (serbest > 1 && /^an? /.test(h) && any.find(a => this.ozet(a) === 'it is ' + y)); /* ikinci kez “a bag” dediyse söylemiş sayılır: kulak “It's” sözünü kaçırmış olabilir */ if (a) { Store.d.ton = r; return { heard: [a, ...heard], ok: true, which: a }; } half ||= !!h && any.some(a => ` ${this.yalin(a)} `.endsWith(` ${this.yalin(h)} `)); continue; } // tam cümle aranır; yalnızca sonunu (“book”, “red book”) söylediyse yarımdır
      heard.push(h); const a = any.find(a => soundWords(a).join(' ') === soundWords(h).join(' ')) || any.find(a => isMatch([h], a)); if (a) { Store.d.ton = r; return { heard: [a, ...heard], ok: true, which: a }; } }
    return { heard: heard.filter(Boolean), half };
  },
  /** Sesi verilen perdeye çeker ve yükseltir (ince çocuk sesi birkaç perdede denenir) */
  tune(base, r, on = 3200, son = 6400) { let mx = 0; for (const v of base) mx = Math.max(mx, Math.abs(v)); const g = mx ? Math.min(80, .6 / mx) : 1, n = Math.floor(base.length / r), x = new Float32Array(n + on + son); for (let i = 0; i < n; i++) { const p = i * r, k = p | 0; x[i + on] = g * (base[k] + ((base[k + 1] || 0) - base[k]) * (p - k)); } return x; },
  /** Kaydı kulağın beklediği hıza (saniyede 16.000 örnek) çevirir */
  async duz(pcm, rate) { const len = Math.ceil(pcm.length * 16000 / rate), oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, len, 16000), b = oc.createBuffer(1, pcm.length, rate); b.copyToChannel(pcm, 0); const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start(); return (await oc.startRendering()).getChannelData(0); },
  /** dead: çocuk konuşmayı sürdürdüyse yarım sözün sınaması bırakılır */
  async check(pcm, rate, text, dead = () => false) {
    const base = await this.duz(pcm, rate); if (text.any) return this.checkAny(base, text, dead);
    let mx = 0; for (const v of base) mx = Math.max(mx, Math.abs(v)); const g = mx ? Math.min(80, .6 / mx) : 1, G = this.grammar(text), al = this.ALIAS[this.plain(text)], heard = [], hedef = text.replace(/\S*[çğıöşüÇĞİÖŞÜ]\S*/g, '').trim() || text, soz = this.plain(text), boy = soz.split(' ').length; let iyi = 0;
    const yarim = this.yarim(soz), Z = this.soz(), baska = x => Z.has(soz) && x !== soz && Z.has(x) || boy > 1 && x !== soz && (yarim.includes(x) || this.lines.some(l => l.length === boy && l.join(' ') === x)); // aynı boyda başka bir ders sözü (“she has got brown eyes”) ya da cümlenin yarım hâli de duyulduysa, doğrusu iki kez duyulmalı
    const R = [1, .86, .75, .66], ton = R.includes(Store.d.ton) ? Store.d.ton : 1; // en son tutan perde önce denenir; hepsi yine denendiği için sonuç değişmez
    for (const r of [ton, ...R.filter(x => x !== ton)]) { if (dead()) return { heard }; const n = Math.floor(base.length / r), x = new Float32Array(n + 9600); for (let i = 0; i < n; i++) { const p = i * r, k = p | 0; x[i + 3200] = g * (base[k] + ((base[k + 1] || 0) - base[k]) * (p - k)); }
      let h = await this.run(x, G); if (al && al.includes(h)) h = this.plain(text); if (h && !heard.includes(h)) heard.push(h); if (h && isMatch([h], hedef, heard) && ++iyi > heard.some(baska)) { Store.d.ton = r; return { heard: [text, ...heard], ok: true }; } }
    return { heard: iyi ? heard.filter(h => !isMatch([h], hedef, heard)) : heard }; // yalnızca bir kez duyulan doğru söz geri verilmez: çocuk yanlış söylediği kelimeyi solgun görür
  },
};

/* Mikrofon: yalnızca Panda'nın kulağı dinler. Tarayıcının tanıma hizmeti KULLANILMAZ, çünkü çocuğun sesini internete gönderebilir.
   Kulak hazır değilse beklenir; hazırlanamazsa soru geçilir. Duyup duymadığımızı asla uydurmayız. */
const Mic = {
  cur: null, last: null, n: 0, // n: her durdurmada artar; mikrofon açılırken durdurulduysa açılır açılmaz kapanır
  get canRecord() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.WebAssembly); },
  /** Ders açılınca çağrılır: kulakları arka planda hazırla. Mobil veride ilk indirme ancak çocuk mikrofona dokununca başlar; daha önce indiyse telefondan açılır */
  warm() { if (this.canRecord && Ears.inebilir()) Ears.load(); },
  session(t) { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (_) {} },
  /** → { ok, heard } | { error: 'none' | 'not-allowed' | 'wait' } | { again:true } (kulak yeni hazırlandı, bir daha dokunulmalı) */
  async hear(text, { onLevel, onStage, hat = null, bas = 0 }) {
    if (!this.canRecord) return { error: 'none' }; const K = text.tr ? Kulak : Ears; // { tr: … }: konuşma kartında Türkçesi söylenecek
    if (K.state !== 'ready') { onStage('prepare'); let off; const ok = await Promise.race([K.load(), new Promise(r => { off = setTimeout(r, 30000); this.cur = { stop: () => r('stop') }; })]); clearTimeout(off); this.cur = null; if (ok === 'stop') return { heard: [], stopped: true }; return ok ? { again: true } : { error: 'wait' }; } // süre dolsa da indirme arkada sürer
    // Çocuk susar susmaz söz arkada sınanır. Tutarsa hemen biter; tutmazsa dinleme sürer, çocuk devam ederse yarım sınama bırakılır.
    let job = null; const test = (pcm, rate) => { const me = job = { dead: false }; me.p = K.check(pcm, rate, text, () => me.dead); return me; }, drop = () => { if (job) job.dead = true; job = null; };
    const long = text.any ? text.any.reduce((a, b) => b.length > a.length ? b : a) + (text.ad ? ' x x' : '') : text.tr || text; // text: cümle ya da { any: doğru cevaplar }
    const c = await this.capture(onLevel, 3200 + long.split(' ').length * 650, () => onStage('listen'), { pause: (pcm, rate, finish) => { const me = test(pcm, rate); me.p.then(r => r.ok && !me.dead && finish()); }, resume: drop, least: long.includes(' ') ? 600 : 300, hat, bas }); this.son = c.son || 0; // cümlede soluk payı: yarım cümle erken kabul edilmesin
    if (c.error || !c.spoke) { drop(); return c.error ? c : { heard: [], stopped: c.stopped, silent: c.silent }; }
    this.last = c; onStage('think'); const early = !!job; let r = await (job || test(c.pcm, c.rate)).p;
    if (early && c.ek && !r.ok) r = await test(c.pcm, c.rate).p; // sınama başladıktan sonra çok kısa bir ses daha geldiyse sözün tamamı yeniden dinlenir
    this.info.tepki = Math.round(performance.now() - c.sustu); return r;
  },
  /** iPhone ve iPad (iPad kendini Mac diye tanıtır) */
  apple: /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1),
  /** Konuşma var mı? Eşik sabit değil, o anki sessizliğe göre: kısık mikrofon da, dokunur dokunmaz başlayan söz de duyulur. fr: [ses şiddeti, süre] kareleri */
  vad(fr) {
    const i0 = fr.findIndex(f => f[0] > 0), F = i0 < 0 ? [] : fr.slice(i0), s = F.map(f => f[0]).sort((a, b) => a - b), floor = s.length ? s[Math.floor(s.length * .25)] : 0, th = Math.max(.0011, Math.min(.03, floor) * 2.6); let spoke = 0, quiet = 0, a = -1, b = -1;
    F.forEach(([r, dt], i) => { if (r > th) { spoke += dt; quiet = 0; b = i0 + i; if (a < 0) a = b; } else quiet += dt; }); return { spoke, quiet, floor, top: s.at(-1) || 0, a, b }; // a, b: ilk ve son sesli kare
  },
  /** Açık hat (konuşma kartları): mikrofon kart gelirken açılır, cevap verilince kapanır. Telefonda açılması yarım saniyeyi bulabiliyor; o arada söylenen sözün başı kayboluyordu
      (100 ms'si kaybolan Türkçe sözün ancak yarısı, 300 ms'si kaybolanın yirmide biri anlaşılıyor). Son on saniyenin kareleri yalnız bellekte durur, söz kartın gelişinden başlayarak alınır.
      iPhone ve iPad'de mikrofon açıkken ses kısıldığı için hat yok: orada her dinlemede açılır. → hat | null (null: olağan yol denenir, hatayı o söyler) */
  hat: null, hatIs: null,
  ac() {
    if (this.apple || !this.canRecord) return Promise.resolve(null); if (this.hat?.canli) return Promise.resolve(this.hat); if (this.hatIs) return this.hatIs; this.kapat();
    const is = this.hatIs = (async () => {
      const no = this.n; let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); } catch (_) { return null; }
      const ctx = Sound.ctx; if (this.n !== no || document.hidden || !ctx) { st.getTracks().forEach(t => t.stop()); return null; } if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), wait(1500)]);
      const src = ctx.createMediaStreamSource(st), sp = ctx.createScriptProcessor(2048, 1, 1), z = ctx.createGain(), iz = st.getAudioTracks()[0], H = { st, kareler: [], kare: null, son: performance.now(), bitti: false, get canli() { return !this.bitti && iz.readyState === 'live' && performance.now() - this.son < 1000; }, kes() { if (this.bitti) return; this.bitti = true; this.kare = null; this.kareler = []; sp.onaudioprocess = null; src.disconnect(); sp.disconnect(); z.disconnect(); st.getTracks().forEach(t => t.stop()); } };
      z.gain.value = 0; sp.onaudioprocess = e => { const d = new Float32Array(e.inputBuffer.getChannelData(0)), t = H.son = performance.now(); H.kareler.push([d, t]); while (t - H.kareler[0][1] > 10000) H.kareler.shift(); H.kare && H.kare(d, t); }; src.connect(sp); sp.connect(z); z.connect(ctx.destination);
      if (this.n !== no) { H.kes(); return null; } return this.hat = H;
    })().finally(() => { if (this.hatIs === is) this.hatIs = null; }); return is;
  },
  kapat() { this.hat && this.hat.kes(); this.hat = null; },
  /** Mikrofonu dinler; çocuk susunca kendiliğinden biter. → { pcm, rate, spoke, stopped, silent } silent: mikrofon açıldı ama hiç sinyal gelmedi */
  async capture(onLevel, ms, onOpen, { pause, resume, least = 850, hat = null, bas = 0 } = {}) {
    if (hat) { onOpen && onOpen(); return this.topla(onLevel, ms, { pause, resume, least, hat, bas, ctx: Sound.ctx, st: hat.st }); }
    const no = this.n, get = c => navigator.mediaDevices.getUserMedia({ audio: c }), stopAll = x => x.getTracks().forEach(t => t.stop()); this.session('play-and-record'); let st;
    // Yankı giderme Android'i arama moduna geçirip bütün sesleri kısar; iPad'de ise kapatılınca mikrofonun ses yükseltmesi de kapanabiliyor, bu yüzden orada açık
    try { st = await get({ echoCancellation: this.apple, noiseSuppression: true, autoGainControl: true, channelCount: 1 }); }
    catch (e) { if (/InvalidState|Overconstrained/.test(e.name)) { this.session('auto'); st = await get(true).catch(() => null); } if (!st) { this.session('playback'); return { error: /NotAllowed|Security/.test(e.name) ? 'not-allowed' : 'none', neden: e.name }; } }
    // İzin penceresi açıkken çocuk dersten çıkmış ya da uygulama arkaya atılmış olabilir
    const late = () => { if (this.n === no) return false; stopAll(st); this.session('playback'); return true; }, wake = c => Promise.race([c.resume().catch(() => {}), wait(1500)]); if (late()) return { stopped: true };
    const ctx = Sound.ctx; if (ctx.state !== 'running') await wake(ctx); if (late()) return { stopped: true }; onOpen && onOpen(); return this.topla(onLevel, ms, { pause, resume, least, ctx, st, get, stopAll });
  },
  topla(onLevel, ms, { pause, resume, least, hat = null, bas = 0, ctx, st, get, stopAll }) {
    return new Promise(ok => {
      let C, own = null, src, sp, z, parts = [], fr = [], n = 0, way = 1, alive = false, done = false, tm, wd, tried = -1, sure = false, sustu = 0, son = 0;
      /** Konuşulan bölüm: baştaki ve sondaki sessizlik atılır, zayıf ilk ve son sesler için pay bırakılır */
      const take = v => { const at = k => parts.slice(0, k).reduce((x, p) => x + p.length, 0), i = v.a < 0 ? 0 : Math.max(0, at(v.a) - Math.round(C.sampleRate * .35)), j = v.a < 0 ? n : Math.min(n, at(v.b + 1) + Math.round(C.sampleRate * .4)), all = new Float32Array(n); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; } return all.slice(i, j); };
      const cut = () => { if (hat) hat.kare = null; if (!sp) return; sp.onaudioprocess = null; src.disconnect(); sp.disconnect(); z.disconnect(); sp = null; };
      const end = (stopped, drop) => { if (done) return; done = true; clearTimeout(tm); clearTimeout(wd); this.cur = null; const state = C.state; cut(); if (!hat) { stopAll(st); own && own.close().catch(() => {}); this.session('playback'); } if (ctx.state !== 'running') ctx.resume().catch(() => {}); 
        const v = this.vad(fr), pcm = take(v); this.info = { way, rate: C.sampleRate, state, top: v.top, floor: v.floor, spoke: Math.round(v.spoke), secs: n / C.sampleRate }; ok({ pcm, rate: C.sampleRate, spoke: !drop && (v.spoke > 160 || sure), stopped, silent: !alive, son, ek: tried >= 0 && v.spoke > tried, sustu: sustu || performance.now() }); };
      const wire = c => { cut(); C = c; parts = []; fr = []; n = 0; if (tried >= 0) { tried = -1; sure = false; resume && resume(); } clearTimeout(tm); tm = setTimeout(() => end(), ms + 1500);
        if (hat) { for (const [d, t] of [...hat.kareler]) if (!done && t - d.length / c.sampleRate * 1000 >= bas) kare(d, t); if (!done) hat.kare = (d, t) => { if (t - d.length / c.sampleRate * 1000 >= bas) kare(d, t); }; return; }
        src = c.createMediaStreamSource(st); sp = c.createScriptProcessor(2048, 1, 1); z = c.createGain(); z.gain.value = 0;
        sp.onaudioprocess = e => kare(new Float32Array(e.inputBuffer.getChannelData(0)), performance.now());
        src.connect(sp); sp.connect(z); z.connect(c.destination); };
      const kare = (d, t) => { let r = 0; son = t; for (const x of d) r += x * x; r = Math.sqrt(r / d.length); if (r > 0) alive = true; parts.push(d); n += d.length; fr.push([r, d.length / C.sampleRate * 1000]); const v = this.vad(fr); onLevel && onLevel(r > v.floor * 1.5 ? Math.min(1, r / Math.max(.02, v.top) * .9) : 0); if (!v.quiet) sustu = performance.now();
          if (tried >= 0 && v.spoke - tried > 90) { tried = -1; sure = false; resume && resume(); } // çocuk konuşmayı sürdürdü
          if (v.spoke > 160 && v.quiet > (sure ? least : 850)) end(); else if (tried < 0 && v.spoke > 80 && v.quiet > 300) { tried = v.spoke; pause && pause(take(v), C.sampleRate, () => { sure = true; if (!done && this.vad(fr).quiet > least) end(); }); } }; // çok kısa ses (“süt”, “bus” gürültüde 80 ms'ye iner) de sınanır; tutmazsa konuşma sayılmaz, dinleme sürer: kapı tıkırtısı çocuğun yanlışı olmaz
      // iPad bazen mikrofonu açık gösterip hiç ses vermiyor: önce ses motorunu uyandır, olmazsa mikrofonu yeni bir motorla baştan aç
      const watch = async () => { if (done || alive || !this.apple) return; way++;
        try { if (way === 2) { await Promise.race([ctx.suspend(), wait(300)]); await Promise.race([ctx.resume(), wait(600)]); if (done || alive) return; wire(ctx); }
          else if (way === 3) { cut(); stopAll(st); const x = await get(true); if (done) return stopAll(x); st = x; own = new (window.AudioContext || window.webkitAudioContext)(); await Promise.race([own.resume(), wait(600)]); if (done) return own.close(); wire(own); } else return; } catch (_) { if (!done && !sp) end(); return; }
        wd = setTimeout(watch, 800); };
      this.cur = { stop: drop => end(true, drop) }; wire(ctx); wd = setTimeout(watch, 800);
    });
  },
  /** Çocuk son söylediğini dinler */
  replay() { const c = this.last; if (!c) return Promise.resolve(); Sound.stop(); const b = Sound.ctx.createBuffer(1, c.pcm.length, c.rate), s = Sound.ctx.createBufferSource(), g = Sound.ctx.createGain(); let m = 0; for (const v of c.pcm) m = Math.max(m, Math.abs(v)); g.gain.value = m ? Math.min(40, .7 / m) : 1; b.copyToChannel(c.pcm, 0); s.buffer = b; s.connect(g); g.connect(Sound.ctx.destination); return new Promise(ok => { s.onended = ok; s.start(); setTimeout(ok, b.duration * 1000 + 300); }); },
  /** drop: dersten çıkıldı ya da uygulama arkaya atıldı; yarım kalan söz sınanmaz, deneme sayılmaz */
  stop(drop) { this.n++; this.cur && this.cur.stop(drop); if (drop) this.kapat(); },
};
