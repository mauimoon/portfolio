# Round three materials. usage: mat3.py VARIANT shapes|all px spp [states] [kinds]
# states: 0 rest (0l / 0r = same key further left / right under the lights), h half pressed, 1 pressed
import bpy,sys,math,random,time,os
from mathutils import Vector
VAR=sys.argv[1];SH=sys.argv[2];PX=int(sys.argv[3]);SPP=int(sys.argv[4])
STATES=sys.argv[5].split(',') if len(sys.argv)>5 and sys.argv[5] else None
ONLY=sys.argv[6].split(',') if len(sys.argv)>6 else None
OUT=os.environ.get('OUT','/home/user/lab3/r/');TH=math.radians(33);G=.035;PADX=.08;UP=.46;DN=.08
ALL=[(1,1,'name'),(1,1,'alpha'),(1,1,'mod'),(1,1,'esc'),(1.5,1,'mod'),(1.25,1,'mod'),(1.75,1,'mod'),(1.75,1,'esc'),(2,1,'mod'),(2.25,1,'mod'),(.75,1,'mod'),(4,1,'mod'),(3.5,2,'enter'),(6.25,1,'mod'),(7,1.3,'enter')]
JOBS=ALL if SH=='all' else [j for j in ALL if ('%gx%g'%j[:2]) in SH.split(',')]
if ONLY:JOBS=[j for j in JOBS if j[2] in ONLY]
MOCHI=('mp','mm','wa','nm','tm');SOFT=MOCHI+('fj',)
hard=dict(ins=.115,back=.07,front=.135,ht=.44,rb=.11,rt=.19,bead=.085,dish=.045,pw=1.15)
GEO={'mx':dict(hard,bead=.10,rt=.21),'fj':dict(ins=.085,back=.05,front=.11,ht=.47,rb=.16,rt=.24,bead=.155,dish=.022,pw=1.5),
 'wj':dict(hard,bead=.12,rt=.23,dish=.055,ht=.42),'sp':dict(hard,bead=.055,rt=.15,rb=.08,ht=.40,dish=.04,pw=1.0),'mo':dict(hard,bead=.09,rt=.20,ht=.42,dish=.05),
 'mp':dict(ins=.075,back=.05,front=.10,ht=.45,rb=.20,rt=.27,bead=.20,dish=-.022,pw=1.8),'mm':dict(ins=.07,back=.045,front=.09,ht=.47,rb=.24,rt=.31,bead=.25,dish=-.035,pw=2.0),
 'wa':dict(ins=.06,back=.04,front=.08,ht=.44,rb=.20,rt=.25,bead=.17,dish=-.018,pw=1.7),'nm':dict(ins=.075,back=.05,front=.095,ht=.46,rb=.22,rt=.29,bead=.225,dish=-.028,pw=1.9),
 'tm':dict(ins=.085,back=.055,front=.11,ht=.44,rb=.18,rt=.26,bead=.18,dish=-.012,pw=1.6)}[VAR]
def ring(w,h,r,cy,z,n=18):
    P=[];r=min(r,w/2-.002,h/2-.002)
    for sx,sy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
        for i in range(n):a=math.radians(a0+90*i/(n-1));P.append((sx*(w/2-r)+r*math.cos(a),cy+sy*(h/2-r)+r*math.sin(a),z))
    return P
