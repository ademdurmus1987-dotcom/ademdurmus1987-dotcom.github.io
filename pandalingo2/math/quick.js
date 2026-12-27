/* Ortak soru türleri. Her ekranda tek iş vardır:
     pick   dört şıktan birini seç          type   tuş takımıyla yaz (işlem, tablo ya da tek kutu)
     build  kartlarla işlem kur (doğru olan her işlem geçer)
     line   sayı doğrusunda yeri göster     trail  sayıları sırayla topla
   Resimler sayıları gerçekten taşır: çocuk isterse tek tek sayabilir. */
window.MathQuick = (() => {
  'use strict';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)), rep = (n, f) => seq(n, f).join('');
  const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  /** Aynı ders, aynı tur, aynı soru her zaman aynı sayıları verir; tur değişince sayılar değişir. */
  function dice(key, seed) {
    let t = hash(key + '|' + seed); const h = hash(key) % 997;
    const f = () => { t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
    const int = (a, b) => a + Math.floor(f() * (b - a + 1)), mix = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    return { int, mix, pick: l => l[int(0, l.length - 1)], turn: l => l[(seed + h) % l.length], slot: n => (seed + h) % n }; // turn: art arda turlarda sırayla değişir
  }

  /* ---------- resimler ---------- */
  const INK = '#352D55', HUE = ['#6A5AF0', '#F2677A', '#22B488', '#F39A1E', '#2E93E8', '#B45BD8'];
  const svg = (w, h, t, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${t}</svg>`;
  const at = (x, y, t, k = 1) => `<g transform="translate(${+x.toFixed(1)} ${+y.toFixed(1)}) scale(${k})">${t}</g>`;
  const rect = (x, y, w, h, c, r = 4, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${more}/>`;
  const txt = (x, y, s, n = 20, c = INK, a = 'middle') => `<text x="${x}" y="${y}" font-family="Fredoka,Nunito,sans-serif" font-size="${n}" font-weight="600" fill="${c}" text-anchor="${a}">${esc(s)}</text>`;
  const tile = (x, y, w, h, t, n = 24, on = 0) => rect(x, y + 3, w, h, ['#C9C3E4', '#D59830', '#169A71'][on], 9) + rect(x, y, w, h, ['#fff', '#FFE08A', '#BDF3DD'][on], 9, `stroke="${['#DCD7EF', '#F0BE4B', '#35C795'][on]}" stroke-width="1.5"`) + txt(x + w / 2, y + h / 2 + n * .35, t, n);
  const thing = {
    çiçek: rep(5, i => `<circle cx="${12 + 6 * Math.sin(i * 1.2566)}" cy="${12 - 6 * Math.cos(i * 1.2566)}" r="4.6" fill="#FF8FB0" stroke="#D44E78" stroke-width="1"/>`) + '<circle cx="12" cy="12" r="4" fill="#FFD64A" stroke="#D99418"/>',
    çilek: '<path d="M4 9Q5 4 12 5Q19 4 20 9Q20 16 12 22Q4 16 4 9Z" fill="#F4485E" stroke="#A81E3C" stroke-width="1.2"/><path d="M12 6L6 3L10 2L12 0L14 2L18 3Z" fill="#35A853"/><g fill="#FFE9A8"><circle cx="9" cy="11" r="1"/><circle cx="15" cy="11" r="1"/><circle cx="12" cy="15" r="1"/></g>',
    elma: '<path d="M12 7C1 2 0 14 6 20Q9 23 12 21Q15 23 18 20C24 14 23 2 12 7Z" fill="#F0525F" stroke="#A92E40" stroke-width="1.2"/><path d="M12 7Q12 3 14 1" stroke="#84502B" stroke-width="2" fill="none"/><path d="M14 4Q18 0 21 3Q18 7 14 4" fill="#4DB757"/><ellipse cx="7.5" cy="11" rx="1.8" ry="2.6" fill="#FFC9C5"/>',
    armut: '<path d="M12 4C8 4 9 9 6 12C2 17 5 23 12 23S22 17 18 12C15 9 16 4 12 4Z" fill="#B5D946" stroke="#6C8E27" stroke-width="1.2"/><path d="M12 4Q12 2 14 0" stroke="#84502B" stroke-width="2" fill="none"/>',
    muz: '<path d="M4 3Q3 16 20 20Q22 18 20 16Q10 14 8 3Z" fill="#FFD23F" stroke="#C08A12" stroke-width="1.3"/>',
    yıldız: '<path d="M12 1L15 8.4L23 9L17 14.2L19 22L12 17.8L5 22L7 14.2L1 9L9 8.4Z" fill="#FFCB3D" stroke="#C98312" stroke-width="1.2" stroke-linejoin="round"/>',
    kurabiye: '<circle cx="12" cy="12" r="10" fill="#E2A25C" stroke="#A9682A" stroke-width="1.3"/><g fill="#7A4524"><circle cx="8" cy="9" r="1.7"/><circle cx="15" cy="8" r="1.5"/><circle cx="14" cy="15" r="1.8"/><circle cx="8" cy="15" r="1.2"/></g>',
    yaprak: '<path d="M3 21Q2 6 21 3Q22 20 7 19Z" fill="#6CC653" stroke="#317F33" stroke-width="1.3"/><path d="M4 21Q10 12 17 7" stroke="#317F33" stroke-width="1.3" fill="none"/>'
  };
  const item = (k, x, y, s = 24) => at(x, y, thing[k], s / 24);
  /** n nesne, onarlı sıralarda; her sıranın ortasında küçük boşluk */
  const rows = (n, k) => svg(290, Math.ceil(n / 10) * 30 + 4, rep(n, i => item(k, 4 + 28 * (i % 10) + (i % 10 > 4 ? 8 : 0), 4 + 30 * Math.floor(i / 10), 25)));
  /** aynı n nesne, dağınık: önce göz kararı bakılır */
  const heap = (n, k, r) => { const cells = r.mix(seq(60, i => i)).slice(0, n); return svg(300, 172, `<ellipse cx="150" cy="88" rx="147" ry="82" fill="#FFF1CF" stroke="#E7B95F" stroke-width="3"/>` + cells.map(c => { const a = Math.floor(c / 10), b = c % 10, y = 20 + a * 23, w = Math.sqrt(1 - ((y + 12 - 88) / 84) ** 2) * 132; return item(k, 150 - w + b * (2 * w - 22) / 9, y + r.int(-3, 3), 22); }).join('')); };
  /** onluk çubuk (10 küçük kare) ve birlikler; gone: üstü çizilen birlik/onluk sayısı */
  function blocks(n, o = {}) {
    const t = Math.floor(n / 10), u = n % 10, c = o.c || HUE[4], cw = 13, H = 10 * 11; let x = 6, g = '';
    for (let i = 0; i < t; i++, x += cw + 6) g += rect(x - 1, 5, cw + 2, H + 2, '#1F6FB8', 3) + rep(10, j => rect(x, 6 + j * 11, cw, 10, c, 2));
    x += t && u ? 9 : 0; for (let i = 0; i < u; i++) g += rect(x + Math.floor(i / 5) * 17, 6 + (9 - i % 5) * 11, 14, 10, HUE[3], 2, 'stroke="#B86D08" stroke-width="1"');
    const w = x + (u ? (u > 5 ? 34 : 17) : 0) + 4; return { w, h: H + 12, g };
  }
  const number = n => { const b = blocks(n); return svg(Math.max(b.w, 60), b.h + 24, b.g + txt(Math.max(b.w, 60) / 2, b.h + 18, `${Math.floor(n / 10)} onluk ${n % 10} birlik`, Math.max(b.w, 60) < 120 ? 12 : 16)); };
  const sumBlocks = (a, b) => { const A = blocks(a), B = blocks(b, { c: HUE[2] }), w = A.w + B.w + 46; return svg(w, 150, A.g + txt(A.w + 22, 72, '+', 34) + at(A.w + 42, 0, B.g) + txt(A.w / 2, 142, a, 22) + txt(A.w + 42 + B.w / 2, 142, b, 22)); };
  /** Problem cümlesi: her cümle bölünmeden kendi satırına geçebilir */
  const lines = t => esc(t).split(/(?<=[.?!]) /).map(x => `<span>${x}</span>`).join(' ');
  /** sayı doğrusunda sıçramalar: hops(28,[10,6]) → 28, 38, 44. o.hi: yeşil yanan durak (−1: hiçbiri) */
  function hops(a, steps, o = {}) {
    // Hem artan hem azalan adımlar sayı doğrusunda üst üste biner. Onları soldan sağa bir işlem zinciri olarak çiz.
    if (steps.some(s => s < 0) && steps.some(s => s > 0)) { let x = 6, v = a, g = tile(x, 38, 54, 44, v, 25, 0); for (const [i, s] of steps.entries()) { v += s; const c = HUE[s < 0 ? 1 : 0], last = i === steps.length - 1; g += `<path d="M${x + 60} 60H${x + 112}M${x + 104} 52l9 8-9 8" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` + txt(x + 86, 40, (s < 0 ? '−' : '+') + Math.abs(s), 21, c); x += 118; g += tile(x, 38, 54, 44, v, 25, last ? 2 : 0); } return svg(x + 60, 96, g); }
    const v = [a]; steps.forEach(s => v.push(v.at(-1) + s)); const n = steps.length, W = Math.max(300, 40 + n * 74), d = (W - 60) / n, back = steps[0] < 0, X = i => back ? W - 30 - i * d : 30 + i * d;
    return svg(W, 112, `<path d="M6 78H${W - 6}" stroke="#8D82CF" stroke-width="5" stroke-linecap="round"/>` + steps.map((s, i) => { const p = X(i), q = X(i + 1), m = (p + q) / 2; return `<path d="M${p} 72Q${m} ${n > 5 ? 22 : 6} ${q} 72" fill="none" stroke="${HUE[back ? 1 : 0]}" stroke-width="4"/>` + txt(m, n > 5 ? 34 : 24, (s < 0 ? '−' : '+') + Math.abs(s), 19, HUE[back ? 1 : 0]); }).join('') +
      v.map((x, i) => tile(X(i) - 21, 62, 42, 34, o.hide?.includes(i) ? '?' : x, 20, i === (o.hi ?? n) ? (o.hide?.includes(i) ? 1 : 2) : o.hide?.includes(i) ? 1 : 0)).join(''));
  }
  /** parça–bütün şeridi */
  function bar(parts, total, names = []) {
    const s = parts.map(p => p === '?' ? (total === '?' ? 1 : Math.max(8, total - parts.reduce((a, x) => a + (x === '?' ? 0 : x), 0))) : p), T = s.reduce((a, b) => a + b, 0); let x = 10;
    const g = s.map((v, i) => { const w = Math.max(44, 300 * v / T), k = x; x += w + 3; return rect(k, 44, w, 46, parts[i] === '?' ? '#FFE08A' : ['#CFE7FF', '#FFD9DE', '#D3F5E6'][i], 8, `stroke="${['#2E93E8', '#F2677A', '#22B488'][i]}" stroke-width="2.5"`) + txt(k + w / 2, 75, parts[i], 25) + (names[i] ? txt(k + w / 2, 110, names[i], 16, '#5D5480') : ''); }).join('');
    return svg(x + 7, names.length ? 118 : 98, `<path d="M11 38V28H${x - 4}V38" fill="none" stroke="#8D82CF" stroke-width="3"/>` + tile(x / 2 - 24, 2, 48, 33, total, 21, total === '?' ? 1 : 0) + g);
  }
  /** k tabak, her birinde m nesne */
  function plates(k, m, kind, o = {}) {
    const cols = k <= 3 ? k : Math.ceil(k / 2), rws = Math.ceil(k / cols), W = 66, H = o.tag ? 82 : 66, pos = [[], [[21, 21]], [[9, 21], [33, 21]], [[21, 8], [9, 30], [33, 30]], [[10, 9], [32, 9], [10, 31], [32, 31]], [[8, 8], [34, 8], [21, 21], [8, 34], [34, 34]]][m];
    return svg(cols * W, rws * H, rep(k, i => { const r = Math.floor(i / cols), c = i % cols, n = r === rws - 1 ? k - cols * r : cols; return at(c * W + (cols - n) * W / 2, r * H, `<circle cx="33" cy="35" r="30" fill="#CFC8EC"/><circle cx="33" cy="32" r="30" fill="#fff" stroke="#A79BE0" stroke-width="2"/>` + pos.map(([x, y]) => item(kind, x + 2, y + 1, 21)).join('') + (o.tag ? txt(33, 79, o.tag === 'add' ? m * (i + 1) : m, 16, HUE[0]) : '')); }));
  }
  /** r sıra, her sırada c nesne */
  const array = (r, c, kind, tag) => svg(c * 30 + (tag ? 40 : 6), r * 28 + 6, rep(r, i => rect(1, 2 + i * 28, c * 30 + 3, 26, i % 2 ? '#EEEBFF' : '#F9F4E4', 8) + rep(c, j => item(kind, 5 + j * 30, 4 + i * 28, 22)) + (tag ? txt(c * 30 + 22, 22 + i * 28, tag === 'add' ? c * (i + 1) : c, 17, HUE[0]) : '')));
  /** paylaştırma: üstte bütün nesneler, altta boş vazolar (full: dağıtılmış hâli) */
  const vase = '<path d="M8 12Q0 34 12 44H36Q48 34 40 12Z" fill="#8BD3F5" stroke="#2478A8" stroke-width="2.4"/><ellipse cx="24" cy="12" rx="16" ry="4.5" fill="#D9F2FF" stroke="#2478A8" stroke-width="2.4"/>';
  function share(total, k, kind, full) {
    const W = Math.max(k * 66, 290), m = total / k, top = full ? 0 : Math.ceil(total / 10) * 27 + 4, d = W / k;
    return svg(W, top + (full ? 100 : 54), (full ? '' : rep(total, i => item(kind, W / 2 - Math.min(10, total) * 14 + (i % 10) * 28, 2 + Math.floor(i / 10) * 27, 24))) + rep(k, i => at(i * d + d / 2 - 24, top + (full ? 50 : 4), vase + (full ? rep(m, j => item(kind, 13 + (j % 2 ? 14 : -14) * (m > 1 ? 1 : 0), 2 - Math.floor(j / 2) * 17 - 8, 19)) + '' : ''))));
  }
  const cards = (a, on) => svg(a.length * 66 + 4, 62, a.map((v, i) => tile(4 + i * 66, 5, 58, 48, v ?? '?', String(v).length > 3 ? 18 : 25, v == null ? 1 : on === i ? 2 : 0)).join(''));
  const poly = (m, c) => { const p = seq(m, i => { const a = (2 * i / m - .5 + (m === 4 ? .25 : 0)) * Math.PI; return [(24 + 21 * Math.cos(a)).toFixed(1), (24 + 21 * Math.sin(a)).toFixed(1)]; }); return `<polygon points="${p.join(' ')}" fill="${c || ['', '', '', '#FE956A', '#5FC995', '#9679EF', '#4DA3F5'][m]}" stroke="#4A3D70" stroke-width="2.4" stroke-linejoin="round"/>`; };
  const shape = k => k === 'o' ? '<circle cx="24" cy="25" r="20" fill="#FFC43F" stroke="#4A3D70" stroke-width="2.4"/>' : poly(+k);
  const shapes = a => svg(a.length * 56 + 4, 60, a.map((k, i) => at(4 + 56 * i, 5, k == null ? tile(1, 1, 46, 44, '?', 26, 1) : shape(k))).join(''));
  const art = { svg, at, rect, txt, tile, item, rows, heap, blocks, number, sumBlocks, hops, bar, plates, array, share, cards, shape, shapes, thing, HUE, INK };

  /* ---------- soru türleri ---------- */
  const DEL = '<svg viewBox="0 0 37 24" aria-hidden="true"><path d="M2 12L11 3H33V21H11Z M16 8L24 16M16 16L24 8" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>';
  const btn = (k, t, label = '') => `<button type="button" data-q="${k}"${label ? ` aria-label="${esc(label)}"` : ''}>${t}</button>`;
  function open(api, s, work) {
    api.root.innerHTML = `<div class="mq mq-k-${s.kind}"><div class="mq-see">${s.story ? `<p class="mq-story">${lines(s.story)}</p>` : ''}<div class="mq-pic"${s.pic ? '' : ' hidden'}>${s.pic || ''}</div></div><div class="mq-work">${work}</div></div>`;
    const el = api.root.firstElementChild, box = el.querySelector('.mq-pic');
    const show = html => { if (html) { box.innerHTML = html; box.hidden = false; box.classList.add('mq-new'); } };
    return { el, $: q => el.querySelector(q), $$: q => [...el.querySelectorAll(q)], show };
  }
  const shake = e => { if (!calm.matches) e?.animate([{ translate: 0 }, { translate: '-7px' }, { translate: '7px' }, { translate: 0 }], { duration: 230 }); };
  function done(v, s, api) { v.el.classList.add('mq-done'); if (api.attempts) v.show(s.why); }

  const MOUNT = {
    pick(api, s) {
      const v = open(api, s, `<div class="mq-opts${s.wide ? ' mq-wide' : ''}${s.show ? ' mq-art' : ''}">${s.choices.map((c, i) => btn(i, s.show ? s.show(c) : esc(c), s.show ? s.label?.(c) || c : '')).join('')}</div>`), b = v.$$('[data-q]'), st = api.state; st.no ||= [];
      const paint = () => b.forEach((e, i) => { const c = s.choices[i]; e.setAttribute('aria-pressed', String(api.value === c)); e.classList.toggle('mq-no', st.no.includes(c)); e.disabled = st.no.includes(c); });
      b.forEach((e, i) => e.onclick = () => { api.select(s.choices[i]); paint(); api.tick(); }); paint(); if (api.attempts) v.show(s.aid);
      const right = () => { if (api.value != null && api.value !== s.solution && !st.no.includes(api.value)) st.no.push(api.value); paint(); b[s.choices.indexOf(s.solution)].classList.add('mq-ok'); done(v, s, api); };
      return { help() { v.show(s.aid || s.why); }, wrong(x) { st.no.push(x); api.select(null); paint(); v.show(s.aid); }, reveal: right, correct: right };
    },
    type(api, s) {
      const slot = '<output class="mq-slot" aria-live="polite" aria-label="Cevabın"></output>', cell = x => x === null ? slot : `<span class="${/^[+−×÷=]$/.test(x) ? 'mq-op' : typeof x === 'string' && !/\d/.test(x) ? 'mq-word' : 'mq-num'}">${esc(x)}</span>`;
      const ask = s.table ? `<table class="mq-table">${s.table.map((r, i) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map(x => `<td>${x === null ? slot : esc(x)}</td>`).join('')}</tr>`).join('')}</table>` : `<div class="mq-ask">${(s.ask || [null, ...(s.unit ? [s.unit] : [])]).map(cell).join('')}</div>`;
      const v = open(api, s, ask + `<div class="mq-pad">${rep(5, i => btn(i + 1, i + 1))}${btn('del', DEL, 'Sil')}${rep(5, i => btn((i + 6) % 10, (i + 6) % 10))}</div>`), out = v.$('.mq-slot'), st = api.state; st.d ??= '';
      const paint = () => { out.textContent = st.d || '?'; out.classList.toggle('mq-empty', !st.d || !!st.old); };
      v.$$('[data-q]').forEach(b => b.onclick = () => { const k = b.dataset.q; if (k === 'del') st.d = st.d.slice(0, -1); else if (st.old || st.d === '0') st.d = k; else if (st.d.length < (s.solution >= 100 ? 3 : 2)) st.d += k; st.old = 0; paint(); api.select(st.d === '' ? null : +st.d); api.tick(); });
      v.el.onkeydown = e => { const k = e.key === 'Backspace' ? 'del' : /^\d$/.test(e.key) ? e.key : ''; if (k) { e.preventDefault(); v.$(`[data-q="${k}"]`).click(); } };
      paint(); if (api.attempts) v.show(s.aid);
      const right = x => { st.d = String(x ?? s.solution); st.old = 0; paint(); out.classList.add('mq-ok'); done(v, s, api); };
      return { help() { v.show(s.aid || s.why); }, wrong() { st.old = 1; paint(); shake(out); api.select(null); v.show(s.aid); }, reveal: () => right(), correct: right };
    },
    build(api, s) {
      let k = 0; const v = open(api, s, `<div class="mq-ask">${s.ask.map(x => x === null ? btn('s' + k, '', ++k + '. boş yer') : `<span class="${/^[+−×÷=]$/.test(x) ? 'mq-op' : 'mq-num'}">${esc(x)}</span>`).join('')}</div><div class="mq-tiles">${s.tiles.map((x, i) => btn('t' + i, x)).join('')}</div>`), st = api.state; st.at ||= Array(k).fill(null);
      const S = st.at.map((_, i) => v.$(`[data-q=s${i}]`)), T = s.tiles.map((_, i) => v.$(`[data-q=t${i}]`));
      const paint = () => { S.forEach((e, i) => { const x = st.at[i]; e.textContent = x === null ? '?' : s.tiles[x]; e.classList.toggle('mq-empty', x === null); }); T.forEach((e, i) => e.disabled = st.at.includes(i)); };
      const put = () => { paint(); api.select(st.at.includes(null) ? null : st.at.map(i => s.tiles[i])); api.tick(); };
      T.forEach((e, i) => e.onclick = () => { const j = st.at.indexOf(null); if (j < 0) return; st.at[j] = i; put(); }); S.forEach((e, i) => e.onclick = () => { if (st.at[i] === null) return; st.at[i] = null; put(); });
      paint(); if (api.attempts) v.show(s.aid);
      const solve = () => { const used = []; st.at = s.solution.map(x => { const i = s.tiles.findIndex((y, j) => y === x && !used.includes(j)); used.push(i); return i; }); };
      const right = () => { paint(); S.forEach(e => e.classList.add('mq-ok')); done(v, s, api); };
      return { help() { v.show(s.aid || s.why); }, wrong() { shake(v.$('.mq-ask')); st.at.fill(null); paint(); api.select(null); v.show(s.aid); }, reveal() { solve(); right(); }, correct: right };
    },
    line(api, s) {
      const n = s.count, val = i => s.from + i * s.step, lab = i => s.labels === 'all' || (Array.isArray(s.labels) ? s.labels.includes(val(i)) : i === 0 || i === n);
      const v = open(api, s, `<div class="mq-line" role="slider" tabindex="0" aria-label="Sayı doğrusu" aria-valuemin="${val(0)}" aria-valuemax="${val(n)}"><div class="mq-rail">${rep(n + 1, i => `<i style="left:${100 * i / n}%"${s.marks?.includes(val(i)) ? ' class="mq-mark"' : ''}><b>${lab(i) ? val(i) : ''}</b></i>`)}<span class="mq-pin" hidden><em>?</em></span></div></div>`), box = v.$('.mq-line'), rail = v.$('.mq-rail'), pin = v.$('.mq-pin'), I = v.$$('.mq-rail i'); let at = api.value == null ? null : (api.value - s.from) / s.step, held = null;
      const paint = ok => { pin.hidden = at === null; if (at !== null) { pin.style.left = 100 * at / n + '%'; pin.firstElementChild.textContent = ok || api.state.open ? val(at) : '?'; box.setAttribute('aria-valuenow', val(at)); } };
      const go = i => { i = Math.max(0, Math.min(n, i)); if (i === at) return; at = i; paint(); api.select(val(i)); api.tick(); };
      const move = e => { const r = rail.getBoundingClientRect(); go(Math.round((e.clientX - r.left) / r.width * n)); };
      box.onpointerdown = e => { if (held !== null || e.button) return; held = e.pointerId; box.setPointerCapture(held); move(e); }; box.onpointermove = e => { if (e.pointerId === held) move(e); }; box.onpointerup = box.onpointercancel = box.onlostpointercapture = e => { if (e.pointerId === held) held = null; };
      box.onkeydown = e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); go(at === null ? 0 : at + d); } };
      const tell = () => { api.state.open = 1; I.forEach((e, i) => e.firstElementChild.textContent = n < 12 || !(i % 2) ? val(i) : ''); };
      if (api.state.open) tell(); paint(); if (api.attempts) v.show(s.aid);
      const right = () => { at = (s.solution - s.from) / s.step; tell(); paint(true); pin.classList.add('mq-ok'); done(v, s, api); };
      return { help() { tell(); paint(); v.show(s.aid); }, wrong() { tell(); at = null; paint(); api.select(null); v.show(s.aid); }, reveal: right, correct: right };
    },
    trail(api, s) {
      const v = open(api, s, `<div class="mq-ask mq-trail">${rep(s.solution.length, i => `<output class="mq-slot"></output>`)}</div><div class="mq-tiles">${s.tiles.map((x, i) => btn(i, x)).join('')}</div>`), st = api.state; st.o ||= [];
      const S = v.$$('.mq-slot'), T = v.$$('[data-q]');
      const paint = () => { S.forEach((e, i) => { e.textContent = st.o[i] ?? (i === st.o.length ? '?' : ''); e.classList.toggle('mq-empty', st.o[i] === undefined); }); T.forEach((e, i) => { const on = st.o.includes(s.tiles[i]); e.setAttribute('aria-pressed', String(on)); }); };
      T.forEach((e, i) => e.onclick = () => { const x = s.tiles[i], j = st.o.indexOf(x); if (j >= 0) st.o = st.o.slice(0, j); else if (st.o.length < S.length) st.o = [...st.o, x]; else return; paint(); api.select(st.o.length === S.length ? [...st.o] : null); api.tick(); });
      paint(); if (api.attempts) v.show(s.aid);
      const right = () => { paint(); S.forEach(e => e.classList.add('mq-ok')); done(v, s, api); };
      return { help() { v.show(s.aid || s.why); }, wrong(x) { let k = 0; while (k < s.solution.length && x[k] === s.solution[k]) k++; st.o = s.solution.slice(0, k); paint(); api.select(null); shake(v.$('.mq-trail')); v.show(s.aid); }, reveal() { st.o = [...s.solution]; right(); }, correct: right };
    }
  };
  const same = (a, b) => Array.isArray(b) ? Array.isArray(a) && a.length === b.length && b.every((x, i) => x === a[i]) : a === b;
  const PRAISE = ['Doğru!', 'Harika!', 'Çok güzel!', 'Aferin!'];
  /** Ortak alanlar: id, prompt (en çok dört kelimelik iş), story (ayrı duran problem), pic, aid (yanlışta gelen ipucu resmi), why (neden resmi), hint, because (neden cümlesi) */
  function make(kind, o) {
    const s = { kind, title: o.prompt, rep: kind, assessed: true, transfer: false, ...o }, said = s.said ?? (Array.isArray(s.solution) ? '' : s.kind === 'pick' && s.label ? s.label(s.solution) : s.solution);
    s.demo ||= s.hint; s.success = PRAISE[hash(s.id + s.solution) % 4] + ' ' + s.because; s.truth = (said === '' ? 'Doğrusu şöyle. ' : `Doğrusu ${said}. `) + s.because;
    s.mount = api => MOUNT[kind](api, s);
    s.check = v => { const ok = v != null && (s.valid ? s.valid(v) : same(v, s.solution)); return ok ? { ok, success: s.reply?.(v) || s.success } : { ok: false, hint: (v != null && s.tip?.(v)) || s.hint }; };
    return s;
  }
  /** Yanlış şıklar gerçek hatalardan: önce verilenler (ters işlem, önceki durak…), sonra ±1, ±10, ±2 */
  function near(ans, wrong, r, max = 100) {
    const l = []; for (const x of [...wrong, ans + 1, ans - 1, ans + 10, ans - 10, ans + 2, ans - 2]) if (x !== ans && x >= 0 && x <= max && !l.includes(x) && l.length < 3) l.push(x);
    return l;
  }
  /** Cevap kartlarla kurulabilsin: 6 + 6 için iki tane 6 gerekir */
  function enough(tiles, need) { const all = [...tiles], left = [...tiles]; for (const x of need) { const i = left.indexOf(x); if (i < 0) all.push(x); else left.splice(i, 1); } return all; }
  const kinds = {
    pick(r, o) { const w = r.mix([...new Set(o.wrong)].filter(x => x !== o.solution)).slice(0, 3), i = r.slot(4); w.splice(i, 0, o.solution); return make('pick', { ...o, choices: w }); },
    type: (r, o) => make('type', o), build: (r, o) => make('build', { ...o, tiles: r.mix(enough(o.tiles, o.solution)) }), line: (r, o) => make('line', o), trail: (r, o) => make('trail', { ...o, tiles: r.mix(o.tiles) })
  };
  // 8’den, 30’dan: Türkçe ek sayının okunuşuna uyar
  const EK = { 0: 'dan', 1: 'den', 2: 'den', 3: 'ten', 4: 'ten', 5: 'ten', 6: 'dan', 7: 'den', 8: 'den', 9: 'dan', 10: 'dan', 20: 'den', 30: 'dan', 40: 'tan', 50: 'den', 60: 'tan', 70: 'ten', 80: 'den', 90: 'dan', 100: 'den' };
  const den = n => n + '’' + EK[n % 10 || (n ? n : 0)];
  return { lines, dice, art, make, near, kinds, den, rep, seq, esc, hash, MOUNT };
})();
