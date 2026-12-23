"""Yüksek çözünürlüklü el: alt bölümleme, boğum kırışıkları, tırnaklar, parmak iskeleti (FK + deri ağırlıkları)."""
import numpy as np, os, bpy
from human import hand_cage, HB
from paths import OUT
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def rot(axis,ang):
    a=nrm(np.asarray(axis,float)); c,s=np.cos(ang),np.sin(ang); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]])
    return np.eye(3)+s*K+(1-c)*K@K
def subdivide(V,F,A,levels,uv):
    me=bpy.data.meshes.new('c'); me.from_pydata(V.tolist(),[],F); me.update()
    l=me.uv_layers.new(name='uv'); l.uv.foreach_set('vector',uv.astype(np.float32).ravel())
    for i in range(A.shape[1]):
        a=me.attributes.new(f'w{i}','FLOAT','POINT'); a.data.foreach_set('value',A[:,i].astype(np.float32))
    ob=bpy.data.objects.new('c',me); bpy.context.scene.collection.objects.link(ob)
    m=ob.modifiers.new('s','SUBSURF'); m.levels=levels; m.render_levels=levels; m.boundary_smooth='PRESERVE_CORNERS'
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); e=ob.evaluated_get(dg).to_mesh()
    n=len(e.vertices); X=np.empty(n*3,np.float32); e.vertices.foreach_get('co',X)
    W=np.empty((n,A.shape[1]),np.float32); b=np.empty(n,np.float32)
    for i in range(A.shape[1]): e.attributes[f'w{i}'].data.foreach_get('value',b); W[:,i]=b
    L=np.empty(len(e.loops),np.int32); e.loops.foreach_get('vertex_index',L); Q=L.reshape(-1,4).copy(); U=np.empty(len(e.loops)*2,np.float32); e.uv_layers[0].uv.foreach_get('vector',U); U=U.reshape(-1,2)
    bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    return X.reshape(-1,3).astype(float),Q,W.astype(float),U
def vnormals(V,Q):
    fn=np.cross(V[Q[:,2]]-V[Q[:,0]],V[Q[:,3]]-V[Q[:,1]]); N=np.zeros_like(V)
    for k in range(4):
        for c in range(3): N[:,c]+=np.bincount(Q[:,k],fn[:,c],len(V))
    return nrm(N)
