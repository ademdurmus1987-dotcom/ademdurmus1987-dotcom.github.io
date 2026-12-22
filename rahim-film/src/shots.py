"""Sahne sahne kurulum ve kare güncelleme. setup(pas,res,spp) -> update(t)"""
from film import *; from rf import *
import womb as W
def head(t,amt=1.):
    """nefes + kafa salınımı (birim yön sapması, konum)"""
    return np.array([.030*wob(t,1,.12),0,.024*wob(t,2,.13)+.010*breath(t)])*amt, np.array([.18*wob(t,3,.10),.10*breath(t),.14*wob(t,4,.12)+.06*breath(t)])*amt
def s2(pas,res,spp):
    w=W.Womb(pas,res,spp,cord=False,hands=False)
    def up(t):
        p=pulse(t); sw=spl(t,[(6,-.9),(9,-.8),(12.5,-.1),(15,.75),(18,1.1)])
        setco(w.wall,w.wallpos(t+.12*p,squeeze=.012*p))
        w.key.location=(-8+sw*13,27,12-abs(sw)*4); aimo(w.key,(sw*3,14,1)); w.light(k=(.50+.75*p)*spl(t,[(6,.55),(9,.8),(13,1.),(18,1.05)]),k2=.35+.35*p,fill=.10+.05*p,pt=.35+.4*p)
        w.part.update(t,drift=(sw*.5,0,0)); w.near.update(t,drift=(sw*.9,0,0)); d,l=head(t); pan=spl(t,[(6,-.10),(9,-.12),(13,.05),(18,.42)]); tl=spl(t,[(6,.10),(10,.04),(18,-.07)])
        aim(w.cam,l,l+np.array([np.sin(pan)+d[0],np.cos(pan),tl+d[2]]),roll=.05*wob(t,6,.08)+.08)
        dof(w.cam,spl(t,[(6,5.),(8.3,5.),(10.6,11.5),(12.5,13.2),(18,12.2)]),.22+.35*(1-ss(t,8.4,10.6)))
    return up
def aimo(o,look): aim(o,tuple(o.location),look,(.01,.02,1))
from hand import xf,nrm
def orient(t,ks):
    """[(t,loc,parmak yönü,avuç yönü)] -> 4x4"""
    v=spl(t,[(k[0],np.concatenate([k[1],nrm(np.array(k[2],float)),nrm(np.array(k[3],float))])) for k in ks]); return xf(v[:3],v[3:6],v[6:9])
def fingers(o,sp=1.,cup=1.,seed=0,t=0):
    """o: 5 parmağın kapanma oranı (0 düz .. 1 yumruk) -> pose argümanları, küçük bağımsız titreşimle"""
    o=np.asarray(o,float)+np.array([.035*wob(t,40+seed+i,.35) for i in range(5)]); f=np.stack([o*66,o*80*cup,o*46*cup],1)-np.array([[7,2,0]]*5)*(1-o[:,None]); f[0]=0
    s=np.array([0,-5,-1,3,8.])*sp*(1-o); th=o[0]; return dict(flex=f,spread=s,thumb=(-6+34*th,-4+44*th,2+30*th,2+26*th))
def stag(t,ks,d=.09):
    """parmaklar küçük gecikmeyle: serçeden işarete"""
    return np.array([float(keys(t-d*i,ks)) for i in(1.2,3,2,1,0)])
