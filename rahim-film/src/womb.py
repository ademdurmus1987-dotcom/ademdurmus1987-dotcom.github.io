from rf import *; from film import *; import film
from hand import Hand,skin,hand_obj,xf,rot,nrm
from paths import ASSETS
rng=np.random.default_rng(5)
class Sines:
    """Rastgele sinüs toplamı: zamanla akan yumuşak 3B gürültü"""
    def __init__(s,seed,f0,n=28,spread=1.6):
        r=np.random.default_rng(seed); d=nrm(r.normal(size=(n,3))); f=f0*np.exp(r.uniform(-.5,.7,n)*spread*.6); s.k=d*f[:,None]*6.283; s.p=r.random(n)*6.283; s.w=r.normal(0,1,n)*.9; a=1/f; s.a=a/np.sqrt((a**2).sum()/2)
    def __call__(s,P,t=0): return np.sin(P@s.k.T+s.p+s.w*t)@s.a
def wallmat(gain):
    m,n=material('zar'); M=n.math; uv=n('TexCoord').outputs['UV']
    x=n('TexImage',_props=dict(extension='EXTEND')); n.set(x.inputs[0],uv); x.image=bpy.data.images.load(f'{ASSETS}/duvar.exr',check_existing=True); x.image.colorspace_settings.name='Non-Color'; x.image.use_half_precision=True
    q=n('SeparateColor'); n.set(q.inputs[0],x.outputs[0]); ves,thick,hgt=q.outputs
    thin=n.attr('thin'); od=M('ADD',M('ADD',M('MULTIPLY',ves,1.15),M('MULTIPLY',M('SUBTRACT',thick,.55),1.2)),M('MULTIPLY',thin,1.))
    cc=n('CombineColor')
    for i,(k,g) in enumerate(((.42,1.),(1.75,.50),(2.7,.22))): n.set(cc.inputs[i],M('MULTIPLY',M('EXPONENT',M('MULTIPLY',od,-k)),g*gain))
    tr=n('BsdfTranslucent'); n.set(tr.inputs[0],cc.outputs[0])
    b=n('Bump'); b.inputs['Strength'].default_value=.9; b.inputs['Distance'].default_value=1
    n.set(b.inputs['Height'],hgt)
    p=n('BsdfPrincipled'); n.set(p.inputs['Base Color'],n.mix(M('MINIMUM',ves,1),(.30,.085,.055,1),(.16,.018,.014,1))); p.inputs['Roughness'].default_value=.33; p.inputs['Coat Weight'].default_value=.8; p.inputs['Coat Roughness'].default_value=.09; n.set(p.inputs['Normal'],b.outputs[0]); n.set(p.inputs['Coat Normal'],b.outputs[0])
    tp=n('BsdfTransparent'); n.set(tp.inputs[0],cc.outputs[0])
    lp=n('LightPath'); # düz geçen ışık: yalnız gölge ışınları için, inceldiği yerlerde
    x=n('MixShader'); x.inputs[0].default_value=.55; n.set(x.inputs[1],p.outputs[0]); n.set(x.inputs[2],tr.outputs[0])
    y=n('MixShader'); n.set(y.inputs[0],M('MULTIPLY',lp.outputs['Is Shadow Ray'],n.ramp(thick,.95,.45,.02,.30))); n.set(y.inputs[1],x.outputs[0]); n.set(y.inputs[2],tp.outputs[0])
    n.out(y.outputs[0]); return m
def black(m0=None):
    m,n=material('siyah'); d=n('BsdfDiffuse'); d.inputs[0].default_value=(0,0,0,1); n.out(d.outputs[0]); return m
