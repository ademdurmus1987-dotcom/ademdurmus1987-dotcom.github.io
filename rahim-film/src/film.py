"""Filmin ortak zaman çizelgesi: sahneler, kalp atışları, göz kapağı. Görüntü ve ses aynı dosyayı kullanır."""
import numpy as np
FPS=24; DUR=76.0; N=int(DUR*FPS)
SHOTS=dict(s1=(0,6),s2=(6,18),s3=(18,33),s4=(33,44.5),s5=(44.5,54.5),s6=(54.5,74.1),s7=(74.1,76))
PASSES=dict(s1=['main'],s2=['main','vol'],s3=['main','vol'],s4=['main','vol'],s5=['bg','main'],s6=['bg','main'],s7=['main'])
def shot_at(t):
    for k,(a,b) in SHOTS.items():
        if a<=t<b: return k
    return 's7'
def _beats():
    b=[1.4,3.3,4.9]; t=6.1
    def bpm(t): return np.interp(t,[6,30,33,36,40,43.4,44.4,56,60,70,73],[60,60,68,92,122,142,150,78,64,56,50])
    while t<73.2:
        b.append(round(t,3)); t+=60/bpm(t)
    return [x for x in b if x<72.9]+[74.55]
BEATS=_beats()
def pulse(t,dec=.34):
    """0..1 yumuşak nabız (lub-dub)"""
    v=0.
    for b in BEATS:
        for d,a in((0,1.),(.27,.55)):
            x=t-b-d
            if 0<=x<2: v+=a*min(1,x/.07)*np.exp(-max(0,x-.07)/dec)
    return min(v,1.4)
def ss(t,a,b):
    x=np.clip((t-a)/(b-a),0,1); return x*x*(3-2*x)
def keys(t,ks,ease=True):
    """[(t,v),...] yumuşak ara değer; v sayı ya da dizi"""
    T=[k[0] for k in ks]
    if t<=T[0]: return np.asarray(ks[0][1],float)
    if t>=T[-1]: return np.asarray(ks[-1][1],float)
    i=int(np.searchsorted(T,t,'right'))-1; a,b=ks[i],ks[i+1]; x=(t-a[0])/(b[0]-a[0]); x=x*x*(3-2*x) if ease else x
    return np.asarray(a[1],float)*(1-x)+np.asarray(b[1],float)*x
def spl(t,ks):
    """Monoton kübik (PCHIP): duraksamasız akıcı hareket"""
    from scipy.interpolate import PchipInterpolator
    T=np.array([k[0] for k in ks],float); V=np.array([np.ravel(k[1]) for k in ks],float); v=PchipInterpolator(T,V)(np.clip(t,T[0],T[-1])); return v if v.size>1 else float(v[0])
def wob(t,seed,f=.25):
    """-1..1 organik salınım"""
    r=np.random.default_rng(seed); p=r.random(4)*6.28; q=f*(.6+r.random(4)*1.5)
    return float(np.sum(np.sin(2*np.pi*q*t+p)*[.45,.3,.17,.08]))
def breath(t): return float(np.sin(2*np.pi*t/4.2))
# göz açıklığı 0 kapalı .. 1 açık
LID=[(0,0),(6.0,0),(6.9,.34),(7.5,.30),(8.0,0),(8.35,0),(9.6,.74),(12.0,.82),(17.45,.86),(17.8,0),(18.1,0),(18.7,.95),
 (24.3,1),(24.46,0),(24.54,0),(24.8,1),(32.6,1),(32.9,0),(33.1,0),(33.6,.9),(36.9,.8),(37.6,0),(38.3,0),(39.4,.75),(43.2,1),(44.5,1),
 (44.62,.55),(44.9,0),(45.3,0),(45.9,.34),(46.3,.10),(46.9,.62),(48.3,.72),(48.45,0),(48.55,0),(48.9,.8),(51.0,.85),(51.14,0),(51.24,0),(51.6,.85),(54.2,.8),(54.6,0),(55.1,0),
 (56.3,.72),(59.4,.86),(59.6,0),(59.75,0),(60.3,.9),(66.4,.96),(66.65,0),(66.8,0),(67.3,.97),(70.0,.92),(70.8,.45),(71.3,.62),(72.3,.60),(74.1,0),(76,0)]
def lid(t): return float(keys(t,LID))
