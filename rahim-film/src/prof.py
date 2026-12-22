import sys,time; import shots; from rf import *
up=shots.s2('main',(1280,720),1); up(13.); s=bpy.context.scene; c=s.cycles; c.diffuse_bounces=1; c.max_bounces=3; c.use_adaptive_sampling=False
def r(l): a=time.time(); render(OUT+f'/p{l}.exr'); print(l,round(time.time()-a,1),flush=True)
r(0);  c.use_denoising=False; r(1); c.use_denoising=True; c.samples=8; r(8); c.samples=12; r(12); up(13.05); r(13)
from post import finish; import cv2
cv2.imwrite(OUT+'/p.png',np.vstack([finish(readexr(OUT+f'/p{k}.exr'),None,13,'s2')[200:560] for k in(8,12)]))
