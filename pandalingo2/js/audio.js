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
  const bin = p => packs[p] ||= fetch(`audio/${p}.bin`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete packs[p]; throw e; });
  const ready = () => index ||= fetch('audio/index.json').then(r => r.json()).catch(e => { index = null; throw e; });
  function sfx(name, rate = 1, vol = 1, delay = 0) {
    if (!ctx || !cfg().sfx || !sfxBuf[name]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = sfxBuf[name]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(sfxBus); s.start(ctx.currentTime + delay); if (name === 'lift') uiEnd = ctx.currentTime + .11;
  }
  async function find(key) { const ix = await ready(); for (const p in ix) if (ix[p][key]) return [p, ix[p][key]]; return null; }
  /** Bu sözü hangi karakter kaydetmiş? (veli paneli, karakter seçmeden okutur) */
  async function voiceOf(en) { try { for (const c of [speakerOf(en), ...FRIENDS, 'panda']) if (await find(clipKey(c, 'en', en, 0))) return c; } catch (_) {} return 'panda'; }
  async function buffer(key) { if (cache.has(key)) return cache.get(key); let f = await find(key); if (!f) return null; let b; try { b = await slice(await bin(f[0]), f[1]); } catch (_) { index = null; delete packs[f[0]]; f = await find(key); if (!f) return null; b = await slice(await bin(f[0]), f[1]); } // paket güncellendiyse dizinle birlikte tazele
    cache.set(key, b); if (cache.size > 90) cache.delete(cache.keys().next().value); return b; }
  function stop() { if (voice) { const v = voice; voice = null; try { v.src && v.src.stop(); } catch (_) {} if (v.tts) speechSynthesis.cancel(); v.end(); } }
  /** Karakter konuşur. rig verilirse dudakları oynar. onWord(oran) ile balondaki sözcükler sırayla yanar. */
  async function say(who, lang, text, { slow = 0, rig = null, onTick = null, loud = 1 } = {}) {
    stop(); if (!ctx) return; let done; const v = { end: () => { cancelAnimationFrame(v.raf); if (rig) { rig.level = 0; if (rig.state === 'talk') rig.play('idle'); } onTick && onTick(1); done && done(); } }; const fin = new Promise(r => done = r); voice = v;
    let buf = null; try { buf = await buffer(clipKey(who, lang, text, slow)) || (slow && await buffer(clipKey(who, lang, text, 0))) || (who !== 'panda' && await buffer(clipKey('panda', lang, text, 0))); } catch (_) {}
    if (voice !== v) return;
    if (!buf) { // kayıt yoksa cihazın sesi
      if (!('speechSynthesis' in window)) { voice = null; v.end(); return fin; }
      const u = new SpeechSynthesisUtterance(text); u.lang = lang === 'tr' ? 'tr-TR' : 'en-US'; u.rate = slow ? .6 : .9; u.onend = u.onerror = () => { if (voice === v) { voice = null; v.end(); } }; v.tts = 1; rig && rig.play('talk'); const f = () => { if (rig) rig.level = .35 + .3 * Math.sin(performance.now() / 70); v.raf = requestAnimationFrame(f); }; f(); speechSynthesis.speak(u); setTimeout(() => { if (voice === v) stop(); }, 1500 + text.length * 160); return fin;
    }
    const s = v.src = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = loud; s.connect(g); g.connect(voiceBus); const t0 = Math.max(ctx.currentTime, uiEnd), dur = buf.duration;
    if (rig && !['cheer', 'happy', 'clap', 'dance', 'wave', 'thumbs'].includes(rig.state)) rig.play('talk');
    const tick = () => { analyser.getFloatTimeDomainData(meter); let e = 0; for (const x of meter) e += x * x; e = Math.sqrt(e / meter.length); if (rig) rig.level = Math.min(1, Math.max(0, (e - .012) * 5.2)); onTick && onTick(Math.max(0, Math.min(1, (ctx.currentTime - t0) / dur))); v.raf = requestAnimationFrame(tick); };
    s.onended = () => { if (voice === v) { voice = null; v.end(); } }; s.start(t0); tick(); setTimeout(() => { if (voice === v) { voice = null; v.end(); } }, dur * 1000 + 1010); return fin;
  }
  const preload = pack => { if (!ctx) return; ready().catch(() => {}); bin(pack).catch(() => {}); };
  return { boot, sfx, say, stop, preload, voiceOf, get ctx() { return ctx; }, get talking() { return !!voice; } };
})();
const sfx = Sound.sfx;

