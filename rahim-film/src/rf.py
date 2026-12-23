"""Ortak Cycles / sahne yardımcıları. 1 birim = 1 cm."""
import bpy, numpy as np, math, os, sys
from mathutils import Vector, Matrix
from paths import OUT
def reset(res=(1280,720),spp=24,vol=0,exposure=0,sss=2):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'
    c.samples=spp; c.use_adaptive_sampling=False; c.adaptive_threshold=.03; c.adaptive_min_samples=max(8,spp//3)
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='FAST'
    try: c.denoising_quality='BALANCED'
    except Exception: pass
    c.max_bounces=4; c.diffuse_bounces=1; c.glossy_bounces=2; c.transmission_bounces=5; c.transparent_max_bounces=6; c.volume_bounces=0
    c.sample_clamp_indirect=4; c.sample_clamp_direct=6; c.blur_glossy=1; c.caustics_reflective=False; c.caustics_refractive=False
    c.use_light_tree=True; c.seed=7; c.use_animated_seed=False
    s.render.resolution_x,s.render.resolution_y=res; s.render.resolution_percentage=100
    s.render.fps=24; s.render.use_persistent_data=True; s.render.threads_mode='AUTO'
    s.view_settings.view_transform='Raw' if 'Raw' in [v.name for v in type(s.view_settings).bl_rna.properties['view_transform'].enum_items] else 'Standard'
    s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_depth='16'; s.render.image_settings.exr_codec='DWAA'
    s.render.image_settings.color_mode='RGB'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(0,0,0,1)
    return s
def camera(loc=(0,0,0),look=(0,1,0),up=(0,0,1),fov=70,focus=10,fstop=None,aperture=None):
    c=bpy.data.cameras.new('cam'); o=bpy.data.objects.new('cam',c); bpy.context.scene.collection.objects.link(o); bpy.context.scene.camera=o
    c.angle=math.radians(fov); c.clip_start=.05; c.clip_end=5000
    aim(o,loc,look,up)
    if aperture: dof(o,focus,aperture)
    return o
def dof(o,focus,aperture):
    """aperture = mercek yarıçapı (cm)"""
    c=o.data; c.dof.use_dof=True; c.dof.focus_distance=focus; f=c.lens/10 # cm
    c.dof.aperture_fstop=max(.0001,(c.lens*.001)/(2*aperture))  # Cycles: r = lens(m)/(2*fstop) sahne birimi
def aim(o,loc,look,up=(0,0,1),roll=0):
    loc=Vector(loc); d=(Vector(look)-loc).normalized(); r=d.cross(Vector(up)).normalized(); u=r.cross(d)
    if roll: q=Matrix.Rotation(roll,3,d); r=q@r; u=q@u
    o.matrix_world=Matrix(((r.x,u.x,-d.x,loc.x),(r.y,u.y,-d.y,loc.y),(r.z,u.z,-d.z,loc.z),(0,0,0,1)))
def mesh(name,V,Q,mat=None,attrs=None,smooth=True,uv=None,uvl=None):
    me=bpy.data.meshes.new(name); V=np.asarray(V,np.float32); Q=np.asarray(Q,np.int32); n,m=len(V),len(Q); k=Q.shape[1]
    me.vertices.add(n); me.vertices.foreach_set('co',V.ravel()); me.loops.add(m*k); me.loops.foreach_set('vertex_index',Q.ravel())
    me.polygons.add(m); me.polygons.foreach_set('loop_start',np.arange(m,dtype=np.int32)*k)
    me.update(calc_edges=True)
    if smooth: me.shade_smooth()
    for a,v in (attrs or {}).items():
        v=np.asarray(v,np.float32); at=me.attributes.new(a,'FLOAT_VECTOR' if v.ndim==2 else 'FLOAT','POINT'); at.data.foreach_set('vector' if v.ndim==2 else 'value',v.ravel())
    if uv is not None:
        l=me.uv_layers.new(name='uv'); l.uv.foreach_set('vector',np.asarray(uv,np.float32)[Q.ravel()].ravel())
    if uvl is not None: l=me.uv_layers.new(name='uv'); l.uv.foreach_set('vector',np.asarray(uvl,np.float32).ravel())
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    if mat: me.materials.append(mat)
    return o
def setco(o,V): o.data.vertices.foreach_set('co',np.asarray(V,np.float32).ravel()); o.data.update()
def area(loc,look,size,power,col=(1,1,1),size_y=None,spread=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=col; l.size=size
    if size_y: l.shape='RECTANGLE'; l.size_y=size_y
    if spread: l.spread=math.radians(spread)
    o=bpy.data.objects.new('a',l); bpy.context.scene.collection.objects.link(o); aim(o,loc,look,(0.01,0.02,1)); return o
def point(loc,power,col=(1,1,1),r=1):
    l=bpy.data.lights.new('p','POINT'); l.energy=power; l.color=col; l.shadow_soft_size=r
    o=bpy.data.objects.new('p',l); bpy.context.scene.collection.objects.link(o); o.location=loc; return o
class NT:
    """Kısa düğüm ağacı kurucu"""
    def __init__(s,mat): s.t=mat.node_tree; s.n=s.t.nodes; s.l=s.t.links
    def __call__(s,typ,_out=0,_props=None,**inp):
        n=s.n.new('ShaderNode'+typ)
        for k,v in (_props or {}).items(): setattr(n,k,v)
        for k,v in inp.items():
            k=int(k[1:]) if k[0]=='i' and k[1:].isdigit() else k.replace('_',' ')
            s.set(n.inputs[k],v)
        return n
    def set(s,sock,v):
        if isinstance(v,bpy.types.NodeSocket): s.l.new(v,sock)
        elif isinstance(v,bpy.types.Node): s.l.new(v.outputs[0],sock)
        else: sock.default_value=v
    def math(s,op,a,b=0,c=None,clamp=False):
        n=s.n.new('ShaderNodeMath'); n.operation=op; n.use_clamp=clamp; s.set(n.inputs[0],a); s.set(n.inputs[1],b)
        if c is not None: s.set(n.inputs[2],c)
        return n.outputs[0]
    def attr(s,name,vec=False):
        n=s.n.new('ShaderNodeAttribute'); n.attribute_name=name; return n.outputs['Vector' if vec else 'Fac']
    def noise(s,vec,scale,detail=3,rough=.5,dist=0):
        n=s.n.new('ShaderNodeTexNoise'); s.set(n.inputs['Vector'],vec); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=detail; n.inputs['Roughness'].default_value=rough; n.inputs['Distortion'].default_value=dist; return n.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        n=s.n.new('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=mode; n.clamp_factor=True; s.set(n.inputs[0],f); s.set(n.inputs[6],a); s.set(n.inputs[7],b); return n.outputs[2]
    def ramp(s,f,a,b,c=0,d=1,smooth=True):
        n=s.n.new('ShaderNodeMapRange'); n.interpolation_type='SMOOTHSTEP' if smooth else 'LINEAR'
        s.set(n.inputs[0],f); s.set(n.inputs[1],a); s.set(n.inputs[2],b); s.set(n.inputs[3],c); s.set(n.inputs[4],d); return n.outputs[0]
    def out(s,shader,vol=None):
        o=s.n.new('ShaderNodeOutputMaterial'); s.set(o.inputs[0],shader)
        if vol: s.set(o.inputs[1],vol)
def material(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; m.node_tree.nodes.clear(); return m,NT(m)
def render(path):
    s=bpy.context.scene; s.render.filepath=path; bpy.ops.render.render(write_still=True)
def topng(exr,png,exp=1.0,scale=None):
    import OpenEXR,cv2
    a=readexr(exr)*exp; a=a/(1+a*.0) ; a=np.clip(a,0,None); a=np.where(a<.0031308,a*12.92,1.055*np.power(np.maximum(a,1e-6),1/2.4)-.055)
    a=(np.clip(a,0,1)*255).astype(np.uint8)[...,::-1]
    if scale: a=cv2.resize(a,None,fx=scale,fy=scale,interpolation=cv2.INTER_AREA)
    cv2.imwrite(png,a)
def readexr(p):
    import OpenEXR
    with OpenEXR.File(p) as f:
        ch=f.channels()
        for k in('RGB','RGBA'):
            if k in ch: return np.array(ch[k].pixels,np.float32)
        return np.stack([ch[c].pixels for c in 'RGB'],-1).astype(np.float32)
def bg_yumusat(p):
    """Bulanık arka plan karesinin yumuşatılmış hâli (render ve kurgu aynı görüntüyü kullanır)"""
    from film import FPS,ss
    import re,cv2
    m=re.match(r'(.*_)(\d{5})\.exr$',p); a=readexr(p)[...,:3].clip(0,80); w=1.
    if m:
        for k in(-1,1):
            q=f'{m[1]}{int(m[2])+k:05d}.exr'
            if os.path.exists(q): a=a+.5*readexr(q)[...,:3].clip(0,80); w+=.5
    a=(a/w).astype(np.float32)
    if m and '/s6_bg_' in p:  # annenin yüzü hiç netleşmesin: mercek diskiyle ek bulanıklık + ters ışık (pencere dışı biraz koyu)
        t=int(m[2])/FPS; r=(2.6+4.6*ss(t,67.6,69.6))*a.shape[1]/480; y,x=np.mgrid[-10:11,-10:11]; k=np.clip(r+.5-np.hypot(x,y),0,1).astype(np.float32); a=cv2.filter2D(a,-1,k/k.sum(),borderType=cv2.BORDER_REPLICATE); L=a.mean(-1,keepdims=True); q=np.clip((L-.25)/1.2,0,1); a=a*(.84+.16*q*q*(3-2*q))
    return cv2.GaussianBlur(a,(0,0),1.3)
