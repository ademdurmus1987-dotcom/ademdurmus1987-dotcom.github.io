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
        w.key.location=(-8+sw*13,27,12-abs(sw)*4); aimo(w.key,(sw*3,14,1)); w.light(k=(.50+.75*p)*spl(t,[(6,.55),(9,.8),(13,1.),(18,1.05)]),k2=.35+.35*p,fill=.10+.05*p,pt=1.1+1.0*p)
        w.part.update(t,drift=(sw*.5,0,0)); w.near.update(t,drift=(sw*.9,0,0)); d,l=head(t); pan=spl(t,[(6,-.10),(9,-.12),(13,.04),(15.2,.34),(18,.72)]); tl=spl(t,[(6,.10),(10,.04),(18,-.07)])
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
        w.key.location=(-1.5+1.5*wob(t,8,.06),25.5,6.2); aimo(w.key,(.6,14,.5)); warm=1+.35*touch*p+.25*touch
        w.light(k=(.56+.46*p)*warm,k2=.30+.25*p,fill=.17+.06*p,pt=.8+.8*p); cl=ss(t,28.6,30.6); w.fill.data.energy*=1+.45*cl; w.f2.data.energy*=1-.85*cl; w.part.update(t+3); w.near.update(t+5)
        # anne eli
        f=nrm(np.array([spl(t,[(25.6,.45),(28.5,.20),(33,.12)]),.03,.99])); off=spl(t,[(25.6,11.),(27.2,3.2),(28.4,.55),(33,.5)]); sl=spl(t,[(25.6,-7),(27.4,-1.6),(28.6,0),(31.4,.0),(33,.25)])
        mc=C0+np.array([0,off-push*.9+.35*touch,0])+np.array([sl,0,sl*1.2]); w.mo.hide_render=t<25.6
        cur=.05+.12*(1-app)+.04*np.sin(max(0,t-29)*1.7)*ss(t,29,30)*(1-touch)
        setco(w.mo,w.conform(w.m.place(w.m.pose(**fingers([.1,cur,cur*.9,cur,cur*1.1],.35,seed=9,t=t)),xf(mc-f*7.4+np.array([spl(t,[(28,-.6),(30.5,-.15)]),.9,0]),f,(0.02,-1,.04))),WP,1,gap=.30,soft=.2,rigid=.25,mask=w.m.V[:,1]>4,flat=.35+.52*ss(t,25.8,27.8)))
        # bebek eli
        K=[(17,(6.2,8.6,-12.5),(-.35,.1,1),(-.45,-.9,0)),(19.0,(4.6,9.0,-8.0),(-.28,.05,1),(-.40,-.9,0)),(20.6,(2.5,9.6,-3.9),(-.16,.02,1),(-.28,-.96,0)),(22.6,(2.1,9.5,-3.5),(-.12,-.02,1),(-.2,-.97,.05)),(24.6,(2.5,9.4,-4.1),(-.16,.05,1),(-.4,-.9,0)),
           (26.6,(3.3,9.4,-5.0),(-.22,.18,1),(-.85,-.5,0)),(28.6,(3.0,9.9,-4.6),(-.16,.28,1),(-.97,.25,0)),(30.0,(1.6,11.0,-3.2),(-.06,.20,1),(-.35,.94,-.2)),(31.05,(.75,11.4,-2.75),(.0,.24,1),(-.03,1,-.24)),(33,(.72,11.45,-2.65),(.0,.25,1),(-.02,1,-.25))]
        X=orient(t,K); X[:3,3]+=np.array([.10*wob(t,21,.2),.05*wob(t,22,.2),.12*wob(t,23,.22)])*(1-touch)
        o=stag(t,[(18,.62),(20.0,.60),(21.5,.02),(22.2,.0),(23.6,.70),(24.2,.66),(26.0,.38),(28.0,.48),(29.4,.22),(30.7,.05),(31.4,.0),(33,.02)])
        w.h.length; BP=w.h.place(w.h.pose(wrist=(4*wob(t,24,.15),0,0),**fingers(o,1+.5*touch,seed=0,t=t)),X); setco(w.ho,w.conform(BP,WP,-1,gap=.05,soft=.05,rigid=-.02,pc=99.3,mask=w.h.V[:,1]>.8) if t>28 else BP)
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
            c1=ss(t,33.7,34.9)*(1-ss(t,35.1,35.9)*.65); c2=ss(t,35.8,37.4); q=np.clip(.32*c1+.52*c2+.03*p,0,.7); fl=max(.05,(1-.55*sh*(.5+.5*wob(t,63,3.4)))*(1-.85*c2))
            setco(w.wall,w.wallpos(t+.12*p,squeeze=q,fold=.9*c1+1.35*c2)); w.key.location=(-3+5*wob(t,64,.3),30,9-3*c2); aimo(w.key,(0,12,0)); w.light(k=(.62+.65*p)*fl,k2=(.3+.3*p)*fl,fill=(.15+.06*p)*max(.25,fl),pt=(.35+.4*p)*fl); w.part.update(t+3,drift=(0,-1.6*c1-2.5*c2,.6*c1)); w.near.update(t+5,drift=(0,-1.2*c1-1.5*c2,0))
            aim(w.cam,l,l+np.array([.05,1,.03])+d+shake,roll=.05+.12*c1-.16*c2+.04*wob(t,65,.7)*sh); dof(w.cam,12.2*(1-q)*.97,.20)
        else:
            y=spl(t,[(37.9,0),(39.3,2.),(40.0,6.),(40.5,7.5),(41.2,16),(41.8,19),(42.6,34),(43.0,38),(43.9,56),(44.6,64)]); push=np.exp(-((t-39.75)/.35)**2)+np.exp(-((t-40.95)/.35)**2)+np.exp(-((t-42.3)/.35)**2)
            setco(T.o,T.pos(t*.6,p,tight=.35+.55*push)); g=spl(t,[(38,.22),(39.4,.42),(41,1.0),(42.6,1.9),(43.6,3.2),(44.6,5.)]); T.d.scale=(g,g,g); T.e.default_value=spl(t,[(38,3.),(40,7.),(42.5,14.),(44.5,26.)])*(1+.18*p); T.l.data.size=2*g; T.l.data.energy=spl(t,[(38,2200),(40,8000),(42.5,16000),(44.5,24000)])*(1+.25*p)
            c=T.center(y); c2=T.center(y+9); cr=T.center(min(y+spl(t,[(38,44),(39.6,34),(41.2,17),(42.4,13)]),T.Y1-3)); aim(T.rim,cr,c+np.array([0,2,0])); T.rim.data.energy=spl(t,[(38,500),(39.6,1100),(41.2,560),(42.6,1100),(44,2500)])*(1+.5*p)
            aim(T.g1,c+np.array([-9,9,10]),c+np.array([0,7,0])); aim(T.g2,c+np.array([11,14,-7]),c+np.array([0,11,0])); T.g1.data.energy=(420+520*p)*(1+.5*push); T.g2.data.energy=(260+300*p)*(1+.5*push)
            aim(w.cam,c+l*.6,c2+(d+shake)*9,roll=.25*wob(t,66,.18)+.1*push); dof(w.cam,spl(t,[(38,5),(41,6.5),(44,9)]),.30)
    return up
