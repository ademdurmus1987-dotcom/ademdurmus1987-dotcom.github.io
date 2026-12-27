"""Her karakter hep aynı tonda konuşsun: olağan sesinden sapan kayıtların yalnızca perdesi yerine çekilir (tını, hız ve ezgi aynı kalır).
Google aynı sese bir kelimeyi kalın, ötekini çok ince okutabiliyor (Panda 148–441 Hz arasındaydı). Yeni kayıt eklenince level-voices.py'den SONRA çalıştırılır.
python3 tools/tone-voices.py          → audio/*.bin + audio/index.json yerinde düzelir; olağan tondaki kayıtların tek baytı değişmez
python3 tools/tone-voices.py --bak    → yalnızca ölçer; hedef tutmuyorsa 1 ile çıkar
Gerekir: ffmpeg, pip install praat-parselmouth pyworld numpy"""
import json, os, subprocess, sys
import numpy as np
from concurrent.futures import ProcessPoolExecutor
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../audio')
# olağan ton (Hz), aranan en kalın ve en ince ton. Panda İngilizce ve Türkçe konuşurken aynı tondadır
TON = {'panda': (235, 110, 520), 'rabbit': (243, 110, 520), 'cat': (191, 95, 450), 'fox': (131, 65, 350), 'turtle': (106, 60, 330)}
PAY, YENI = 1.0, .7   # olağan tondan en çok bu kadar yarım ton uzaklaşabilir; sapan kayıt bu uzaklığa çekilir
SR = 44100
yt = lambda a, b: 12 * np.log2(a / b)
def ff(b, *a): return subprocess.run(['ffmpeg', '-v', 'error', *a], input=b, capture_output=True, check=True).stdout
def coz(b, sr=SR): return np.frombuffer(ff(b, '-i', '-', '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'), np.float32).astype(float)
def orta(v, w): i = np.argsort(v); c = np.cumsum(w[i]); return float(v[i][np.searchsorted(c, c[-1] / 2)])
def ton(a, who, sr=SR):
    """Duyulan ton, iki ayrı yöntemle: sesli yerlerin gürlüğe göre ortancası. Gırtlaktan gelen çatlak seste ikisi uyuşmayabilir"""
    import parselmouth, pyworld as pw
    _, lo, hi = TON[who]; s = parselmouth.Sound(a, sr)
    def bak(l, h): p = s.to_pitch_ac(time_step=.005, pitch_floor=l, pitch_ceiling=h, octave_cost=.02, voicing_threshold=.5); return p.xs(), p.selected_array['frequency']
    x, f = bak(lo, hi); v = f[f > 0]
    if len(v) < 8: return None, None
    q1, q3 = np.percentile(v, [25, 75]); x, f = bak(max(lo, .7 * q1), min(hi, 1.6 * q3))
    e = np.array([np.sqrt((a[max(0, int((t - .012) * sr)):int((t + .012) * sr)] ** 2).mean() + 1e-12) for t in x]); m = (f > 0) & (e > e.max() * .12)
    if m.sum() < 8: return None, None
    bir = orta(f[m], e[m]); a16 = a if sr == 16000 else np.asarray(parselmouth.Sound(a, sr).resample(16000).values[0]); g, t = pw.dio(a16, 16000, f0_floor=lo, f0_ceil=hi, frame_period=5.0); g = pw.stonemask(a16, g, t, 16000)
    w = np.interp(t, x, e); k = (g > 0) & (w > e.max() * .12); iki = orta(g[k], w[k]) if k.sum() > 8 else bir
    return bir, iki
def cek(a, who, oran):
    import parselmouth; from parselmouth.praat import call
    s = parselmouth.Sound(a, SR); m = call(s, 'To Manipulation', .005, TON[who][1], TON[who][2]); t = call(m, 'Extract pitch tier'); call(t, 'Multiply frequencies', 0, 1e4, oran); call([t, m], 'Replace pitch tier'); return call(m, 'Get resynthesis (overlap-add)').values[0]
