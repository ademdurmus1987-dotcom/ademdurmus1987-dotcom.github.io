/* Ailene göster: Panda resmi gösterir, çocuk İngilizcesini bir büyüğüne söyler. Şık yoktur, ipucu yoktur; doğru mu, büyüğü karar verir.
   Veli çocuğunun İngilizce söylediğini kendi kulağıyla duyar. Yıldız vermez; söylenemeyen kelime tekrar sırasında öne geçer. */
class Show {
  /** En çok beş söz: ikisi en uzun süredir sorulmayanlardan, ikisi yenilerden, biri de karşılıklı konuşma */
  static pick() {
    const K = Object.keys(D.w).filter(w => WORDS[w] && D.w[w].ok > 0 && Report.level(D.w[w]) !== 'hard').sort((a, b) => D.w[a].t - D.w[b].t), last = new Set(D.shows.at(-1)?.w || []);
    const T = shuffle(HOME.filter(x => D.done[x[0]] && x[2].length > 1 && /\?$/.test(x[2][0]))).slice(0, 1).map(x => ({ ask: x[2][0], en: x[2][1] })), n = 5 - T.length, take = (a, k, out) => { for (const w of shuffle(a).sort((x, y) => last.has(x) - last.has(y))) if (out.length < k && !out.includes(w)) out.push(w); return out; };
    const W = take(K, n, take(K.slice(-8), n - 1, take(K.slice(0, Math.max(5, Math.ceil(K.length / 3))), 2, []))); return [...shuffle(W).map(w => ({ w, en: w })), ...T];
  }
  static ready() { return Object.keys(D.w).filter(w => WORDS[w] && D.w[w].ok > 0 && Report.level(D.w[w]) !== 'hard').length >= 4; }
  /** veli: veli panelinden açıldı; büyüğün yanında olduğu kesin, söyledikleri "söylüyor" sayılır */
  constructor(onEnd, veli = false) {
    Object.assign(this, { onEnd, veli, S: Show.pick(), i: -1, ok: 0, t0: Store.clock() }); this.S.forEach(s => s.w && Sound.preload(WORDS[s.w].unit));
    this.el = h(`<section class="lesson game show"><header><button class="ghost" data-x aria-label="Çık">${ICON.x}</button><div class="barwrap"><div class="bar"><i><u></u></i></div></div></header><main></main><footer></footer></section>`); $('#app').append(this.el); document.body.classList.add('in-lesson'); this.m = $('main', this.el); this.f = $('footer', this.el); $('[data-x]', this.el).onclick = () => this.close();
    this.el.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: calm.matches ? 0 : 380, easing: out });
    this.scene(`<div class="rig-xl"></div><h1>Bir büyüğünü çağır!</h1><p>Ben resmi göstereyim, sen İngilizcesini ona söyle. Doğruysa seni alkışlasın.</p>`, 'end'); this.r.play('wave', 3); this.btn(['BAŞLA', 'go', () => this.step()]);
  }
  scene(html, cls) { this.r?.destroy(); const e = h(`<div class="${cls}">${html}</div>`); this.m.replaceChildren(e); const q = $('.rig-xl,.who', e); this.r = q ? new Rig(q, q.dataset.c || 'panda', q.dataset.c && q.dataset.c !== 'panda' ? {} : D.wear) : null; if (!calm.matches) e.animate([{ opacity: 0, transform: 'translateX(40px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: out }); return e; }
  btn(...B) { this.f.replaceChildren(...B.map(([t, c, f]) => { const b = h(`<button class="btn ${c}">${t}</button>`); b.onclick = () => { if (this.dead || b.disabled) return; $$('.btn', this.f).forEach(x => x.disabled = true); f(); }; return b; })); this.f.classList.toggle('iki', B.length > 1); }
  async step() {
    if (++this.i >= this.S.length) return this.end(); const s = this.S[this.i], w = WORDS[s.w], who = s.ask ? await Sound.voiceOf(s.ask) : 'panda'; if (this.dead) return; $('.bar i', this.el).style.width = Math.max(4, this.i / this.S.length * 100) + '%';
    const e = this.scene(w ? `<h2>Bunun İngilizcesi ne?</h2><div class="gpic">${art(w.img)}</div><p class="gtr">${esc(w.tr)}</p><p class="gen" lang="en" hidden>${esc(s.en)}</p>` : `<h2>Sen ne dersin? İngilizce cevap ver.</h2><div class="scene big"><div class="who" data-c="${who}"></div><div class="bubble"><button class="spk" aria-label="Dinle">${ICON.say}</button><span class="txt" lang="en">${esc(s.ask)}</span><small>${esc(lineTr(s.ask))}</small></div></div><p class="gen" lang="en" hidden><small>Örnek cevap</small>${esc(s.en)}<small>${esc(lineTr(s.en))}</small></p>`, 'gos');
    if (s.ask) { const say = () => Sound.say(who, 'en', s.ask, { rig: this.r }); $('.spk', e).onclick = say; wait(350).then(() => !this.dead && this.S[this.i] === s && say()); }
    this.btn(['SÖYLEDİM', 'go', async () => {
      const g = $('.gen', e); g.hidden = false; sfx('pop'); if (!calm.matches) g.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: spring });
      const v = await Sound.voiceOf(s.en); if (this.r?.kind !== v) g.append(h('<i class="yan"></i>')); const rig = this.r?.kind === v ? this.r : mini($('.yan', g), v); await Promise.race([Sound.say(v, 'en', s.en, { rig }), wait(2600)]); if (this.dead) return; this.btn(['BİLEMEDİ', 'ak', () => this.mark(s, false)], [`${ICON.star} BİLDİ`, 'sun', () => this.mark(s, true)]);
    }]);
  }
  async mark(s, ok) {
    if (ok) { this.ok++; sfx('match', 1 + this.i * .08); sfx('star', 1, .8, .1); Haptic('match'); FX.burst(...center($('.gen', this.m)), 26, { k: ['star', 'conf'] }); if (s.w) Store.skill(s.w, 'say', true); if (this.veli) Store.said(s.en); await wait(620); }
    else { sfx('pop', .8); if (s.w) Store.word(s.w, false, 'say'); } // yakında yeniden sorulur
    Store.save(); if (!this.dead) this.step();
  }
  end() {
    const n = this.S.length, k = this.ok, paid = D.shows.some(x => x.d === Store.day()), gain = paid ? 0 : 10; D.shows = [...D.shows, { d: Store.day(), n, ok: k, w: this.S.map(s => s.w).filter(Boolean), ...(this.veli ? { v: 1 } : {}) }].slice(-60); D.bamboo += gain; Store.spend(this.t0); Store.save(); this.done = true; $('.bar i', this.el).style.width = '100%';
    this.scene(`<div class="rig-xl"></div><h1>${k === n ? `Hepsini söyledin!` : k ? `${k} alkış aldın!` : 'Güzel denemeydi!'}</h1><p>${k === n ? `${n} sözün ${n} tanesini de İngilizce söyledin.` : `${n} sözden ${k} tanesini İngilizce söyledin. Kalanları yakında birlikte tekrar ederiz.`}</p>${gain ? `<b class="gain">${ICON.bamboo}+${gain}</b>` : ''}`, 'end');
    this.r.play(k ? 'clap' : 'wave', 4); if (k) { sfx('fanfare'); Haptic('win'); FX.rain(); } else sfx('star'); this.btn(['BİTİR', 'go', () => this.close()]);
  }
  close() { if (this.dead) return; this.dead = true; Sound.stop(); document.body.classList.remove('in-lesson'); this.onEnd && this.onEnd(this.done ? { ok: this.ok } : null); const e = this.el; e.animate([{ transform: 'none' }, { transform: 'translateY(100%)' }], { duration: calm.matches ? 0 : 300, easing: 'ease-in' }).onfinish = () => { this.r?.destroy(); e.remove(); }; }
}
