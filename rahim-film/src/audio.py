"""Filmin tüm sesi sıfırdan sentezlenir: kalp, sıvı, anne mırıltısı, ilk nefes, oda ve müzik. film.py zaman çizelgesine bağlıdır."""
import numpy as np, sys
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve,resample_poly
from scipy.io import wavfile
from film import BEATS,DUR,keys,ss
from paths import OUT
SR=48000; N=int(DUR*SR); T=np.arange(N)/SR; R=np.random.default_rng(12); M={}
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def env(ks): k=np.array(ks,float); return np.interp(T,k[:,0],k[:,1])
def nz(n=N): return R.normal(0,1,n)
def norm(x): return x/(np.abs(x).max()+1e-9)
def put(buf,x,t,g=1.):
    i=int(t*SR); x=x[:max(0,len(buf)-i)]; 
    if i>=0 and len(x): buf[i:i+len(x)]+=g*x
def slow(f,seed,lo=0.,hi=1.):
    r=np.random.default_rng(seed); n=int(DUR*f)+4; return lo+(hi-lo)*np.interp(T*f,np.arange(n),r.random(n))
def reverb(x,sec=2.4,bright=4500,seed=1,pre=.018,wid=1.):
    r=np.random.default_rng(seed); n=int(sec*SR); t=np.arange(n)/SR; out=[]
    for c in range(2):
        h=r.normal(0,1,n)*np.exp(-6.5*t/sec); h=lp(h,bright,1); h[:int(pre*SR)]=0; h/=np.sqrt((h**2).sum()); out.append(fftconvolve(x if x.ndim==1 else x[:,c],h)[:len(x)])
    m=(out[0]+out[1])/2; return np.stack([m+(out[0]-m)*wid,m+(out[1]-m)*wid],1)
def st(x,pan=0.): a=(pan+1)*np.pi/4; return np.stack([x*np.cos(a),x*np.sin(a)],1)*1.414
# ---------- kalp
def thump(f0,f1,dur,seed,click=.0):
    n=int(dur*SR); t=np.arange(n)/SR; f=f1+(f0-f1)*np.exp(-t*28); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9.5/dur*.55)*(1-np.exp(-t*260)); x+=.45*np.sin(4*np.pi*np.cumsum(f)/SR+.4)*np.exp(-t*30); r=np.random.default_rng(seed); return x+.35*lp(r.normal(0,1,n),160,2)*np.exp(-t*26)*3
heart=np.zeros(N); whoosh=np.zeros(N); lvl=[(0,.95),(6,.8),(18,.72),(30,.74),(33,.85),(38,1.),(43.6,1.05),(44.45,.9),(44.6,.10),(47,.04),(53,.05),(58,.22),(64,.34),(70,.44),(73.2,.55),(74.4,1.),(76,1.)]
for i,b in enumerate(BEATS):
    g=np.interp(b,*np.array(lvl).T)*(1+.06*R.normal()); put(heart,thump(88,47,.34,i),b,g); put(heart,thump(104,62,.24,900+i),b+.27*(1 if b<34 or b>50 else np.interp(b,[34,42],[1,.72])),g*.62)
    n=int(.62*SR); t=np.arange(n)/SR; put(whoosh,R.normal(0,1,n)*np.sin(np.pi*np.minimum(1,t/.62))**1.6*np.exp(-t*2.2),b+.05,g)
heart=lp(heart,240,2)+.25*bp(heart,90,420,1); M['kalp']=(st(heart)*.9+reverb(heart,1.1,500,3)*.22)*.62
wh=bp(whoosh,60,330,1)*env([(0,0),(5,0),(8,1),(40,1.3),(44.4,1.4),(44.55,0),(60,0),(76,0)]); M['akis']=st(wh)*.45
# ---------- sıvı
br=np.cumsum(nz()); br=hp(br,18,2); br=norm(lp(br,150,2)); br2=norm(lp(hp(np.cumsum(nz()),18,2),130,2)); wat=env([(0,0),(4.8,0),(8,1.),(33,1.),(38,1.2),(44.35,1.5),(44.52,0),(76,0)]); wv=norm(bp(nz(),180,520,1))*slow(.6,5,.05,1)**2
M['sivi']=np.stack([br*slow(.35,6,.5,1),br2*slow(.35,7,.5,1)],1)*wat[:,None]*.30+st(wv*wat)*.045
bub=np.zeros(N)
for t0 in np.sort(R.uniform(7,43,46)):
    d=R.uniform(.05,.16); n=int(d*SR); t=np.arange(n)/SR; f=R.uniform(170,420)*(1+R.uniform(.5,1.6)*t/d); put(bub,np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/d)**2,t0,R.uniform(.1,.5))