from body import Body,simple,faceskin,glow,box,disc
from hand import Hand,hand_obj,skin,rot,vnormals
class Cloth:
    """Kundak kenarı: kıvrık, yumuşak dokulu kumaş + ince tüyler. e(x): kenar yüksekliği"""
    NU,NV=520,190
    def __init__(s,mat,fmat,nf=42000,seed=3):
        u=np.linspace(-17,17,s.NU); v=np.linspace(0,1,s.NV); V_,U_=np.meshgrid(v,u,indexing='ij'); s.u,s.v=U_.ravel(),V_.ravel(); i=np.arange(s.NV-1)[:,None]*s.NU; j=np.arange(s.NU-1)[None]; s.Q=np.stack([i+j,i+j+1,i+s.NU+j+1,i+s.NU+j],-1).reshape(-1,4)
        s.a,s.b,s.c=W.Sines(seed,.07),W.Sines(seed+1,.22),W.Sines(seed+2,.6); s.o=mesh('kundak',np.zeros((len(s.u),3)),s.Q,mat,uv=np.stack([s.u/34+.5,s.v*.55],-1)); g=np.random.default_rng(seed)
        q=g.integers(0,len(s.Q),nf); vv=s.v[s.Q[q,0]]; q=q[(vv>.25)&(vv<.72)]; n=len(q); s.fq=q; s.fw=g.random((n,2)); s.fd=nrm(g.normal(0,1,(n,3)))*g.uniform(.3,1.1,(n,1)); s.fl=g.uniform(.07,.26,n); s.fs=nrm(g.normal(size=(n,3)))*.0065; K=4; k=np.arange(K-1); base=(np.arange(n)[:,None]*K*2+k[None]*2).ravel(); s.f=mesh('tuy',np.zeros((n*K*2,3)),np.stack([base,base+1,base+3,base+2],-1),fmat)
    def pos(s,edge,t,y0=10.5,near=6.5,far=5.,off=(0,0,0),roll=.62):
        a=(s.v-.5)*2; th=np.clip(a/.30,-1,1)*np.pi/2; r=roll*(1+.22*s.b(np.stack([s.u,0*s.u,0*s.u],-1),t*.1)); y=y0+r*np.sin(th)+np.where(np.abs(a)>.30,np.sign(a)*(np.abs(a)-.30)/.7*np.where(a>0,far,near),0); z=r*np.cos(th)-r-np.clip(np.abs(a)-.30,0,1)/.7*np.where(a>0,7.,3.6)
        P=np.stack([s.u,y,z],-1); w=np.stack([s.u,y*.35,0*z],-1); wr=np.exp(-(a/.8)**2); P[:,2]+=edge(s.u)+.55*s.a(w,t*.15)+.34*s.b(w,t*.1)*(1.3-wr); P[:,1]+=.6*s.a(w+9,t*.12)+.32*s.b(w+5,t*.1); P[:,2]+=.07*s.c(P*.8)
        return P+np.asarray(off)
    def update(s,P):
        setco(s.o,P); N=vnormals(P,s.Q); c=s.Q[s.fq]; w=s.fw[:,:1]; h=s.fw[:,1:]; p=(P[c[:,0]]*(1-w)+P[c[:,1]]*w)*(1-h)+(P[c[:,3]]*(1-w)+P[c[:,2]]*w)*h; n=N[c[:,0]]; n=n*np.sign(n[:,2:3]+1e-6); d=nrm(n+s.fd); d2=nrm(d+s.fd*.8); L=s.fl[:,None]; pts=[p,p+d*L*.35,p+d*L*.35+d2*L*.33,p+d*L*.35+d2*L*.33+nrm(d2+s.fd)*L*.32]; X=np.stack([np.stack([q-s.fs*(1-k*.25),q+s.fs*(1-k*.25)],1) for k,q in enumerate(pts)],1); setco(s.f,X.reshape(-1,3))
