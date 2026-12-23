"""Bütün konuşmaları TELEFON HOPARLÖRÜNDE aynı duyulan seviyeye getirir. make-voices.js'den SONRA çalıştırılır.
Küçük hoparlör ~400 Hz altını çalamaz; bu yüzden hem geniş bant hem telefon bandı ölçülür (yarı yarıya), kalın sesler tizden hafifçe açılır.
python3 tools/level-voices.py <CACHE klasörü>   →  audio/*.bin + audio/index.json"""
import json, os, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
C = sys.argv[1]; OUT = os.path.join(os.path.dirname(__file__), '../audio'); TARGET = -19.0
PHONE = 'highpass=f=500:p=2,equalizer=f=3000:t=q:w=0.8:g=4'
# bas temizliği + kelime içi iniş çıkışı yumuşatan sıkıştırma
BASE = 'highpass=f=110,acompressor=threshold=0.05:ratio=3:attack=6:release=120:makeup=1'
def run(af, src, out): return subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-af', af, *out], capture_output=True, check=True).stdout
def rms(f, af):
    a = np.frombuffer(run(af, f, ['-ac', '1', '-ar', '16000', '-f', 'f32le', '-']), np.float32); r = np.sqrt((a[:len(a)//400*400].reshape(-1, 400)**2).mean(1) + 1e-12); r = r[r > r.max() * .2]; return 20 * np.log10(np.sqrt((r**2).mean()))
def one(x):
    p, k, f, _ = x
    wide, ph = rms(f, BASE), rms(f, BASE + ',' + PHONE); tilt = float(np.clip((wide - ph) - 1.5, -3, 9))      # telefon bandı ne kadar geride?
    eq = f'lowshelf=f=350:g={-tilt * .45:.2f},equalizer=f=2200:t=q:w=0.6:g={tilt * .55:.2f}'
    g = TARGET - ph
    chain = lambda g: f'{BASE},{eq},volume={g:.2f}dB,alimiter=level=disabled:limit=0.8:attack=2:release=50,areverse,afade=t=in:d=0.025,areverse'  # son 25 ms yumuşak bitiş
    for _ in range(3): c = chain(g); g = min(30, g + TARGET - (.35 * rms(f, c) + .65 * rms(f, c + ',' + PHONE)))
    return p, k, run(chain(g), f, ['-ac', '1', '-ar', '44100', '-b:a', '80k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'])
if __name__ == '__main__':
    only = os.environ.get('ONLY'); ix, B = (json.load(open(OUT + '/index.json')) if only else {}), {}
    if only and os.environ.get('EKLE'):  # eldekiler olduğu gibi kalır, yeniler sona eklenir
        raw, B[only] = open(f'{OUT}/{only}.bin', 'rb').read(), bytearray()
        for k, (o, n) in ix[only].items(): ix[only][k] = [len(B[only]), n]; B[only] += raw[o:o + n]
    elif only: ix[only] = {}
    for p, k, b in ThreadPoolExecutor(os.cpu_count()).map(one, json.load(open(C + '/map.json'))):
        buf = B.setdefault(p, bytearray()); ix.setdefault(p, {})[k] = [len(buf), len(b)]; buf += b
    for p, b in B.items(): open(f'{OUT}/{p}.bin', 'wb').write(b)
    json.dump(ix, open(OUT + '/index.json', 'w'), ensure_ascii=False, separators=(',', ':')); print({p: len(b) for p, b in B.items()})