for t0,d,g in((18.8,1.8,.9),(21.6,1.,.5),(23.,1.2,.5),(24.4,2.4,.8),(28.6,2.4,.9),(31.0,.5,.7),(33.8,1.6,1.),(36.,1.9,1.1)):
    n=int(d*SR); x=R.normal(0,1,n)*np.sin(np.pi*np.arange(n)/n)**1.5; put(bub,bp(x,140,620,1)*.9,t0,g)
M['kabarcik']=reverb(lp(bub,700,2),1.4,900,8)*.13+st(lp(bub,700,2))*.05
# ---------- mırıltı (ezgi özgün)
NOTE=dict(G3=196.,A3=220.,B3=246.94,C4=261.63,D4=293.66,E4=329.63,Fs4=369.99,G4=392.,A4=440.)
A=[('D4',1),('E4',.5),('G4',1.5),('E4',1),('D4',.5),('B3',1.5),('D4',1),('B3',.5),('A3',1.5),('B3',2.4),(None,.6)]
B=[('D4',1),('E4',.5),('G4',1.5),('A4',1),('G4',.5),('E4',1.5),('D4',1),('E4',.5),('B3',1.2),('A3',.3),('G3',2.9),(None,.1)]
def hum(seq,unit,clear,seed=0,rit=0.):
    r=np.random.default_rng(seed); tot=sum(d for _,d in seq); n=int((tot*unit*(1+rit)+.8)*SR); f=np.zeros(n); a=np.zeros(n); t0=0; last=None; k=0
    for i,(q,d) in enumerate(seq):
        u=unit*(1+rit*2*max(0,(k/tot-.5))); L=int(d*u*SR); i0=int(t0*SR); k+=d
        if q:
            F=NOTE[q]; f[i0:i0+L]=F; e=np.ones(L); at=int(.10*SR); e[:at]=.55+.45*np.linspace(0,1,at); rel=int(min(.16,d*u*.3)*SR); e[-rel:]=np.linspace(1,.55 if i+1<len(seq) and seq[i+1][0] else 0,rel); a[i0:i0+L]=e*(.85+.15*(F/300)); last=F
        else: f[i0:i0+L]=last
        t0+=d*u
    f[int(t0*SR):]=f[int(t0*SR)-1]; f=np.where(f==0,f[f>0][0],f); f=sosfiltfilt(butter(1,3.6,'low',fs=SR,output='sos'),f); a=np.clip(sosfiltfilt(butter(1,5.,'low',fs=SR,output='sos'),a),0,None); t=np.arange(n)/SR
    dr=np.interp(t*3,np.arange(int(t[-1]*3)+3),r.normal(0,1,int(t[-1]*3)+3)); jit=lp(r.normal(0,1,n),30,1); jit/=jit.std(); f=f*(1+.0042*np.sin(2*np.pi*(5.1*t+.15*np.sin(t*1.7)))*np.clip(.4+.6*np.sin(t*.9),0,1)+.0022*dr+.0014*jit); ph=2*np.pi*np.cumsum(f)/SR; x=np.zeros(n)
    fm=((270,70,1.),(1050,160,.10),(2250,260,.045)) if clear else ((270,80,1.),(800,200,.05))
    for h in range(1,15):
        fh=f*h; g=sum(w/(1+((fh-c)/b)**2) for c,b,w in fm)+.012/h; x+=g*np.sin(ph*h+r.random()*6)*h**-.35*(1+.05*lp(r.normal(0,1,n),12,1)*8)
    bre=bp(r.normal(0,1,n),400,2600,1)*.016*(1 if clear else .3); return (x/2.2+bre)*a