class Hand:
    def __init__(s,kind,length,levels=3,mirror=False,sculpt=True,slim=1):
        V,F,W,J,P,uv=hand_cage(kind)
        o=J['wrist'][0]; y=nrm(J['finger3-1'][0]-o); 
        n=nrm(-P['finger3-1']) # eklem ekseni
        x=n-y*np.dot(n,y); x=nrm(x); z=np.cross(x,y); R=np.stack([x,y,z])
        sc=length/np.linalg.norm(J['finger3-3'][1]-o)
        f=lambda p:(R@((np.asarray(p)-o).T)).T*sc
        s.J={b:(f(J[b][0]),f(J[b][1])) for b in HB}
        s.par={b:(J[b][2] or '').replace('.R','') for b in HB}
        s.ax={b:nrm(R@(-P[b])) for b in HB if b in P}
        s.length=length; s.mirror=mirror
        s.V,s.Q,s.W,s.uv=subdivide(f(V),F,W,levels,uv); s.W=np.clip(s.W,0,1); s.W/=s.W.sum(1,keepdims=True)
        s.N=vnormals(s.V,s.Q); s.kind=kind
        # sırt yönü: +z mi?
        s.attrs={}
        if slim!=1: s.thin(slim)
        if sculpt: s.detail()
    def thin(s,k):
        """parmakları kemik eksenine doğru inceltir, uca doğru biraz daha fazla (zarif el)"""
        V=s.V; acc=np.zeros_like(V); w=np.zeros(len(V))
        for f in range(1,6):
            for j in(1,2,3):
                b=f'finger{f}-{j}'; h,t=s.J[b]; d=nrm(t-h); al=np.clip((V-h)@d,0,np.linalg.norm(t-h)); p=h+al[:,None]*d; W=s.W[:,HB.index(b)]
                g=(k if j>1 else (1+k)/2)-(.05*al/np.linalg.norm(t-h) if j==3 else 0); acc+=W[:,None]*((p-V)*(1-np.asarray(g))[...,None] if np.ndim(g) else (p-V)*(1-g)); w+=W
        s.V=V+acc; s.N=vnormals(s.V,s.Q)
    # ---- ayrıntı öznitelikleri ve hafif oyma
    def detail(s):
        V,N,W=s.V,s.N,s.W; n=len(V); jt=np.full(n,9.); pal=np.clip(N[:,2],-1,1); nail=np.zeros(n); nedge=np.zeros(n); lun=np.zeros(n); tipm=np.zeros(n); fing=np.zeros(n); kn=np.zeros(n)
        disp=np.zeros(n); s.rad={}
        idx={b:i for i,b in enumerate(HB)}
        fw=np.stack([W[:,[idx[f'finger{f}-{j}'] for j in(1,2,3)]].sum(1) for f in range(1,6)],1); own=fw.argmax(1); fmax=fw.max(1)
        for f in range(1,6):
            m=(own==f-1)&(fmax>.25); I=np.where(m)[0]; P=V[I]; b=[f'finger{f}-{j}' for j in(1,2,3)]
            ax=s.ax[b[0]]; H=[s.J[q][0] for q in b]; T=s.J[b[2]][1]; D=[nrm(s.J[q][1]-s.J[q][0]) for q in b]
            mid=(H[1]+H[2])/2; q=P-mid; al=q@D[1]; sl=np.abs(al)<.15*np.linalg.norm(H[2]-H[1])+.05
            r=np.median(np.linalg.norm(q[sl]-al[sl,None]*D[1],axis=1)); s.rad[f]=r
            best=np.full(len(I),9.)
            for k in range(3):
                d=nrm(D[k]+(D[k-1] if k else D[k])); x=((P-H[k])@d)/r
                if k==0 and f>1: x=x-.55  # MCP kıvrımı avuç tarafında parmak dibinde
                best=np.where(np.abs(x)<np.abs(best),x,best)
                kn[I]=np.maximum(kn[I],np.exp(-(x/.9)**2)*(1 if k else .8))
            jt[I]=best; fing[I]=np.clip((fmax[I]-.25)/.5,0,1)
            pd=np.cross(ax,D[1]); pal[I]=N[I]@nrm(pd)
            # tırnak
            d3=D[2]; p3=nrm(np.cross(ax,d3)); t=(P-T)@d3; t=(t-t.max())/r; u=((P-T)@ax)/r; do=-(N[I]@p3)
            L=1.15 if f>1 else 1.25; wd=.74 if f>1 else .82
            c=-.22-L/2; e=(np.abs((t-c)/(L/2))**3.2+np.abs(u/wd)**3.2)**(1/3.2); g=np.clip((do-.05)/.3,0,1)
            e=np.where(do>.0,e,9); nail[I]=np.clip((1.0-e)/.07,0,1)*g
            gro=np.exp(-((e-1.06)/.07)**2)*g*np.clip((-.3-t)/.3,0,1); nedge[I]=gro
            lun[I]=np.clip((t+.45)/.12,0,1)*nail[I]
            disp[I]+=r*(.045*nail[I]*np.clip((1.05-e)/.3,0,1)-.075*gro+.03*np.exp(-((e-1.3)/.12)**2)*g*np.clip((-.5-t)/.4,0,1))
            tipm[I]=np.clip((t+1.6)/1.2,0,1)
            # avuç tarafı boğum çizgisi (gerçek oyuk)
            pc=np.clip((pal[I]-.0)/.5,0,1); disp[I]-=r*.10*np.exp(-(best/.13)**2)*pc
            disp[I]+=r*.035*np.exp(-(best/.5)**2)*np.clip(-pal[I],0,1)*(np.cos(best*14)*.6+.3)
        # avuç çizgileri
        k=s.length/6.3; x,y=V[:,0]/k,V[:,1]/k; pm=np.clip((N[:,2]-.2)/.4,0,1)*(1-np.clip(fing*2,0,1)); pl=np.zeros(n)
        curves=[[(-1.3,2.55),(-.7,2.5),(-.1,2.65),(.45,3.0),(.6,3.3)],[(-1.1,1.7),(-.4,1.95),(.3,2.25),(.95,2.55)],[(.95,2.6),(.45,2.1),(.12,1.4),(.05,.7),(.15,.15)]]
        for c in curves:
            c=np.array(c); tt=np.linspace(0,1,60); u=np.linspace(0,1,len(c)); cc=np.stack([np.interp(tt,u,c[:,0]),np.interp(tt,u,c[:,1])],1)
            ker=np.ones(9)/9; pad=np.pad(cc,((4,4),(0,0)),'edge'); cc=np.stack([np.convolve(pad[:,i],ker,'valid') for i in(0,1)],1)
            D2=(x[:,None]-cc[:,0])**2+(y[:,None]-cc[:,1])**2; ii=D2.argmin(1); dd=D2.min(1); fade=np.clip(np.sin(np.pi*ii/59)*1.6,0,1)*(.75+.25*np.sin(ii*.37)); pl=np.maximum(pl,fade*np.exp(-dd/.045**2))
        # bilek kıvrımları
        for yy in(-.05,-.38): pl=np.maximum(pl,.8*np.exp(-((y-yy-.05*np.sin(x*3))/.05)**2)*np.clip((N[:,2]+.3)/.6,0,1))
        disp-=k*.026*pl*np.maximum(pm,(y<.2)*1.)
        # el sırtı: tendon kabarıklıkları ve boğum gamzeleri
        for f in range(2,6):
            a=s.J[f'finger{f}-1'][0]; dd=((V-a)**2).sum(1)/k**2; dor=np.clip(-N[:,2],0,1)
            kn=np.maximum(kn,.8*np.exp(-dd/.35)*dor); disp-=k*.05*np.exp(-dd/.09)*dor*(1 if s.kind=='baby' else -.8)
        s.V=V+N*disp[:,None]; s.N=vnormals(s.V,s.Q)
        s.attrs=dict(rest=s.V/ (s.length/6.3 if s.kind!='baby' else 1),jt=jt,pal=pal,nail=nail,nedge=nedge,ntip=lun,tipm=tipm,fing=fing,knuck=kn,pline=pl*np.maximum(pm,(y<.2)*1.))
    # ---- iskelet
    def pose(s,flex=None,spread=None,wrist=(0,0,0),thumb=(0,0,0,0)):
        """flex: 5 parmak x (MCP,PIP,DIP) derece (dinlenme pozuna göre; 0. satır yok sayılır, baş parmak thumb=(kapama, öne getirme, IP1, IP2))"""
        flex=np.zeros((5,3)) if flex is None else np.asarray(flex,float); spread=np.zeros(5) if spread is None else spread
        M={}; I4=np.eye(4)
        def about(p,R): m=np.eye(4); m[:3,:3]=R; m[:3,3]=p-R@p; return m
        r=np.radians
        for b in HB:
            h=s.J[b][0]; par=M.get(s.par[b],I4); R=np.eye(3)
            if b=='wrist': R=rot((1,0,0),r(wrist[0]))@rot((0,0,1),r(wrist[1]))@rot((0,1,0),r(wrist[2]))
            elif b.startswith('finger'):
                f,j=int(b[6]),int(b[8]); ax=s.ax[b]; d=nrm(s.J[b][1]-h)
                if f>1:
                    R=rot(ax,r(flex[f-1][j-1]))
                    if j==1: R=rot(nrm(np.cross(ax,d)),r(spread[f-1]))@R
                else:
                    if j==1: R=rot((0,1,0),r(-thumb[1]))@rot(ax,r(thumb[0]))
                    else: R=rot(ax,r(thumb[j]))
            M[b]=par@about(h,R)
        if s.par['metacarpal1']!='wrist' : pass
        A=np.stack([M[b] for b in HB]) # B,4,4
        T=np.einsum('vb,bij->vij',s.W,A,optimize=True) if False else (s.W@A.reshape(len(HB),16)).reshape(-1,4,4)
        P=np.einsum('vij,vj->vi',T[:,:3,:3],s.V)+T[:,:3,3]; s.M=M
        return P
    def place(s,P,X):
        if s.mirror: P=P*np.array([-1,1,1])
        return P@np.asarray(X)[:3,:3].T+np.asarray(X)[:3,3]
    @property
    def uvm(s): return s.uv.reshape(-1,4,2)[:,::-1].reshape(-1,2) if s.mirror else s.uv
    @property
    def quads(s): return s.Q[:,::-1] if s.mirror else s.Q
