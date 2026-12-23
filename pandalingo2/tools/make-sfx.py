"""PandaLingo'nun özgün ses efektleri — hepsi burada sıfırdan sentezlenir (örnek/kopya ses yok).
python3 tools/make-sfx.py  →  audio/sfx.bin + audio/sfx.json  (art arda WAV)"""
import numpy as np, io, json, wave, os
from scipy.signal import fftconvolve, butter, sosfilt
SR=44100; rng=np.random.default_rng(7); D=os.path.join(os.path.dirname(__file__),'../audio')
t=lambda d:np.arange(int(d*SR))/SR
N=lambda s:440*2**((['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'].index(s[:-1])-9)/12+int(s[-1])-4)
def filt(x,lo=None,hi=None):
    if lo: x=sosfilt(butter(2,lo,'high',fs=SR,output='sos'),x)
    if hi: x=sosfilt(butter(2,hi,'low',fs=SR,output='sos'),x)
    return x
def at(L,*parts):
    o=np.zeros(int(L*SR))
    for s,x,g in parts:
        i=int(s*SR); x=x[:max(0,len(o)-i)]; o[i:i+len(x)]+=x*g
    return o
def marimba(f,d=.5,b=1.):                       # sıcak tahta tokmak
    x=t(d); y=np.sin(2*np.pi*f*x)*np.exp(-x*7/d*.9)+.32*b*np.sin(2*np.pi*f*3.93*x)*np.exp(-x*32)+.12*b*np.sin(2*np.pi*f*9.2*x)*np.exp(-x*70)
    k=filt(rng.normal(size=len(x)),1500,7000)*np.exp(-x*260)*.18
    return (y+k)*np.minimum(1,x/.0015)
def bell(f,d=1.):                              # cam çan
    x=t(d); return sum(a*np.sin(2*np.pi*f*r*x+p)*np.exp(-x*k/d) for r,a,k,p in ((1,1,5,0),(2,.45,6.5,.3),(3.01,.22,9,.7),(4.2,.10,14,.1),(5.43,.06,20,0)))*np.minimum(1,x/.002)
def glide(f0,f1,d,k=18,shape=2.):
    x=t(d); f=f1+(f0-f1)*np.exp(-x/d*4*shape); ph=2*np.pi*np.cumsum(f)/SR
    return (np.sin(ph)+.18*np.sin(2*ph))*np.exp(-x*k)*np.minimum(1,x/.002)
def click(d=.012,lo=1800,hi=9000): x=t(.04); return filt(rng.normal(size=len(x)),lo,hi)*np.exp(-x/d*4)
def whoosh(d,f0,f1,q=.5):
    x=t(d); n=rng.normal(size=len(x)); out=np.zeros_like(n); steps=24; w=len(n)//steps
    for i in range(steps):
        c=f0*(f1/f0)**(i/steps); seg=slice(max(0,(i-1)*w),(i+2)*w); y=filt(n[seg],c*(1-q*.6),min(18000,c*(1+q))); out[seg]+=y*np.hanning(len(y))
    return out*np.sin(np.pi*x/d)**1.5
def warm(f,d,a=.03,r=.4):                      # yumuşak pirinç/yay katmanı
    x=t(d); y=sum(np.sin(2*np.pi*f*dt*h*x)/h**1.6 for h in range(1,8) for dt in (.997,1,1.003))/3
    return filt(y,None,min(9000,f*7))*np.minimum(1,x/a)*np.minimum(1,(d-x)/r)
IRt=t(.9); IR=filt(rng.normal(size=len(IRt)),300,7000)*np.exp(-IRt*7); IR/=np.sqrt((IR**2).sum())
def room(x,wet=.18,tail=.5):
    x=np.concatenate([x,np.zeros(int(tail*SR))]); return x+wet*fftconvolve(x,IR)[:len(x)]
def ding(ns,gap=.085,d=.8,mal=.8): 
    return [(i*gap,bell(N(n),d),.42) for i,n in enumerate(ns)]+[(i*gap,marimba(N(n)/2,.45),mal*.6) for i,n in enumerate(ns)]
S={}
S['tap']=at(.09,(0,glide(1050,560,.08,60),.7),(0,click(.006),.5))
S['press']=at(.14,(0,glide(520,230,.13,34),.9),(0,click(.008,900,5000),.45))
S['lift']=at(.11,(0,glide(520,1020,.10,34,1.2),.6),(0,click(.005),.3))
S['drop']=at(.13,(0,glide(760,360,.12,38),.8),(.002,click(.009,1200,6000),.5))
S['back']=at(.11,(0,glide(820,440,.10,40),.6),(0,click(.005),.25))
S['slide']=whoosh(.34,500,2600)*.35
S['correct']=room(at(.95,(0,marimba(N('A4'),.4),.5),*ding(['D6','A6'],.10,.75)),.16)
S['match']=room(at(.6,*ding(['E6'],0,.55,1.)),.12,.3)
S['wrong']=room(at(.55,(0,marimba(N('F4'),.35,.5),.8),(.13,marimba(N('C#4'),.42,.5),.9),(.13,warm(N('C#3'),.32,.02,.2),.16)),.1,.25)
S['combo']=room(at(1.5,(0,whoosh(.45,300,7000),.5),*[(.10+i*.055,bell(N(n),.8),.32) for i,n in enumerate(['D5','F#5','A5','D6','F#6','A6','D7'])],(.42,warm(N('D4'),.7,.02,.4),.2),(.42,warm(N('A4'),.7,.02,.4),.2),(.42,warm(N('F#5'),.7,.02,.4),.13)),.25)
S['fanfare']=room(at(3.2,*[(s,warm(N(n),d,.015,.25),g) for s,d,ns,g in ((0,.22,('G4','B4','D5'),.24),(.20,.22,('G4','B4','D5'),.24),(.40,.42,('A4','C#5','E5'),.27),(.80,1.7,('D4','A4','D5','F#5','A5'),.24)) for n in ns],
  *[(.80+i*.07,bell(N(n),1.4),.20) for i,n in enumerate(['D6','F#6','A6','D7','A6','F#7'])],*[(s,marimba(N(n),.5),.5) for s,n in ((0,'G3'),(.2,'G3'),(.4,'A3'),(.8,'D3'))],(.72,whoosh(.5,800,9000),.3)),.3,.8)