def clothmat(col,name='bez',trans=.35):
    m,n=material(name); uv=n('TexCoord').outputs['UV']; sp=n('SeparateXYZ'); n.set(sp.inputs[0],uv); M=n.math
    wx=M('SINE',M('MULTIPLY',sp.outputs[0],34*6.283*3.1)); wy=M('SINE',M('MULTIPLY',sp.outputs[1],34*6.283*3.1)); wv=M('MULTIPLY',M('MULTIPLY',wx,wy),n.ramp(n.noise(n('TexCoord').outputs['Object'],.5,2),.3,.7)); nz=n.noise(n('TexCoord').outputs['Object'],9,3,.7); h=M('ADD',M('MULTIPLY',wv,.020),M('MULTIPLY',nz,.07)); b=n('Bump'); b.inputs['Strength'].default_value=1; b.inputs['Distance'].default_value=1; n.set(b.inputs['Height'],h)
    c=n.mix(n.ramp(M('ADD',wv,M('MULTIPLY',nz,.8)),-.6,1.0),tuple(np.array(col)*.88)+(1,),(*col,1)); d=n('BsdfDiffuse'); n.set(d.inputs[0],c); n.set(d.inputs['Normal'],b.outputs[0]); t=n('BsdfTranslucent'); n.set(t.inputs[0],c); x=n('MixShader'); x.inputs[0].default_value=trans; n.set(x.inputs[1],d.outputs[0]); n.set(x.inputs[2],t.outputs[0]); n.out(x.outputs[0]); return m
def fibermat(col,name='tuy'):
    m,n=material(name); d=n('BsdfDiffuse'); d.inputs[0].default_value=(*col,1); t=n('BsdfTranslucent'); t.inputs[0].default_value=(*col,1); x=n('MixShader'); x.inputs[0].default_value=.5; n.set(x.inputs[1],d.outputs[0]); n.set(x.inputs[2],t.outputs[0]); n.out(x.outputs[0]); return m
BG=[None]
def layered(pas,res,spp):
    s=reset(res,spp); s.cycles.max_bounces=3; return s