def cordmesh(n=420,k=56,seed=2):
    """Göbek kordonu: sarmal üç damarlı, jel kılıflı tüp. Birim: eksen boyunca s, sonra eğriye oturtulur"""
    s=np.linspace(0,1,n); a=np.linspace(0,2*np.pi,k,endpoint=False); S,A=np.meshgrid(s,a,indexing='ij'); L=34.
    tw=2*np.pi*L*S/5.2+.7*np.sin(9*S)+.4*np.sin(23*S); r=np.full(S.shape,.62)
    for j,(ph,w,h) in enumerate(((0,.62,.23),(2.05,.42,.17),(3.6,.40,.18))):
        d=np.angle(np.exp(1j*(A-tw-ph))); r+=h*np.exp(-(d/w)**2)*(1+.22*np.sin(S*L*1.1+j))
    ns=Sines(seed,.35); P=np.stack([S*L,np.cos(A)*2,np.sin(A)*2],-1).reshape(-1,3); r+=.05*ns(P).reshape(S.shape)+.018*Sines(seed+1,1.3)(P).reshape(S.shape)
    art=np.zeros(S.shape); vei=np.zeros(S.shape)
    vei=np.exp(-(np.angle(np.exp(1j*(A-tw)))/.45)**2)
    for ph in(2.05,3.6): art=np.maximum(art,np.exp(-(np.angle(np.exp(1j*(A-tw-ph)))/.24)**2))
    i=np.arange(n-1)[:,None]*k; j=np.arange(k)[None]; Q=np.stack([i+j,i+(j+1)%k,i+k+(j+1)%k,i+k+j],-1).reshape(-1,4)[:,::-1]
    return s,a,r,Q,art.ravel(),vei.ravel()
def cordpos(ctrl,s,a,r):
    from scipy.interpolate import CubicSpline
    c=np.asarray(ctrl,float); C=CubicSpline(np.linspace(0,1,len(c)),c)(s); T=nrm(np.gradient(C,axis=0)); U=np.zeros_like(T); u=nrm(np.cross(T[0],(0.3,.2,1)))
    for i in range(len(s)): u=nrm(u-T[i]*np.dot(u,T[i])); U[i]=u
    V=np.cross(T,U); return (C[:,None]+r[...,None]*(np.cos(a)[None,:,None]*U[:,None]+np.sin(a)[None,:,None]*V[:,None])).reshape(-1,3)
def cordmat():
    m,n=material('kordon'); M=n.math; P=n('TexCoord').outputs['Object']; ar=n.attr('art'); ve=n.attr('vei'); g=n.noise(P,1.6,4,.6)
    c=n.mix(n.ramp(g,.3,.7),(.86,.74,.68,1),(.74,.55,.50,1)); c=n.mix(M('MULTIPLY',ve,.85),c,(.22,.13,.24,1)); c=n.mix(M('MULTIPLY',ar,.75),c,(.50,.10,.10,1))
    p=n('BsdfPrincipled'); n.set(p.inputs['Base Color'],c); p.inputs['Roughness'].default_value=.3; p.inputs['Coat Weight'].default_value=1; p.inputs['Coat Roughness'].default_value=.07
    p.inputs['Subsurface Weight'].default_value=1; p.inputs['Subsurface Radius'].default_value=(1,.42,.3); p.inputs['Subsurface Scale'].default_value=.6
    b=n('Bump'); b.inputs['Strength'].default_value=.6; b.inputs['Distance'].default_value=1; n.set(b.inputs['Height'],M('MULTIPLY',n.noise(P,2.6,4,.6),.09)); n.set(p.inputs['Normal'],b.outputs[0]); n.set(p.inputs['Coat Normal'],b.outputs[0])
    n.out(p.outputs[0]); return m