def gur(a):
    """Telefon hoparlöründe duyulan gürlük (level-voices.py ile aynı tartı): geniş bant ve 500 Hz üstü"""
    q = np.fft.rfftfreq(len(a), 1 / SR); ince = np.fft.irfft(np.fft.rfft(a) * q ** 2 / (q ** 2 + 500 ** 2), len(a)); L = []
    for z in (a, ince): r = np.sqrt((z[:len(z) // 1102 * 1102].reshape(-1, 1102) ** 2).mean(1) + 1e-12); r = r[r > r.max() * .2]; L.append(np.log(np.sqrt((r ** 2).mean())))
    return np.exp(.35 * L[0] + .65 * L[1])
def bas(a): i = int(np.argmax(np.abs(a) > .004)); return a[max(0, i - int(.02 * SR)):]   # her kodlama başa sessizlik ekler; söz dokununca hemen başlasın
def mp3(a): return ff(bas(a).astype(np.float32).tobytes(), '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'alimiter=level=disabled:limit=0.8:attack=2:release=50', '-b:a', '80k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-')
def one(j):
    p, k, b, yaz = j; who = k.split('|')[0]; hedef = TON[who][0]; a = coz(b); f, g = ton(a, who)
    if f is None: return p, k, b, None, None, 'ton ölçülemedi'
    d = yt(f, hedef)
    if abs(d) <= PAY or not yaz: return p, k, b, d, d, ''
    if abs(yt(f, g)) > 2:  # iki ölçüm uyuşmuyor: ikisinin ortasına göre çekilir, yalnızca ikisi de yaklaşırsa kabul edilir
        kotu = lambda f, g: max(abs(yt(f, hedef)), abs(yt(g, hedef))) if f and g else 99
        iyi = min(((kotu(*ton(c, who)), i, c) for i, c in enumerate(cek(a, who, r) for r in {hedef / f, hedef / g, hedef / (f * g) ** .5})), key=lambda x: x[0])
        if iyi[0] > min(2.5, kotu(f, g) - 1): return p, k, b, d, d, 'çatlak ses'
        c = iyi[2] * gur(a) / gur(iyi[2]); q = mp3(c); return p, k, q, d, yt(ton(coz(q), who)[0] or hedef, hedef), 'çatlak ses, çekildi'
    n, son = 1.0, None
    for _ in range(4):  # her deneme asıl kayıttan başlar: üst üste işlem yapılmaz
        n *= hedef * 2 ** (np.sign(d) * YENI / 12) / (f if son is None else son[1]); c = cek(a, who, n); c *= gur(a) / gur(c); h, _ = ton(c, who)
        if h is None: break
        son = (c, h)
        if abs(yt(h, hedef)) <= PAY: q = mp3(c); return p, k, q, d, yt(ton(coz(q), who)[0] or h, hedef), ''
    return p, k, b, d, d, 'çekilemedi'
if __name__ == '__main__':
    yaz = '--bak' not in sys.argv; ix = json.load(open(A + '/index.json')); raw = {p: open(f'{A}/{p}.bin', 'rb').read() for p in ix if p != '#'}
    J = [(p, k, raw[p][o:o + n], yaz) for p in raw for k, (o, n) in ix[p].items()]
    with ProcessPoolExecutor(os.cpu_count()) as ex: R = list(ex.map(one, J, chunksize=12))
    for w in TON:
        L = [r for r in R if r[1].startswith(w + '|')]; e, y = (np.array([r[i] for r in L if r[i] is not None]) for i in (3, 4)); print(w.ljust(7), len(L), 'kayıt | 1 yarım tondan çok sapan', (abs(e) > PAY + .1).sum(), '→', (abs(y) > PAY + .1).sum(), '| en çok sapma %.1f → %.1f' % (abs(e).max(), abs(y).max()), '| yayılma %.2f → %.2f' % (e.std(), y.std()))
    kalan = [(r[1], None if r[4] is None else round(r[4], 1), r[5]) for r in R if r[4] is None or abs(r[4]) > PAY + .1]; print('kalan', len(kalan), kalan if len(kalan) < 60 else kalan[:60])
    if yaz:
        for p in raw:
            buf = bytearray()
            for q, k, b, *_ in R:
                if q == p: ix[p][k] = [len(buf), len(b)]; buf += b
            open(f'{A}/{p}.bin', 'wb').write(buf)
        json.dump(ix, open(A + '/index.json', 'w'), ensure_ascii=False, separators=(',', ':')); print('değişen', sum(r[2] != j[2] for r, j in zip(R, J)), 'boy', {p: os.path.getsize(f'{A}/{p}.bin') for p in raw})
    sys.exit(len(kalan) > len(R) * .02)
