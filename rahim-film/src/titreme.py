"""Titreme ölçümü: hareketi telafi edip art arda kare farkına bakar. python3 titreme.py klasör ilk_kare adet"""
import sys,cv2,numpy as np
a=sys.argv[1:]; sys.argv=['x',a[0],'y']
import montaj as m
from film import *
yy,xx=np.mgrid[0:540,0:960].astype(np.float32); D=cv2.DISOpticalFlow_create(1)
def olc(L,ad):
    G=[cv2.resize(m.g8(x),(960,540),interpolation=3) for x in L]; R=[]
    for p,q in zip(G,G[1:]):
        f=D.calc(p,q,None); r=cv2.remap(q,xx+f[...,0],yy+f[...,1],1).astype(np.float32)-p; r-=cv2.GaussianBlur(r,(0,0),30); r=r[30:-30,30:-30]; R.append((r.std(),np.percentile(abs(r),99)))
    print(ad,'std %.2f  %%99 %.2f  en kötü std %.2f'%(*np.mean(R,0),max(x[0] for x in R)))
F=range(int(a[1]),int(a[1])+int(a[2])); sh=shot_at(F[0]/FPS); L=[m.rd(sh,'main',f) for f in F]; olc(L,'ham'); olc([m.temporal(sh,'main',f,x) for f,x in zip(F,L)],'suzgecli')
