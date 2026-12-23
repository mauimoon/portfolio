# Ten casings. usage: case3.py VARIANT PX SPP  (desktop and phone)
import bpy,sys,math
from mathutils import Vector
VAR,PX,SPP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);TH=math.radians(33)
# c colour, r roughness, met metal, coat gloss, R corner, bev edge, T depth, f floor colour, g glow (colour, strength), grain
P={'mx':dict(c=(.62,.58,.52),r=.30,met=0,coat=.6,R=.44,bev=.15,T=.62,f=(.045,.06,.09),film=1,grain=0),
 'fj':dict(c=(.30,.42,.56),r=.42,met=0,coat=.35,R=.48,bev=.18,T=.60,f=(.10,.17,.28),glow=((.35,.6,1),.12),sss=1),
 'wj':dict(c=(.60,.60,.50),r=.26,met=0,coat=.7,R=.40,bev=.13,T=.66,f=(.05,.085,.075)),
 'sp':dict(c=(.030,.033,.042),r=.36,met=.85,coat=.3,R=.26,bev=.045,T=.40,f=(.010,.012,.018),glow=((.5,.6,1),.05),grain=.05),
 'mo':dict(c=(.010,.030,.042),r=.16,met=0,coat=1,R=.36,bev=.10,T=.56,f=(.012,.028,.036),film=1),
 'mp':dict(c=(.56,.51,.43),r=.62,met=0,coat=.05,R=.54,bev=.21,T=.66,f=(.05,.05,.052),grain=.07),
 'mm':dict(c=(.50,.485,.46),r=.55,met=0,coat=.05,R=.58,bev=.24,T=.66,f=(.13,.125,.12),grain=.04),
 'wa':dict(c=(.045,.032,.024),r=.38,met=0,coat=.3,R=.46,bev=.13,T=.58,f=(.045,.03,.02),glow=((1,.7,.4),.05)),
 'nm':dict(c=(.030,.045,.095),r=.40,met=.25,coat=.35,R=.52,bev=.18,T=.62,f=(.014,.020,.042)),
 'tm':dict(c=(.52,.49,.38),r=.58,met=0,coat=.08,R=.48,bev=.17,T=.66,f=(.045,.055,.045),grain=.06)}[VAR]
def rr(w,h,r,z,cy=0,n=20):
    Q=[]
    for sx,sy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n):a=math.radians(a0+90*i/(n-1));Q.append((sx*(w/2-r)+r*math.cos(a),cy+sy*(h/2-r)+r*math.sin(a),z))
    return Q
def lin(b,**k):
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
def panel(loc,rot,sx,sy,e,c):
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc);q=bpy.context.object;q.scale=(sx,sy,1);q.rotation_euler=[math.radians(v) for v in rot];q.visible_camera=False
    m=bpy.data.materials.new('p');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;N.clear();o=N.new('ShaderNodeOutputMaterial');em=N.new('ShaderNodeEmission');em.inputs[0].default_value=(*c,1)
    t=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(-1,-1,0);mp.inputs['Scale'].default_value=(2,2,0);L.new(t.outputs['UV'],mp.inputs[0]);g=N.new('ShaderNodeTexGradient');g.gradient_type='QUADRATIC_SPHERE';L.new(mp.outputs[0],g.inputs[0])
    mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=e;L.new(g.outputs[1],mu.inputs[0]);L.new(mu.outputs[0],em.inputs[1]);L.new(em.outputs[0],o.inputs[0]);q.data.materials.append(m)
for tag,W,H,w,h in (('d',16.8,5.95,16.12,5.10),('m',7.7,6.25,7.12,5.40)):
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;oy=(H/2-.38-(h-.10)/2);R,bev,T=P['R'],P['bev'],P['T'];top=.10
    L=[rr(W-.5,H-.4,R,-T),rr(W-.12,H-.08,R,-T+.10),rr(W,H,R,-T+.24)]
    for k in range(0,91,6):a=math.radians(k);e=bev*(1-math.cos(a));L.append(rr(W-2*e,H-2*e,R-e*.6,top-bev+bev*math.sin(a)))
    for k in range(0,91,15):a=math.radians(k);L.append(rr(w+.07*(1-math.sin(a)),h+.07*(1-math.sin(a)),.17,top-.035*(1-math.cos(a)),oy))
    L.append(rr(w-.02,h-.02,.15,-.22,oy))
    n=len(L[0]);V=[p for r in L for p in r];F=[tuple(reversed(range(n)))]
    for i in range(len(L)-1):
        for j in range(n):k=(j+1)%n;F.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    me=bpy.data.meshes.new('c');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('c',me);S.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    me.set_sharp_from_angle(angle=math.radians(40))
    m=bpy.data.materials.new('m');m.use_nodes=True;N=m.node_tree.nodes;K=m.node_tree.links;b=N['Principled BSDF'];lin(b,Base_Color=(*P['c'],1),Roughness=P['r'],Metallic=P['met'],Coat_Weight=P['coat'],Coat_Roughness=.10)
    if P.get('film'):lin(b,Thin_Film_Thickness=330,Thin_Film_IOR=1.55 if VAR=='mx' else 1.8)
    if P.get('sss'):lin(b,Subsurface_Weight=1,Subsurface_Radius=(1,1,1),Subsurface_Scale=.3)
    if P.get('grain'):
        no=N.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=110;bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=P['grain'];K.new(no.outputs[0],bp.inputs['Height']);K.new(bp.outputs[0],b.inputs['Normal'])
    o.data.materials.append(m)
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,oy,-.215));f=bpy.context.object;f.scale=(w,h,1);q=bpy.data.materials.new('f');q.use_nodes=True;fb=q.node_tree.nodes['Principled BSDF'];lin(fb,Base_Color=(*P['f'],1),Roughness=.65,Specular_IOR_Level=.15)
    if P.get('glow'):lin(fb,Emission_Color=(*P['glow'][0],1),Emission_Strength=P['glow'][1])
    f.data.materials.append(q)
    warm=VAR in('mp','mm','wa','tm','wj');wc=(1,.965,.92) if warm else (.95,.97,1)
    panel((-.12*W,9,5.5),(-60,0,0),W*1.25,7,11,wc);panel((0,1.5,9),(-8,0,0),W*1.3,8,2.6,(.98,.98,1));panel((0,-8,3),(66,0,0),W,4,1.4,(.92,.95,1));panel((-W/2-5,0,3),(0,-60,0),4,6,3,(.85,.92,1))
    wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(.50,.51,.53,1) if warm else (.45,.52,.65,1);bg.inputs[1].default_value=.26
    PADX=.1;UP=.15;DN=.55;fw=W+2*PADX;fh=H+UP+DN;c=bpy.data.cameras.new('c');c.type='ORTHO';co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co
    co.rotation_euler=(TH,0,0);co.location=Vector((0,(UP-DN)/2,0))+Vector((0,-math.sin(TH),math.cos(TH)))*20
    r=S.render;r.engine='CYCLES';r.resolution_x=round(fw*PX);r.resolution_y=round(fh*PX*math.cos(TH));c.sensor_fit='HORIZONTAL';c.ortho_scale=fw;r.film_transparent=True
    S.cycles.device='CPU';S.cycles.samples=SPP;S.cycles.use_denoising=True;S.cycles.max_bounces=6;S.view_settings.view_transform='Standard';r.image_settings.file_format='OPEN_EXR';r.image_settings.color_mode='RGBA'
    r.filepath=f'/home/user/lab3/r/case-{VAR}-{tag}.exr';bpy.ops.render.render(write_still=True);print('@@case',VAR,tag,flush=True)