hw=np.zeros(N); U=.665; put(hw,hum(A,U,False,1),24.7,1.); put(hw,hum(A[:6],U,False,2),34.2,.55); hw=lp(lp(hw,430,2),620,1)
M['mirilti_rahim']=(reverb(hw,1.7,600,11)*.42+st(hw)*.62)*env([(0,0),(24.5,0),(26,.75),(28.5,1.),(33.5,1.),(38,.5),(40,0),(76,0)])[:,None]*.34
hc=np.zeros(N); put(hc,hum(A,U,True,3),58.2,1.); put(hc,hum(B,U,True,4,rit=.10),66.3,1.)
M['mirilti_kucak']=(st(hc,.12)*.85+reverb(hc,1.5,4200,13)*.20)*env([(0,1),(57,1),(59.5,1.),(72.6,1.),(74.4,.25),(75,0),(76,0)])[:,None]*.56
# ---------- doğum: basınç ve yükselen ses
pr=np.zeros(N)
for c,w,g in((34.9,.9,.8),(37.3,1.1,1.),(39.75,.55,.8),(40.95,.55,.9),(42.3,.6,1.),(43.7,.8,1.2)): pr+=g*np.exp(-((T-c)/w)**2)
rum=norm(lp(hp(np.cumsum(nz()),24,2),95,2)); M['basinc']=st(rum*pr)*.42+st(norm(bp(nz(),70,260,1))*pr)*.09
ris=env([(0,0),(37.5,0),(41,.18),(43.4,.6),(44.42,1.),(44.5,0),(76,0)])**1.5; sw=sum(np.sin(2*np.pi*np.cumsum(f*(1+env([(0,0),(38,0),(44.5,.5)])*k))/SR+i) for i,(f,k) in enumerate(((98,.5),(147,.52),(196.6,.5),(294.5,.5),(392,.53)))); M['yukselis']=(reverb(lp(sw,1800,1),2.2,3000,15)*.05+np.stack([hp(nz(),1800,1),hp(nz(),1800,1)],1)*.018)*ris[:,None]
# ---------- ilk nefes
def noisebreath(d,f0,f1,seed,sh=1.4,inhale=True):
    n=int(d*SR); t=np.arange(n)/n; r=np.random.default_rng(seed); x=r.normal(0,1,n); y=np.zeros(n); w=2048
    a=bp(x,f0*.6,f0*1.7,1); b=bp(x,f1*.6,f1*1.6,1); y=a*(1-t)+b*t; e=np.sin(np.pi*t**(.55 if inhale else .35))**sh; return y*e/ y.std()
def cry(d,f0,seed,br=.25):
    n=int(d*SR); t=np.arange(n)/SR; u=t/d; r=np.random.default_rng(seed); f=f0*(1+.16*np.sin(np.pi*u)**.8-.10*u)*(1+.012*np.sin(2*np.pi*6.5*t+r.random()*6)+.010*np.interp(t*30,np.arange(int(d*30)+3),r.normal(0,1,int(d*30)+3))); ph=2*np.pi*np.cumsum(f)/SR; x=sum(sum(w/(1+((f*h-c)/b)**2) for c,b,w in((1050,260,1.),(1700,320,.55),(3500,600,.22)))*np.sin(ph*h) for h in range(1,13)); return (x+br*bp(r.normal(0,1,n),900,4000,1)*1.4)*np.sin(np.pi*u**.6)**1.2*(1-.35*(np.sin(2*np.pi*9*t)>.6)*0)
nef=np.zeros(N); put(nef,noisebreath(.72,900,2400,21,.8),44.86,.30); put(nef,noisebreath(.30,700,1300,22,1.,False),45.62,.10); put(nef,cry(.55,410,23,.5),46.05,.075); put(nef,noisebreath(.42,900,2000,24,.9),46.72,.15); put(nef,cry(.85,455,25),47.22,.11); put(nef,noisebreath(.4,900,2100,26,.9),48.2,.13); put(nef,cry(.7,430,27),48.72,.085); put(nef,noisebreath(.5,800,1800,28,.9),49.6,.10); put(nef,cry(.5,400,29,.5),50.25,.05)
for i,t0 in enumerate((50.9,51.8,52.7,53.6)): put(nef,noisebreath(.4,800,1500,30+i,1.),t0,.055); put(nef,noisebreath(.4,1100,800,40+i,1.,False),t0+.43,.035)
for i,t0 in enumerate(np.arange(56,73.5,2.9)): put(nef,noisebreath(.9,700,1100,50+i,1.3),t0,.012); put(nef,noisebreath(1.1,1000,600,70+i,1.2,False),t0+1.0,.016)
put(nef,noisebreath(1.5,1000,520,90,1.2,False),72.3,.045); M['nefes']=st(nef,-.05)*.95+reverb(nef,1.0,5000,31)*.16
# ---------- oda
clr=env([(0,0),(44.6,0),(45.0,.35),(46.2,1.),(53.4,1.),(54.7,.0),(76,0)]); air=np.stack([hp(nz(),600,1),hp(nz(),600,1)],1)*.006*clr[:,None]; beep=np.zeros(N)
for t0 in np.arange(45.3,54.6,.92): n=int(.11*SR); t=np.arange(n)/SR; put(beep,np.sin(2*np.pi*988*t)*np.sin(np.pi*t/.11)**.5,t0,.022)
def voice(seed,f0,t0,t1):
    r=np.random.default_rng(seed); y=np.zeros(N); t=t0
    while t<t1:
        d=r.uniform(.09,.24); n=int(d*SR); q=np.arange(n)/SR; f=f0*r.uniform(.88,1.2)*(1+r.uniform(-.12,.12)*q/d); ph=2*np.pi*np.cumsum(f)/SR if np.ndim(f) else 2*np.pi*f*q; F1,F2=r.uniform(320,760),r.uniform(950,2100); x=sum((1/(1+((f*h-F1)/110)**2)+.45/(1+((f*h-F2)/180)**2))*np.sin(ph*h) for h in range(1,16)); put(y,x*np.sin(np.pi*q/d)**.6,t,r.uniform(.5,1.)); 
        if r.random()<.35: k=int(.06*SR); put(y,hp(r.normal(0,1,k),2500,1)*np.hanning(k)*.35,t+d)
        t+=d+(r.uniform(.4,1.1) if r.random()<.17 else r.uniform(.0,.05))
    return y
