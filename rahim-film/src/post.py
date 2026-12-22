"""Son işlem: hacim birleştirme, parlama, renk, göz kapağı, gren. Girdi doğrusal ışık."""
import numpy as np, cv2
from film import *
def blur(a,s): return cv2.GaussianBlur(a,(0,0),s,borderType=cv2.BORDER_REPLICATE)
def tone(x):
    """filmsi eğri (Hable/ACES karışımı)"""
    return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)
GRADE=dict(s1=dict(e=1.),s2=dict(e=.72),s3=dict(e=.66),s4=dict(e=1.),s5=dict(e=1.),s6=dict(e=1.))
def finish(im,vol,t,shot,lids=True,vk=20.):
    im=np.nan_to_num(im).astype(np.float32); h,w=im.shape[:2]; k=w/1280
    if shot=='s4' and t>37.95: vk=3.5
    if vol is not None: im=im+vk*cv2.resize(blur(vol,1.2),(w,h),interpolation=cv2.INTER_CUBIC).clip(0)
    g=blur(im,18*k)*.6+blur(im,60*k)*.4; im=im*.90+g*.13
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); r2=((xx/w-.5)*1.15)**2+((yy/h-.5)*1.0)**2; im=im*(1-.75*np.clip(r2/.5,0,1)**1.1)[...,None]
    im=im*GRADE[shot]['e']; o=tone(im*.8)
    o=np.where(o<.0031308,o*12.92,1.055*np.power(np.maximum(o,1e-6),1/2.4)-.055)
    return (np.clip(o,0,1)*255+.5).astype(np.uint8)[...,::-1]