def s3(pas,res,spp):
    w=W.Womb(pas,res,spp); lut=np.argmin((w.TH-.06)**2+(w.PH-.02)**2)
    def up(t):
        p=pulse(t); app=ss(t,26.0,28.4); push=ss(t,27.9,29.0)*.75+.12*wob(t,31,.2)*ss(t,28.5,29); touch=ss(t,30.6,31.3)
        C0=w.D[lut]*13.9
        WP=w.wallpos(t+.12*p,squeeze=.010*p,calm=1.,press=(C0,push-.35*touch,5.2)); setco(w.wall,WP)
        w.key.location=(-1.5+1.5*wob(t,8,.06),31,7.5); aimo(w.key,(.6,14,.5)); warm=1+.35*touch*p+.25*touch
        w.light(k=(.75+.60*p)*warm,k2=.30+.25*p,fill=.17+.06*p,pt=.35+.4*p); w.part.update(t+3); w.near.update(t+5)
        # anne eli
        f=nrm(np.array([spl(t,[(25.6,.45),(28.5,.20),(33,.12)]),.03,.99])); off=spl(t,[(25.6,11.),(27.2,3.2),(28.4,.55),(33,.5)]); sl=spl(t,[(25.6,-7),(27.4,-1.6),(28.6,0),(31.4,.0),(33,.25)])
        mc=C0+np.array([0,off-push*.9+.35*touch,0])+np.array([sl,0,sl*1.2]); w.mo.hide_render=t<25.6
        cur=.14+.10*(1-app)+.05*np.sin(max(0,t-29)*1.7)*ss(t,29,30)*(1-touch)
        setco(w.mo,w.conform(w.m.place(w.m.pose(**fingers([.1,cur,cur*.9,cur,cur*1.1],.9,seed=9,t=t)),xf(mc-f*9.4+np.array([spl(t,[(28,-.6),(30.5,-.15)]),.9,0]),f,(0.02,-1,.04))),WP,1,gap=.12,soft=.2,rigid=.25,mask=w.m.V[:,1]>4))
        # bebek eli
        K=[(17,(6.2,8.6,-12.5),(-.35,.1,1),(-.45,-.9,0)),(19.0,(4.6,9.0,-8.0),(-.28,.05,1),(-.40,-.9,0)),(20.6,(2.5,9.6,-3.9),(-.16,.02,1),(-.28,-.96,0)),(22.6,(2.1,9.5,-3.5),(-.12,-.02,1),(-.2,-.97,.05)),(24.6,(2.5,9.4,-4.1),(-.16,.05,1),(-.4,-.9,0)),
           (26.6,(3.3,9.4,-5.0),(-.22,.18,1),(-.85,-.5,0)),(28.6,(3.0,9.9,-4.6),(-.16,.28,1),(-.97,.25,0)),(30.0,(1.6,11.0,-3.2),(-.06,.20,1),(-.35,.94,-.2)),(31.05,(.75,11.4,-2.75),(.0,.24,1),(-.03,1,-.24)),(33,(.72,11.45,-2.65),(.0,.25,1),(-.02,1,-.25))]
        X=orient(t,K); X[:3,3]+=np.array([.10*wob(t,21,.2),.05*wob(t,22,.2),.12*wob(t,23,.22)])*(1-touch)
        o=stag(t,[(18,.62),(20.0,.60),(21.5,.02),(22.2,.0),(23.6,.70),(24.2,.66),(26.0,.38),(28.0,.48),(29.4,.22),(30.7,.05),(31.4,.0),(33,.02)])
        w.h.length; BP=w.h.place(w.h.pose(wrist=(4*wob(t,24,.15),0,0),**fingers(o,1+.5*touch,seed=0,t=t)),X); setco(w.ho,w.conform(BP,WP,-1,gap=.04,soft=.05,rigid=.10,mask=w.h.V[:,1]>.8) if t>28 else BP)
        # kordon
        q=spl(t,[(18,(-15,0,-5)),(23,(-9,0,-4)),(25.2,(-1.5,0,-.6)),(27.4,(1.2,.6,3.2)),(30,(-1.5,1.2,6.2)),(33,(-3,1.2,7.4))])
        ct=np.array([(-17,8,-9),(-10,8.2,-5.6),(-5.4,8.6,-2.2),(-4.2,9.4,2.0),(-7.8,10.2,5.2),(-14,10.5,6.6),(-20,9,7)],float); ct+=q; ct+=np.stack([[.5*wob(t,50+3*i+j,.12) for j in range(3)] for i in range(7)])
        if w.cord: w.cord.hide_render=not(22.5<t); setco(w.cord,W.cordpos(ct,w.cs,w.ca,w.cr))
        d,l=head(t); look=spl(t,[(18,(.16,1,-.06)),(20.6,(.16,1,-.02)),(23.6,(.14,1,-.02)),(25.3,(-.10,1,.02)),(27.2,(-.02,1,.06)),(30.8,(.05,1,.03)),(33,(.05,1,.03))]); aim(w.cam,l+np.array([0,.9*ss(t,30.2,33),0]),l+look+d+np.array([0,.9*ss(t,30.2,33),0]),roll=.05*wob(t,6,.08)+.05)
        dof(w.cam,spl(t,[(18,12.5),(19.2,9.8),(23.6,9.5),(24.6,9.0),(26.2,9.4),(27.4,13.0),(29.0,12.8),(31,11.9),(33,11.6)]),.20)
    return up