v1,v2=voice(61,205,46.2,53.6),voice(62,118,47.6,53.); vo=(st(v1,-.55)*.028+st(v2,.6)*.026); vo=np.stack([lp(vo[:,0],1500,1),lp(vo[:,1],1500,1)],1); cl=np.zeros(N)
for t0,d,g in((47.3,.4,.5),(48.9,.5,.5),(50.4,.6,.6),(51.4,1.2,1.),(52.5,1.1,1.2),(53.6,.7,.8),(55.2,.8,.45),(58.6,1.1,.4),(61.4,.9,.35),(65.3,.7,.28),(70.6,.9,.25)): n=int(d*SR); q=np.arange(n)/n; put(cl,bp(R.normal(0,1,n),900,6000,1)*np.sin(np.pi*q)**1.5*(.5+.5*np.abs(np.interp(q*d*22,np.arange(80),R.normal(0,1,80)))),t0,g)
M['oda']=(air+st(beep,.5)+reverb(beep,1.4,5000,41)*.5+(vo+reverb(vo,1.3,2600,42)*.7))*clr[:,None]*1.7; M['kumas']=st(cl)*.045
ear=env([(0,0),(44.5,0),(44.62,1),(46.5,.25),(49,0),(76,0)]); M['cinlama']=st(np.sin(2*np.pi*3150*T)+.6*np.sin(2*np.pi*3163*T))*ear[:,None]*.006
wr=env([(0,0),(54.7,0),(57,1),(72,1),(74.5,0),(76,0)]); M['kucak_odasi']=np.stack([lp(nz(),900,1),lp(nz(),900,1)],1)*.0045*wr[:,None]; bird=np.zeros(N)
for t0 in (56.6,57.1,60.9,61.3,61.55,65.0,69.4,69.8): n=int(.13*SR); t=np.arange(n)/SR; put(bird,np.sin(2*np.pi*np.cumsum(3000+900*np.sin(t*70+t0))/SR)*np.sin(np.pi*t/.13)**2,t0,R.uniform(.4,1))
M['kus']=reverb(lp(bird,3600,1),2.,3500,45)*.006
# ---------- müzik
HZ=lambda m:440*2**((m-69)/12)
def pad(notes,t0,t1,at=2.,rl=2.5,cut=900,g=1.,seed=0):
    n=int((t1-t0+rl)*SR); t=np.arange(n)/SR; r=np.random.default_rng(seed); e=np.clip(t/at,0,1)**1.3*np.clip((t1-t0+rl-t)/rl,0,1)**1.5; o=np.zeros((n,2))
    for m in notes:
        for v in range(4):
            f=HZ(m)*2**(r.normal(0,4.5)/1200)*(1+.0011*np.sin(2*np.pi*r.uniform(.2,5.2)*t+r.random()*6)); ph=2*np.pi*(np.cumsum(f)/SR+r.random()); w=sum(np.sin(ph*h)/h**1.35/(1+(HZ(m)*h/cut)**2) for h in range(1,11)); p=r.uniform(-.8,.8); o+=st(w,p)
    return o*e[:,None]*g/len(notes)**.6*.05