/* Titreşim: Android'de gerçek desenler; iPhone'da desteklenen sürümlerde anahtar hilesiyle tek dokunuş */
const Haptic = (() => {
  const P = { tap: 22, drop: 13, ok: [16, 55, 26], bad: [34, 60, 34], match: [12, 30, 14], combo: [14, 36, 18, 36, 24, 36, 44], win: [30, 60, 30, 60, 30, 90, 90], tick: 5, chest: [10, 60, 14, 60, 18, 60, 22, 90, 80], big: 38 };
  let label; const ios = () => { if (!label) { label = document.createElement('label'); label.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none'; label.innerHTML = '<input type="checkbox" switch tabindex="-1">'; label.ariaHidden = 'true'; document.body.append(label); } label.click(); };
  return n => { if (!Store.d.set.haptic) return; const p = P[n] || 9; try { if (navigator.vibrate) navigator.vibrate(p); else if (/iP(hone|ad)/.test(navigator.userAgent) && n !== 'tick') ios(); } catch (_) {} };
})();

/* Panda'nın kulağı: konuşma tanıma telefonun içinde çalışır (Vosk, Apache-2.0). Ses hiçbir yere gönderilmez.
   Yalnızca beklenen cümle + uzak çeldiriciler dinlenir; ince çocuk sesi için kayıt birkaç perdede yeniden denenir. */
const Ears = {
  model: null, state: 'off', job: null, FILE: 'ears/model.tar.gz?2', // sözcükler değişince sondaki sayıyı artır
  /** Telefonda kalan ESKİ PandaLingo 2 modelini kaldırır (yoksa ikisi birden yer kaplar); başka oyunların dosyasına dokunmaz */
  tidy(url) {
    return new Promise(ok => { const tm = setTimeout(ok, 4000), end = () => { clearTimeout(tm); ok(); }, key = u => '/vosk/' + u.replace(/[\W]/g, '_'), now = key(url), base = key(url.split('?')[0]), mine = k => typeof k === 'string' && (k === base || k.startsWith(base + '/') || k.startsWith(base + '__')) && k !== now && !k.startsWith(now + '/');
      try { const q = indexedDB.open('/vosk'); q.onupgradeneeded = () => q.transaction.abort(); q.onerror = q.onblocked = end;
        q.onsuccess = () => { const db = q.result; try { const t = db.transaction('FILE_DATA', 'readwrite'), st = t.objectStore('FILE_DATA'), a = st.getAllKeys(); a.onsuccess = () => a.result.filter(mine).forEach(k => st.delete(k)); t.oncomplete = t.onerror = t.onabort = () => { db.close(); end(); }; } catch (_) { db.close(); end(); } }; } catch (_) { end(); } });
  },
  load() {
    if (this.job) return this.job; this.state = 'loading';
    return this.job = (async () => {
      if (!window.Vosk) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'ears/vosk.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
      const url = new URL(this.FILE, document.baseURI).href; await this.tidy(url); this.model = await Promise.race([Vosk.createModel(url, -1), new Promise((_, no) => setTimeout(no, 120000))]); this.state = 'ready'; return true;
    })().catch(() => { this.state = 'fail'; this.job = null; return false; });
  },
  plain: t => t.toLowerCase().replace(/’/g, "'").replace(/[^\s]*[çğıöşü][^\s]*/g, ' ').replace(/-/g, ' ').replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim(),
  ALIAS: { ayran: ['i run', 'iron', 'iran'] },
  RIVAL: { hot: 'cold', cold: 'hot' }, // karışırsa anlam tersine döner: rakibi hep dinlenir
  grammar(text) {
    const p = this.plain(text), one = p.split(' '), far = []; for (const w of shuffle(Object.keys(WORDS))) { const x = this.plain(w); if (x && !x.includes(' ') && !this.ALIAS[x] && !one.some(o => editDistance(o, x) < 3 || soundKey(o) === soundKey(x)) && !far.includes(x)) far.push(x); if (far.length >= (one.length > 1 ? 14 : 24)) break; }
    return [...(this.ALIAS[p] || [p]), ...(one.length > 1 ? new Set(one) : []), ...one.map(w => this.RIVAL[w]).filter(w => w && !far.includes(w)), ...far, '[unk]'];
  },
  run(pcm, grammar) { // tek geçiş
    return new Promise(ok => { const r = new this.model.KaldiRecognizer(16000, JSON.stringify(grammar)), out = []; let n = 0; const end = () => { clearTimeout(tm); r.remove(); ok(out.join(' ').replace(/\[unk\]/g, ' ').replace(/\s+/g, ' ').trim()); }, tm = setTimeout(end, 7000), got = m => { if (m.result && m.result.text) out.push(m.result.text); if (++n === 2) end(); };
      r.on('result', got); r.on('partialresult', got); r.acceptWaveformFloat(pcm, 16000); r.retrieveFinalResult(); });
  },
  async check(pcm, rate, text) {
    const len = Math.ceil(pcm.length * 16000 / rate), oc = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, len, 16000), b = oc.createBuffer(1, pcm.length, rate); b.copyToChannel(pcm, 0); const s = oc.createBufferSource(); s.buffer = b; s.connect(oc.destination); s.start(); const base = (await oc.startRendering()).getChannelData(0);
    let mx = 0; for (const v of base) mx = Math.max(mx, Math.abs(v)); const g = mx ? Math.min(12, .6 / mx) : 1, G = this.grammar(text), al = this.ALIAS[this.plain(text)], heard = [];
    for (const r of [1, .86, .75, .66]) { const n = Math.floor(base.length / r), x = new Float32Array(n + 9600); for (let i = 0; i < n; i++) { const p = i * r, k = p | 0; x[i + 3200] = g * (base[k] + ((base[k + 1] || 0) - base[k]) * (p - k)); }
      let h = await this.run(x, G); if (al && al.includes(h)) h = this.plain(text); if (h && !heard.includes(h)) heard.push(h); if (isMatch(heard, text.replace(/\S*[çğıöşüÇĞİÖŞÜ]\S*/g, '').trim() || text)) return { heard: [text, ...heard], ok: true }; }
    return { heard };
  },
};

/* Mikrofon: önce Panda'nın kulağı; o hazır değilse tarayıcının tanıma hizmeti. Duyup duymadığımızı asla uydurmayız. */
const Mic = {
  SR: window.SpeechRecognition || window.webkitSpeechRecognition, srBad: false, cur: null, last: null, why: '',
  get canRecord() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.WebAssembly); },
  /** Ders açılınca çağrılır: kulakları arka planda hazırla (mobil veride yalnızca başka yol yoksa) */
  warm() { const c = navigator.connection; if (this.canRecord && (this.srBad || !this.SR || !(c && (c.saveData || c.type === 'cellular')))) Ears.load(); },
  session(t) { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (_) {} },
  /** → { ok, heard } | { error } | { again:true } (yol değişti, bir daha dokunulmalı) */
  async hear(text, { onLevel, onPartial, onStage }) {
    if (Ears.state !== 'ready' && this.SR && !this.srBad) {
      const r = await this.listen(text, onPartial); if (!r.error && !r.heard.length && !r.stopped && this.canRecord) { this.srBad = true; this.why = 'sessiz'; Ears.load(); } if (!r.error || r.error === 'no-speech' || r.error === 'aborted' || r.error === 'not-allowed') return r;
      this.srBad = true; this.why = r.error; if (!this.canRecord) return { error: 'none' };
    }
    if (!this.canRecord) return { error: 'none' };
    if (Ears.state !== 'ready') { onStage('prepare'); let off; const ok = await Promise.race([Ears.load(), new Promise(r => { off = setTimeout(r, 45000); this.cur = { stop: () => r('stop') }; })]); clearTimeout(off); this.cur = null; if (ok === 'stop') return { heard: [], stopped: true }; return ok ? { again: true } : { error: 'none' }; }
    const c = await this.capture(onLevel, 3200 + text.split(' ').length * 650, () => onStage('listen')); if (c.error) return c; if (!c.spoke) return { heard: [], stopped: c.stopped }; this.last = c; onStage('think'); return Ears.check(c.pcm, c.rate, text);
  },
  listen(text, onPartial) {
    return new Promise(ok => {
      this.session('play-and-record'); const r = new this.SR(); let all = [], done = false, tm; const fin = x => { if (done) return; done = true; clearTimeout(tm); this.cur = null; r.onresult = r.onerror = r.onend = null; try { r.abort(); } catch (_) {} this.session('playback'); if (Sound.ctx && Sound.ctx.state !== 'running') Sound.ctx.resume(); ok(x); };
      r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false; this.cur = { stop: () => fin({ heard: all, stopped: true }) };
      r.onresult = e => { for (const res of e.results) for (const a of res) if (a.transcript.trim() && !all.includes(a.transcript)) all.push(a.transcript); onPartial && onPartial(all); if (isMatch(all, text)) return fin({ heard: all, ok: true }); if (e.results[e.results.length - 1].isFinal) fin({ heard: all }); };
      r.onerror = e => fin({ heard: all, error: e.error === 'service-not-allowed' ? 'service' : e.error }); r.onend = () => setTimeout(() => fin({ heard: all }), 120); tm = setTimeout(() => fin({ heard: all }), 9000);
      try { r.start(); } catch (e) { fin({ heard: [], error: 'start' }); }
    });
  },
  /** Mikrofonu dinler; çocuk susunca kendiliğinden biter */
  async capture(onLevel, ms, onOpen) {
    this.session('play-and-record'); let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, // yankı giderme Android'i arama moduna geçirip bütün sesleri kısar
      autoGainControl: true, channelCount: 1 } }); } catch (e) { this.session('playback'); return { error: /NotAllowed|Security/.test(e.name) ? 'not-allowed' : 'none' }; }
    const ctx = Sound.ctx; if (ctx.state !== 'running') await ctx.resume().catch(() => {}); onOpen && onOpen();
    return new Promise(ok => {
      const src = ctx.createMediaStreamSource(st), sp = ctx.createScriptProcessor(2048, 1, 1), z = ctx.createGain(); z.gain.value = 0; const parts = []; let n = 0, spoke = 0, quiet = 0, floor = .012, done = false; const rate = ctx.sampleRate;
      const end = stopped => { if (done) return; done = true; clearTimeout(tm); this.cur = null; sp.onaudioprocess = null; src.disconnect(); sp.disconnect(); z.disconnect(); st.getTracks().forEach(t => t.stop()); this.session('playback'); const pcm = new Float32Array(n); let o = 0; for (const p of parts) { pcm.set(p, o); o += p.length; } ok({ pcm, rate, spoke: spoke > 160, stopped }); };
      sp.onaudioprocess = e => { const d = new Float32Array(e.inputBuffer.getChannelData(0)); parts.push(d); n += d.length; let r = 0; for (const x of d) r += x * x; r = Math.sqrt(r / d.length); const dt = d.length / rate * 1000; onLevel && onLevel(Math.min(1, r * 8)); if (n / rate < .25) { floor = Math.min(.03, Math.max(.004, r)); return; }
        if (r > Math.max(.011, floor * 2.4)) { spoke += dt; quiet = 0; } else { quiet += dt; floor = floor * .96 + r * .04; } if (spoke > 160 && quiet > 850) end(); };
      src.connect(sp); sp.connect(z); z.connect(ctx.destination); this.cur = { stop: () => end(true) }; const tm = setTimeout(end, ms + 1500);
    });
  },
  /** Çocuk son söylediğini dinler */
  replay() { const c = this.last; if (!c) return Promise.resolve(); Sound.stop(); const b = Sound.ctx.createBuffer(1, c.pcm.length, c.rate), s = Sound.ctx.createBufferSource(), g = Sound.ctx.createGain(); let m = 0; for (const v of c.pcm) m = Math.max(m, Math.abs(v)); g.gain.value = m ? Math.min(8, .7 / m) : 1; b.copyToChannel(c.pcm, 0); s.buffer = b; s.connect(g); g.connect(Sound.ctx.destination); return new Promise(ok => { s.onended = ok; s.start(); setTimeout(ok, b.duration * 1000 + 300); }); },
  stop() { this.cur && this.cur.stop(); },
};
