"""MakeHuman (CC0) temel insan modelinden bebek / anne vücudu ve el ağlarını üretir."""
import json, numpy as np, os
from paths import MH
def load_base():
    V=[];VT=[];F=[];FT=[];G=[];g=None
    for l in open(f'{MH}/3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): VT.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): g=l.split()[1]
        elif l.startswith('f '):
            p=[q.split('/') for q in l.split()[1:]]
            F.append([int(q[0])-1 for q in p]); G.append(g)
            FT.append([int(q[1])-1 for q in p] if len(p[0])>1 and p[0][1] else None)
    return np.array(V),np.array(VT),F,FT,G
def target(V,name,w=1.0):
    for l in open(f'{MH}/targets/{name}.target'):
        if l.startswith('#') or not l.strip(): continue
        a=l.split(); V[int(a[0])]+=w*np.array([float(x) for x in a[1:4]])
def person(kind):
    V,VT,F,FT,G=load_base()
    if kind=='baby':
        target(V,'macrodetails/caucasian-female-baby',.5); target(V,'macrodetails/caucasian-male-baby',.5)
        target(V,'macrodetails/universal-female-baby-averagemuscle-averageweight',.5)
        target(V,'macrodetails/universal-female-baby-averagemuscle-minweight',.5)
        target(V,'armslegs/r-hand-fingers-length-decr',.45); target(V,'armslegs/r-hand-fingers-diameter-incr',.12)
    else:
        target(V,'macrodetails/caucasian-female-young')
        target(V,'macrodetails/universal-female-young-averagemuscle-averageweight')
    return V,VT,F,FT,G
def rig():
    d=json.load(open(f'{MH}/rigs/default.mhskel')); w=json.load(open(f'{MH}/rigs/default_weights.mhw'))['weights']
    return d,w
HB=['lowerarm01','lowerarm02','wrist','metacarpal1','metacarpal2','metacarpal3','metacarpal4']+[f'finger{i}-{j}' for i in range(1,6) for j in (1,2,3)]
def hand_cage(kind,side='R'):
    V,VT,F,FT,G=person(kind); d,w=rig()
    n=len(V); W=np.zeros((n,len(HB)))
    for i,b in enumerate(HB):
        for vi,x in w.get(f'{b}.{side}',[]): W[vi,i]=x
    tot=np.zeros(n)
    for b,l in w.items():
        for vi,x in l: tot[vi]+=x
    keep=(W.sum(1)>0.35*np.maximum(tot,1e-6))&(tot>0)
    faces=[f for f,g in zip(F,G) if g=='body' and all(keep[v] for v in f)]
    fts=[ft for f,g,ft in zip(F,G,FT) if g=='body' and all(keep[v] for v in f)]
    used=sorted({v for f in faces for v in f}); m={v:i for i,v in enumerate(used)}
    W=W[used]; W/=W.sum(1,keepdims=True)
    J={}
    for b in HB:
        q=d['bones'][f'{b}.{side}']
        J[b]=(V[d['joints'][q['head']]].mean(0),V[d['joints'][q['tail']]].mean(0),q['parent'])
    P={}
    for b in HB:
        pl=d['planes'].get(d['bones'][f'{b}.{side}']['rotation_plane'])
        if pl:
            a=[V[d['joints'][q]].mean(0) for q in pl]; P[b]=np.cross(a[1]-a[0],a[2]-a[1])
    uv=VT[np.array(fts)]; c=uv.mean(1); lo,hi=uv.reshape(-1,2).min(0),uv.reshape(-1,2).max(0); big=(c[:,0]>(lo+hi)[0]/2)
    for m2,o,sz in((big,(.01,.39),(.98,.60)),(~big,(.01,.01),(.55,.36))):  # el ve önkol adalarını yeniden yerleştir
        q=uv[m2]; l,h=q.reshape(-1,2).min(0),q.reshape(-1,2).max(0); uv[m2]=(q-l)/(h-l)*sz+o
    return V[used],[[m[v] for v in f] for f in faces],W,J,P,uv
if __name__=='__main__':
    for k in('baby','mother'):
        V,F,W,J,P,uv=hand_cage(k); print(k,V.shape,len(F),V.min(0),V.max(0)); 
        for b in HB: print(b,J[b][0].round(3),J[b][1].round(3),np.round(P.get(b,np.zeros(3))/np.linalg.norm(P.get(b,np.ones(3))),2))