def piano(m,g=1.,d=4.5,seed=0):
    n=int(d*SR); t=np.arange(n)/SR; f=HZ(m); x=np.zeros(n); r=np.random.default_rng(seed+m)
    for h in range(1,11):
        fh=f*h*np.sqrt(1+.00035*h*h); 
        if fh>9000: break
        for dt in(-.35,.4): x+=np.sin(2*np.pi*(fh+dt*h*.25)*t+r.random()*6)*h**-1.75*np.exp(-t*(.75+.55*h)*(f/262)**.5)*.5
    x*=(1-np.exp(-t*170)); k=int(.03*SR); x[:k]+=lp(r.normal(0,1,k),700,1)*np.hanning(k)*.10; return x*g*np.clip((d-t)/.4,0,1)
mus=np.zeros((N,2)); addp=lambda *a,**k:(lambda p,t:mus.__setitem__(slice(int(t*SR),int(t*SR)+len(p)),mus[int(t*SR):int(t*SR)+len(p)]+p[:max(0,N-int(t*SR))]))(pad(*a,**k),a[1])
G=dict(G=(43,55,59,62),Em=(40,52,59,67),D=(42,54,57,62),C=(36,48,55,64),Gd=(43,50,59,67),Am=(45,52,60,64),Cadd=(48,55,62,64))
addp((31,43,50),6.5,14,at=4,cut=420,g=.75,seed=1); addp((36,43,55),14,19,at=2.5,cut=480,g=.75,seed=2); addp((43,50,59),18.5,24.5,at=2.5,cut=600,g=.75,seed=3)
b=3*U
for i,(c,k) in enumerate((('G',1),('Em',1),('D',1),('C',1.3))): addp(G[c],24.7+i*b,24.7+(i+k)*b,at=.9,rl=1.8,cut=620,g=.95+.12*i,seed=10+i)
addp((31,43,46,55),33.4,38,at=2,cut=420,g=1.2,seed=20); addp((30,42,49,54),38,43.9,at=3.5,rl=.55,cut=900,g=1.7,seed=21)
t0=55.6; addp((43,50,62,67),t0,58.4,at=2.4,cut=1100,g=.7,seed=30)
pn=np.zeros(N)
def arp(ch,t,g,d=1.):
    for k,(m,dt) in enumerate(zip(ch,(0,.5,1.,1.5,2.,2.5))): put(pn,piano(m,seed=int(t*10)+k),t+dt*U*d+R.normal(0,.008),g*(1 if k==0 else .72)*(1+.1*R.normal()))
AR=dict(G=(43,55,62,67,71,67),Em=(40,55,59,64,67,64),D=(42,54,62,66,69,66),C=(36,55,60,64,67,64),Cadd=(48,55,62,64,67,64),D2=(38,54,62,66,69,66))
for c,t in((('G'),56.2),): arp(AR[c],t,.30)
for i,c in enumerate(('G','Em','D','C')): addp(G[c],58.2+i*b,58.2+(i+1.05)*b,at=1.,rl=1.8,cut=1250+i*60,g=.85,seed=40+i); arp(AR[c],58.2+i*b,.36)
tb=[66.3]; 
for i in range(4): tb.append(tb[-1]+b*(1+.10*2*max(0,(i+.5)/4-.5)*1.))
for i,c in enumerate(('G','C','Em','Cadd')): addp(G[c],tb[i],tb[i+1]+.1,at=1.,rl=2.2,cut=1500-120*i,g=(1.05,1.15,1.,.8)[i],seed=50+i); arp(AR[c],tb[i],(.42,.42,.36,.28)[i],(tb[i+1]-tb[i])/b)
for k,m in enumerate((43,50,59,62,67)): put(pn,piano(m,d=5,seed=k),73.05+k*.045,.26)
addp((43,55,62,67),72.7,74.2,at=1.,rl=1.7,cut=800,g=.7,seed=60)
M['muzik']=mus*.95+reverb(mus,3.2,3800,51)*.32; pp=lp(pn,2600,1); M['piyano']=(st(pp,-.12)*.62+reverb(pp,2.8,3600,52)*.42)*.34
if __name__=='__main__':
    mix=sum(M.values()); fade=env([(0,1),(75.3,1),(76,0)]); mix*=fade[:,None]; pk=np.abs(mix).max()
    for k,v in M.items(): 
        e=[20*np.log10(np.sqrt((v[int(a*SR):int(c*SR)]**2).mean())+1e-6) for a,c in((0,6),(6,18),(18,33),(33,44.5),(44.5,54.5),(54.5,66),(66,76))]; print(f'{k:16s}',' '.join(f'{x:6.1f}' for x in e))
    g=np.tanh(mix*1.35)/1.35 if pk>.7 else mix; g=g/np.abs(g).max()*.89; print('tepe',pk); wavfile.write(f'{OUT}/ses_ham.wav',SR,(g*32767).astype(np.int16))
