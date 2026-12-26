"""Kayıtların başındaki ve sonundaki boşluğu kırpar (hoparlöre basınca ses hemen gelsin). Yeniden sıkıştırmaz: mp3 kareleri olduğu gibi kesilir.
python3 tools/trim-voices.py [dene]   (dene: yalnızca sayar)   level-voices.py'den SONRA çalıştırılır; tools/check-voices.py başta kalan boşluğu denetler."""
import json, os, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
OUT = os.path.dirname(os.path.abspath(__file__)) + '/../audio'; ix = json.load(open(OUT + '/index.json')); ix.pop('#', None); B = {p: open(f'{OUT}/{p}.bin', 'rb').read() for p in ix}
RATE = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320]; F = 1152 / 44100
def frames(b):
    o, r = 0, []
    while o + 4 <= len(b):
        assert b[o] == 0xFF and b[o + 1] & 0xFE == 0xFA and b[o + 2] >> 2 & 3 == 0, 'beklenmeyen mp3 karesi'
        n = 144000 * RATE[b[o + 2] >> 4] // 44100 + (b[o + 2] >> 1 & 1); r.append((o, n)); o += n
    return r
def pcm(b): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'mp3', '-i', '-', '-f', 'f32le', '-ac', '1', '-'], input=b, capture_output=True).stdout, np.float32)
def one(x):
    p, k = x; o, n = ix[p][k]; b = B[p][o:o + n]; a = pcm(b); r = np.sqrt((a[:len(a) // 441 * 441].reshape(-1, 441) ** 2).mean(1)); loud = np.flatnonzero(r > .015)
    if not len(loud): return p, k, b, 0, 0
    fr = frames(b); bas = max(0, int((loud[0] / 100 - .10) / F)); son = min(len(fr), int(np.ceil((loud[-1] / 100 + .22) / F)) + 1)
    if bas * F < .12: bas = 0                      # 0,1 sn pay: "h", "f" gibi yumuşak sesler kesilmesin
    if (len(fr) - son) * F < .12: son = len(fr)
    if not bas and son == len(fr): return p, k, b, 0, 0
    while True:                                    # mp3 karesi bir önceki karelerden veri ödünç alabilir: söz birebir aynı çıkana dek bir kare geriden kes
        y = b[fr[bas][0]:fr[son - 1][0] + fr[son - 1][1]]; c = pcm(y); s = bas * 1152; i = max(0, int((loud[0] / 100 - .05) * 44100)); j = min(int((loud[-1] / 100 + .1) * 44100), len(a), s + len(c))
        if np.abs(a[i:j] - c[i - s:j - s]).max() < .001: return p, k, y, bas * F, (len(fr) - son) * F
        assert bas, 'ses değişti: ' + k; bas -= 1
R = list(ThreadPoolExecutor(os.cpu_count()).map(one, [(p, k) for p in ix for k in ix[p]]))
print(len(R), 'kayıt; başı kırpılan', sum(r[3] > 0 for r in R), 'sonu kırpılan', sum(r[4] > 0 for r in R), f'toplam {sum(r[3] + r[4] for r in R):.0f} sn')
if 'dene' not in sys.argv:
    N = {p: bytearray() for p in ix}
    for p, k, b, *_ in R: ix[p][k] = [len(N[p]), len(b)]; N[p] += b
    for p, b in N.items(): open(f'{OUT}/{p}.bin', 'wb').write(b)
    json.dump(ix, open(OUT + '/index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
