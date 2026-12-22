from rf import *; from hand import *; import time,cv2,sys
s=reset((720,640),24); s.cycles.max_bounces=4
kind=sys.argv[1] if len(sys.argv)>1 else 'baby'; k=1 if kind=='baby' else 17.5/6.3
h=Hand(kind,6.3*k)
F=lambda a,b,c:[[0,0,0]]+[[a,b,c]]*4
poses={'rest':dict(),'half':dict(flex=F(25,40,25),thumb=(15,20,15,15)),'fist':dict(flex=F(62,72,45),thumb=(30,40,30,30))}
o=hand_obj(h,skin(kind,wet=.0))
area((-10*k,2*k,-12*k),(0,3*k,0),5*k,900*k*k,(1,.93,.85)); area((9*k,9*k,6*k),(0,3*k,0),4*k,1600*k*k,(1,.8,.65)); 
c=camera((0,2.5,-13),(0,2.5,0),(0,1,0),40); r=[]
for q,p in poses.items():
    t=time.time(); P=h.pose(**p); setco(o,P); tp=time.time()-t
    for sd in(-1,1):
        aim(c,(3*sd*k,2.5*k,sd*13*k),(0,2.5*k,0),(0,1,0)); t=time.time(); render(OUT+'/a.exr'); print(q,round(tp,2),round(time.time()-t,1),flush=True); topng(OUT+'/a.exr',OUT+'/a.png'); r.append(cv2.imread(OUT+'/a.png'))
cv2.imwrite(OUT+f'/el_{kind}.png',np.vstack([np.hstack(r[::2]),np.hstack(r[1::2])]))
