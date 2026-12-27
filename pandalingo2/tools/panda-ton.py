"""Aynı Leda kayıtlarının uç perdelerini yumuşat. Süreyi ve doğal vurguyu koru.
python tools/panda-ton.py [--apply]  (numpy, ffmpeg + rubberband). Temiz v22 üzerinde bir kez çalıştır.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import subprocess as sp
import numpy as np
import sys,json
root=Path(__file__).resolve().parents[1]/'audio'
ix=json.loads((root/'index.json').read_text())
apply='--apply' in sys.argv
def ff(b,*ops):
    return sp.run(['ffmpeg','-v','error','-threads','1','-f','mp3','-i','pipe:0','-vn','-ac','1',*ops,'pipe:1'],input=b,capture_output=True,check=True).stdout
def measure(b):
    x=np.frombuffer(ff(b,'-ar','12000','-f','f32le'),dtype='<f4')
    a=np.lib.stride_tricks.sliding_window_view(x,600)[::120].astype(float)
    a-=a.mean(1,keepdims=True)
    a=a[(a*a).mean(1)>.0006]
    h=np.hanning(600)
    def corr(a):return np.fft.irfft(abs(np.fft.rfft(a,n=1200))**2)[:,:121]
    r=corr(a*h)
    r=r/r[:,0:1]/(corr(h[None,:])/sum(h*h))
    t=np.arange(1,120)
    peaks=(r[:,t]>r[:,t-1])&(r[:,t]>r[:,t+1])&(t>28)
    m=np.where(peaks,r[:,t]-.085*np.log2(t/29),0)
    lag=m.argmax(1)+1
    f=12000/lag[m.max(1)>.52]
    if len(f)<10:return None
    return np.median(f),np.std(12*np.log2(f/250)),len(x),np.linalg.norm(x)
def tune(entry):
    k,b=entry
    if not k.startswith('panda|'):return k,b
    before=measure(b)
    if not before:return k,b
    hz,spread,n,lvl=before
    # Şüpheli izler veya zaten orta aralıktaki sözler değişmez.
    if not 148<hz<390 or spread>4.2 or 219<=hz<=284:return k,b
    factor=np.clip((250/hz)**.79,.845,1.185)
    def encode(gain):
        return ff(b,'-af',f'rubberband=pitch={factor}:formant=preserved:pitchq=quality,volume={gain},alimiter=limit=0.94:level=false:latency=true','-ar','44100','-b:a','96k','-write_xing','0','-f','mp3')
    trial=encode(1)
    check=measure(trial)
    if not check:return k,b
    if abs(20*np.log10(lvl/check[3]))>0.8:
        trial=encode(np.clip(lvl/check[3],.76,1.36))
        check=measure(trial)
    if not check or abs(check[2]-n)>1000 or abs(20*np.log10(lvl/check[3]))>1.6 or abs(check[0]-250)>=abs(hz-250):return k,b
    print(k,round(hz),round(check[0]),flush=True)
    return k,trial
with ThreadPoolExecutor(5) as pool:
    for p,v in ix.items():
        if p=='#':continue
        path=root/(p+'.bin')
        raw=path.read_bytes()
        out=bytearray()
        for k,t in pool.map(tune,[(k,raw[o:o+n]) for k,(o,n) in v.items()]):
            v[k]=[len(out),len(t)]
            out.extend(t)
        if apply:path.write_bytes(out)
if apply:(root/'index.json').write_text(json.dumps(ix,separators=(',',':'),ensure_ascii=False))
