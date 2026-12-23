import os,glob;from sheet import img;from PIL import Image;import numpy as np
G=dict(mx=1.25,fj=1.5,wj=1.2,sp=1.7,mo=1.5,mp=1.35,mm=1.9,wa=1.5,nm=1.5,tm=1.35)
for p in glob.glob('r/case-*-?.exr'):
    v,t=p[7:-4].split('-')[1:] if 0 else os.path.basename(p)[5:-4].split('-');i=img(p);a=np.asarray(i).astype(np.float32);a[...,:3]=255*(1-(1-a[...,:3]/255)**G[v])*np.array({'mm':(1.02,.99,.93),'mp':(1.02,1,.96),'tm':(1.02,1,.95)}.get(v,(1,1,1)));Image.fromarray(a.clip(0,255).astype(np.uint8),'RGBA').save(f'out/case-{v}-{t}.webp',quality=84,method=5)
