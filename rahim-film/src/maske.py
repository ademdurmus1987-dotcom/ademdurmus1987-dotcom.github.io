"""Sahne 6 kavramasında ellerin gerçek kapsama maskesi (alan derinliği dahil): python3 maske.py <klasör> [kare,kare]  Kaldığı yerden devam eder."""
import sys,os,time
import shots; from rf import *; from film import *
D=f'{OUT}/{sys.argv[1]}'; fn=lambda f:f'{D}/s6_mask_{f:05d}.exr'
F=list(map(int,sys.argv[2].split(','))) if len(sys.argv)>2 else [f for f in range(int(63.5*FPS),int(74.1*FPS)+1) if os.path.exists(f'{D}/s6_main_{f:05d}.exr')]
F=[f for f in F if not os.path.exists(fn(f))]
shots.bg_image=lambda:None; up=shots.s6('main',(960,540),12); s=bpy.context.scene
ak,ka=shots.glow('ak',(1,1,1),1.),shots.glow('ka',(0,0,0),0.)
for n in s.world.node_tree.nodes:
    if n.type=='BACKGROUND': n.inputs[1].default_value=0
for l in list(s.world.node_tree.links): s.world.node_tree.links.remove(l)
for o in list(s.objects):
    if o.type=='LIGHT': o.hide_render=True
    elif hasattr(o.data,'materials'):
        m=ak if any(x and x.name.split('.')[0] in('ten_baby','ten_mother') for x in o.data.materials) else ka; print(o.name,[x.name for x in o.data.materials if x],m.name)
        for i in range(len(o.data.materials)): o.data.materials[i]=m
a=time.time()
for i,f in enumerate(F):
    up(f/FPS); tmp=f'{D}/_tmp_mask_{os.getpid()}.exr'; render(tmp); os.replace(tmp,fn(f)); print(f'{f} {i+1}/{len(F)} ort {(time.time()-a)/(i+1):.1f}s',flush=True)
print('BITTI',flush=True)
