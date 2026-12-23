"""Son işlem: hacim birleştirme, parlama, renk, göz kapağı, gren. Girdi doğrusal ışık."""
import numpy as np, cv2
from film import *
def blur(a,s): return cv2.GaussianBlur(a,(0,0),s,borderType=cv2.BORDER_REPLICATE)
def tone(x): return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)
def expo(t,shot):
    if shot in('s1','s7'): return .30
    if shot=='s2': return float(spl(t,[(6,.50),(9.5,.58),(18,.60)]))
    if shot=='s3': return .66+.10*ss(t,30.6,32)
    if shot=='s4': return .72 if t<37.95 else float(spl(t,[(37.95,.75),(41,.9),(43.2,1.5),(44.1,7.),(44.5,16.)]))
    if shot=='s5': return float(spl(t,[(44.5,9.),(45.9,5.),(46.6,2.9),(48.4,1.95),(50.,1.5),(51.3,1.45),(54.5,1.6)]))
    return float(spl(t,[(54.5,1.9),(56.5,1.35),(58.5,1.05),(71,1.0),(74,.85)]))
def lidmask(h,w,o):
    if o>=.999: return None
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); X=xx/w*2-1; Y=yy/h*2-1; m=.30; yu=m+(-1.75-m)*o; yl=m+(1.60-m)*o
    U=yu+(m-yu)*.42*(1-.62*o)*X**2-.05*X*(1-o); L=yl+(m-yl)*.35*(1-.62*o)*X**2+.04*X*(1-o); s=.045+.10*o**.5
    f=lambda z:1/(1+np.exp(-np.clip(z,-30,30))); return f((Y-U-1.2*s)/(s*.55))*f((L-Y-1.2*s)/(s*.55))
def tenduzelt(im,t,bg=None):
    """S6 kavrama: iki ten birbirine değince ışık öbür yüzeyin içinde kayboluyor ve ten griye dönüyor; temas bölgesinde kırmızı/yeşil oranını doğal ten eğrisine geri çeker. bg: arka plan karesi, verilirse yalnız öndeki ellere uygulanır"""
    a=float(ss(t,63.5,64.5)); 
    if a<=0: return im
    h,w=im.shape[:2]; k=w/1920; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); e=((xx/k-1105)/225)**2+((yy/k-655)/250)**2; m=a*np.clip(1.6-e*1.1,0,1); m=m*m*(3-2*m)
    if bg is not None:
        E=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(int(n*k)|1,)*2); sb=cv2.resize(bg,(480,270)); rg=cv2.dilate(sb,np.ones((9,9)))-cv2.erode(sb,np.ones((9,9)))  # arka planın kendi keskin geçişleri el sanılmasın
        z,rg=(cv2.resize(x,(w,h),interpolation=cv2.INTER_CUBIC) for x in(bg,rg)); d=(np.abs(im-z)/(z+.02+.8*rg.clip(0))).max(-1); q=(blur(d,1.5*k)>.14).astype(np.uint8); q=cv2.morphologyEx(cv2.morphologyEx(q,cv2.MORPH_CLOSE,E(13)),cv2.MORPH_OPEN,E(25))
        for v,lim in((0,2500),(1,20000)):  # küçük delikleri doldur, küçük adacıkları at
            _,lb,st,_=cv2.connectedComponentsWithStats((q==v).astype(np.uint8)); kc=(st[:,4]<lim*k*k); kc[0]=False; q[kc[lb]]=1-v
        m=m*blur(q.astype(np.float32),2.*k)
    b=blur(im,1.6*k)+1e-5; R,G,B=b[...,0],b[...,1],b[...,2]; dk=np.clip((.17-G)/.12,0,1); hi=np.clip((.24-G)/.08,0,1)  # koyu kıvrım daha kızıl, parlak ten olduğu gibi
    tr=2.42+.75*dk; r=R/G; n=np.where(r<tr,tr-(tr-r)*.12,r)/r; q=B/G; tb=.60-.05*dk; nb=np.where(q>tb,tb+(q-tb)*.15,q)/q
    n=1+(n-1)*m*hi; nb=1+(nb-1)*m*hi; g=(.35*R+.6*G)/(.35*R*n+.6*G); g=g**.6
    return im*np.stack([n*g,g,nb*g],-1).astype(np.float32)
_g=np.random.default_rng(1)
def finish(im,vol,t,shot,lids=True,grain=True):
    im=np.nan_to_num(im[...,:3]).astype(np.float32).clip(0,200); h,w=im.shape[:2]; k=w/1280
    if vol is not None: im=im+(3.5 if shot=='s4' and t>37.95 else 20.)*cv2.resize(blur(vol[...,:3],1.2),(w,h),interpolation=cv2.INTER_CUBIC).clip(0)
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); r2=((xx/w-.5)*1.15)**2+((yy/h-.5))**2
    im=im*expo(t,shot); vg=.72 if shot not in('s5',) else .35*ss(t,46,50); 
    if shot=='s4' and t>42: vg*=1-ss(t,42.5,44)
    sm=cv2.resize(im,(w//4,h//4),interpolation=cv2.INTER_AREA).clip(0,12); g=cv2.resize(blur(sm,4.5*k)*.55+blur(sm,15*k)*.45,(w,h),interpolation=cv2.INTER_LINEAR); im=im*.90+g*(.22 if shot=='s5' else .13)
    if shot in('s1','s7'): im=im*np.exp(-r2/.10)[...,None]*np.array([1.,.62,.5],np.float32)
    im=im*(1-vg*np.clip(r2/.5,0,1)**1.1)[...,None]
    if lids:
        o=lid(t) if shot not in('s1','s7') else 1.
        if t>=74.1 or t<6: o=1.
        m=lidmask(h,w,o)
        if m is not None:
            lum=float(np.minimum(im,3).mean()); cl=np.array([.050,.0045,.0018])*lum*np.exp(-r2[...,None]*2.2)*1.3; im=im*m[...,None]+cl.astype(np.float32)*(1-m[...,None])
    if shot=='s4' and t>43.7: im=im+ss(t,43.7,44.4)*np.array([6,5.6,5.])
    if shot=='s5' and t<46.8: im=im+(1-ss(t,44.9,46.8))*np.array([1.1,1.15,1.2])*(1 if not lids else (lidmask(h,w,lid(t))[...,None] if lid(t)<.999 else 1))
    o=tone(im*.8); 
    # hafif filmik renk: gölgeler sıcak, az doygunluk kırpması
    l=o.mean(-1,keepdims=True); o=o*.97+l*.03; o=o+np.array([.004,.0015,.001])*(1-l)*(0. if shot in('s1','s7') else float(ss(t,6,7.4)*(1-ss(t,72.9,74.05))))  # hiçlikte tam siyah
    o=np.where(o<.0031308,o*12.92,1.055*np.power(np.maximum(o,1e-6),1/2.4)-.055)
    if grain: 
        n=np.random.default_rng(int(t*1000)).normal(0,1,(h,w,1)).astype(np.float32); n=blur(n,.6*max(k,.6))[...,None]; o=o+n*.012*(.35+o*(1-o)*2.2)
    return (np.clip(o,0,1)*255+np.random.default_rng(3).random((h,w,1))).clip(0,255).astype(np.uint8)[...,::-1]
