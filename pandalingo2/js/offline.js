/* İnternetsiz kullanım: resimler ve ses paketleri arka planda sırayla iner, oyun güncellense de cihazda kalır.
   Liste audio/index.json içindeki "#" bölümündedir (tools/pack-hash.js yazar). Yalnızca değişen dosya yeniden iner. */
const Offline = {
  CACHE: 'pandalingo2-media-v3', // sw.js içindeki MEDIA ile aynı
  can: !!(window.caches && 'serviceWorker' in navigator && window.isSecureContext),
  want: new Set(), on: false, err: '',
  now() { return Math.max(0, UNITS.indexOf((currentNode() || {}).u)); },
  /** Bütün dosyalar, iniş sırasıyla: resimler, ortak sesler, şu anki tema, sonraki temalar, en son geride kalanlar */
  async list() {
    const i = this.now(), U = [...UNITS.slice(i), ...UNITS.slice(0, i)].map(u => u.id), ix = (await Sound.index())['#'] || {};
    return Object.entries(ix).map(([f, [v, n]]) => { const unit = (/audio\/(u\d)\./.exec(f) || [])[1] || ''; return { f, n, unit, at: /^art/.test(f) ? 0 : 2 + U.indexOf(unit), url: new URL(`${f}?${v}`, document.baseURI).href }; }).sort((a, b) => a.at - b.at);
  },
  /** Cihazda olmayanlar. units: yalnızca bu temalar (ortak dosyalar her zaman) · one: ilk eksikte dur */
  async missing(units, one) { if (!this.can) return []; const c = await caches.open(this.CACHE), out = []; for (const x of await this.list()) if ((!units || !x.unit || units.includes(x.unit)) && !await c.match(x.url)) { out.push(x); if (one) break; } return out; },
  /** Arka planda sırayla indirir. Süren indirme varsa istek ona eklenir */
  async get(units) {
    units.forEach(u => this.want.add(u)); if (this.on || !this.can) return; this.on = true; this.err = ''; this.tell();
    try {
      const c = await caches.open(this.CACHE);
      for (let x; [x] = await this.missing([...this.want], true), x;) {
        const r = await fetch(x.url, { headers: { 'x-indir': '1' } }), b = r.ok && await r.arrayBuffer(); if (!b || b.byteLength !== x.n) throw new Error('eksik');
        await c.put(x.url, new Response(b, { headers: { 'content-type': r.headers.get('content-type') || 'application/octet-stream' } })); for (const k of await c.keys(x.url, { ignoreSearch: true })) if (k.url !== x.url) await c.delete(k); this.tell(); // eski sürümü silinir
      }
    } catch (e) { this.err = /quota/i.test(e.name) ? 'yer' : 'ag'; }
    this.on = false; this.tell();
  },
  tell() { dispatchEvent(new Event('indi')); },
  /** Kendiliğinden: resimler, geçtiği temalar ve bir sonraki. Kablosuz ağda olduğu kesinse hepsi; mobil veride sonraki tema beklenir */
  auto() {
    if (!navigator.onLine) return; const n = navigator.connection || {}, ids = UNITS.map(u => u.id), i = this.now();
    this.get(['wifi', 'ethernet'].includes(n.type) && !n.saveData ? ids : ids.slice(0, i + (n.saveData || n.type === 'cellular' ? 1 : 2))).catch(() => {});
  },
  /** İnternet yokken: bu temanın sesi cihaza inmemiş mi? */
  async lacks(u) { try { return !this.can || (await this.missing([u])).some(x => x.unit); } catch (_) { return true; } },
  /** Tarayıcı yer açmak için ilerlemeyi silmesin. Firefox bunu çocuğa sorduğu için orada istenmez */
  hold() { if (!/firefox/i.test(navigator.userAgent)) try { navigator.storage?.persist?.().catch(() => {}); } catch (_) {} },
};
addEventListener('online', () => Offline.auto()); addEventListener('load', () => setTimeout(() => Offline.auto(), 5000));