def xf(loc,fing,palm,scale=1):
    """fing: orta parmak yönü, palm: avuç içinin baktığı yön"""
    y=nrm(np.asarray(fing,float)); z=np.asarray(palm,float); z=nrm(z-y*np.dot(z,y)); x=np.cross(y,z); m=np.eye(4); m[:3,:3]=np.stack([x,y,z],1)*scale; m[:3,3]=loc; return m
def skin_proc(kind='baby',wet=0.,sss=1.,tone=(1,1,1),vein=1.,bake=None):
    from rf import material
    m,n=material('ten_'+kind); R=n.attr('rest',True); jt=n.attr('jt'); pal=n.attr('pal'); nail=n.attr('nail'); kn=n.attr('knuck'); tip=n.attr('tipm'); ng=n.attr('nedge'); pl=n.attr('pline'); fg=n.attr('fing')
    M=n.math; dor=n.ramp(pal,.25,-.35); palm=n.ramp(pal,-.1,.5); notnail=M('SUBTRACT',1,nail)
    n1=n.noise(R,1.1,4,.6); n2=n.noise(R,7,3,.6); n3=n.noise(R,28,3,.6)
    # renk
    base=(.62,.335,.255,1) if kind=='baby' else (.60,.36,.27,1); red=(.56,.15,.115,1) if kind=='baby' else (.55,.21,.16,1); pale=(.70,.45,.36,1)
    c=n.mix(n.ramp(n1,.35,.68),base,pale)
    c=n.mix(M('MULTIPLY',n.ramp(n2,.35,.7),.35),c,red)
    c=n.mix(M('MULTIPLY',kn,.42),c,red); c=n.mix(M('MULTIPLY',tip,.42),c,red); c=n.mix(M('MULTIPLY',M('MAXIMUM',ng,M('MULTIPLY',pl,.6)),.5),c,(.42,.10,.075,1))
    # el sırtı damarları
    vn=n('TexVoronoi',_props=dict(feature='DISTANCE_TO_EDGE')); 
    wv=n('VectorMath',_props=dict(operation='MULTIPLY_ADD')); n.set(wv.inputs[0],R); wv.inputs[1].default_value=(1.0,.30,.35)
    nv=n('TexNoise'); n.set(nv.inputs['Vector'],R); nv.inputs['Scale'].default_value=1.0; nv.inputs['Detail'].default_value=3; n.set(wv.inputs[2],nv.outputs[1]); n.set(vn.inputs['Vector'],wv.outputs[0]); vn.inputs['Scale'].default_value=.95
    vm=M('MULTIPLY',M('MULTIPLY',n.ramp(vn.outputs[0],.085,.0),M('MULTIPLY',dor,n.ramp(n.noise(R,.9,2),.44,.62))),M('SUBTRACT',1,fg)); c=n.mix(M('MULTIPLY',vm,.26*vein),c,(.30,.20,.25,1))
    c=n.mix(M('MULTIPLY',nail,.7),c,(.80,.40,.33,1)); c=n.mix(M('MULTIPLY',n.attr('ntip'),.30),c,(.86,.62,.52,1))
    if tone!=(1,1,1): c=n.mix(1.,c,(*tone,1),'MULTIPLY')
    # kabartma
    wob=M('MULTIPLY',M('SUBTRACT',n.noise(R,5,2),.5),2.2); jw=M('ADD',jt,M('MULTIPLY',wob,.22))
    env=n.ramp(M('ABSOLUTE',jt),1.0,.1); w=M('MULTIPLY',M('POWER',M('ABSOLUTE',M('SINE',M('MULTIPLY',jw,9.5))),.45),M('MULTIPLY',env,dor))
    w=M('MULTIPLY',w,notnail)
    line=M('MULTIPLY',n.ramp(M('ABSOLUTE',jw),.10,.0),palm)
    aw=n('VectorMath',_props=dict(operation='MULTIPLY')); n.set(aw.inputs[0],R); aw.inputs[1].default_value=(.55,1.9,1.); an=n.noise(aw.outputs[0],5.5 if kind=='baby' else 3.5,4,.62,.6)
    cell=n('TexVoronoi',_props=dict(feature='DISTANCE_TO_EDGE')); n.set(cell.inputs['Vector'],R); cell.inputs['Scale'].default_value=17 if kind=='baby' else 13
    h=M('ADD',M('MULTIPLY',w,.030),M('MULTIPLY',line,-.035)); h=M('ADD',h,M('MULTIPLY',pl,-.012))
    f=M('ADD',M('MULTIPLY',an,.055),M('ADD',M('MULTIPLY',n.ramp(cell.outputs[0],0,.12),.006),M('MULTIPLY',n3,.007))); h=M('ADD',h,M('MULTIPLY',f,notnail))
    rg=M('ADD',M('MULTIPLY',n2,.22),.36); rg=n.mix(nail,rg,(.30,.30,.30,1))
    e=n('Emission')
    if bake=='col': n.set(e.inputs[0],c)
    else:
        cb=n('CombineColor'); n.set(cb.inputs[0],M('ADD',h,.2)); n.set(cb.inputs[1],rg); n.set(cb.inputs[2],nail); n.set(e.inputs[0],cb.outputs[0])
    n.out(e.outputs[0]); return m,n
