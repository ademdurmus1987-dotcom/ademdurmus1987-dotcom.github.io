"""Zaman aralığından kontak tablosu: kontak.py klasör t0 t1 adet sütun çıktı [adım=1] [genişlik=480]"""
import sys,cv2,numpy as np
a=sys.argv[1:]; sys.argv=['x',a[0],'y','--step',a[6] if len(a)>6 else '1']; w0=int(a[7]) if len(a)>7 else 480
import montaj as m
L=[]
for f in np.linspace(float(a[1])*24,float(a[2])*24,int(a[3])):
    f=int(round(f/m.A.step))*m.A.step; o=m.frame(f); o=np.zeros((1080,1920,3),np.uint8) if o is None else o; o=cv2.resize(o,(w0,w0*9//16),interpolation=cv2.INTER_AREA); L.append(cv2.putText(o,f'{f/24:.2f}',(6,16),0,.45,(255,255,255),1))
c=int(a[4])
while len(L)%c: L.append(L[0]*0)
cv2.imwrite(m.OUT+'/'+a[5],np.vstack([np.hstack(L[i:i+c]) for i in range(0,len(L),c)]))