def cap(w,h,g,sq):
    """sq 0..1: the block loses height, the lost volume pushes the lower walls out, and the finger leaves a shallow dent"""
    ht=g['ht']*(1-.30*sq);bw,bh=w-2*G,h-2*G;R=[];foot=.11 if VAR in SOFT else .035
    def rg(t,z,e=0,rd=0):
        bul=.050*sq*math.sin(math.pi*min(1,.30+t*.74))
        i=g['ins']*t*(1-.15*sq)+e-bul;b=g['back']*t+e-bul;f=g['front']*t+e-bul
        R.append(ring(max(.02,bw-2*i),max(.02,bh-b-f),max(.02,(g['rb']+(g['rt']-g['rb'])*t-e*.6+bul*.5)*(1-rd)+9*rd*rd),(f-b)/2,z))
    bd=min(g['bead'],(min(w,h)-2*G-g['back']-g['front'])*.42);bd=min(bd,ht-foot-.06)
    for a in (0,30,60,90):rg(0,foot*(1-math.cos(math.radians(a))),foot*(1-math.sin(math.radians(a))))
    for k in range(1,15):u=k/15;rg(u**g['pw'],foot+u*(ht-bd-foot))
    for a in range(0,91,6):c=math.radians(a);rg(1,ht-bd+bd*math.sin(c),bd*(1-math.cos(c)))
    m=min(bw-2*g['ins'],bh-g['back']-g['front'])/2-bd;d=g['dish']*(1 if g['dish']<0 else .70 if w<1.2 else .10)+.075*sq
    for k in range(1,17):
        u=k/17;s=u*u*(3-2*u);rg(1,ht-d*s,bd+(m-.012)*u,u)
    n=len(R[0]);V=[p for r in R for p in r];F=[]
    for i in range(len(R)-1):
        for j in range(n):k=(j+1)%n;F.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    F.append(tuple(reversed(range(n))));F.append(tuple((len(R)-1)*n+j for j in range(n)))
    me=bpy.data.meshes.new('cap');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('cap',me);S.collection.objects.link(o)
    for p in me.polygons:p.use_smooth=True
    return o
def st(b,**k):
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
def new(n):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;return m,t.nodes,t.links,t.nodes['Principled BSDF']
def ramp(N,L,src,cols,pos):
    cr=N.new('ShaderNodeValToRGB');cr.color_ramp.interpolation='EASE';e=cr.color_ramp.elements;e[0].position=pos[0];e[0].color=(*cols[0],1);e[1].position=pos[-1];e[1].color=(*cols[-1],1)
    for c,p in list(zip(cols,pos))[1:-1]:x=e.new(p);x.color=(*c,1)
    L.new(src,cr.inputs[0]);return cr.outputs[0]
def noise(N,L,scale,det=3,dist=0,stretch=(1,1,1),seed=0,rot=(.4,.3,.6)):
    g=N.new('ShaderNodeTexCoord');m=N.new('ShaderNodeMapping');m.inputs['Scale'].default_value=stretch;m.inputs['Rotation'].default_value=rot;m.inputs['Location'].default_value=(seed*3.1,seed*1.7,seed);L.new(g.outputs['Object'],m.inputs[0])
    n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=det;n.inputs['Distortion'].default_value=dist;L.new(m.outputs[0],n.inputs['Vector']);return n.outputs[0]
def grain(N,L,b,scale,strength):
    n=noise(N,L,scale,2);q=N.new('ShaderNodeBump');q.inputs['Strength'].default_value=strength;q.inputs['Distance'].default_value=.02;L.new(n,q.inputs['Height']);L.new(q.outputs[0],b.inputs['Normal'])
def vol(N,L,out,ac,ad,sc,sd,g=.3):
    a=N.new('ShaderNodeVolumeAbsorption');a.inputs[0].default_value=(*ac,1);a.inputs[1].default_value=ad;b=N.new('ShaderNodeVolumeScatter');b.inputs['Color'].default_value=(*sc,1);b.inputs['Density'].default_value=sd;b.inputs['Anisotropy'].default_value=g
    q=N.new('ShaderNodeAddShader');L.new(a.outputs[0],q.inputs[0]);L.new(b.outputs[0],q.inputs[1]);L.new(q.outputs[0],out.inputs['Volume'])