def bake(kind,size=4096):
    """Prosedürel deriyi bir kez dokuya pişirir; render çok hızlanır."""
    import rf; from paths import ASSETS
    if os.path.exists(f'{ASSETS}/ten_{kind}_col.exr') and os.path.exists(f'{ASSETS}/ten_{kind}_dat.exr'): return
    s=rf.reset((64,64),4); s.cycles.use_denoising=False; s.render.bake.margin=12; s.render.bake.use_clear=True
    h=Hand(kind,6.3 if kind=='baby' else 17.5,levels=2 if kind=='mother' else 3)
    for w in('col','dat'):
        m,n=skin_proc(kind,bake=w); im=bpy.data.images.new(w,size,size,float_buffer=True,alpha=False); im.colorspace_settings.name='Non-Color'
        tx=n('TexImage'); tx.image=im; n.n.active=tx; tx.select=True
        o=rf.mesh('b',h.V,h.Q,m,h.attrs,uvl=h.uv); bpy.context.view_layer.objects.active=o; o.select_set(True)
        bpy.ops.object.bake(type='EMIT'); im.filepath_raw=f'{ASSETS}/ten_{kind}_{w}.exr'; im.file_format='OPEN_EXR'; im.save(); o.select_set(False); bpy.data.objects.remove(o)
