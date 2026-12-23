# atlas3.py VARIANT... -> out/<v>.webp + out/<v>.css. Packs the renders and writes where each one sits.
import sys,os
from sheet import img
from PIL import Image
import numpy as np
U=150;GAP=4;UP,DN,PAD=.46,.08,.08;SOFT=('mp','mm','wa','nm','tm','fj')
GAIN={'mx':{'name':1.55,'*':1.05},'fj':{'name':1.62,'*':1.62},'wj':{'name':1.4,'*':1.12},'sp':{'name':1.10,'*':1.18},'mo':{'name':1.28,'*':1.22},'mp':{'name':1.52,'*':1.12},'mm':{'name':1.7,'alpha':2.05,'mod':1.95,'*':1.6},'wa':{'name':1.46,'*':1.10},'nm':{'name':1.42,'*':1.20},'tm':{'name':1.52,'*':1.20}}
KT={('mx','name'):(1.025,1,.935),('wj','name'):(1.01,1,.955),('wj','alpha'):(.93,1.03,.955),('fj','alpha'):(.95,1,1.045),('fj','mod'):(.885,1.01,1.03),('fj','esc'):(.85,1.06,1.02),('fj','enter'):(.85,1.05,1.04),('mm','name'):(1.015,1,.945),('mm','alpha'):(1.03,1,.945),('mm','mod'):(1.03,.99,.915)}
TINT={'mp':(1.02,1,.965),'mm':(1.015,1,.98),'tm':(1.015,1,.95),'mo':(.985,1.01,1.01)}
SH=[(1,1,'name'),(1,1,'alpha'),(1,1,'mod'),(1,1,'esc'),(.75,1,'mod'),(1.25,1,'mod'),(1.5,1,'mod'),(1.75,1,'mod'),(1.75,1,'esc'),(2,1,'mod'),(2.25,1,'mod'),(4,1,'mod'),(6.25,1,'mod'),(3.5,2,'enter'),(7,1.3,'enter')]
for V in sys.argv[1:]:
    cells=[]
    for w,h,k in SH:
        for st in('0','0l','0r','h','1'):
            p=f'r/{V}-{w:g}x{h:g}-{k}-{st}.exr'
            if not os.path.exists(p):continue
            im=img(p).resize((round((w+2*PAD)*U),round((h+UP+DN)*U)),Image.LANCZOS);a=np.asarray(im).astype(np.float32);c=a[...,:3]/255
            g=GAIN[V].get(k,GAIN[V]['*']);g=1+(g-1)*(1 if st[0]=='0' or V=='mm' and k!='name' else .75 if st=='h' else .5)      # a pressed key is already lit from below
            if V in SOFT and V!='wa' and st in('h','1'):                                   # the squashed foot tucks under the neighbours, so its rim goes into shade
                from PIL import ImageFilter,ImageChops
                m=Image.new('L',(im.width+80,im.height+80));m.paste(im.getchannel('A').point(lambda v:255 if v>128 else 0),(40,40));m=np.asarray(m.filter(ImageFilter.GaussianBlur(U*.055))).astype(np.float32)[40:-40,40:-40]/255
                q=np.clip((m-.5)/.46,0,1)**.9;lo={'name':.62,'enter':.55}.get(k,.30 if V!='fj' else .62);lo=lo+(1-lo)*(.45 if st=='h' else 0);c=c*(lo+(1-lo)*q)[...,None]
            c=(1-(1-c)**g)*np.array(KT.get((V,k),TINT.get(V,(1,1,1))));a[...,:3]=c.clip(0,1)*255;cells.append([(w,h,k,st),Image.fromarray(a.astype(np.uint8),'RGBA')])
    W=max(max(c[1].width for c in cells),2200);x=y=H=row=0;pos={}
    for key,im in sorted(cells,key=lambda c:(-c[1].height,-c[1].width)):
        if x+im.width>W:x=0;y+=row+GAP;row=0
        pos[key]=(x,y);row=max(row,im.height);x+=im.width+GAP;H=y+row
    A=Image.new('RGBA',(W,H));[A.paste(im,pos[k]) for k,im in cells];A.save(f'out/{V}.webp',quality=80,alpha_quality=86,method=6)
    R=f':root[data-kb={V}]';o=[f'{R}{{--aw:{W/U:.4f};--ah:{H/U:.4f};--sheet:url({V}.webp);--body:url(case-{V}-d.webp);--body-m:url(case-{V}-m.webp)}}']
    def rule(sel,w,h,k,side=''):
        z=pos.get((w,h,k,'0'+side)) or pos.get((w,h,k,'0'));b=pos.get((w,h,k,'1'),z);m=pos.get((w,h,k,'h'),b)
        if z:o.append(sel+'{'+';'.join(f'--{n}x:{q[0]/U:.4f};--{n}y:{q[1]/U:.4f}' for n,q in(('s0',z),('s1',b),('sh',m)))+'}')
    for c,k in(('a','alpha'),('m','mod'),('n','name')):
        rule(f'{R} .k-{c}',1,1,k)
        for s in 'lr':
            if (1,1,k,'0'+s) in pos:rule(f'{R} .k-{c}.w1.at-{s}',1,1,k,s)
    rule(f'{R} .k-esc',1,1,'esc');rule(f'{R} .k-enter',3.5,2,'enter')
    for w in(.75,1.25,1.5,1.75,2,2.25):rule(f'{R} .k-m.w{str(w).replace(".","_")}',w,1,'mod')
    rule(f'{R} .k-sp',6.25,1,'mod');rule(f'{R} .m .k-m.mob',1,1,'mod');rule(f'{R} .m .k-m.mw1_5',1.5,1,'mod');rule(f'{R} .m .k-enter',7,1.3,'enter');rule(f'{R} .m .k-sp',4,1,'mod');rule(f'{R} .kc',1.75,1,'mod');rule(f'{R} .kc.on',1.75,1,'esc')
    open(f'out/{V}.css','w').write('\n'.join(o)+'\n');print(V,A.size,os.path.getsize(f'out/{V}.webp')//1024,'KB',len(cells))