CREAM=(.84,.78,.68);NAVY=(.016,.028,.075);TEAL=(.035,.125,.14);CEL=(.30,.50,.48);CELD=(.20,.40,.40)
def material(kind,seed,lit):
    m,N,L,b=new(VAR+kind);out=N['Material Output'];mul=lambda c,f:tuple(x*f for x in c)
    if VAR=='mx': # nacre depth in porcelain's colours
        base={'name':(CREAM,(.78,.82,.86),(.92,.86,.80)),'alpha':(NAVY,(.035,.075,.18),(.075,.085,.14)),'mod':(TEAL,(.05,.20,.24),(.12,.20,.21)),'esc':(CEL,(.36,.60,.62),(.55,.66,.62)),'enter':(CELD,(.24,.50,.54),(.38,.53,.51))}[kind]
        L.new(ramp(N,L,noise(N,L,1.5,2,1.3,(1,2.1,1),seed),base,(.32,.52,.72)),b.inputs['Base Color'])
        st(b,Roughness=.24,Subsurface_Weight=.85,Subsurface_Radius=(.9,.9,1),Subsurface_Scale=.16,IOR=1.5,Coat_Weight=.8,Coat_Roughness=.10,Coat_IOR=1.5,Thin_Film_Thickness=340,Thin_Film_IOR=1.6,Transmission_Weight=0 if kind=='name' else .15)
    if VAR=='fj':
        if kind=='name':st(b,Base_Color=(.92,.93,.95,1),Roughness=.42,Subsurface_Weight=1,Subsurface_Radius=(1,1,1.1),Subsurface_Scale=.34,Coat_Weight=.25,Coat_Roughness=.3)
        else:
            c={'alpha':((.30,.46,.72),2.2,(.62,.76,.95),5.0),'mod':((.10,.38,.52),3.2,(.32,.62,.75),4.2),'esc':((.12,.62,.62),2.6,(.45,.88,.88),4.5),'enter':((.22,.70,.70),1.5,(.60,.93,.92),4.2)}[kind]
            st(b,Base_Color=(.95,.97,1,1),Roughness=.40,Transmission_Weight=1,IOR=1.36,Coat_Weight=.2,Coat_Roughness=.28);vol(N,L,out,*c)
    if VAR=='wj':
        base={'name':((.80,.78,.68),(.88,.86,.76),(.90,.90,.83)),'alpha':((.40,.62,.48),(.52,.74,.58),(.70,.84,.68)),'mod':((.03,.17,.15),(.07,.29,.25),(.17,.40,.33)),'esc':((.10,.36,.32),(.18,.48,.42),(.33,.60,.51)),'enter':((.09,.32,.29),(.16,.45,.39),(.32,.58,.49))}[kind]
        a=noise(N,L,1.25,4,1.7,(1,2.2,1),seed,(.2,.5,.9));L.new(ramp(N,L,a,base,(.30,.50,.74)),b.inputs['Base Color'])
        st(b,Roughness=.17,Subsurface_Weight=1,Subsurface_Radius=(.7,1,.85),Subsurface_Scale=.24,IOR=1.6,Coat_Weight=.6,Coat_Roughness=.07)
    if VAR=='sp':
        if kind=='name':
            L.new(ramp(N,L,noise(N,L,1.6,2,1,(1,2,1),seed),((.86,.87,.91),(.92,.92,.95),(.96,.93,.92)),(.3,.52,.75)),b.inputs['Base Color'])
            st(b,Roughness=.22,Subsurface_Weight=1,Subsurface_Radius=(1,1,1),Subsurface_Scale=.24,Coat_Weight=.7,Coat_Roughness=.09,Thin_Film_Thickness=330,Thin_Film_IOR=1.5,Emission_Color=(.88,.91,1,1),Emission_Strength=.09 if not lit else .26)
        else:
            c={'alpha':((.30,.33,.42),4.6,(.45,.48,.56),1.5),'mod':((.16,.19,.26),6.5,(.30,.34,.42),1.3),'esc':((.10,.40,.44),4.6,(.3,.6,.62),1.6),'enter':((.10,.38,.42),2.7,(.32,.62,.64),1.5)}[kind]
            st(b,Base_Color=(.86,.88,.93,1),Roughness=.17,Transmission_Weight=1,IOR=1.45,Coat_Weight=.5,Coat_Roughness=.10,Thin_Film_Thickness=320,Thin_Film_IOR=1.5);vol(N,L,out,*c)
    if VAR=='mo': # growth bands of shell, colour from the film rather than paint
        cl=noise(N,L,.95,3.5,2.2,(1,1.8,1),seed,(.3,.5,.5+seed*.4))
        base={'name':((.80,.86,.86),(.90,.90,.88),(.74,.86,.90),(.93,.89,.87)),'alpha':((.02,.055,.085),(.03,.13,.17),(.045,.09,.17),(.10,.17,.17)),'mod':((.012,.035,.055),(.02,.085,.105),(.03,.06,.12),(.06,.11,.115)),'esc':((.12,.34,.36),(.20,.50,.48),(.20,.40,.52),(.42,.58,.54)),'enter':((.10,.28,.31),(.17,.44,.44),(.17,.35,.47),(.36,.52,.50))}[kind]
        L.new(ramp(N,L,cl,base,(.26,.42,.58,.76)),b.inputs['Base Color']);tf=N.new('ShaderNodeMapRange');tf.inputs[3].default_value=178;tf.inputs[4].default_value=222;L.new(cl,tf.inputs[0]);tf.inputs[1].default_value=.38;tf.inputs[2].default_value=.62;L.new(tf.outputs[0],b.inputs['Thin Film Thickness'])
        st(b,Roughness=.20,Metallic=.12,Subsurface_Weight=.6,Subsurface_Radius=(.9,1,1),Subsurface_Scale=.12,IOR=1.55,Coat_Weight=.9,Coat_Roughness=.05,Thin_Film_IOR=1.9)
    if VAR in('mp','mm','nm','tm'): # rice-starch skin: no gloss, a powdery edge, light carried a long way inside
        pal={'mp':{'name':CREAM,'alpha':(.030,.048,.105),'mod':(.055,.155,.165),'esc':(.33,.52,.49),'enter':(.24,.43,.42)},
         'mm':{'name':(.92,.91,.89),'alpha':(.60,.585,.56),'mod':(.40,.40,.41),'esc':(.40,.53,.53),'enter':(.34,.48,.49)},
         'nm':{'name':(.86,.88,.92),'alpha':(.050,.075,.155),'mod':(.030,.045,.100),'esc':(.20,.31,.42),'enter':(.17,.27,.38)},
         'tm':{'name':(.88,.84,.72),'alpha':(.21,.33,.26),'mod':(.060,.175,.160),'esc':(.42,.55,.43),'enter':(.35,.49,.38)}}[VAR][kind]
        k=.10 if VAR!='nm' else .34;L.new(ramp(N,L,noise(N,L,2.2 if VAR!='nm' else 1.7,4,.8,(1,1.7,1),seed),(mul(pal,1-k),pal,mul(pal,1+k*(1 if kind!='name' else .1))),(.28,.5,.74)),b.inputs['Base Color'])
        grain(N,L,b,120,.06);r={'mp':.46,'mm':.52,'nm':.46,'tm':.50}[VAR]
        st(b,Roughness=r,Subsurface_Weight=1,Subsurface_Radius=(1,.92,.85),Subsurface_Scale=.26,IOR=1.42,Specular_IOR_Level=.5,Sheen_Weight=.05,Sheen_Roughness=.5,Coat_Weight={'mp':.12,'nm':.12}.get(VAR,.06),Coat_Roughness=.30)
        if VAR=='nm':st(b,Thin_Film_Thickness=300,Thin_Film_IOR=1.5)
    if VAR=='wa': # set starch jelly: clear at the rim, cloudy in the middle, damp rather than shiny
        if kind=='name':st(b,Base_Color=(.93,.91,.87,1),Roughness=.26,Subsurface_Weight=1,Subsurface_Radius=(1,.97,.9),Subsurface_Scale=.30,IOR=1.37,Coat_Weight=.5,Coat_Roughness=.16)
        else:
            c={'alpha':((.62,.44,.27),2.6,(.80,.70,.58),3.0),'mod':((.32,.17,.08),4.4,(.50,.36,.24),1.8),'esc':((.35,.60,.55),2.4,(.68,.86,.80),3.2),'enter':((.38,.62,.57),1.4,(.70,.88,.82),3.0)}[kind]
            st(b,Base_Color=(.98,.96,.93,1),Roughness=.20,Transmission_Weight=1,IOR=1.36,Coat_Weight=.45,Coat_Roughness=.12);vol(N,L,out,*c,.5)
    return m
