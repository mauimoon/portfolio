import sys,math,glob;sys.path.insert(0,'/home/user/tools')
from comp import load,enc
import numpy as np
from PIL import Image
def img(p):
    a=load(p);al=a[...,3:4];st=np.where(al>1e-4,a[...,:3]/np.maximum(al,1e-4),0)
    im=Image.fromarray((np.concatenate([enc(st),np.clip(al,0,1)],-1)*255+.5).astype(np.uint8),'RGBA');w,h=im.size
    return im.resize((w,round(h/math.cos(math.radians(33)))),Image.LANCZOS)
if __name__=='__main__':
    rows=[[img(p) for p in r.split(',')] for r in sys.argv[2:]]
    W=max(sum(i.width for i in r) for r in rows);H=sum(max(i.height for i in r) for r in rows);c=Image.new('RGB',(W,H),(14,18,28));y=0
    for r in rows:
        x=0
        for i in r:c.paste(i,(x,y),i);x+=i.width
        y+=max(i.height for i in r)
    c.save(sys.argv[1]);print(c.size)