def skin(kind='baby',wet=0.,sss=1.,tone=(1,1,1),bump=1.,method='RANDOM_WALK',sscale=None,name='',radius=(1.,.30,.15),nail=(1.,.66,.60)):
    from rf import material; from paths import ASSETS
    m,n=material('ten_'+kind+name); im=[]
    for w in('col','dat'):
        x=n('TexImage'); x.image=bpy.data.images.load(f'{ASSETS}/ten_{kind}_{w}.exr',check_existing=True); x.image.colorspace_settings.name='Non-Color'; x.image.use_half_precision=True; im.append(x)
    c=im[0].outputs[0]
    if tuple(tone)!=(1,1,1): c=n.mix(1.,c,(*tone,1),'MULTIPLY')
    sp=n('SeparateColor'); n.set(sp.inputs[0],im[1].outputs[0])
    b=n('Bump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=1.; n.set(b.inputs['Height'],sp.outputs[0])
    c=n.mix(sp.outputs[2],c,n.mix(1.,c,(*nail,1),'MULTIPLY'))  # tırnak yatağı: pembe
    p=n('BsdfPrincipled'); n.set(p.inputs['Base Color'],c); n.set(p.inputs['Normal'],b.outputs[0]); n.set(p.inputs['Roughness'],sp.outputs[1])
    p.subsurface_method=method; p.inputs['Subsurface Weight'].default_value=sss; p.inputs['Subsurface Radius'].default_value=radius; p.inputs['Subsurface Scale'].default_value=sscale or (.42 if kind=='baby' else .45)
    p.inputs['Specular IOR Level'].default_value=.42
    if wet: p.inputs['Coat Weight'].default_value=wet; p.inputs['Coat Roughness'].default_value=.10; p.inputs['Coat IOR'].default_value=1.33; n.set(p.inputs['Coat Normal'],b.outputs[0])
    n.out(p.outputs[0]); return m
def hand_obj(h,mat,name='el'):
    import rf; return rf.mesh(name,h.V,h.quads,mat,None,uvl=h.uvm)
