"""Anne ve odadaki kişiler için tam vücut (MakeHuman CC0): deri, giysi, göz, saç telleri + basit iskelet pozu."""
import numpy as np, human
from hand import rot,nrm,vnormals,subdivide
from rf import *
class Body:
    def __init__(s,smile=True,sub=0,hair=True,nhair=5200):
        V,VT,F,FT,G=human.load_base(); T=lambda n,w=1.: human.target(V,n,w)
        T('macrodetails/caucasian-female-young'); T('macrodetails/universal-female-young-averagemuscle-averageweight')
        if smile:
            u='expression/units/caucasian/'; T(u+'mouth-corner-puller',.95); T(u+'mouth-elevation',.15); T(u+'eye-left-closure',.42); T(u+'eye-right-closure',.42); T(u+'eyebrows-left-inner-up',.15); T(u+'eyebrows-right-inner-up',.15)
        d,w=human.rig(); s.B=[b for b in d['bones']]; ix={b:i for i,b in enumerate(s.B)}; s.par={b:d['bones'][b]['parent'] for b in s.B}; s.J={b:V[d['joints'][d['bones'][b]['head']]].mean(0)*10 for b in s.B}
        W=np.zeros((len(V),len(s.B)))
        for b,l in w.items():
            for vi,x in l: W[vi,ix[b]]=x
        W/=np.maximum(W.sum(1,keepdims=True),1e-9); V=V*10; s.parts={}
        from scipy.spatial import cKDTree
        bv=sorted({v for f,g in zip(F,G) if g=='body' for v in f}); kt=cKDTree(V[bv]); 
        for name,gs in dict(body=['body'],cloth=['helper-tights'],eyes=['helper-l-eye','helper-r-eye'],hair=['helper-hair']).items():
            fs=[f for f,g in zip(F,G) if g in gs]; fs=[f if len(f)==4 else f+[f[-1]] for f in fs]; us=sorted({v for f in fs for v in f}); m={v:i for i,v in enumerate(us)}; P=V[us]; Q=np.array([[m[v] for v in f] for f in fs]); w2=W[us].copy()
            bad=w2.sum(1)<.5; 
            if bad.any(): w2[bad]=W[np.array(bv)[kt.query(P[bad])[1]]]
            if name=='eyes': w2[:]=0; w2[:,ix['head']]=1
            if name=='hair': w2[:]=0; w2[:,ix['head']]=1
            if name=='cloth':  # bol, yumuşak bluz: şişir ve pürüzleri gider
                nb=np.concatenate([Q[:,[0,1]],Q[:,[1,2]],Q[:,[2,3]],Q[:,[3,0]]]); nb=np.concatenate([nb,nb[:,::-1]]); ct=np.maximum(np.bincount(nb[:,0],minlength=len(P)),1)[:,None]
                for _ in range(14): S=np.stack([np.bincount(nb[:,0],P[nb[:,1],c],len(P)) for c in range(3)],1)/ct; P=.4*P+.6*S
                P=P+vnormals(P,Q)*2.0
            s.parts[name]=[P,Q,w2]
        s.attr={}; P,Q,w2=s.parts['body']; E=s.parts['eyes'][0]; e=np.abs(E[:,0]); ey=E[:,1].mean(); ex=e.mean(); ez=E[:,2].max(); ax=np.abs(P[:,0]); fr=P[:,2]>ez-3.5
        brow=fr*np.exp(-((P[:,1]-ey-2.25+.10*(ax-ex)**2)/.33)**2)*((ax>1.3)&(ax<5.4)); lash=fr*np.exp(-((np.hypot((ax-ex)/1.5,(P[:,1]-ey+.1)/.55)-1)/.35)**2)*.7
        s.attr['body']=dict(dark=np.clip(brow*.5+lash*.5,0,1),lip=np.clip(w2[:,[ix[b] for b in s.B if b in('oris01','oris02','oris05','oris06','oris06.L','oris06.R','oris04.L','oris04.R')]].sum(1)*1.2-.2,0,1)*(P[:,2]>ez-2))
        s.attr['eyes']=dict(dark=np.clip((.75-np.hypot(e-ex,E[:,1]-ey+.45))/.2,0,1),lip=np.zeros(len(E)))
        if hair: s.strands(nhair,ix)
    def strands(s,n,ix):
        """Geriye toplanmış saç: tel tel, saç derisini izleyerek enseye akar; şakaklardan birkaç tel düşer"""
        from scipy.spatial import cKDTree
        g=np.random.default_rng(8); P,Q,W=s.parts['body']; N=vnormals(P,Q); hd=W[:,[ix[b] for b in s.B if b in('head','jaw') or b[:5] in('ocul0','orbic','tempo','levat','speci')]].sum(1)>.5; h=P[hd]; top=h[:,1].max(); zf,zb=h[:,2].max(),h[:,2].min(); zc=(zf+zb)/2
        lim=np.interp(P[:,2],[zb,zc-1,zc+3.5,zf],[top-19,top-14.5,top-7.0,top-3.2]); ear=(np.abs(P[:,0])>6.9)&(P[:,1]<top-9.5); sc=hd&(P[:,1]>lim)&~ear; I=np.where(sc)[0]; kt=cKDTree(P[sc]); Ns=N[sc]; Ps=P[sc]
        s.dbg=(top,zf,zb,len(I)); f=sc[Q].all(1); us=np.unique(Q[f]); mp=np.full(len(P),-1); mp[us]=np.arange(len(us)); s.parts['hair']=[P[us]+N[us]*.35,mp[Q[f]],W[us]]
        K=18; knot=np.array([0,top-13.5,zb-2.2]); r=I[g.integers(0,len(I),n)]; p=P[r]+g.normal(0,.5,(n,3)); out=np.zeros((n,K,3)); off=g.uniform(.35,1.15,n); st=np.linalg.norm(knot-p,axis=1)*1.25/K
        d0=None; loose=(g.random(n)<.07)&(P[r][:,2]>zc-1)&(np.abs(P[r][:,0])>5.6); jit=g.normal(0,.10,(n,3))
        for k in range(K):
            _,q=kt.query(p); nn=Ns[q]; h2=((p-Ps[q])*nn).sum(1); p=p+nn*np.where(loose,0,np.maximum(off-h2,0)*.8)[:,None]; out[:,k]=p; d=nrm(knot-p)+jit*(1+k*.03); d=nrm(d-nn*np.minimum((d*nn).sum(1),0)[:,None]); d[loose]=nrm(np.stack([np.sign(p[:,0])*(.35-.05*k),-.9+0*p[:,0],.25-.04*k+0*p[:,0]],1)+jit)[loose]; p=p+d*np.where(loose,1.1,st)[:,None]
        bad=((out[...,1]<top-5.2)&(np.abs(out[...,0])<5.7)&(out[...,2]>zc+1)).any(1); out=out[~bad]; n=len(out); wd=np.full((1,K,1),.055); sd=nrm(np.cross(np.gradient(out,axis=1),nrm(out-out.mean((0,1))))); X=np.stack([out-sd*wd,out+sd*wd],2).reshape(-1,3)
        k=np.arange(K-1); base=(np.arange(n)[:,None]*K*2+k[None]*2).ravel(); q=np.stack([base,base+1,base+3,base+2],-1)
        # topuz
        a,b=np.meshgrid(np.linspace(0,2*np.pi,40),np.linspace(0,np.pi,24)); rr=3.6*(1+.07*np.sin(5*a+9*b)+.04*np.sin(11*a-4*b)); T=np.stack([rr*np.sin(b)*np.cos(a),rr*np.cos(b)*.9,rr*np.sin(b)*np.sin(a)*.8],-1).reshape(-1,3)+knot+[0,0,-1.6]; i=np.arange(23)[:,None]*40; jj=np.arange(39)[None]; tq=np.stack([i+jj,i+jj+1,i+41+jj,i+40+jj],-1).reshape(-1,4)
        q=np.vstack([q,tq+len(X)]); X=np.vstack([X,T]); w=np.zeros((len(X),len(s.B))); w[:,ix['head']]=1; s.parts['strands']=[X,q,w]
    def pose(s,R):
        """R: {kemik: 3x3 dünya ekseni dönüşü}"""
        M={}
        def get(b):
            if b in M: return M[b]
            p=s.par[b]; m=get(p) if p else np.eye(4)
            if b in R: q=np.eye(4); q[:3,:3]=R[b]; q[:3,3]=s.J[b]-R[b]@s.J[b]; m=m@q
            M[b]=m; return m
        A=np.stack([get(b) for b in s.B]).reshape(-1,16); s.M=M; out={}
        for k,(P,Q,W) in s.parts.items():
            T=(W@A).reshape(-1,4,4); out[k]=np.einsum('vij,vj->vi',T[:,:3,:3],P)+T[:,:3,3]
        return out
    def build(s,mats):
        s.o={k:mesh('v_'+k,P,Q,mats[k],s.attr.get(k)) for k,(P,Q,W) in s.parts.items() if k in mats}
    def update(s,R,X):
        X=np.asarray(X); P=s.pose(R)
        for k,o in s.o.items(): setco(o,P[k]@X[:3,:3].T+X[:3,3])
