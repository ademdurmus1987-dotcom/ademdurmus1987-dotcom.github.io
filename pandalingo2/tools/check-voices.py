"""Ses denetimi: eksik, boş, kesik (sonu aniden biten), düzeyi farklı, fazla hızlı ya da "yavaş" olduğu hâlde yavaş olmayan kayıt var mı?
python3 tools/check-voices.py [paket ...]   (paket verilmezse hepsi)
LISTE=dosya.json → uyarı verilen kayıtları dosyaya yazar"""
import json, os, re, subprocess, sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); OUT = D + '/../audio'; PHONE = 'highpass=f=500:p=2,equalizer=f=3000:t=q:w=0.8:g=4'
ix = json.load(open(OUT + '/index.json')); ix.pop('#', None); packs = sys.argv[1:] or list(ix)
need = json.loads(subprocess.run(['node', '-e', """const fs=require('fs'),vm=require('vm'),c=vm.createContext({});vm.runInContext(['data','parts','teach','yeni'].map(f=>fs.readFileSync(process.argv[1]+'/../js/'+f+'.js','utf8')).join('\\n')+';this.X={allClips,partClips,clipKey}',c);const{allClips,partClips,clipKey}=c.X;console.log(JSON.stringify([...allClips(),...partClips()].map(x=>[clipKey(...x.slice(1)),x[0],x[3]])))""", D], capture_output=True, text=True, check=True).stdout)
have = {k for p in ix for k in ix[p]}; text = {k: t for k, _, t in need}; bad = [('EKSİK', p, k) for k, p, _ in need if k not in have]
extra = [k for p in packs for k in ix[p] if k not in text]
B = {p: open(f'{OUT}/{p}.bin', 'rb').read() for p in packs}
def pcm(b, af): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'mp3', '-i', '-', '-af', af, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], input=b, capture_output=True).stdout, np.float32)
def level(a): r = np.sqrt((a[:len(a) // 400 * 400].reshape(-1, 400) ** 2).mean(1) + 1e-12); r = r[r > r.max() * .2]; return 20 * np.log10(np.sqrt((r ** 2).mean()))
def one(x):
    p, k = x; o, n = ix[p][k]; b = B[p][o:o + n]
    if len(b) < n or n < 500: return p, k, None
    a, h = pcm(b, 'anull'), pcm(b, PHONE)
    if len(a) < 1600: return p, k, None
    f = np.sqrt((a[:len(a) // 160 * 160].reshape(-1, 160) ** 2).mean(1)); return p, k, (len(a) / 16000, .35 * level(a) + .65 * level(h), f[-3:].max() / f.max(), f[:1].max() / f.max(), float(np.abs(a).max()), int(np.argmax(f > .015)) / 100, (np.flatnonzero(f > .010)[-1] - np.argmax(f > .010) + 1) / 100 if (f > .010).any() else 0)
R = list(ThreadPoolExecutor(os.cpu_count()).map(one, [(p, k) for p in packs for k in ix[p]])); ok = [r for r in R if r[2]]
for p, k, _ in (r for r in R if not r[2]): bad.append(('BOŞ', p, k))
SOZ = {k: v[6] for _, k, v in ok}; hece = lambda t: max(1, len(re.findall('[aeiouy]+', re.sub(r'e\b', '', t.lower()))))
for p, k, (dur, lv, tail, head, pk, bas, soz) in ok:
    t = text.get(k, k); say = len(t)
    if k.endswith('|s') and soz < 1.1 * SOZ.get(k[:-2], 0): bad.append((f'YAVAŞ DEĞİL normalin {soz / SOZ[k[:-2]]:.2f} katı', p, k))   # kaplumbağa düğmesi işe yaramaz
    if '|en|' in k and not k.endswith('|s') and t.count(' ') > 1 and soz / hece(t) < .145: bad.append((f'ÇOK HIZLI hecesi {soz / hece(t):.2f} sn', p, k))
    if abs(lv + 19) > 2.5: bad.append((f'DÜZEY {lv:.1f}', p, k))
    if tail > .22: bad.append((f'SONU KESİK? {tail:.2f}', p, k))
    if bas > .3: bad.append((f'GEÇ BAŞLIYOR {bas:.2f} sn', p, k))   # tools/trim-voices.py kırpar
    if dur < .16 or dur < say * .028: bad.append((f'ÇOK KISA {dur:.2f} sn', p, k))
    if dur > 1.6 + say * .16: bad.append((f'ÇOK UZUN {dur:.2f} sn', p, k))
for p in packs:
    v = np.array([r[2][1] for r in ok if r[0] == p]); print(f'{p:6} {len(ix[p]):4} kayıt  düzey ort {v.mean():.1f} dB  en az {v.min():.1f}  en çok {v.max():.1f}')
print(len(R), 'kayıt,', len(bad), 'uyarı,', len(extra), 'kullanılmayan'); [print(' ', *x) for x in bad]
if os.environ.get('LISTE'): json.dump([list(x) for x in bad], open(os.environ['LISTE'], 'w'), ensure_ascii=False)