class Particles:
    def __init__(s,n,seed,mat,box=((-13,2.2,-9),(13,13,9)),r=(.012,.060)):
        g=np.random.default_rng(seed); s.lo,s.hi=map(np.array,box); s.p=g.uniform(s.lo,s.hi,(n,3)); s.r=np.exp(g.uniform(np.log(r[0]),np.log(r[1]),n)); s.f=[Sines(seed+i+1,.05) for i in range(3)]
        t=(1+5**.5)/2; I=nrm(np.array([(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)],float)); F=np.array([(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)])
        s.S=I[None]*(g.uniform(.45,1.3,(n,12,1)))*g.uniform(.4,1.2,(n,1,3))*s.r[:,None,None]; s.ph=g.random((n,3))*6; s.sp=g.uniform(-.5,.5,(n,3)); s.o=mesh('zerre',s.at(0),(F[None]+np.arange(n)[:,None,None]*12).reshape(-1,3),mat)
    def at(s,t,drift=(0,0,0)):
        q=s.p+np.stack([f(s.p,t*.35) for f in s.f],1)*.9+np.array([.05,0,.10])*t+np.asarray(drift); q=s.lo+np.mod(q-s.lo,s.hi-s.lo); a=s.ph[:,0]+s.sp[:,0]*t; c,n=np.cos(a),np.sin(a); S=s.S.copy(); x,y=S[...,0].copy(),S[...,2].copy(); S[...,0]=c[:,None]*x-n[:,None]*y; S[...,2]=n[:,None]*x+c[:,None]*y
        return (q[:,None]+S).reshape(-1,3)
    def update(s,t,**k): setco(s.o,s.at(t,**k))