def simple(name,col,rough=.6,sss=0,spec=.3,emit=None,folds=0,backlit=0,noise=None):
    m,n=material(name); p=n('BsdfPrincipled'); p.inputs['Base Color'].default_value=(*col,1); p.inputs['Roughness'].default_value=rough; p.inputs['Specular IOR Level'].default_value=spec
    if noise: n.set(p.inputs['Base Color'],n.mix(n.ramp(n.noise(n('TexCoord').outputs['Object'],noise[1],3),.35,.65),(*col,1),(*noise[0],1)))
    if sss: p.inputs['Subsurface Weight'].default_value=1; p.inputs['Subsurface Radius'].default_value=(1,.3,.15); p.inputs['Subsurface Scale'].default_value=sss
    if emit: p.inputs['Emission Color'].default_value=(*emit[0],1); p.inputs['Emission Strength'].default_value=emit[1]
    if folds: b=n('Bump'); b.inputs['Strength'].default_value=1; b.inputs['Distance'].default_value=folds; n.set(b.inputs['Height'],n.noise(n('TexCoord').outputs['Object'],.12,3,.6,1.2)); n.set(p.inputs['Normal'],b.outputs[0])
    if backlit: t=n('BsdfTranslucent'); t.inputs[0].default_value=(*col,1); x=n('MixShader'); x.inputs[0].default_value=backlit; n.set(x.inputs[1],p.outputs[0]); n.set(x.inputs[2],t.outputs[0]); n.out(x.outputs[0])
    else: n.out(p.outputs[0])
    return m
