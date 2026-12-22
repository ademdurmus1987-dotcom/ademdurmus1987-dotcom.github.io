"""Bütün konuşmaları aynı duyulan seviyeye getirir (etkin konuşma RMS'i -17 dBFS, tepe -1.5 dB). make-voices.js'den SONRA çalıştırılır.
python3 tools/level-voices.py <CACHE klasörü>   →  audio/*.bin + audio/index.json"""
import json, os, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
C = sys.argv[1]; OUT = os.path.join(os.path.dirname(__file__), '../audio'); TARGET = -17.0
def run(af, src, out): return subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-af', af, *out], capture_output=True, check=True).stdout
def rms(f, af='anull'):
    a = np.frombuffer(run(af + ',highpass=f=120', f, ['-ac', '1', '-ar', '16000', '-f', 'f32le', '-']), np.float32); r = np.sqrt((a[:len(a)//400*400].reshape(-1, 400)**2).mean(1) + 1e-12); r = r[r > r.max() * .2]; return 20 * np.log10(np.sqrt((r**2).mean()))
def one(x):
    p, k, f, _ = x; g = 0
    chain = lambda g: f'volume={g:.2f}dB,alimiter=level=disabled:limit=0.84:attack=2:release=40'
    for _ in range(3): g += TARGET - rms(f, chain(g))          # sınırlayıcı seviyeyi değiştirdiği için birkaç adım
    return p, k, run(chain(min(g, 26)), f, ['-ac', '1', '-ar', '44100', '-b:a', '80k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'])
ix, B = {}, {}
for p, k, b in ThreadPoolExecutor(os.cpu_count()).map(one, json.load(open(C + '/map.json'))):
    buf = B.setdefault(p, bytearray()); ix.setdefault(p, {})[k] = [len(buf), len(b)]; buf += b
for p, b in B.items(): open(f'{OUT}/{p}.bin', 'wb').write(b)
json.dump(ix, open(OUT + '/index.json', 'w'), ensure_ascii=False, separators=(',', ':')); print({p: len(b) for p, b in B.items()})