class Womb:
    NU,NV=420,300
    def __init__(s,pas='main',res=(1280,720),spp=24,cord=True,hands=True,gain=1.):
        s.pas=pas; sc=s.sc=reset(res,spp); s.th=np.radians(np.linspace(-112,112,s.NU)); s.ph=np.radians(np.linspace(-84,84,s.NV)); PH,TH=np.meshgrid(s.ph,s.th,indexing='ij')
        s.D=np.stack([np.cos(PH)*np.sin(TH),np.cos(PH)*np.cos(TH),np.sin(PH)],-1).reshape(-1,3); s.TH,s.PH=TH.ravel(),PH.ravel(); uv=np.stack([(TH-TH.min())/(TH.max()-TH.min()),(PH-PH.min())/(PH.max()-PH.min())],-1).reshape(-1,2)
        i=np.arange(s.NV-1)[:,None]*s.NU; j=np.arange(s.NU-1)[None]; Q=np.stack([i+j,i+s.NU+j,i+s.NU+j+1,i+j+1],-1).reshape(-1,4)
        s.n1,s.n2,s.n3=Sines(1,.055),Sines(2,.16),Sines(3,.45); s.base=s.D*14; blk=black() if pas=='vol' else None
        s.wall=mesh('duvar',s.wallpos(0),Q,wallmat(gain),dict(thin=np.zeros(len(s.D))),uv=uv)
        if pas=='vol':  # hacim geçişi: yüzeyler siyah, ama duvar ışığı renklendirerek geçirir
            nt=s.wall.data.materials[0].node_tree; mx=[n for n in nt.nodes if n.type=='MIX_SHADER']; d=nt.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(0,0,0,1); nt.links.new(d.outputs[0],mx[1].inputs[1])
            s.vol()
        s.key=area((-9,28,13),(0,14,1),10,1.,(1,.86,.70)); s.k2=area((16,33,-9),(3,14,-2),15,1.,(1,.66,.45)); s.fill=area((-7,2.5,7.5),(1.5,11,-1),1.3,1.,(1,.50,.27)); s.f2=area((7.8,5.5,4.5),(1.5,11,-1),1.0,1.,(1,.42,.20))
        for l in(s.key,s.k2,s.fill,s.f2): l.visible_camera=False
        if pas=='vol': s.fill.hide_render=s.f2.hide_render=True
        fm,n=material('zerre'); d=n('BsdfDiffuse'); d.inputs[0].default_value=(.85,.6,.5,1); e=n('Emission'); e.inputs[0].default_value=(1,.36,.17,1); s.pe=e.inputs[1]; a=n('AddShader'); n.set(a.inputs[0],d.outputs[0]); n.set(a.inputs[1],e.outputs[0]); n.out(a.outputs[0]); s.part=Particles(260,4,fm); s.near=Particles(34,9,fm,box=((-5,3,-4),(5,8,4)),r=(.014,.05))
        if pas=='vol': s.part.o.hide_render=s.near.o.hide_render=True
        s.cam=camera(fov=75,focus=12,aperture=.22)
        if hands:
            s.h=Hand('baby',6.0); s.ho=hand_obj(s.h,blk or skin('baby',wet=.85,sscale=.36,tone=(1,.88,.76))); s.m=Hand('mother',13.,levels=2,slim=.93); s.mo=hand_obj(s.m,blk or black(),'anne'); s.mo.visible_camera=False
        s.cord=None
        if cord:
            s.cs,s.ca,s.cr,Q,ar,ve=cordmesh(); s.cord=mesh('kordon',np.zeros((len(ar),3)),Q,blk or cordmat(),dict(art=ar,vei=ve))
    def vol(s):
        s.vb=None; m,n=material('sivi'); v=n('VolumeScatter'); v.inputs['Color'].default_value=(1,.62,.46,1); v.inputs['Density'].default_value=.022; v.inputs['Anisotropy'].default_value=.55
        o=n.n.new('ShaderNodeOutputMaterial'); n.l.new(v.outputs[0],o.inputs[1]); bpy.ops.mesh.primitive_cube_add(size=100,location=(0,44,0)); bpy.context.object.data.materials.append(m); s.sc.cycles.volume_bounces=0
        if hasattr(s.sc.cycles,'volume_biased'): s.sc.cycles.volume_biased=True
    def wallpos(s,t,squeeze=0.,fold=0.,press=None,calm=0.):
        B=s.base; r=14.6-3.2*(np.abs(s.TH)/1.9)**1.6-2.6*(np.abs(s.PH)/1.4)**2+1.5*s.n1(B,t*.20)+.60*s.n2(B,t*.3)+.17*s.n3(B,t*.2)-1.5*np.exp(-(s.n2(B*[.8,.8,1.5],t*.15)/.22)**2)*np.clip(s.n1(B*1.3+7)*.7+.4,0,1)*(1-calm*np.exp(-((s.TH-.02)/.62)**2-((s.PH-.02)/.5)**2))-calm*(.35*s.n1(B,t*.2)+.3*s.n2(B,t*.3))*np.exp(-(s.TH/.5)**2-(s.PH/.45)**2)
        if fold: a=s.n2(B*[1.,1.,1.7]*.8,t*.5); r-=fold*2.1*np.exp(-(a/.33)**2)-fold*.5
        r*=1-squeeze; P=s.D*r[:,None]
        if press is not None:  # dışarıdan basan elin zarı içeri itmesi
            c,amt,w=press; d=np.linalg.norm(P-c,axis=1); P=P-s.D*(amt*np.exp(-(d/w)**2))[:,None]
        return P
    def conform(s,P,W,side,gap=.06,soft=.25,rigid=0,mask=None,pc=96,flat=0):
        """El köşelerini zarın dış (side=+1) ya da iç (-1) yüzünde tutar; yumuşak temas"""
        from scipy.ndimage import map_coordinates
        R=np.linalg.norm(W,axis=1).reshape(s.NV,s.NU); r=np.linalg.norm(P,axis=1); th=np.arctan2(P[:,0],P[:,1]); ph=np.arcsin(P[:,2]/r)
        i=(ph-s.ph[0])/(s.ph[1]-s.ph[0]); j=(th-s.th[0])/(s.th[1]-s.th[0]); w=map_coordinates(R,[i,j],order=1,mode='nearest')
        if rigid:  # önce eli bütün olarak yüzeye kadar geri çek
            ov=max(0,np.percentile((side*(w-r)+gap)[mask],pc)-rigid); P=P+np.array([0,side*ov,0]); return s.conform(P,W,side,gap,soft,flat=flat)
        d=side*(r-w)-gap; d=np.where(d>0,d*(1-flat),d)  # flat: avuç ve parmaklar zara boylu boyunca yaslanır, gölge bütün bir el olur
        d2=np.where(d<soft,soft*np.exp(np.clip((d-soft)/soft/1.,-30,0)),d) if soft else np.maximum(d,0)
        k=np.where(d<soft,d2*1.,d); return P*((w+side*(k+gap))/r)[:,None]
    def light(s,k=1.,k2=.5,fill=.12,pt=.02):
        s.key.data.energy=k*4200; s.k2.data.energy=k2*2200; s.fill.data.energy=fill*4200; s.f2.data.energy=fill*2600; s.pe.default_value=pt