def faceskin(name='yuz',col=(.60,.35,.26),eye=False):
    m,n=material(name); c=n.mix(n.math('MULTIPLY',n.attr('lip'),.75),(*col,1),(.45,.10,.09,1)); c=n.mix(n.math('MULTIPLY',n.attr('dark'),.88),c,(.035,.018,.012,1)); p=n('BsdfPrincipled'); n.set(p.inputs['Base Color'],c); p.inputs['Roughness'].default_value=.12 if eye else .42; p.inputs['Specular IOR Level'].default_value=.4
    n.out(p.outputs[0]); return m
def glow(name,col,e):
    m,n=material(name); x=n('Emission'); x.inputs[0].default_value=(*col,1); x.inputs[1].default_value=e; n.out(x.outputs[0]); return m
def box(loc,size,mat,rotz=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=(0,0,rotz)); o=bpy.context.object; o.scale=size; o.data.materials.append(mat); return o
def disc(loc,r,mat,look=(0,0,0)):
    bpy.ops.mesh.primitive_circle_add(vertices=40,radius=r,fill_type='NGON'); o=bpy.context.object; aim(o,loc,look,(.01,.02,1)); o.data.materials.append(mat); return o
if __name__=='__main__':
    import cv2
    s=reset((700,900),16); b=Body(); hm=simple('sac',(.045,.022,.012),.35,spec=.5,backlit=.3); b.build(dict(body=faceskin(),cloth=simple('k',(.7,.66,.6),.8,folds=3),eyes=faceskin('goz',(.62,.58,.54),True),strands=hm,hair=hm))
    area((-60,60,150),(0,60,0),60,120000); area((60,120,-120),(0,60,0),50,90000,(1,.8,.6)); c=camera((0,66,60),(0,64,0),(0,1,0),40)
    ar=lambda d:{'upperarm01.R':rot((0,0,1),math.radians(d)),'upperarm01.L':rot((0,0,1),math.radians(-d))}
    b.update({'head':rot((1,0,0),.3),**ar(40)},np.eye(4)); render(OUT+'/a.exr'); topng(OUT+'/a.exr',OUT+'/a.png'); aim(c,(45,66,30),(0,64,0),(0,1,0)); render(OUT+'/b.exr'); topng(OUT+'/b.exr',OUT+'/b.png')
    cv2.imwrite(OUT+'/ab.png',np.hstack([cv2.imread(OUT+'/a.png'),cv2.imread(OUT+'/b.png')]))
