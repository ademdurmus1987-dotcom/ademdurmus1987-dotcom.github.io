"""Tek kare denemesi: python3 still.py s2 13.0,14.0 [genişlik] [spp] [--nolid]"""
import sys,time,cv2; import shots; from rf import *; from post import finish; from film import PASSES
n=sys.argv[1]; T=[float(x) for x in sys.argv[2].split(',')]; Wd=int(sys.argv[3]); spp=int(sys.argv[4]); res=(Wd,Wd*9//16); P=lambda t,p:f'{OUT}/st_{n}_{t}_{p}.exr'
for pas in PASSES[n]:
    r=res if pas=='main' else ((res[0]//4,res[1]//4) if pas=='vol' else (max(res[0]//4,384),max(res[1]//4,216))); up=getattr(shots,n)(pas,r,spp if pas=='main' else dict(vol=24,bg=48)[pas])
    for t in T: shots.BG[0]=P(t,'bg'); up(t); a=time.time(); render(P(t,pas)); print(n,t,pas,round(time.time()-a,1),flush=True)
for t in T: cv2.imwrite(f'{OUT}/st_{n}_{t}.png',finish(readexr(P(t,'main')),readexr(P(t,'vol')) if 'vol' in PASSES[n] else None,t,n,lids='--nolid' not in sys.argv))
