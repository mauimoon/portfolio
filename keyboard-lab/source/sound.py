"""Mechanical key sounds, built from the parts of a keypress.
MODELLED: a felt-tipped contact pulse drives dozens of short-lived modes. Three bodies ring: the switch housing (fast, bright),
the keycap (middle) and the plate and case (slow, low). Large keys add the stabiliser wire landing a few ms later.
RECORDED: MIT-licensed recordings of real switches (kbsim, (c) Thomas Lai), cleaned, tuned and shaped toward each profile.
BLEND: the recorded attack over the modelled body. This is the default.
usage: sound.py  ->  snd/<profile>-<approach>.wav + snd/clips.json"""
import numpy as np,json,sys,os
from scipy.signal import butter,sosfiltfilt,resample_poly
from fractions import Fraction
from feat import rd,SR
SRC=os.environ.get('KEY_RECORDINGS','recordings')+'/'   # kbsim's press_*/release_* files, one folder per switch
F=np.array([90,180,320,560,1000,1800,3200,5600,10000.])
# env: how loud each region ends up, in dB, after everything; tau: how long it rings in ms; tc: contact time in ms (soft contact = less treble)
# rat: slider friction before the stop; two: (delay ms, level) of the small second contact; rel: level of the return
P={
 'creamy':  dict(env=[-20,-9,-5,-2,0,-4,-12,-22,-36],tau=[20,19,15,11,7.5,4.5,2.6,1.5,1],tc=.75,rat=.030,two=(5.5,.16),rel=.42,src='gateron-black-ink',pit=.80,sp=dict(low=5,pit=.82)),
 'thock':   dict(env=[-9,-2,0,-2,-5,-8,-16,-27,-41],tau=[30,29,24,15,8,4.5,2.4,1.4,1],tc=1.05,rat=.018,two=(8,.12),rel=.34,src='holy-panda',pit=.66,sp=dict(low=5,pit=.84)),
 'marbly':  dict(env=[-28,-18,-12,-6,-2,0,-5,-14,-28],tau=[14,13,12,11,9.5,7.5,4,2,1],tc=.42,rat=.022,two=(3.6,.42),rel=.55,src='gateron-red-ink',pit=.74,sp=dict(low=7,pit=.80)),
 'poppy':   dict(env=[-26,-15,-6,0,-1,-8,-17,-28,-42],tau=[9,8.5,7.5,6,4.6,3,1.8,1.1,.8],tc=.62,rat=.010,two=(3,.10),rel=.66,src='mx-black',pit=.60,sp=dict(low=7,pit=.80)),
 'muted':   dict(env=[-13,-5,-1,0,-5,-13,-24,-38,-52],tau=[17,15,12,8.5,5.5,3.4,2,1.2,.8],tc=1.5,rat=.060,two=(7,.10),rel=.30,src='alpaca',pit=.68,sp=dict(low=4,pit=.84)),
 'jelly':   dict(env=[-7,0,-1,-5,-7,-11,-19,-32,-46],tau=[26,24,17,9,5,3.2,2,1.2,.8],tc=2.3,rat=.040,two=(15,.34),rel=.26,src='alpaca',pit=.60,sp=dict(low=3,pit=.84)),
 'porcelain':dict(env=[-14,-6,-9,-9,-3,0,-3,-11,-24],tau=[24,20,13,10,9,8,5.5,2.6,1.4],tc=.48,rat=.012,two=(4.4,.22),rel=.46,src='gateron-red-ink',pit=.86,sp=dict(low=6,pit=.84)),
 'gravastar':dict(env=[-17,-9,-7,-3,0,-1,-7,-16,-30],tau=[22,19,15,11,7,5,3,1.6,1],tc=.55,rat=.026,two=(4.8,.28),rel=.50,src='gateron-black-ink',pit=.94,sp=dict(low=9,pit=.80)),
}
ORDER=list(P);LOG=np.log2(F)
at=lambda f,tab:np.interp(np.log2(f),LOG,tab)
def pulse(tc):n=max(3,int(tc/1000*SR));return np.sin(np.pi*np.arange(n)/n)**1.5
def body(p,rng,size,up,n):
    """one contact: 46 modes spread over the range so nothing sings a single note"""
    x=np.zeros(n);t=np.arange(n)/SR;fs=np.geomspace(95,7600,46)*np.exp(rng.normal(0,.05,46))
    k={'key':1,'space':.74,'shift':.88,'back':.91,'enter':.80}[size]
    lift={'key':0,'space':p['sp']['low'],'shift':2.0,'back':1.5,'enter':p['sp']['low']*.7}[size]
    for f in fs:
        L=at(f,p['env'])+rng.normal(0,1.6)-3*np.log2(f/500)*.12
        if f<700:L+=lift
        if up:L+=-9 if f<400 else 1.5 if f>1200 else -2       # the return stroke hits the top housing: thinner, a little brighter
        tau=at(f,p['tau'])/1000*(.62 if up else 1)*{'key':1,'space':1.22,'enter':1.15}.get(size,1.08)
        fk=f*k**(.9 if f<1500 else .4);x+=10**(L/20)*np.sin(2*np.pi*fk*t+rng.uniform(-.5,.5))*np.exp(-t/tau)
    nz=rng.normal(0,1,n)*np.exp(-t/.0016);nz=sosfiltfilt(butter(2,[500,3600],'band',fs=SR,output='sos'),nz)
    x+=nz*10**(at(2000,p['env'])/20)*2.2
    pu=pulse(p['tc']*.5*(.8 if up else 1)*(1.18 if size!='key' else 1));return np.convolve(x,pu)[:n]/pu.sum()
