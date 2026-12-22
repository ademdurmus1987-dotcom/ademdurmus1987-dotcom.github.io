"""Uzay kolonizasyonu ile dallanan damar ağı dokuları (tamamen prosedürel)."""
import os; os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import numpy as np, cv2
from scipy.spatial import cKDTree
from paths import ASSETS
def grow(rng,W,H,natt,roots,step,infl,kill,dirs=None,iters=700):
    A=rng.random((natt,2))*[W,H]; pos=[np.array(r,float) for r in roots]; par=[-1]*len(pos); alive=np.ones(natt,bool)
    P=np.array(pos); par=list(par)
    for it in range(iters):
        idx=np.where(alive)[0]
        if len(idx)<natt*.01: break
        t=cKDTree(P); d,j=t.query(A[idx],distance_upper_bound=infl); ok=np.isfinite(d); 
        if not ok.any(): break
        v=A[idx[ok]]-P[j[ok]]; v/=np.linalg.norm(v,axis=1,keepdims=True)+1e-9
        S=np.zeros_like(P); np.add.at(S,j[ok],v); c=np.bincount(j[ok],minlength=len(P)); g=np.where(c>0)[0]
        D=S[g]/c[g,None]+rng.normal(0,.28,(len(g),2)); D/=np.linalg.norm(D,axis=1,keepdims=True)+1e-9
        N=P[g]+D*step; dd,_=t.query(N); keep=dd>step*.35; N=N[keep]; g=g[keep]
        if len(N)==0: break
        P=np.vstack([P,N]); par+=list(g)
        d,_=cKDTree(N).query(A[idx]); alive[idx[d<kill]]=False
    par=np.array(par); flow=np.ones(len(P))*0; ch=np.bincount(par[par>=0],minlength=len(P)); flow[ch==0]=1
    for i in range(len(P)-1,-1,-1):
        if par[i]>=0: flow[par[i]]+=flow[i]
    return P,par,flow
def draw(shape,P,par,flow,sc,wmin,wexp,wmax):
    im=np.zeros(shape,np.float32); w=np.clip(wmin*flow**wexp,wmin,wmax); S=16
    Ps=P.copy()
    for _ in range(3):
        c=np.zeros_like(Ps); n=np.zeros(len(Ps)); m=par>=0; np.add.at(c,par[m],Ps[m]); np.add.at(n,par[m],1); c[m]+=Ps[par[m]]; n[m]+=1; Ps=.5*Ps+.5*c/np.maximum(n,1)[:,None]
    for i in np.argsort(flow):
        if par[i]<0: continue
        a=tuple(int(q) for q in Ps[i]*sc*S); b=tuple(int(q) for q in Ps[par[i]]*sc*S); t=max(1,int(round(w[i]*sc))); al=min(1,w[i]*sc/1.0)*(.35+.65*min(1,w[i]/wmax*3))
        cv2.line(im,a,b,float(al),t,cv2.LINE_AA,4)
    return im
def make(name,seed,W=4096,H=3072):
    rng=np.random.default_rng(seed); w,h=W/4,H/4
    e=lambda: [(0,rng.random()*h),(w,rng.random()*h),(rng.random()*w,0),(rng.random()*w,h),(0,rng.random()*h),(w,rng.random()*h)]
    P,pa,f=grow(rng,w,h,1500,e(),6,110,16); big=draw((H,W),P,pa,f,4,.7,.42,8.5)
    P,pa,f=grow(rng,w,h,14000,list(P[rng.choice(len(P),150)])+e(),3,34,5.5); cap=draw((H,W),P,pa,f,4,.28,.36,2.2)
    big=cv2.GaussianBlur(big,(0,0),3)*.7+cv2.GaussianBlur(big,(0,0),12)*.6; cap=cv2.GaussianBlur(cap,(0,0),1.1)
    m=np.zeros((H,W),np.float32)
    for o in range(6):
        k=2**(o+2); m+=cv2.resize(rng.normal(size=(k*3,k*4)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)/1.7**o
    m=(m-m.mean())/m.std()*.18+.5
    q=lambda a:(np.clip(a,0,1)*255).astype(np.uint8)
    cv2.imwrite(f'{ASSETS}/{name}.png',np.dstack([q(m),q(cap),q(big)]))  # B=benek G=kılcal R=büyük
def combine():
    """Duvar için tek harita: R=damar yoğunluğu G=doku kalınlığı B=kabartma"""
    A=cv2.imread(f'{ASSETS}/damar_a.png').astype(np.float32)/255; Bm=cv2.imread(f'{ASSETS}/damar_b.png').astype(np.float32)/255; H,W=A.shape[:2]
    def samp(I,sx,sy,ox,oy):
        x=(np.arange(W)/W*sx+ox)%2; y=(np.arange(H)/H*sy+oy)%2; x=np.where(x>1,2-x,x); y=np.where(y>1,2-y,y)
        mx,my=np.meshgrid((x*(W-1)).astype(np.float32),(y*(H-1)).astype(np.float32)); return cv2.remap(I,mx,my,cv2.INTER_LINEAR)
    B=samp(Bm,1.7,1.7,.13,.21); C=samp(Bm,4.3,3.7,.5,.1); b,g,r=0,1,2
    ves=1.25*A[...,r]+.62*A[...,g]+.55*B[...,r]+.30*B[...,g]; thick=.9*A[...,b]+.7*B[...,b]+.45*C[...,b]
    h=.10*A[...,r]+.03*A[...,g]+.22*B[...,b]+.10*C[...,b]+.022*C[...,g]+.02*B[...,r]
    import OpenEXR
    OpenEXR.File({'compression':OpenEXR.ZIPS_COMPRESSION,'type':OpenEXR.scanlineimage},{'RGB':np.dstack([ves,thick,h]).astype(np.float16)}).write(f'{ASSETS}/duvar.exr')
if __name__=='__main__': 
    os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
    from concurrent.futures import ProcessPoolExecutor as X
    with X(2) as x: list(x.map(make,['damar_a','damar_b'],[3,11]))
    combine()
