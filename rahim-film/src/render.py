"""Kaldığı yerden devam eden kare render'ı.  python3 render.py <klasör> <genişlik> <adım> <sahneler,virgüllü> [--spp k=v,...]"""
import sys,os,time
import shots; from rf import *; from film import *
D,Wd,STEP,SH=f'{OUT}/{sys.argv[1]}',int(sys.argv[2]),int(sys.argv[3]),sys.argv[4].split(',')
SPP=dict(s1=4,s2=5,s3=6,s4=6,s5=8,s6=10,s7=4,vol=24,bg=48)
for a in sys.argv[5:]: SPP.update({k:int(v) for k,v in(q.split('=') for q in a.split(','))})
os.makedirs(D,exist_ok=True); res=(Wd,Wd*9//16)
def frames(sh):
    a,b=SHOTS[sh]
    for f in range(int(np.ceil(a*FPS-1e-6)),int(np.ceil(b*FPS-1e-6))):
        if f%STEP: continue
        t=f/FPS
        if sh in('s1','s7'):
            if pulse(t,.42)<.004: continue
        elif max(lid(t),lid(t-1/FPS),lid(t+1/FPS))<=.02: continue
        yield f,t
def fn(sh,pas,f): return f'{D}/{sh}_{pas}_{f:05d}.exr'
if __name__=='__main__':
    for sh in SH:
        for pas in PASSES[sh]:
            todo=[(f,t) for f,t in frames(sh) if not os.path.exists(fn(sh,pas,f))]
            if not todo: continue
            r=res if pas=='main' else ((res[0]//4,res[1]//4) if pas=='vol' else (max(res[0]//3,256),max(res[1]//3,144)))
            up=getattr(shots,sh)(pas,r,SPP[sh] if pas=='main' else SPP[pas]); a=time.time()
            for i,(f,t) in enumerate(todo):
                if pas=='main' and 'bg' in PASSES[sh]: shots.BG[0]=fn(sh,'bg',f)
                up(t); tmp=f'{D}/_tmp_{sh}_{pas}.exr'; render(tmp); os.replace(tmp,fn(sh,pas,f))
                print(f'{sh} {pas} {f} {i+1}/{len(todo)} ort {(time.time()-a)/(i+1):.1f}s',flush=True)
    print('BITTI',flush=True)