def mdl(p,rng,size,up):
    n=int(SR*.24);x=np.zeros(n);d0=int(SR*.004)
    def put(y,ms,g):
        i=d0+int(ms*SR/1000);x[i:]+=g*y[:n-i]
    b=body(p,rng,size,up,n);pk=np.abs(b).max();put(b/pk,0,1)
    ms,g=p['two'];c=body(p,rng,size,up,n);put(c/np.abs(c).max(),ms*rng.uniform(.9,1.1),g*rng.uniform(.8,1.2)*(.6 if up else 1))
    if size!='key':                                               # both ends of the stabiliser wire settle after the stem
        q=dict(p,env=[v+a for v,a in zip(p['env'],(-10,-8,-5,-1,2,1,-3,-6,-10))],tc=p['tc']*.9)
        for ms,g in ((rng.uniform(2.2,3.2),.20),(rng.uniform(6.5,8.5),.15)):
            c=body(q,rng,'key',up,n);put(c/np.abs(c).max(),ms,g*(.6 if up else 1)*(1 if size in('space','enter') else .7))
    m=int(SR*.016);sl=rng.normal(0,1,m);sl=np.convolve(sl,np.ones(4)/4,'same')*np.sin(np.pi*np.linspace(0,1,m)**1.6)**2   # slider in its rails
    sl=sosfiltfilt(butter(2,[700,2600],'band',fs=SR,output='sos'),sl);s0=max(0,d0+int(.002*SR)-m);x[s0:s0+m]+=sl[:n-s0][:m]*p['rat']*(1.2 if up else 1)
    return x
_c={}
def src(name,part):
    if (name,part) not in _c:
        x=rd(SRC+name+'/'+part+'.mp3');x=sosfiltfilt(butter(3,95,'high',fs=SR,output='sos'),x);e=np.convolve(np.abs(x),np.ones(44)/44,'same');p=e.argmax()
        lo=max(0,p-int(.012*SR));on=lo+np.argmax(e[lo:p+1]>e[p]*.16);x=x[max(0,on-int(.0015*SR)):];_c[name,part]=x/np.abs(x).max()
    return _c[name,part]
def spec(x,n=8192):
    X=np.abs(np.fft.rfft(x,n))**2;f=np.fft.rfftfreq(n,1/SR);out=[]
    for a,b in zip(np.r_[60,np.sqrt(F[1:]*F[:-1])],np.r_[np.sqrt(F[1:]*F[:-1]),16000]):m=(f>=a)&(f<b);out.append(10*np.log10(X[m].sum()+1e-12))
    return np.array(out)
