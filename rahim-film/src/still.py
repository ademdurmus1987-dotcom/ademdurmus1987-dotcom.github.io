"""Tek kare denemesi: python3 still.py s2 13.0 [genişlik] [spp]"""
import sys,time,cv2; import shots; from rf import *; from post import finish
n=sys.argv[1]; T=[float(x) for x in sys.argv[2].split(',')]; W=int(sys.argv[3]) if len(sys.argv)>3 else 960; spp=int(sys.argv[4]) if len(sys.argv)>4 else 24
res=(W,W*9//16); lo=(res[0]//4,res[1]//4); L=[]
for pas,r,sp in(('main',res,spp),('vol',lo,32)):
    if pas=='vol' and n not in('s2','s3','s4'): continue
    up=getattr(shots,n)(pas,r,sp)
    for t in T:
        up(t); a=time.time(); render(f'{OUT}/st_{n}_{t}_{pas}.exr'); print(n,t,pas,round(time.time()-a,1),flush=True)
for t in T:
    im=readexr(f'{OUT}/st_{n}_{t}_main.exr'); v=f'{OUT}/st_{n}_{t}_vol.exr'
    vol=readexr(v) if n in('s2','s3','s4') else None
    cv2.imwrite(f'{OUT}/st_{n}_{t}.png',finish(im,vol,t,n,lids='--lid' in sys.argv)); print(im.mean((0,1)),None if vol is None else vol.mean((0,1)))