_nb=[0]
def bg_smooth(p):
    """Arka planı komşu karelerle ve küçük bir bulanıklıkla yumuşatır: parlak kenar kumlanması ve titreme gider"""
    import re,cv2,OpenEXR
    m=re.match(r'(.*_)(\d{5})\.exr$',p); a=readexr(p)[...,:3].clip(0,80); w=1.
    if m:
        for k in(-1,1):
            q=f'{m[1]}{int(m[2])+k:05d}.exr'
            if os.path.exists(q): a=a+.5*readexr(q)[...,:3].clip(0,80); w+=.5
    a=(a/w).astype(np.float32)
    if m and '/s6_bg_' in p:  # annenin yüzü hiç netleşmesin: mercek diskiyle ek bulanıklık + ters ışık (pencere dışı biraz koyu)
        t=int(m[2])/FPS; r=(2.6+4.6*ss(t,67.6,69.6))*a.shape[1]/480; y,x=np.mgrid[-10:11,-10:11]; k=np.clip(r+.5-np.hypot(x,y),0,1).astype(np.float32); a=cv2.filter2D(a,-1,k/k.sum(),borderType=cv2.BORDER_REPLICATE); L=a.mean(-1,keepdims=True); q=np.clip((L-.25)/1.2,0,1); a=a*(.84+.16*q*q*(3-2*q))
    a=cv2.GaussianBlur(a,(0,0),1.3); _nb[0]+=1; o=f'{OUT}/_bg_{os.getpid()}_{_nb[0]}.exr'  # ad her karede farklı olmalı: Cycles aynı yolu önbellekten okur
    if os.path.exists(z:=f'{OUT}/_bg_{os.getpid()}_{_nb[0]-3}.exr'): os.remove(z)
    with OpenEXR.File({'compression':OpenEXR.ZIP_COMPRESSION,'type':OpenEXR.scanlineimage},{'RGB':np.ascontiguousarray(a)}) as f: f.write(o)
    return o
def bg_image():
    """Önceden çizilen bulanık arka plan karesini kamera ışınlarına pencere koordinatıyla verir"""
    nt=bpy.context.scene.world.node_tree; x=nt.nodes.get('ARKA')
    if x is None:
        x=nt.nodes.new('ShaderNodeTexImage'); x.name='ARKA'; x.extension='EXTEND'; x.interpolation='Cubic'; tc=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Window'],x.inputs[0]); b=[n for n in nt.nodes if n.type=='BACKGROUND'][0]; e=nt.nodes.new('ShaderNodeBackground'); nt.links.new(x.outputs[0],e.inputs[0]); lp=nt.nodes.new('ShaderNodeLightPath'); m=nt.nodes.new('ShaderNodeMixShader'); nt.links.new(lp.outputs['Is Camera Ray'],m.inputs[0]); nt.links.new(b.outputs[0],m.inputs[1]); nt.links.new(e.outputs[0],m.inputs[2]); o=[n for n in nt.nodes if n.type=='OUTPUT_WORLD'] or [nt.nodes.new('ShaderNodeOutputWorld')]; nt.links.new(m.outputs[0],o[0].inputs[0])
    old=x.image; x.image=bpy.data.images.load(bg_smooth(BG[0])); x.image.colorspace_settings.name='Non-Color'
    if old: bpy.data.images.remove(old)
def bodyX(head,front,up,h=(0,68.5,3.)):
    z=nrm(np.array(front,float)); y=np.array(up,float); y=nrm(y-z*np.dot(y,z)); x=np.cross(y,z); X=np.eye(4); X[:3,:3]=np.stack([x,y,z],1); X[:3,3]=np.array(head)-X[:3,:3]@np.array(h); return X
def arms(l=62,r=62,fl=0,fr=0):
    q=math.radians; return {'upperarm01.R':rot((1,0,0),-q(fr))@rot((0,0,1),q(r*.75)),'upperarm01.L':rot((1,0,0),-q(fl))@rot((0,0,1),-q(l*.75)),'lowerarm01.R':rot((1,0,0),-q(fr*.7)),'lowerarm01.L':rot((1,0,0),-q(fl*.7))}
def bg_world(col,e):
    b=[n for n in bpy.context.scene.world.node_tree.nodes if n.type=='BACKGROUND'][0]; b.inputs[0].default_value=(*col,1); b.inputs[1].default_value=e
