"""EXR karelerini işleyip MP4 yapar: python3 montaj.py <klasör> <çıktı.mp4> [--step 3] [--t 18,33] [--size 1280x720] [--tf] [--ses]"""
import sys,os,subprocess,numpy as np,cv2,argparse
from multiprocessing import Pool
from rf import readexr; from post import finish,tone,tenduzelt; from film import *; from paths import OUT
ap=argparse.ArgumentParser(); ap.add_argument('d'); ap.add_argument('o'); ap.add_argument('--step',type=int,default=1); ap.add_argument('--t',default=f'0,{DUR}'); ap.add_argument('--size',default=''); ap.add_argument('--tf',action='store_true'); ap.add_argument('--ses',action='store_true'); ap.add_argument('--crf',default='16'); A=ap.parse_args(); D=f'{OUT}/{A.d}'
def p(sh,pas,f): return f'{D}/{sh}_{pas}_{f:05d}.exr'
def rd(sh,pas,f):
    q=p(sh,pas,f); return np.nan_to_num(readexr(q)[...,:3]).clip(0,60) if 0<=f<N and os.path.exists(q) else None
def g8(a): return (tone(a.mean(-1)*1.2)**.45*255).astype(np.uint8)
def temporal(sh,pas,f,c):
    """hareket dengelemeli 3 kare süzgeci: titreşimi alır, keskinliği korur"""
    h,w=c.shape[:2]; gc=g8(c); sm=cv2.resize(gc,(w//2,h//2),interpolation=3); acc=c.copy(); ws=np.ones((h,w,1),np.float32); dis=cv2.DISOpticalFlow_create(1); yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    for k in(-1,1):
        n=rd(sh,pas,f+k*A.step)
        if n is None or n.shape!=c.shape: continue
        fl=dis.calc(sm,cv2.resize(g8(n),(w//2,h//2),interpolation=3),None); fl=cv2.resize(fl,(w,h))*2; wn=cv2.remap(n,xx+fl[...,0],yy+fl[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); r=(c.mean()+1e-6)/(n.mean()+1e-6); wn=wn*np.float32(np.clip(r,.7,1.4)); d=np.abs(g8(wn).astype(np.float32)-gc); d=cv2.GaussianBlur(d,(0,0),2); wt=(.75*np.exp(-(d/5.)**2))[...,None].astype(np.float32); acc+=wn*wt; ws+=wt
    return acc/ws
SZ=(1920,1080)
def frame(f):
    t=f/FPS; g=f; sh=shot_at(t); im=rd(sh,'main',f); W,H=map(int,A.size.split('x')) if A.size else (0,0)
    if im is None:
        if sh in('s1','s7'): W0,H0=(W,H) if W else SZ; return finish(np.zeros((H0,W0,3),np.float32),None,t,sh)
        for k in range(1,30):  # kapalı göz: komşu karenin ışığı kapaktan kızıl süzülür
            for q in(f+k*A.step,f-k*A.step):
                if 0<=q<N and shot_at(q/FPS)==sh and os.path.exists(p(sh,'main',q)): im=rd(sh,'main',q); g=q; break
            if im is not None: break
        if im is None: return None
    if A.tf: im=temporal(sh,'main',f,im)
    if sh=='s6' and t>63.5: im=tenduzelt(im,t,readexr(p(sh,'mask',g))[...,0].clip(0,1))  # maske yoksa hata versin: önce maske.py
    v=rd(sh,'vol',f) if 'vol' in PASSES[sh] else None
    if v is not None and A.tf:
        q=[x for x in(rd(sh,'vol',f-A.step),rd(sh,'vol',f+A.step)) if x is not None]; v=(v*2+sum(q))/(2+len(q)) if q else v
    o=finish(im,v,t,sh); return cv2.resize(o,(W,H),interpolation=cv2.INTER_LANCZOS4) if W and o.shape[1]!=W else o
if __name__=='__main__':
    a,b=map(float,A.t.split(',')); F=list(range(int(np.ceil(a*FPS)),int(np.ceil(b*FPS)),A.step)); W,H=map(int,A.size.split('x')) if A.size else readexr(next(f'{D}/{x}' for x in sorted(os.listdir(D)) if '_main_0' in x)).shape[1::-1]; cv2.setNumThreads(1); SZ=(W,H)
    cmd=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r',f'{FPS}/{A.step}','-i','-']+(['-ss',str(a),'-t',str(b-a),'-i',f'{OUT}/ses.wav','-c:a','aac','-b:a','256k'] if A.ses else [])+['-c:v','libx264','-preset','medium','-crf',A.crf,'-x264-params','aq-mode=3:aq-strength=1.0:deblock=-1,-1','-pix_fmt','yuv420p','-r',str(FPS),'-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',A.o]
    pr=subprocess.Popen(cmd,stdin=subprocess.PIPE); miss=0; blk=np.zeros((H,W,3),np.uint8)
    with Pool(4) as P:
        for f,o in zip(F,P.imap(frame,F,chunksize=2)):
            if o is None: miss+=1; r=np.random.default_rng(f).normal(0,1,(H,W,1)); o=np.clip(1.2+r*.9,0,8).astype(np.uint8).repeat(3,2)
            pr.stdin.write(np.ascontiguousarray(o).tobytes())
    pr.stdin.close(); pr.wait(); print('kare',len(F),'çizilmemiş (kapalı göz)',miss)