def goal(p,size,up):
    sp=p['sp']['low'];lift={'key':0,'space':sp,'shift':2,'back':1.5,'enter':sp*.7}[size];d=np.interp(np.log2(F),np.log2([90,300,700,1500,4000]),[lift,lift,lift*.3,-lift*.25,-lift*.5])
    return np.array(p['env'])+d+(np.interp(np.log2(F),np.log2([90,400,1200,3000]),[-9,-5,0,2.5]) if up else 0)
def eq(x,g):
    n=len(x);f=np.fft.rfftfreq(n*2,1/SR);G=10**(np.interp(np.log2(np.maximum(f,20)),LOG,g)/20);return np.fft.irfft(np.fft.rfft(x,n*2)*G)[:n]
def fit(xs,target,up,down=40):
    g=target-np.mean([spec(x/np.sqrt((x**2).sum())) for x in xs],0);g-=np.median(np.sort(g)[2:-2]);return np.clip(g,-down,up)
def rec(p,rng,size,up,i,target):
    part=('release_' if up else 'press_')+{'key':'key' if up else f'key{i%5+1}','space':'space','shift':'enter','back':'back','enter':'enter'}[size]
    # a big key's own recording is already deep, so it needs less retuning than a letter's
    pit=(p['pit'] if size=='key' else (p['pit']+p['sp']['pit'])/2+.04)*(1+rng.normal(0,.008))
    x=src(p['src'],part);fr=Fraction(1/pit).limit_denominator(60);x=resample_poly(x,fr.numerator,fr.denominator);n=int(SR*.24);x=np.pad(x,(0,max(0,n-len(x))))[:n]
    t=np.arange(n)/SR;out=np.zeros(n);ed=[95,300,700,1500,3200,9000];tm=[34,24,15,9,5]                                        # each region fades the way the profile rings, which also hides the room and hiss of the take
    y=np.pad(x,(int(.004*SR),0))[:n]
    for a,b,q in zip(ed,ed[1:],tm):
        z=sosfiltfilt(butter(2,[a,b],'band',fs=SR,output='sos'),y);tau=q/1000*np.interp((a*b)**.5,F,p['tau'])/np.interp((a*b)**.5,F,P['creamy']['tau']);z*=np.where(t<.007,1,np.exp(-np.maximum(0,t-.007)/tau));out+=z
    y=eq(out,fit([out],target,12,24));return eq(y,fit([y],target,5,12))
def fin(x,hp=70):
    x=sosfiltfilt(butter(2,hp,'high',fs=SR,output='sos'),x);n=len(x);f=int(.03*SR);x[-f:]*=np.cos(np.linspace(0,np.pi/2,f))**2;a=int(.001*SR);x[:a]*=np.linspace(0,1,a);return x
en=lambda x:np.sqrt((x**2).sum())
COUNT=[('key',0,8),('key',1,5),('space',0,3),('space',1,2),('shift',0,2),('shift',1,2),('back',0,2),('back',1,2),('enter',0,2),('enter',1,2)]
LVL={'key':1,'space':1.16,'shift':1.04,'back':1.03,'enter':1.14}
def build(name):
    p=P[name];R={}
    for ap in('model','rec','blend'):R[ap]=[]
    for size,up,c in COUNT:
        rng=np.random.default_rng(sum(map(ord,name+size))*7+up)
        tgt=goal(p,size,up);ms=[mdl(p,np.random.default_rng(s),size,up) for s in(1,2)];g1=fit(ms,tgt,30);g2=fit([eq(x,g1) for x in ms],tgt,12)
        for i in range(c):
            m=fin(eq(eq(mdl(p,rng,size,up),g1),g2));r=fin(rec(p,rng,size,up,i,tgt));m/=en(m);r/=en(r)
            lo=sosfiltfilt(butter(2,620,'low',fs=SR,output='sos'),m);hi=sosfiltfilt(butter(2,480,'high',fs=SR,output='sos'),r)
            b=fin(lo+hi*.80+.28*(m-lo));b/=en(b)
            lv=LVL[size]*(p['rel'] if up else 1)*(1+rng.normal(0,.03))
            for ap,x in(('model',m),('rec',r),('blend',b)):R[ap].append(x*lv)
    return R