class Tunnel:
    """Yumuşak kıvrımlı geçit; ucunda büyüyen ışık"""
    NA,NS=300,620; Y0,Y1=-6.,74.
    def __init__(s,w,vol):
        a=np.linspace(-np.pi,np.pi,s.NA,endpoint=False); y=np.linspace(0,1,s.NS)**1.0*(s.Y1-s.Y0)+s.Y0; Y,A=np.meshgrid(y,a,indexing='ij'); s.Y,s.A=Y.ravel(),A.ravel()
        i=np.arange(s.NS-1)[:,None]*s.NA; j=np.arange(s.NA)[None]; Q=np.stack([i+j,i+(j+1)%s.NA,i+s.NA+(j+1)%s.NA,i+s.NA+j],-1).reshape(-1,4)
        uv=np.stack([.05+.9*np.abs(s.A)/np.pi,np.abs((s.Y-s.Y0)/40%2-1)],-1); s.n1,s.n2,s.n3=W.Sines(21,.16),W.Sines(22,.34),W.Sines(23,.9); s.q=np.stack([np.cos(s.A)*2.2,s.Y,np.sin(s.A)*2.2],-1)
        m=w.wall.data.materials[0]
        s.o=mesh('gecit',np.zeros((len(s.Y),3)),Q,m,dict(thin=np.full(len(s.Y),.5)),uv=uv)
        me,n=material('uc'); e=n('Emission'); e.inputs[0].default_value=(1,.90,.78,1); s.e=e.inputs[1]; n.out(e.outputs[0])
        bpy.ops.mesh.primitive_circle_add(vertices=64,radius=1,fill_type='NGON',rotation=(math.pi/2,0,0),location=(0,s.Y1-1,0)); s.d=bpy.context.object; s.d.data.materials.append(me); s.d.visible_diffuse=s.d.visible_glossy=False; s.d.hide_render=vol
        s.l=area((0,s.Y1-2,0),(0,0,0),4,1.,(1,.86,.70)); s.l.visible_camera=False; s.rim=area((0,0,0),(0,-1,0),1.6,1.,(1,.62,.42)); s.rim.visible_camera=False; s.g1=area((0,0,0),(0,1,0),9,1.,(1,.8,.6)); s.g2=area((0,0,0),(0,1,0),9,1.,(1,.7,.5)); s.g1.visible_camera=s.g2.visible_camera=False
    def pos(s,t,p,tight=0.):
        f=s.n1(s.q*[1,1.5,1],t*.25); g=s.n2(s.q*[.7,1.5,.7],t*.3); r=3.5-tight+.85*f+.50*g+.10*s.n3(s.q,t*.2)-1.15*np.exp(-(np.sin(s.Y*1.05+.9*s.n1(s.q*.6)+.5*np.sin(s.A))/.42)**2)*(.6+.4*np.sin(2*s.A+s.Y*.3)); r=np.maximum(r-.12*p,.9)
        c=np.stack([1.3*np.sin(s.Y*.085),s.Y*0,1.0*np.sin(s.Y*.07+.6)-.56],-1)*np.clip((s.Y1-s.Y)/30,0,1)[:,None]
        return np.stack([np.cos(s.A)*r,s.Y,np.sin(s.A)*r],-1)+c
    def center(s,y): return np.array([1.3*np.sin(y*.085),0,np.sin(y*.07+.6)-.56])*np.clip((s.Y1-y)/30,0,1)+np.array([0,y,0])
