/* Ses, titreşim ve konuşma motoru */
const Sound = (() => {
  let ctx, sfxBus, voiceBus, analyser, packs = {}, index, sfxIx, sfxBuf = {}, voice = null, meter; const cache = new Map();
  const cfg = () => Store.d.set;
  function boot() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
    ctx = new AC({ latencyHint: 'interactive' }); const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4; comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = .75; sfxBus.connect(comp);
    voiceBus = ctx.createGain(); voiceBus.gain.value = 1.15; analyser = ctx.createAnalyser(); analyser.fftSize = 512; voiceBus.connect(analyser); analyser.connect(comp); meter = new Float32Array(512);
    ctx.resume(); loadSfx();
  }
  const slice = async (buf, [o, n]) => { const part = buf.slice(o, o + n); return new Promise((ok, no) => { const p = ctx.decodeAudioData(part, ok, no); if (p && p.catch) p.catch(no); }); };
  async function loadSfx() { try { const [b, ix] = await Promise.all([bin('sfx'), fetch('audio/sfx.json').then(r => r.json())]); sfxIx = ix; await Promise.all(Object.keys(ix).map(async k => { sfxBuf[k] = await slice(b, ix[k]); })); } catch (_) {} }
  const bin = p => packs[p] ||= fetch(`audio/${p}.bin`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { delete packs[p]; throw e; });
  const ready = () => index ||= fetch('audio/index.json').then(r => r.json()).catch(e => { index = null; throw e; });
  function sfx(name, rate = 1, vol = 1, delay = 0) {
    if (!ctx || !cfg().sfx || !sfxBuf[name]) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = sfxBuf[name]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(sfxBus); s.start(ctx.currentTime + delay);
  }
  async function find(key) { const ix = await ready(); for (const p in ix) if (ix[p][key]) return [p, ix[p][key]]; return null; }
  async function buffer(key) { if (cache.has(key)) return cache.get(key); const f = await find(key); if (!f) return null; const b = await slice(await bin(f[0]), f[1]); cache.set(key, b); if (cache.size > 90) cache.delete(cache.keys().next().value); return b; }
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
    const s = v.src = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; g.gain.value = loud; s.connect(g); g.connect(voiceBus); const t0 = ctx.currentTime, dur = buf.duration;
    if (rig && !['cheer', 'happy', 'clap', 'dance', 'wave', 'thumbs'].includes(rig.state)) rig.play('talk');
    const tick = () => { analyser.getFloatTimeDomainData(meter); let e = 0; for (const x of meter) e += x * x; e = Math.sqrt(e / meter.length); if (rig) rig.level = Math.min(1, Math.max(0, (e - .012) * 5.2)); onTick && onTick(Math.min(1, (ctx.currentTime - t0) / dur)); v.raf = requestAnimationFrame(tick); };
    s.onended = () => { if (voice === v) { voice = null; v.end(); } }; s.start(); tick(); setTimeout(() => { if (voice === v) { voice = null; v.end(); } }, dur * 1000 + 900); return fin;
  }
  const preload = pack => { if (!ctx) return; ready().catch(() => {}); bin(pack).catch(() => {}); };
  return { boot, sfx, say, stop, preload, get ctx() { return ctx; }, get talking() { return !!voice; } };
})();
const sfx = Sound.sfx;

/* Titreşim: Android'de gerçek desenler; iPhone'da desteklenen sürümlerde anahtar hilesiyle tek dokunuş */
const Haptic = (() => {
  const P = { tap: 9, press: 14, lift: 8, drop: 13, ok: [16, 55, 26], bad: [34, 60, 34], match: [12, 30, 14], combo: [14, 36, 18, 36, 24, 36, 44], win: [30, 60, 30, 60, 30, 90, 90], tick: 5, chest: [10, 60, 14, 60, 18, 60, 22, 90, 80], big: 38 };
  let label; const ios = () => { if (!label) { label = document.createElement('label'); label.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none'; label.innerHTML = '<input type="checkbox" switch tabindex="-1">'; label.ariaHidden = 'true'; document.body.append(label); } label.click(); };
  return n => { if (!Store.d.set.haptic) return; const p = P[n] || 9; try { if (navigator.vibrate) navigator.vibrate(p); else if (/iP(hone|ad)/.test(navigator.userAgent) && n !== 'tick') ios(); } catch (_) {} };
})();

/* Mikrofon: tarayıcı konuşma tanıma varsa dinler ve kontrol eder; yoksa kaydeder, çocuk kendi sesini duyar. */
const Mic = {
  SR: window.SpeechRecognition || window.webkitSpeechRecognition, cur: null,
  get canRecord() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); },
  /** → { heard:[…], final:true } | { error } */
  listen(text, onPartial) {
    return new Promise(ok => {
      const r = new this.SR(); let all = [], done = false, tm; const fin = x => { if (done) return; done = true; clearTimeout(tm); this.cur = null; try { r.abort(); } catch (_) {} ok(x); };
      r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false; this.cur = { stop: () => fin({ heard: all, stopped: true }) };
      r.onresult = e => { for (const res of e.results) for (const a of res) if (a.transcript.trim() && !all.includes(a.transcript)) all.push(a.transcript); onPartial && onPartial(all); if (isMatch(all, text)) return fin({ heard: all, ok: true }); if (e.results[e.results.length - 1].isFinal) fin({ heard: all }); };
      r.onerror = e => fin({ heard: all, error: e.error }); r.onend = () => setTimeout(() => fin({ heard: all }), 120); tm = setTimeout(() => fin({ heard: all }), 8000);
      try { r.start(); } catch (e) { fin({ heard: [], error: 'start' }); }
    });
  },
  async record(onLevel, ms = 5000) {
    let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (_) { return { error: 'not-allowed' }; }
    return new Promise(ok => {
      const rec = new MediaRecorder(st), parts = [], an = Sound.ctx.createAnalyser(), src = Sound.ctx.createMediaStreamSource(st), d = new Float32Array(512); an.fftSize = 512; src.connect(an); let spoke = 0, quiet = 0, raf, lastT = performance.now();
      const end = () => { if (rec.state !== 'inactive') rec.stop(); };
      const f = t => { const dt = t - lastT; lastT = t; an.getFloatTimeDomainData(d); let e = 0; for (const x of d) e += x * x; e = Math.sqrt(e / 512); onLevel && onLevel(Math.min(1, e * 9)); if (e > .02) { spoke += dt; quiet = 0; } else quiet += dt; if (spoke > 250 && quiet > 1100) return end(); raf = requestAnimationFrame(f); };
      rec.ondataavailable = e => parts.push(e.data); rec.onstop = () => { cancelAnimationFrame(raf); clearTimeout(tm); src.disconnect(); st.getTracks().forEach(x => x.stop()); this.cur = null; ok({ spoke: spoke > 200, blob: new Blob(parts, { type: rec.mimeType }) }); };
      this.cur = { stop: end }; rec.start(); raf = requestAnimationFrame(f); const tm = setTimeout(end, ms);
    });
  },
  stop() { this.cur && this.cur.stop(); },
};