def by_finger(h,P,axis,tip,palm):
    """Elin işaret parmağını verilen eksene ve uç noktasına oturtan dönüşüm"""
    ap=lambda b,p:h.M[b][:3,:3]@p+h.M[b][:3,3]; a=ap('finger2-2',h.J['finger2-2'][0]); T=ap('finger2-3',h.J['finger2-3'][1]); ax=nrm(T-a); L=np.stack([ax,(q:=nrm(np.array([0,0,1.])-ax*ax[2])),np.cross(ax,q)],1); w=nrm(np.array(axis,float)); p=np.array(palm,float); p=nrm(p-w*np.dot(p,w)); G=np.stack([w,p,np.cross(w,p)],1); X=np.eye(4); X[:3,:3]=G@L.T; X[:3,3]=np.asarray(tip)-X[:3,:3]@T; return X
def s6(pas,res,spp):
    s=layered(pas,res,spp); bg_world((1,.80,.62),.05 if pas=='main' else .04)
    key=area((-52,78,46),(0,10,0),46,1.,(1,.80,.56)); sun=area((-30,40,30),(0,15,0),7,1.,(1,.74,.46)); fil=area((18,-16,26),(0,18,0),44,1.,(1,.80,.66)); hl=area((30,64,34),(3,30,6),16,1.,(1,.72,.45))
    front=area((-10,-6,-2),(0,12,-5),14,1.,(1,.84,.68))
    for l in(key,sun,fil,hl,front): l.visible_camera=False
    cam=camera(fov=62,focus=15,aperture=.45)
    if pas=='bg':
        B=Body(); hm=simple('sac',(.055,.026,.013),.38,spec=.5,backlit=.35); B.build(dict(body=faceskin(),cloth=simple('bluz',(.62,.50,.42),.85,folds=1.2),eyes=faceskin('goz',(.62,.58,.54),True),strands=hm,hair=hm))
        wl=simple('duvar',(.52,.40,.30),.9); box((0,300,0),(900,4,600),wl); wn=glow('pencere',(1,.80,.55),3.2); 
        for i,x in enumerate((-150,-92)): box((x,280,78),(50,3,150),wn)
        cu=simple('perde',(.80,.66,.52),.9,backlit=.6); n=160; u=np.linspace(0,1,n); 
        for x0,wd in((-205,46),(-62,34)): X=x0+u*wd; Y=262+7*np.sin(u*34+np.sin(u*9)); P=np.concatenate([np.stack([X,Y,0*u-150],-1),np.stack([X,Y,0*u+175],-1)]); i=np.arange(n-1); mesh('perde',P,np.stack([i,i+1,i+n+1,i+n],-1),cu)
        area((-120,310,80),(-100,200,60),110,1.6e6,(1,.82,.60)).visible_camera=False; disc((88,250,62),11,glow('lamba',(1,.62,.30),14.)); disc((128,262,18),5,glow('lamba2',(1,.55,.25),10.)); box((110,270,-40),(120,30,70),simple('dolap',(.20,.11,.06),.5)); disc((62,262,-6),3.5,glow('lamba3',(1,.75,.5),16.))
    else:
        h=Hand('baby',6.0); ho=hand_obj(h,skin('baby',wet=0,sscale=.20,tone=(1.0,1.13,1.12),radius=(1,.42,.28))); m=Hand('mother',16.5,levels=3,slim=.84); mo=hand_obj(m,skin('mother',wet=0,sscale=.20,bump=.45,nail=(.98,.92,.88),tone=(.98,1.06,1.06),radius=(1,.42,.28))); C=Cloth(clothmat((.95,.90,.83),trans=.5),fibermat((.95,.90,.83)))
    def up(t):
        if pas=='main': bg_image()
        p=pulse(t); d,l=head(t,.8); look=spl(t,[(54.6,(-.30,1,.10)),(57.0,(-.22,1,.10)),(59.4,(.02,1,.14)),(61.5,(.04,1,.10)),(64,(.0,1,-.01)),(67,(.0,1,.01)),(70.5,(.02,1,.05)),(74,(.03,1,.0))])
        aim(cam,l,l+look+d,roll=.10+.05*wob(t,6,.07)-.06*ss(t,66,72)); dof(cam,spl(t,[(54.6,8),(56.2,10.5),(59,17.),(60.2,17.),(62.4,14.6),(65,14.),(70,14.),(72.5,12.5)]),spl(t,[(54.6,1.0),(57,.62),(60,.62),(63.5,.42),(70,.42),(72.5,.8)])*(1.9*(1+.45*ss(t,68.4,70.)) if pas=='bg' else 1))
        fl=1+.10*wob(t,70,.23); key.data.energy=52000*fl; sun.data.energy=(4200 if pas=='main' else 0)*fl; fil.data.energy=6200 if pas=='main' else 10500; key.data.size=46 if pas=='main' else 80; hl.data.energy=9000*fl; front.data.energy=1500
        if pas=='bg':
            y=spl(t,[(54.6,95.),(56.6,88),(59.2,36.),(61.5,31.),(66,32.5),(68.2,31.),(70.0,24.2),(71.4,24.),(74,26.5)]); x=spl(t,[(54.6,34.),(56.6,30),(59.2,6.5),(62,4.6),(70,3.6),(74,3.4)]); z=spl(t,[(54.6,15.),(56.6,15),(59.2,9.),(62,8.2),(70,7.6),(74,7.4)]); sw=.9*np.sin(2*np.pi*t/5.6); nod=.035*np.sin(2*np.pi*t/2.8)+.05*wob(t,72,.2)+.16*ss(t,68.2,70.)*(1-.5*ss(t,71.4,73.5))
            B.update({'head':rot((0,0,1),.10+.05*wob(t,73,.12))@rot((1,0,0),nod+.12),**arms(70,70,18,18)},bodyX((x+sw,y,z+.3*np.sin(2*np.pi*t/2.8)),(-.10-x*.012,-1,-.24),(.24+.02*sw,-.12,1)))
        else:
            ed=lambda u:-2.55+.020*(u-1.2)**2+.75*np.exp(-((u+7)/3.)**2)-.55*ss(t,60.4,62.2)+.10*breath(t)
            C.update(C.pos(ed,t,y0=10.8))
            g=ss(t,65.45,66.75); sq=.03*np.sin((t-67)*2.2)*ss(t,67,68); tr=(1-g)*ss(t,60,61)
            X=orient(t,[(59,(6.2,13.8,-14),(-.25,.05,1),(-.3,-.9,.1)),(60.6,(5.6,14.2,-9.5),(-.25,.05,1),(-.35,-.9,.1)),(62.4,(2.6,14.6,-4.1),(-.10,.05,1),(-.34,-.92,.12)),(64.8,(2.2,14.8,-3.7),(-.08,.02,1),(-.30,-.94,.12)),(66.8,(2.0,14.6,-3.6),(-.06,.0,1),(-.26,-.95,.12)),(70,(1.9,14.4,-3.9),(-.05,.0,1),(-.26,-.95,.12)),(74,(1.8,14.2,-4.7),(-.08,.02,1),(-.26,-.95,.12))])
            X[:3,3]+=np.array([.16*wob(t,81,.4),.08*wob(t,82,.3),.16*wob(t,83,.45)])*(.35+tr*.65)
            o=stag(t,[(59,.55),(61.8,.5),(63.0,.10),(63.9,.24),(64.7,.06),(65.4,.08)],.08)*(1-g); 
            gf=np.array([[0,0,0],[44,62,40],[46,62,40],[46,62,40],[46,60,38]],float)*(1+sq); pk=fingers(o,1.2,seed=0,t=t); 
            for i in range(1,5):
                gi=ss(t,65.40+.10*(4-i),66.55+.10*(4-i)); pk['flex'][i]=pk['flex'][i]*(1-gi)+gf[i]*gi; pk['spread'][i]*=1-.8*gi
            gt=ss(t,65.8,66.9); pk['thumb']=tuple(np.array(pk['thumb'])*(1-gt)+np.array([22,34,24,34])*(1+sq)*gt); setco(ho,h.place(h.pose(wrist=(6*wob(t,24,.2)*(1-g),0,0),**pk),X))
            # annenin parmağı bebeğin avucunda: bebek el çerçevesinde eksen boyunca
            R=X[:3,:3]; pt=R@np.array([1.55,2.85,.92])+X[:3,3]; ax=nrm(R@np.array([1.,.10,.06])+np.array([0,0,.06])); 
            ap=spl(t,[(61.8,16.),(63.4,6.5),(64.3,3.6),(65.2,1.5),(66.1,1.3),(66.95,1.15),(74,1.15)]); dz=spl(t,[(61.8,-5.),(63.4,-1.4),(64.4,.35),(65.2,.0),(74,0)]); str_=np.sin(2*np.pi*(t-67.6)/2.9)*ss(t,67.6,68.3)*(1-ss(t,72,73))
            P=m.pose(flex=[[0,0,0],[2,4+2*str_,4],[9+7*g,14+8*g+3*str_,9+5*g],[15+9*g,21+9*g+3*str_,11+5*g],[21+9*g,28+8*g+2*str_,15+5*g]],spread=[0,-3,3,8,12],thumb=(7+2.2*str_,10+2*str_,10+5*str_,6+3*str_)); XM=by_finger(m,P,ax,pt+R@np.array([-ap,.0,.25*min(ap,2)])+np.array([0,0,dz]),(.12,.95,.25)); setco(mo,m.place(P,XM)); mo.hide_render=t<61.6; ho.hide_render=t<59.7
    return up
