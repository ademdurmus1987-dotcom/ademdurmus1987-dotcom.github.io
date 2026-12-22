# "ol." müziği: tamamı numpy ile sentezlenir. 80 BPM, Re majör. o = Re, l = La.
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; DUR=92.0; N=int(SR*DUR); rs=np.random.RandomState(7)
dry=np.zeros((N,2)); wet=np.zeros((N,2))
mf=lambda m:440*2**((m-69)/12)
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x,axis=0)
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=SR,output='sos'),x,axis=0)
def hp(x,f,o=2): return sosfilt(butter(o,f,'high',fs=SR,output='sos'),x,axis=0)
def T(d): return np.arange(int(SR*d))/SR
def put(x,t,g=1.,pan=0.,send=.3):
    i=int(t*SR); 
    if i>=N or i<0: return
    if x.ndim==1: a=(pan+1)*np.pi/4; x=np.stack([x*np.cos(a),x*np.sin(a)],1)*1.2
    n=min(len(x),N-i); dry[i:i+n]+=x[:n]*g*(1-send*.5); wet[i:i+n]+=x[:n]*g*send
def env(n,a,r):
    e=np.ones(n);a=max(1,int(a*SR));r=max(1,int(r*SR));a=min(a,n);r=min(r,n)
    e[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2; e[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2; return e
def bell(m,d=4,br=1.):
    t=T(d);f=mf(m);x=0
    for k,a,dc in [(1,1,1.1),(2.0,.5,1.8),(3.01,.28*br,2.8),(4.16,.16*br,4),(5.43,.10*br,6),(6.8,.06*br,9)]: x=x+a*np.sin(2*np.pi*f*k*t)*np.exp(-t*dc*4/d)
    return x*np.minimum(t/.003,1)*env(len(t),.001,.3)*.4
def pluck(m,d=2.5,bright=.5):
    f=mf(m);t=T(d);x=np.zeros(len(t))
    for k in range(1,14):
        if f*k>14000:break
        x+=np.sin(2*np.pi*f*k*np.sqrt(1+.0004*k*k)*t+k)*(1/k**(1.9-bright))*np.exp(-t*(1.3+k*.75))
    x[:300]*=np.linspace(0,1,300); return x*.45
def pad(ms,d,a=1.2,r=1.5,cut=(500,2200,900),v=5,seed=0):
    n=int(SR*d);t=np.arange(n)/SR;L=np.zeros((n,2));R=np.random.RandomState(seed+len(ms))
    for m in ms:
        for i in range(v):
            f=mf(m+R.uniform(-.09,.09)); ph=R.rand()*2*np.pi; vib=.0025*np.sin(2*np.pi*(4.6+R.rand())*t+ph)
            p=np.cumsum(f*(1+vib*np.minimum(t/1.5,1)))/SR+R.rand(); s=np.zeros(n)
            for k in range(1,1+int(min(18,9000//f))): s+=np.sin(2*np.pi*k*p)/k
            a_=(R.uniform(-.85,.85)+1)*np.pi/4; L[:,0]+=s*np.cos(a_); L[:,1]+=s*np.sin(a_)
    A,B=lp(L,cut[0]),lp(L,cut[1]); w=np.sin(np.pi*np.clip(t/d,0,1))**.8; w=w[:,None]; C=lp(L,cut[2])
    h=np.clip(t/d*2,0,1)[:,None]; x=A*(1-w)*(1-h)+B*w+C*(1-w)*h
    return x*env(n,a,r)[:,None]/(len(ms)**.6*v)*.55
def choir(ms,d,a=1.,r=1.5,seed=1):
    x=pad(ms,d,a,r,(6000,6000,6000),4,seed); y=0
    for f,b,g in [(700,130,1.),(1150,150,.55),(2700,250,.22),(3400,300,.1)]: y=y+bp(x,f-b,f+b,1)*g
    return y*1.7
def sub(m,d,a=.05,r=.5): t=T(d); return np.tanh(1.4*np.sin(2*np.pi*mf(m)*t)+.25*np.sin(4*np.pi*mf(m)*t))*env(len(t),a,r)*.5
def noise(d,seed=0): return np.random.RandomState(seed).randn(int(SR*d))
def boom(f0=95,f1=38,d=1.6,k=1.):
    t=T(d);f=f1+(f0-f1)*np.exp(-t*16);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3.2/d*1.6); nz=lp(noise(d,3),900)*np.exp(-t*28)*.9*k
    return np.tanh((x+nz)*1.5)*env(len(t),.001,.2)*.8
def click(seed,g=1): t=T(.09); x=bp(noise(.09,seed),1500+rs.rand()*800,6500)*np.exp(-t*110)+.5*np.sin(2*np.pi*190*t)*np.exp(-t*70); x[int(.045*SR):]+=.35*bp(noise(.09,seed+9),2500,7000)[:len(x)-int(.045*SR)]*np.exp(-T(.09)[:len(x)-int(.045*SR)]*160); return x*.5*g
def sweep(d,f0,f1,q=.35,curve=1.,seed=5,shape='rise'):
    n=int(SR*d);x=np.stack([noise(d,seed),noise(d,seed+1)],1);out=np.zeros((n,2));H=2048;w=np.hanning(2*H)[:,None]
    for i in range(0,n-2*H,H):
        u=(i+H)/n;f=f0*(f1/f0)**(u**curve); fr=np.fft.rfftfreq(2*H,1/SR); g=np.exp(-(np.log(np.maximum(fr,1)/f)/q)**2)[:,None]; out[i:i+2*H]+=np.fft.irfft(np.fft.rfft(x[i:i+2*H]*w,axis=0)*g,axis=0)
    u=np.linspace(0,1,n); e={'rise':u**2.2*np.minimum((1-u)*30,1),'fall':(1-u)**2*np.minimum(u*40,1),'hump':np.sin(np.pi*u)**2}[shape]
    return out*e[:,None]*2.2
B=.75
# ── 0-12: hiçlik, "ol", düşüş, çizgi ──
for i in range(4): put(bell(74+12,.5,.2),i*1.5,.012,0,.5)
room=lp(noise(13,21),180); put(room*env(len(room),2,2),0,.05,0,.2)
put(click(1),3.0,.5,-.15,.12); put(bell(62,5),3.0,.42,-.2,.55); put(sub(38,3,.02,2.),3.0,.10,0,.2)
put(click(2),4.5,.35,.15,.12); put(bell(69,5),4.5,.40,.2,.55)
t=T(1.25); g=np.sin(2*np.pi*np.cumsum(440*2**(-(t/1.2)**2.5*2.2))/SR)*.12*env(len(t),.3,.06); put(g,6,.6,.25,.4)
put(boom(110,34,2.6),7.2,.95,0,.35); put(boom(80,50,.5),7.55,.22,0,.3); put(bell(62,3),7.72,.14,-.1,.6)
put(sweep(1.6,3000,250,.5,1,31,'fall'),7.5,.16,0,.4)
t=T(1.4); put(np.sin(2*np.pi*np.cumsum(294*2**(-t*.9))/SR)*env(len(t),.4,.7)*.1,8.6,.7,0,.6)
for i,b in enumerate([9.75,10.5,11.25]):
    x=pluck(38,3,1.1)+.6*pluck(50,3,.9); put(x,b,.42+.18*i,0,.5); put(boom(60,36,.9,.2),b,.3+.12*i,0,.3)
put(pad([38,45,50],3.6,2.8,.4,(200,700,1500),5,2),9.0,.5,0,.4); put(sweep(2.6,200,5000,.7,1.4,41),9.45,.45,0,.5)
# ── akorlar (3 sn'lik ölçüler) ──
CH=[(12,[38,45,54,57,62,66,69,74]),(15,[37,45,52,57,61,64,69,73]),(18,[35,42,50,54,59,62,66,71]),(21,[31,43,50,55,59,62,66,69]),
(24,[38,45,54,57,62,66,69,74]),(27,[40,43,52,55,59,64,67,71]),(30,[42,45,50,57,62,66]),(33,[43,50,59,62,66,69]),
(36,[45,52,57,61,64,69,71]),(39,[38,50,57,62,66,69,74,76]),(42,[35,47,54,59,62,66,71,74]),(45,[31,43,50,59,62,67,71,74]),
(48,[33,45,52,57,62,64,69]),(51,[35,47,54,57,62,66]),(54,[35,47,54,62]),(57,[31,43,50,59]),(60,[38,45,54,57,64]),(63,[43,50,59,62,66])]
LV={12:1.25,15:1.15,18:.8,21:.95,24:1.25,27:1.15,30:.55,33:.5,36:.65,39:1.0,42:1.15,45:1.35,48:.9,51:.5,54:.28,57:.3,60:.36,63:.45}
for c,ms in CH:
    l=LV[c]; put(pad(ms,3.9,.35 if c in(12,24,42) else .8,1.1,(700,900+2600*l,900+900*l),5,c),c-.05,.95*l,0,.45); put(sub(ms[0],3.3,.05,.5),c,.42*min(l,1.),0,.05)
    if l>=.95: put(choir([m for m in ms if m>=57],4,.5,1.2,c),c-.1,.95*l,0,.6)
# doğuş
put(boom(120,32,3.2),12,1.1,0,.4); put(hp(sweep(4,9000,4000,.9,1,51,'fall'),3000),12,.35,0,.6)
for i,m in enumerate([62,66,69,74,78,81]): put(bell(m,5),12+i*.09,.16,(i-2.5)*.25,.7)
# deniz: dalga + arp
for i in range(6): put(sweep(3.6,350,1500,.8,1,60+i,'hump'),14.3+i*1.6,.20+.02*i,0,.3)
def arp(t0,t1,step,vel,oc=12,pat=(0,2,4,1,3,5,4,2),f=pluck,**k):
    i=0;t_=t0
    while t_<t1-1e-6:
        ms=[c for s,c in CH if s<=t_+1e-6][-1]; up=[m for m in ms if m>=54]; m=up[pat[i%len(pat)]%len(up)]+oc; put(f(m,**k),t_,vel*(1 if i%4==0 else .7)*(.9+.2*rs.rand()),np.sin(i*.9)*.6,.45); i+=1; t_=t0+i*step
arp(15,24,B/4,.17,12,d=1.4,bright=.6); arp(24,30,B/4,.20,12,d=1.4,bright=.9)
# dağlar
put(sweep(3,200,3500,.7,1.5,71),21.,.5,0,.4)
for i,b in enumerate([24,24.75,25.5,26.25]): put(boom(130,33+i,2.4,1.4),b,1.05+.08*i,0,.4); put(sweep(1.2,1200,200,.8,1,80+i,'fall'),b,.45,0,.3)
def drums(t0,t1,l):
    b=t0;i=0
    while b<t1-1e-6:
        p=i%8
        if p in(0,3,6): put(boom(120,48,.7,1.2),b,.55*l,-.15,.25)
        if p in(2,5,7): put(boom(190,90,.35,1.6),b,.26*l,.3,.3)
        put(hp(noise(.05,i),7000)*np.exp(-T(.05)*90),b,.05*l,.4*(-1)**i,.15); i+=1; b=t0+i*B/2
drums(27,30,1.); drums(39.75,42,.55); drums(42,48,1.05)
# tohum
t=T(2.25); put(np.sin(2*np.pi*np.cumsum(1400*2**(-(t/2.25)**2*2.25))/SR)*env(len(t),.2,.02)*.16,30.75,.8,.1,.5)
t=T(.5); put(np.sin(2*np.pi*np.cumsum(500+900*(1-np.exp(-t*30)))/SR)*np.exp(-t*12)*.4,33,.6,0,.8); put(boom(80,40,1.2,.3),33,.5,0,.4)
for i in range(5): put(bell(74+[0,4,7,12,16][i],3,.6),33+i*.28,.13-.015*i,(-1)**i*.5,.8)
# ağaç: yükselen çelesta
sc=[62,64,66,69,71,74,76,78,81,83,86,88,90,93]; k=0;t_=33.75
while t_<41.9:
    u=(t_-33.75)/8.2; j=int(u*8)+[0,2,1,3,2,4,3,5][k%8]; put(bell(sc[min(j,13)],1.8,.5),t_,.10+.07*u,np.sin(k*1.7)*.7,.55)
    if rs.rand()<u*.9: put(pluck(sc[min(j+2,13)],1.2,.4),t_+B/8,.10*u+.03,np.cos(k*2.3)*.8,.5)
    k+=1; t_=33.75+k*B/(2 if u<.35 else 4)
for i in range(70): put(bell(rs.choice([86,88,90,93,95,98]),.7,.2),39+3*rs.rand()**.7,.022,rs.uniform(-.9,.9),.6)
put(sweep(2.6,400,6000,.7,1.5,91),39.4,.4,0,.5)
# kuşlar
put(boom(130,34,2.6,1.2),42,1.0,0,.4); put(boom(130,31,2.6,1.2),45,1.0,0,.4)
fl=np.zeros((int(8*SR),2)); 
for i in range(900):
    p=int(min(7.8,rs.gamma(3,1.0))*SR); x=bp(noise(.05,500+i%40),700+rs.rand()*600,3800)*np.hanning(int(.05*SR)); a_=rs.rand()*np.pi/2; fl[p:p+len(x)]+=np.outer(x,[np.cos(a_),np.sin(a_)])*rs.uniform(.3,1)
put(fl,42.1,.17,0,.35)
arp(42,48,B/4,.20,12,d=1.2,bright=.9)
MEL=[(42,78,1.5),(43.5,81,1.5),(45,83,2.25),(47.25,81,.75),(48,76,1.5),(49.5,74,3)]
for a_,m,d in MEL: put(pad([m,m-12],d+.9,.12,.8,(3000,5200,3000),6,m),a_,.62,.0,.5)
# gece
for i in range(26): put(bell(rs.choice([86,90,93,95,98,102]),1.6,.2),48.5+9*rs.rand(),.028,rs.uniform(-.9,.9),.85)
for t_,m in [(51,66),(51.75,69),(52.5,74),(54,73),(54.75,69),(57,62),(57.75,66),(59.25,69),(60,76),(61.5,74),(62.25,69),(63,71),(63.75,74)]: put(pluck(m,4,.25)+.3*bell(m,4,.3),t_,.30,-.1,.65)
# meyve, insan
t=T(.75); put(np.sin(2*np.pi*np.cumsum(1100-700*t/.75)/SR)*env(len(t),.1,.01)*.1,55.5,.6,0,.4)
for b,g in [(56.25,.6),(56.67,.3),(56.91,.15)]: put(boom(170,75,.35,.5),b,g,0,.3); put(bell(74,1.2),b,.12*g/.6,0,.5)
for b,m in [(57,57),(58.5,62),(58.6,64),(59.25,66),(59.35,69)]: put(pluck(m+12,1.5,1.),b,.30,0,.35); put(click(int(b*10)),b,.12,0,.2)
hb=57.75
while hb<68.3: put(boom(62,44,.3,.12),hb,.42,0,.08); put(boom(56,40,.3,.1),hb+.2,.28,0,.08); hb+=1.5
# çizim: cam ses tam tur atar
t=T(2.35);u=np.clip(t/2.25,0,1); f=mf(74)*2**(np.sin(np.pi*u)*7/12); p=2*np.pi*np.cumsum(f)/SR; put((np.sin(p)+.35*np.sin(2.01*p)+.12*np.sin(3.98*p))*env(len(t),.15,.15)*.2,64.5,.75,.1,.65)
put(bp(noise(2.3,77),3500,9000)*env(int(2.3*SR),.2,.2),64.5,.035,.1,.3); put(bell(74,4),66.75,.40,-.1,.7)
t=T(1.05);f=mf(88)*2**(-(t/1.05)*7/12);p=2*np.pi*np.cumsum(f)/SR; put((np.sin(p)+.3*np.sin(2*p))*env(len(t),.08,.05)*.18,67.3,.7,.3,.65); put(bell(81,5),68.3,.42,.25,.75); put(bell(69,5),68.3,.25,.1,.7)
# ── dalış: her dünya bir ton yukarı ──
def tau(t):
    u=np.clip((t-69)/12,0,1); return 5*((1-.28)*u**1.75+.28*u*u*(3-2*u))
g_=np.linspace(69,81,24001); tv=tau(g_); X=[69.]+[float(np.interp(k,tv,g_)) for k in range(1,5)]+[81.]; print('dünya geçişleri',[round(x,2) for x in X])
prog=[[38,50,57,62,66,69],[40,52,59,64,68,71],[42,54,61,66,70,73],[44,56,63,68,72,75],[46,58,65,70,74,77]]
for k in range(5):
    a_,b=X[k],X[k+1]; d=b-a_; l=.55+.17*k
    put(pad(prog[k],d+.8,.5 if k==0 else .15,.7,(700,2000+900*k,1500+700*k),5,100+k),a_-.05,1.0*l,0,.45); put(choir([m for m in prog[k] if m>56],d+.8,.4,.7,120+k),a_,.9*l,0,.55); put(sub(prog[k][0],d,.03,.2),a_,.42*l,0,.05)
    if k: put(boom(130,34,2.2,1.4),a_,1.0,0,.4); put(hp(sweep(2.2,8000,3500,.9,1,140+k,'fall'),2500),a_,.28,0,.5)
    s=min(1.9,d); put(sweep(s,300,5500,.55,1.3,130+k),b-s,.30+.06*k,0,.35)
    n=0;q=a_; st=B/4
    while q<b-.02: up=[m for m in prog[k] if m>=57]; put(pluck(up[[0,1,2,3,2,1][n%6]%len(up)]+12,1.,.8),q,(.12+.04*k),np.sin(n)*.7,.4); n+=1; q=a_+n*st
b=X[1];i=0
while b<81: put(boom(120,48,.6,1.3),b,.42+.05*tau(b),0,.2); i+=1; b+= B/2 if b<76.5 else B/4
# ── harfler: kaba, dijital, gittikçe seyrelen ──
for i in range(8):
    b=81+i*.375; l=1-i*.085; ms=[62,69,74,78,81,86]; x=0;t=T(.36)
    for m in ms[:max(2,6-i//1)]: x=x+np.sign(np.sin(2*np.pi*mf(m-(12 if i%2 else 0))*t))
    q=2+i; h=1+i*4; x=np.repeat(x[::h],h)[:len(t)]; x=lp(x,5200-i*420)*np.exp(-t*(7+i))*env(len(t),.002,.05)
    put(x,b,.085*l,(-1)**i*.35,.25); put(boom(140,46,.55,1.4),b,.75*l,0,.15); put(click(200+i),b,.5,(-1)**i*.3,.1)
# ── kapanış ──
put(click(1),84,.5,-.15,.12); put(bell(62,6),84,.44,-.2,.6); put(sub(38,4,.02,3),84,.12,0,.2); put(click(2),84.375,.4,.15,.12); put(bell(69,6),84.375,.42,.2,.6)
for i,c in enumerate('sıra sende'): put(click(300+i),86.25+i*.13,.32 if c!=' ' else .42,.1*np.sin(i),.12)
put(pad([50,57,62,66,69],5.2,2,2.6,(400,1100,500),5,9),86.6,.36,0,.6); put(bell(74,4,.4),88,.13,0,.8); put(bell(78,4,.4),89.5,.07,.2,.8)
# ── yankı + master ──
ir=np.stack([noise(4.2,901),noise(4.2,902)],1); t=T(4.2)[:,None]; ir=lp(ir,7500)*np.exp(-t*1.55)*.55+hp(lp(ir,2600),120)*np.exp(-t*1.0)*.45; ir[:int(.018*SR)]*=np.linspace(0,1,int(.018*SR))[:,None]; ir/=np.sqrt((ir**2).sum(0))
W_=np.stack([fftconvolve(hp(wet,110)[:,c],ir[:,c])[:N] for c in(0,1)],1)
mx=hp(dry+W_*1.05,24)
# çizim bittiğinde nefes: 68.5-69
tt=np.arange(N)/SR; duck=1-.55*np.exp(-((tt-68.9)/.28)**2); mx*=duck[:,None]; W0=1-np.clip((tt-90.9)/1.05,0,1); mx*=(W0**1.5)[:,None]
from scipy.ndimage import maximum_filter1d,uniform_filter1d
mx/=np.percentile(np.abs(mx),99.9); mx=mx*.95; pk=np.abs(mx).max(1); gr=np.minimum(1,.86/np.maximum(maximum_filter1d(pk,int(.012*SR)),1e-6)); gr=uniform_filter1d(gr,int(.012*SR)); mx*=gr[:,None]; mx=np.tanh(mx*1.12)/np.tanh(1.12)*.93
for a_ in range(0,92,6): s=mx[a_*SR:(a_+6)*SR]; print(a_,'rms dB',round(20*np.log10(np.sqrt((s**2).mean())+1e-9),1),'pk',round(np.abs(s).max(),2))
wavfile.write('score.wav',SR,(mx*32767).astype(np.int16))