def simple(n,c,r=.5):
    m,N,L,b=new(n);st(b,Base_Color=(*c,1),Roughness=r);return m
def area(loc,rot,sx,sy,e,c):
    l=bpy.data.lights.new('l','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=e;l.color=c;q=bpy.data.objects.new('l',l);q.location=loc;q.rotation_euler=[math.radians(v) for v in rot];S.collection.objects.link(q);q.visible_camera=False;return q
def panel(loc,rot,sx,sy,e,c):
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc);q=bpy.context.object;q.scale=(sx,sy,1);q.rotation_euler=[math.radians(v) for v in rot];q.visible_camera=False;q.visible_transmission=False
    m=bpy.data.materials.new('p');m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;N.clear();o=N.new('ShaderNodeOutputMaterial');em=N.new('ShaderNodeEmission');em.inputs[0].default_value=(*c,1)
    t=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Location'].default_value=(-1,-1,0);mp.inputs['Scale'].default_value=(2,2,0);L.new(t.outputs['UV'],mp.inputs[0]);g=N.new('ShaderNodeTexGradient');g.gradient_type='QUADRATIC_SPHERE';L.new(mp.outputs[0],g.inputs[0])
    mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=e;L.new(g.outputs[1],mu.inputs[0]);L.new(mu.outputs[0],em.inputs[1]);L.new(em.outputs[0],o.inputs[0]);q.data.materials.append(m)