def s5(pas,res,spp):
    s=layered(pas,res,spp); bg_world((.80,.90,1.),.35 if pas=='main' else .30)
    cam=camera(fov=70,focus=18,aperture=.45); top=area((-20,30,60),(0,14,0),40,1.,(.88,.95,1.)); sd=area((34,40,20),(0,14,0),26,1.,(.80,.90,1.)); top.visible_camera=sd.visible_camera=False
    if pas=='bg':
        wall=simple('oda',(.62,.68,.72),.9); box((0,420,0),(1400,6,900),wall); box((0,200,235),(1400,900,6),simple('tavan',(.74,.78,.80),.9)); L=glow('lamba',(.93,.97,1.),70.); P=np.array([(np.cos(a)*24,np.sin(a)*24) for a in np.linspace(0,6.283,7)[:-1]]+[(0,0)])
        for q in P: disc((-62+q[0],205+q[1]*.3,104+q[1]),6.2,L)
        for x,y,z in((120,330,150),(-240,360,170),(10,390,160),(210,300,60)): disc((x,y,z),8,glow('t',(1,.98,.94),42.))
        for x,y,z,r,c in((150,300,5,3.2,(.3,1,.55)),(163,300,-6,2.6,(1,.62,.25)),(-190,330,-8,3.,(.45,.75,1)),(141,300,-14,2.2,(1,.35,.25)),(84,330,30,2.6,(1,.8,.5))): disc((x,y,z),r,glow('g%d'%x,c,60.))
        box((150,310,0),(60,30,56),simple('alet',(.16,.20,.24),.4)); box((-200,345,-60),(110,40,130),simple('dolap',(.40,.50,.54),.6)); area((-60,190,150),(0,60,0),70,2.6e6,(.92,.97,1.)).visible_camera=False; area((160,150,150),(0,80,0),90,1.2e6,(.85,.93,1.)).visible_camera=False
        B=[]
        for i,c in enumerate(((.10,.27,.30),(.16,.30,.40),(.30,.36,.38))):
            b=Body(smile=False,hair=False); m=simple('onluk%d'%i,c,.9,folds=1.); sk=faceskin('y%d'%i); b.build(dict(body=sk,cloth=m)); hcap=simple('bone%d'%i,(.22,.42,.46),.9); 
            V,Q,Wt=b.parts['body']; top_=V[:,1].max(); f=(V[Q][...,1].mean(1)>top_-7)|((V[Q][...,2].mean(1)<V[V[:,1]>top_-20][:,2].mean())&(V[Q][...,1].mean(1)>top_-15)); us=np.unique(Q[f]); mp=np.full(len(V),-1); mp[us]=np.arange(len(us)); b.parts['cap']=[V[us]+vnormals(V,Q)[us]*.9,mp[Q[f]],Wt[us]]; b.o['cap']=mesh('bone',V[us],mp[Q[f]],hcap); B.append(b)
    else:
        h=Hand('baby',6.0); ho=hand_obj(h,skin('baby',wet=.55,sscale=.16,tone=(.86,1.02,1.16),radius=(1,.42,.30))); C=Cloth(clothmat((.86,.88,.90),'havlu',.3),fibermat((.9,.92,.94)),seed=30)
    def up(t):
        if pas=='main': bg_image()
        lift=ss(t,51.3,53.6); jolt=np.exp(-((t-46.9)/.25)**2)+.7*np.exp(-((t-49.3)/.2)**2); d,l=head(t,2.2); sh=np.array([.012*wob(t,91,3.),0,.014*wob(t,92,3.4)])*(1+2*jolt)
        look=spl(t,[(44.5,(-.10,1,.34)),(46.6,(-.24,1,.30)),(48.2,(.14,1,.20)),(49.4,(.02,1,.10)),(51.1,(.06,1,.10)),(52.4,(.40,1,.22)),(53.6,(.62,1,.05)),(54.6,(.66,1,.0))]); roll=spl(t,[(44.5,.34),(48.,.24),(51.,.16),(52.5,-.10),(54.6,-.22)])+.05*wob(t,93,.5)
        aim(cam,l,l+look+d+sh,roll=roll); dof(cam,spl(t,[(44.5,9),(47,14),(48.8,15.5),(51,15),(54,12)]),.42 if pas=='main' else spl(t,[(44.5,1.7),(47,1.25),(49,.95),(51,.95),(54,1.2)]))
        fk=1+.05*wob(t,94,2.); top.data.energy=9500*fk; sd.data.energy=3600
        if pas=='bg':
            a=B[0]; x=spl(t,[(44.5,-120),(46.2,-75),(47.6,-20),(48.6,-16),(50,-34),(52,-62),(54.6,-80)]); y=spl(t,[(44.5,190),(47.6,128),(50,165),(54.6,215)]); a.update({'head':rot((1,0,0),.35),'spine03':rot((1,0,0),.18),**arms(66,60,35+18*np.sin(t*2.2),50+14*np.sin(t*1.7+1))},bodyX((x,y,44+2*np.sin(t*5.)),(-x*.006,-1,-.18),(.05,0,1)))
            x=spl(t,[(44.5,70),(47,66),(49.2,42),(50.6,22),(52,34),(54.6,60)]); y=spl(t,[(44.5,210),(48.4,170),(50.6,84),(52.2,72),(54.6,86)]); B[1].update({'head':rot((1,0,0),.40+.1*np.sin(t*2.)),'spine03':rot((1,0,0),.30),**arms(60,66,60+16*np.sin(t*2.6),44)},bodyX((x,y,spl(t,[(44.5,62),(50.6,34),(54.6,36)])),(-.25,-1,-.34),(-.08,-.1,1)))
            x=spl(t,[(44.5,-210),(49,-150),(51.5,-96),(54.6,-30)]); B[2].update({'head':rot((0,1,0),.5),**arms(70,70,24*np.sin(t*3),-20*np.sin(t*3))},bodyX((x,265,40+1.5*np.sin(t*6)),(.8,-1,0),(.0,0,1)))
        else:
            tr=np.array([.10*wob(t,95,5.),.05*wob(t,96,4.),.10*wob(t,97,5.6)])
            X=orient(t,[(48.0,(6.5,13.5,-13.5),(-.3,.1,1),(-.5,-.8,.1)),(49.2,(3.4,14.4,-4.6),(-.18,.05,1),(-.42,-.9,.1)),(50.2,(2.4,14.8,-3.4),(-.05,.10,1),(-.55,-.8,.1)),(51.2,(3.0,14.6,-4.2),(-.22,.12,1),(-.7,-.65,.1)),(52.4,(5.0,13.8,-8.5),(-.3,.15,1),(-.7,-.6,.1)),(53.4,(7.,13.,-14),(-.3,.15,1),(-.7,-.6,.1))]); X[:3,3]+=tr
            o=stag(t,[(48,.55),(49.0,.45),(49.6,.02),(50.1,.0),(50.7,.42),(51.2,.20),(52,.5)],.05)+np.array([.05*wob(t,98+i,4.5) for i in range(5)]); setco(ho,h.place(h.pose(wrist=(8*wob(t,99,1.5),6*wob(t,100,1.2),0),**fingers(o,1.5,seed=3,t=t)),X)); ho.hide_render=not(48.2<t<53.4)
            e0=spl(t,[(44.5,-13.),(51.2,-12.),(52.5,-5.2),(53.4,-2.6),(54.6,-1.0)]); C.o.hide_render=C.f.hide_render=t<51.0
            if t>=51.0: C.update(C.pos(lambda u:e0+.016*(u-3)**2+.22*u*(1-lift),t*3,y0=11.,off=(6*(1-lift)+5.5,0,0)))
    return up

def s1(pas,res,spp):
    """Hiçlik: kapalı göz kapağının ardından, yalnız kalp atışında beliren kızıl parıltı"""
    w=W.Womb(pas,res,spp,cord=False,hands=False); w.part.o.hide_render=w.near.o.hide_render=True; w.fill.hide_render=w.f2.hide_render=True
    def up(t):
        p=pulse(t,.42); k=spl(t,[(0,.5),(6,1.),(70,1.),(76,.8)]); setco(w.wall,w.wallpos(t*.8+.3*p,squeeze=.03*p,calm=1.)); w.key.location=(-3+3*np.sin(t*.4),28,8); aimo(w.key,(0,14,0)); w.light(k=.9*k*p+1e-4,k2=.25*k*p+1e-4,fill=0,pt=0); d,l=head(t); aim(w.cam,l,l+np.array([.05*np.sin(t*.2),1,.04])+d,roll=.1); dof(w.cam,5.2,.42)
    return up
s7=s1