S['tick']=at(.05,(0,glide(1500,1250,.045,90),.5),(0,click(.003),.25))
S['stat']=room(at(.5,(0,bell(N('A6'),.45),.4),(0,marimba(N('A5'),.3),.6)),.15,.3)
S['star']=room(at(.8,*[(i*.045,bell(N(n),.6),.3) for i,n in enumerate(['A6','D7','F#7'])]),.25)
def arcade(f=987.77,d=.095):                    # kısa, tok sayaç sesi: 22 ms sonra dörtlü sıçrar (UI Sound Lab: Arcade)
    x=t(d); q=np.cumsum(np.where(x<.022,f,f*1.334))/SR; y=2*np.abs(2*((q+.25)%1)-1)-1
    return -y*np.where(x<.002,x/.002,(.0001/.32)**np.clip((x-.002)/.083,0,1))
S['coin']=arcade()
S['rattle']=at(.42,*[(i*.085,glide(260-20*(i%2),150,.08,45),.7) for i in range(4)],*[(i*.085,click(.012,700,4000),.8) for i in range(4)])
S['chest']=room(at(1.9,(0,glide(180,420,.3,9,.5),.5),(0,whoosh(.5,400,6000),.45),*[(.22+i*.06,bell(N(n),1.1),.27) for i,n in enumerate(['G5','B5','D6','G6','B6','D7','G7'])],(.25,warm(N('G4'),1.2,.03,.8),.2),(.25,warm(N('D5'),1.2,.03,.8),.2),(.25,warm(N('B4'),1.2,.03,.8),.16)),.3)
S['unlock']=room(at(1.,(0,click(.02,500,5000),.8),(.02,glide(300,640,.12,20,1),.6),*[(.10+i*.08,bell(N(n),.7),.3) for i,n in enumerate(['D6','G6','B6'])]),.2)
S['micon']=room(at(.32,(0,marimba(N('D5'),.2,.4),.6),(.08,marimba(N('A5'),.24,.4),.7)),.08,.12)
S['micoff']=room(at(.32,(0,marimba(N('A5'),.2,.4),.5),(.08,marimba(N('D5'),.24,.4),.6)),.08,.12)
S['pop']=at(.12,(0,glide(380,1300,.09,30,1.),.6),(.0,click(.004),.3))
S['boing']=at(.45,(0,np.sin(2*np.pi*np.cumsum(230+130*np.exp(-t(.42)*3)*np.sin(2*np.pi*11*t(.42)))/SR)*np.exp(-t(.42)*8),.6))
def candy(d=.11):                               # yukarı sıçrayan şeker pop (UI Sound Lab: Candy Pop)
    x=t(d); f=340*(920/340)**np.minimum(1,x/.065)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.where(x<.006,x/.006,(.0001/.45)**np.clip((x-.006)/.094,0,1))
S['lift']=candy()                               # bütün düğmeler; en sonda: üsttekilerin gürültü sırası, dolayısıyla öteki sesler değişmesin
# telefon hoparlöründe duyulan seviye (dB): dokunma < cevap < kutlama; konuşma hepsinin üstünde anlaşılır kalır
LV=dict(tick=-26,slide=-24,tap=-22,press=-21,lift=-22,drop=-21,back=-22,pop=-21,rattle=-20,boing=-20,micon=-19,micoff=-20,coin=-18,stat=-18,match=-17,wrong=-18,star=-17,correct=-16,unlock=-16,combo=-16,chest=-16,fanfare=-15)
def heard(x):
    f=lambda y:10*np.log10(np.convolve(y*y,np.ones(4410)/4410).max()+1e-12)
    return .35*f(x)+.65*f(filt(x,500))
blob=b''; ix={}
for k,x in S.items():
    x=np.tanh(x/np.abs(x).max()*1.15)/np.tanh(1.15); x=x*10**((LV[k]-heard(x))/20); pk=np.abs(x).max(); x=x if pk<.85 else np.tanh(x/.85)*.85; f=int(.01*SR); x[-f:]*=np.linspace(1,0,f)
    b=io.BytesIO(); w=wave.open(b,'wb'); w.setparams((1,2,SR,0,'NONE','')); w.writeframes((x*32767).astype('<i2').tobytes()); w.close(); b=b.getvalue()
    ix[k]=[len(blob),len(b)]; blob+=b
open(D+'/sfx.bin','wb').write(blob); json.dump(ix,open(D+'/sfx.json','w')); print(len(blob),len(ix))