def render(w,h,kind,state):
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES'
    off={'l':-1,'r':1}.get(state[1:],0);s=state[0];lit=s in'h1';sq={'0':0,'h':.5,'1':1}[s]*(1 if VAR in MOCHI else .62 if VAR=='fj' else 0)
    o=cap(w,h,GEO,sq);o.data.materials.append(material(kind,off+(2 if kind=='mod' else 0)+w*.3,lit))
    if VAR=='wa' and kind!='name':
        rnd=random.Random(int(w*8)+off);bm,N,L,b=new('bub');st(b,Base_Color=(1,1,1,1),Roughness=0,Transmission_Weight=1,IOR=.74)
        for i in range(int(4*w*h)):
            r=rnd.uniform(.006,.016);bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=16,ring_count=10,location=(rnd.uniform(-w/2+.24,w/2-.24),rnd.uniform(-h/2+.2,h/2-.24),rnd.uniform(.08,.26)));q=bpy.context.object;q.data.materials.append(bm);[setattr(p,'use_smooth',True) for p in q.data.polygons]
    warm=VAR in('mp','mm','wa','tm','wj') or (VAR=='mx' and kind=='name');clear=(VAR in('fj','wa','sp') and kind!='name')
    pc={'fj':(.10,.15,.22),'wa':(.09,.07,.055),'sp':(.02,.022,.028),'wj':(.10,.13,.12)}.get(VAR,(.03,.035,.045))
    bpy.ops.mesh.primitive_plane_add(size=1,location=(0,0,-.05));pl=bpy.context.object;pl.scale=(w+4,h+4,1);pl.data.materials.append(simple('pl',pc,.6));pl.visible_camera=False
    nc={'wj':(.4,.46,.4),'mm':(.4,.4,.4),'tm':(.17,.25,.2),'fj':(.2,.3,.42),'wa':(.24,.17,.11)}.get(VAR,(.05,.07,.10));nb=simple('nb',nc,.5)
    for x,y,sx,sy in ((0,h/2+.5,w+2,1),(0,-h/2-.5,w+2,1),(-w/2-.5,0,1,h),(w/2+.5,0,1,h)):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,.14));q=bpy.context.object;q.scale=(sx-.2,sy-.2,.30);q.data.materials.append(nb);q.visible_camera=False
        md=q.modifiers.new('b','BEVEL');md.width=.1;md.segments=4
    # one tall window behind the board, a broad overhead bounce, a dim room: highlights fall off instead of ending in bars
    kf=(w+3)/4;wc=(1,.965,.92) if warm else (.95,.97,1);x0=-1.6*off-.5
    panel((x0,5.0,3.2),(-60,0,-x0*3),5+w*1.4,4.6,(25 if VAR in SOFT else 15) if kind!='name' else 21,wc);panel((-x0*.6,1.6,6.5),(-10,0,0),w+7,5,6.0,(.98,.98,1))
    panel((0,-5,2.2),(66,0,0),w+6,3,1.6,(.92,.95,1));panel((-w/2-3.2-off*.4,.2,1.9),(0,-62,0),2.6,4,3.6,(.85,.92,1))
    if clear or kind=='name':
        e={'fj':1.5 if kind!='name' else .8,'wa':1.3,'sp':1.3}.get(VAR,.9)*(1 if s=='0' else 1.9);col={'fj':(.72,.84,1),'wa':(1,.86,.66),'sp':(.7,.8,1)}.get(VAR,(1,.95,.88) if warm else (.86,.92,1))
        if VAR=='fj' and kind in('esc','enter'):col=(.6,1,.98)
        if VAR=='wa' and kind in('esc','enter'):col=(.85,1,.93)
        area((0,0,-.045),(180,0,0),w-.3,h-.3,e*w*h,col)
    wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;N=wd.node_tree.nodes;L=wd.node_tree.links;bg=N['Background'];bg.inputs[1].default_value=.62
    tc=N.new('ShaderNodeTexCoord');sx=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Generated'],sx.inputs[0]);cr=N.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].position=.05;e[0].color=(.03,.035,.05,1);e[1].position=.95;e[1].color=(.46,.50,.58,1) if not warm else (.52,.51,.50,1);L.new(sx.outputs[2],cr.inputs[0]);L.new(cr.outputs[0],bg.inputs[0])
    c=bpy.data.cameras.new('c');c.type='ORTHO';co=bpy.data.objects.new('c',c);S.collection.objects.link(co);S.camera=co
    fw=w+2*PADX;fh=h+UP+DN;co.rotation_euler=(TH,0,0);cy=(UP-DN)/2;co.location=Vector((0,cy,0))+Vector((0,-math.sin(TH),math.cos(TH)))*10
    R=S.render;R.resolution_x=round(fw*PX);R.resolution_y=round(fh*PX*math.cos(TH));c.sensor_fit='HORIZONTAL';c.ortho_scale=fw
    R.film_transparent=True;Y=S.cycles;Y.device='CPU';Y.samples=SPP;Y.use_denoising=True;Y.max_bounces=12;Y.transmission_bounces=10;Y.volume_bounces=3;Y.caustics_reflective=False;Y.sample_clamp_indirect=5;Y.blur_glossy=.5
    S.view_settings.view_transform='Standard';R.image_settings.file_format='OPEN_EXR';R.image_settings.color_mode='RGBA';R.image_settings.color_depth='16'
    R.filepath=f'{OUT}{VAR}-{w:g}x{h:g}-{kind}-{state}.exr';bpy.ops.render.render(write_still=True)
for w,h,kind in JOBS:
    if STATES:ss=STATES
    else:
        ss=['0','1'] if VAR in SOFT or VAR=='sp' or kind=='name' else ['0']
        if (w,h)==(1,1) and kind!='esc':ss=ss+(['0l','0r'] if kind!='mod' else ['0r'])+(['h'] if VAR in SOFT else [])
    for s in ss:
        f=f'{OUT}{VAR}-{w:g}x{h:g}-{kind}-{s}.exr'
        if os.path.exists(f) and not os.environ.get('FORCE'):continue
        t=time.time();render(w,h,kind,s);print('@@',VAR,w,h,kind,s,round(time.time()-t,1),flush=True)