def s4(pas,res,spp):
    w=W.Womb(pas,res,spp,cord=False,hands=False); T=Tunnel(w,pas=='vol'); base=[w.wall,w.key,w.k2,w.fill,w.f2]+([] if pas=='vol' else [w.part.o,w.near.o])
    def up(t):
        p=pulse(t,.2); A=t<37.95
        for o in base: o.hide_render=not A
        if pas=='vol': w.fill.hide_render=w.f2.hide_render=True
        for o in(T.o,T.l,T.rim,T.g1,T.g2): o.hide_render=A
        T.d.hide_render=A or pas=='vol'; sh=ss(t,33.5,35)*(1-.6*ss(t,41,44))
        shake=np.array([.035*wob(t,61,1.6),0,.035*wob(t,62,1.9)])*sh; d,l=head(t,1+sh)
        if A:
            c1=ss(t,33.7,34.9)*(1-ss(t,35.1,35.9)*.65); c2=ss(t,35.8,37.4); q=np.clip(.22*c1+.40*c2+.02*p,0,.6); fl=1-.35*sh*(.5+.5*wob(t,63,3.2))-.72*c2
            setco(w.wall,w.wallpos(t+.12*p,squeeze=q,fold=.9*c1+1.35*c2)); w.key.location=(-3+5*wob(t,64,.3),30,9-3*c2); aimo(w.key,(0,12,0)); w.light(k=(.62+.65*p)*fl,k2=(.3+.3*p)*fl,fill=(.15+.06*p)*max(.25,fl),pt=(.35+.4*p)*fl); w.part.update(t+3,drift=(0,-1.6*c1-2.5*c2,.6*c1)); w.near.update(t+5,drift=(0,-1.2*c1-1.5*c2,0))
            aim(w.cam,l,l+np.array([.05,1,.03])+d+shake,roll=.05+.12*c1-.16*c2+.04*wob(t,65,.7)*sh); dof(w.cam,12.2*(1-q)*.97,.20)
        else:
            y=spl(t,[(37.9,0),(39.3,2.),(40.0,6.),(40.5,7.5),(41.2,16),(41.8,19),(42.6,34),(43.0,38),(43.9,56),(44.6,64)]); push=np.exp(-((t-39.75)/.35)**2)+np.exp(-((t-40.95)/.35)**2)+np.exp(-((t-42.3)/.35)**2)
            setco(T.o,T.pos(t*.6,p,tight=.35+.55*push)); g=spl(t,[(38,.22),(39.4,.42),(41,1.0),(42.6,1.9),(43.6,3.2),(44.6,5.)]); T.d.scale=(g,g,g); T.e.default_value=spl(t,[(38,3.),(40,7.),(42.5,14.),(44.5,26.)])*(1+.18*p); T.l.data.size=2*g; T.l.data.energy=spl(t,[(38,2200),(40,8000),(42.5,16000),(44.5,24000)])*(1+.25*p)
            c=T.center(y); c2=T.center(y+9); cr=T.center(min(y+spl(t,[(38,44),(39.6,34),(41.2,17),(42.4,13)]),T.Y1-3)); aim(T.rim,cr,c+np.array([0,2,0])); T.rim.data.energy=spl(t,[(38,500),(39.6,1100),(41.2,560),(42.6,1100),(44,2500)])*(1+.5*p)
            aim(T.g1,c+np.array([-9,9,10]),c+np.array([0,7,0])); aim(T.g2,c+np.array([11,14,-7]),c+np.array([0,11,0])); T.g1.data.energy=(420+520*p)*(1+.5*push); T.g2.data.energy=(260+300*p)*(1+.5*push)
            aim(w.cam,c+l*.6,c2+(d+shake)*9,roll=.25*wob(t,66,.18)+.1*push); dof(w.cam,spl(t,[(38,6),(41,9),(44,14)]),.16)
    return up
