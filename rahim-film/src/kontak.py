"""Zaman aralığından kare kare kontak tablosu: kontak.py klasör t0 t1 adet sütun çıktı"""
import sys,cv2,numpy as np
a=sys.argv[1:]; sys.argv=['x',a[0],'y','--step',a[6] if len(a)>6 else '3']
import montaj as m
L=[]
for f in np.linspace(float(a[1])*24,float(a[2])*24,int(a[3])): 
    f=int(round(f/m.A.step))*m.A.step; o=m.frame(f); L.append((f,o))
h,w=next(o for _,o in L if o is not None).shape[:2]; c=int(a[4]); L=[cv2.putText((o if o is not None else np.zeros((h,w,3),np.uint8)).copy(),f'{f/24:.2f}',(6,16),0,.45,(255,255,255),1) for f,o in L]
while len(L)%c: L.append(L[0]*0)
cv2.imwrite(m.OUT+'/'+a[5],np.vstack([np.hstack(L[i:i+c]) for i in range(0,len(L),c)]))
