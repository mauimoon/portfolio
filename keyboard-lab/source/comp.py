import bpy,numpy as np,sys,math
from PIL import Image
def load(p):
    im=bpy.data.images.load(p);w,h=im.size;a=np.empty(w*h*4,np.float32);im.pixels.foreach_get(a);im.colorspace_settings
    return a.reshape(h,w,4)[::-1]
def enc(x):
    x=np.clip(x,0,None); x=x/(1+x*.12)          # soft shoulder
    x=np.clip(x,0,1);return np.where(x<=.0031308,12.92*x,1.055*x**(1/2.4)-.055)
def mix(pre,ka,kl,ta=(1,1,1),tl=(1,1,1),out=None,W=None,cos=math.cos(math.radians(27))):
    A=load(pre+'-amb.exr');L=load(pre+'-led.exr');al=A[...,3:4]
    rgb=A[...,:3]*ka*np.array(ta)+L[...,:3]*kl*np.array(tl)
    st=np.where(al>1e-4,rgb/np.maximum(al,1e-4),0)
    px=(np.concatenate([enc(st),al],-1)*255+.5).astype(np.uint8)
    im=Image.fromarray(px,'RGBA');w,h=im.size;W=W or w
    im=im.resize((W,round(h/cos*W/w)),Image.LANCZOS)
    if out:im.save(out)
    return im
if __name__=='__main__':
    import os;p=os.path.abspath(sys.argv[1]);ims=[mix(p,1,0),mix(p,.5,.5),mix(p,.5,1),mix(p,1,2)]
    w,h=ims[0].size;c=Image.new('RGB',(w*4,h),(14,22,32))
    for i,m in enumerate(ims):c.paste(m,(i*w,0),m)
    c.save(sys.argv[2])
