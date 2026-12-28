"""Her karakterin tek ve sabit sesi olsun (Adem, 2026-12-28: “karakterin sabit sesi olsun”): kayıt o karakterin ses izine benziyor mu?
Google aynı sese kısa bir sözü başka biri gibi okutabiliyor. Ton (tone-voices.py) düzelse bile tını başka kalır; onu bu araç yakalar.
python3 tools/kimlik-voices.py                → eldeki bütün kayıtları ölçer, karakterin sesinden sapanları yazar (LISTE=dosya.json verilirse dosyaya da)
python3 tools/kimlik-voices.py sec <CACHE>    → make-voices.js HAM=1 ile gelen okunuşlardan karakterin sesine en yakın, sonu kesik olmayanı seçip CACHE'e yazar;
                                                yeterli okunuşu çıkmayanları <CACHE>/daha.json'a koyar (DAHA=<CACHE>/daha.json ile yeniden okutulur)
Model: WeSpeaker ResNet34-LM (CC-BY 4.0), depoya konmaz: MODEL=voxceleb_resnet34_LM.onnx (huggingface.co/Wespeaker/wespeaker-voxceleb-resnet34-LM). Her şey bu makinede ölçülür.
Gerekir: ffmpeg, pip install onnxruntime kaldi-native-fbank numpy praat-parselmouth pyworld"""
import hashlib, importlib.util, json, os, re, subprocess, sys
import numpy as np
from concurrent.futures import ProcessPoolExecutor
D = os.path.dirname(os.path.abspath(__file__)); A = D + '/../audio'; MODEL = os.environ.get('MODEL', os.path.expanduser('~/voxceleb_resnet34_LM.onnx')); S = None
_s = importlib.util.spec_from_file_location('ton', D + '/tone-voices.py'); T = importlib.util.module_from_spec(_s); _s.loader.exec_module(T)
SES = {m[0]: (m[1], m[2], m[3], m[4]) for m in re.findall(r"^\s+(\w+):\s+\['(\w+)', '(\w+)', ([\d.]+), ([\d.]+)\]", open(D + '/make-voices.js', encoding='utf8').read(), re.M)}
SR = T.SR
def iz(a):
    """Ses izi: konuşan tanıma vektörü. Kısa söz 2 saniyeye kadar yinelenir. a: 44,1 kHz"""
    global S; import onnxruntime as ort, kaldi_native_fbank as knf
    if S is None: o = ort.SessionOptions(); o.intra_op_num_threads = 1; S = ort.InferenceSession(MODEL, o, providers=['CPUExecutionProvider'])
    a = np.frombuffer(T.ff(a.astype(np.float32).tobytes(), '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '16000', '-f', 'f32le', '-'), np.float32); i = np.flatnonzero(np.abs(a) > .01); a = a[max(0, i[0] - 800):i[-1] + 800] if len(i) else a; sn = len(a) / 16000
    while len(a) < 32000: a = np.concatenate([a, a])
    op = knf.FbankOptions(); op.frame_opts.samp_freq = 16000; op.frame_opts.dither = 0; op.frame_opts.window_type = 'hamming'; op.mel_opts.num_bins = 80; op.energy_floor = 0
    f = knf.OnlineFbank(op); f.accept_waveform(16000, (a * 32768).tolist()); f.input_finished(); F = np.stack([f.get_frame(k) for k in range(f.num_frames_ready)]).astype(np.float32); F -= F.mean(0)
    v = S.run(None, {S.get_inputs()[0].name: F[None]})[0][0]; return v / np.linalg.norm(v), sn
def olc(j): k, b = j; v, sn = iz(T.coz(b)); return k, v, sn
def eldeki(once=None):
    """Oyundaki bütün kayıtların ses izi. once: ara belleği (.npz); değişmeyen kayıt yeniden ölçülmez, yarıda kesilirse kaldığı yerden sürer"""
    ix = json.load(open(A + '/index.json')); J = []; B = {}
    for p in ix:
        if p != '#': raw = open(f'{A}/{p}.bin', 'rb').read(); J += [(k, raw[o:o + n], hashlib.md5(raw[o:o + n]).hexdigest()) for k, (o, n) in ix[p].items()]
    if once and os.path.exists(once): Z = np.load(once); B = {h: (v, float(n)) for h, v, n in zip(Z['h'].tolist(), Z['v'], Z['sn'])}
    yok = [x for x in J if x[2] not in B]
    with ProcessPoolExecutor(os.cpu_count()) as ex:
        for t in range(0, len(yok), 400):
            for x, r in zip(yok[t:t + 400], ex.map(olc, [x[:2] for x in yok[t:t + 400]], chunksize=8)): B[x[2]] = r[1:]
            if once: np.savez(once, h=list(B), v=np.stack([b[0] for b in B.values()]), sn=[b[1] for b in B.values()])
    return [(k, *B[h]) for k, _, h in J]
grup = lambda k: '|'.join(k.split('|')[:2])
class Olcu:
    """Karakterin ses izi (1 sn'den uzun kayıtların ortası) ve o uzunluktaki kayıtlarda beklenen benzerlik"""
    def __init__(s, R):
        s.G = {}; s.B = {}
        for g in {grup(r[0]) for r in R}:
            L = [r for r in R if grup(r[0]) == g]; U = np.stack([r[1] for r in L if r[2] > 1.0]); c = U.mean(0)
            for _ in range(3): q = U @ c; c = U[q >= np.quantile(q, .2)].mean(0); c /= np.linalg.norm(c)
            s.G[g] = c; s.B[g] = (np.log([r[2] for r in L]), np.array([r[1] @ c for r in L]))
    def bak(s, k, v, sn):
        """→ (benzerlik, aynı uzunluktaki kayıtlara göre sapma, başka karaktere benzerlik)"""
        g = grup(k); t, q = s.B[g]; w = np.exp(-.5 * ((t - np.log(sn)) / .15) ** 2) + 1e-9; m = (w * q).sum() / w.sum(); sd = max(.06, ((w * (q - m) ** 2).sum() / w.sum()) ** .5); b = float(v @ s.G[g])
        return b, float((b - m) / sd), max(float(v @ c) for h, c in s.G.items() if h.split('|')[0] != g.split('|')[0])
def okunus(j):
    """Ham okunuşu oyundaki hâline çevirir (make-voices.js'deki perde, sonra ton) ve ölçer"""
    k, f, kes = j; who = k.split('|')[0]; perde = float(SES[who][3]); tr = 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.03'
    a = T.coz(T.ff(None, '-i', f, '-af', f"{tr},areverse,{tr.replace('0.03', '0.10')},areverse,asetrate={24000 * perde},aresample={SR},atempo={1 / perde},highpass=f=70", '-ac', '1', '-ar', str(SR), '-f', 'wav', '-'))
    if len(a) < .15 * SR or np.abs(a).max() < .02: return k, f, kes, None, 0, 9, 9
    h = T.TON[who][0]; t, t2 = T.ton(a, who); d = T.yt(t, h) if t else 9; cat = abs(T.yt(t, t2)) if t else 9   # iki ton ölçümü uyuşmuyorsa ses çatlak
    if t and abs(d) > T.PAY: a = T.cek(a, who, h * 2 ** (np.sign(d) * T.YENI / 12) / t)
    v, sn = iz(a); return k, f, kes, v, sn, d, cat
if __name__ == '__main__':
    O = Olcu(eldeki(os.environ.get('ONCE')))
    if sys.argv[1:2] == ['sec']:
        C = sys.argv[2]; J = []; N = {}
        for x in os.listdir(C + '/okunus'):
            if x.endswith('.json'): j = json.load(open(f'{C}/okunus/{x}')); N[j['key']] = x[:-5]; J += [(j['key'], f'{C}/okunus/{x[:-5]}-{i}.wav', t) for i, t in enumerate(j['kesik'])]
        with ProcessPoolExecutor(os.cpu_count()) as ex: R = list(ex.map(okunus, J, chunksize=2))
        E = {}
        for k, f, kes, v, sn, d, cat in R:
            if v is None: continue
            b, z, o = O.bak(k, v, sn); ceza = 3 * (kes > .1) + (kes > .05) + .4 * max(0, abs(d) - 3) + 2 * (cat > .8); E.setdefault(k, []).append((z - ceza, b, z, o, kes, d, sn, f))
        daha = []; Z = []
        for k in N:
            L = sorted(E.get(k, []), reverse=True)
            if not L: daha.append(k); print('HİÇ YOK', k); continue
            p, b, z, o, kes, d, sn, f = L[0]; w = open(f, 'rb').read(); open(f'{C}/{N[k]}.wav', 'wb').write(w); Z.append(z)
            if z < -.5 or o > b or kes > .1 or abs(d) > 6: daha.append(k); print('YETMEDİ %-46s %d okunuş | benzerlik %.2f (sapma %+.1f), başkasına %.2f, kesik %.2f, ton %+.1f' % (k, len(L), b, z, o, kes, d))
        json.dump(daha, open(C + '/daha.json', 'w'), ensure_ascii=False); print(len(N), 'söz | seçilenlerin ses sapması ortanca %+.2f, en kötü %+.2f' % (np.median(Z), min(Z)), '| yeniden okutulacak', len(daha))
    else:
        R = eldeki(os.environ.get('ONCE')); K = []
        for k, v, sn in R:
            b, z, o = O.bak(k, v, sn)
            if z < -2.2 or o > b + .05: K.append((z, k, b, o, sn))
        for z, k, b, o, sn in sorted(K): print('%-46s benzerlik %.2f (sapma %+.1f), başkasına %.2f, %.2f sn' % (k, b, z, o, sn))
        print(len(R), 'kayıt,', len(K), 'şüpheli'); os.environ.get('LISTE') and json.dump([x[1] for x in K], open(os.environ['LISTE'], 'w'), ensure_ascii=False)
