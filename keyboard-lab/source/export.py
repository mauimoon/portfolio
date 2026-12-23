import json,os,subprocess,warnings;warnings.filterwarnings('ignore')
from sound import *
from typing_demo import D
from multiprocessing import Pool
import pyloudnorm as pl,soundfile as sf
BIG={'Space':'space','ShiftLeft':'shift','ShiftRight':'shift','Backspace':'back','Enter':'enter'}
IX={};k0=0
for size,up,c in COUNT:IX[size,up]=(k0,c);k0+=c
XP={}
for r,row in enumerate(['1234567890-=','QWERTYUIOP','ASDFGHJKL;\'','ZXCVBNM,./']):
    for i,c in enumerate(row):XP[c]=(i+[1,1.5,1.75,2.25][r]+.5)/16
def xpos(c):return {'Space':.45,'ShiftLeft':.07,'ShiftRight':.85,'Backspace':.9,'Enter':.9}.get(c) or XP.get(c[-1] if c[:3] in('Key','Dig') else {'Period':'.','Comma':',','Quote':"'",'Minus':'-'}.get(c,'-'),.5)
def play(clips,ev,dur,seed=5):
    r=np.random.default_rng(seed);n=int((dur+.3)*SR);o=np.zeros((n,2));last={}
    for d,u,c,v in ev:
        s=BIG.get(c,'key');h=(sum(map(ord,c))*37%100)/100
        for up,t in((0,d),(1,u)):
            a,m=IX[s,up];j=int(r.integers(m));j=(j+1)%m if j==last.get((s,up)) else j;last[s,up]=j
            x=clips[a+j];q=(.978+h*.044)*(1+r.normal(0,.004));x=np.interp(np.arange(0,len(x)-1,q),np.arange(len(x)),x);g=v*(1+r.normal(0,.025))
            i=int(t*SR);p=(xpos(c)-.5)*.5;m2=min(len(x),n-i);o[i:i+m2,0]+=x[:m2]*g*np.cos((p+1)*np.pi/4)*1.414;o[i:i+m2,1]+=x[:m2]*g*np.sin((p+1)*np.pi/4)*1.414
    return o
def zw(x):
    from mosqito.sq_metrics import loudness_zwtv
    y=resample_poly(x,160,147);N,*_=loudness_zwtv(y,48000,field_type='free');return float(np.percentile(N,95)),float(np.mean(N))
def job(n):
    R=build(n);out={}
    ev=[e for e in D['natural']['e'] if e[0]<2.2];m=pl.Meter(SR,block_size=.4)
    for a,cl in R.items():
        x=play(cl,ev,2.4);g=10**((-26-m.integrated_loudness(x))/20)
        for _ in range(2):                                    # settle on equal Zwicker loudness (how loud it seems), starting from equal LUFS
            z=zw(x.mean(1)*g*6)[0];g*=(TARGET/z)**(1/.52)
        x=play(cl,ev,2.4)*g;out[a]=dict(clips=[c*g for c in cl],z=zw(x.mean(1)*6),lufs=m.integrated_loudness(x),pk=float(np.abs(x).max()))
    return n,out
TARGET=9.0
if __name__=='__main__':
    A=dict(Pool(4).map(job,ORDER,chunksize=1));top=max(np.abs(c).max() for n in A for a in A[n] for c in A[n][a]['clips']);G=.80/top;rows=[]
    idx=None
    for n in ORDER:
        for a in('blend','rec','model'):
            q=A[n][a];cl=[];pos=[];t=0
            for c in q['clips']:
                c=c*G;L=len(c);w=np.where(np.abs(c)>.80*0.0004)[0];L=min(L,w[-1]+200);c=c[:L].copy();c[-120:]*=np.linspace(1,0,120);cl+= [c,np.zeros(220)];pos.append([round(t/SR,5),round(L/SR,5)]);t+=L+220
            x=np.concatenate(cl);d=np.random.default_rng(1).triangular(-1,0,1,len(x))/32768;sf.write(f'snd/{n}-{a}.wav',np.clip(x+d*(np.abs(x)>0),-1,1),SR,subtype='PCM_16')
            idx=idx or {};idx[f'{n}-{a}']=pos;rows.append(dict(profile=n,approach=a,sone_n5=round(q['z'][0],2),sone_mean=round(q['z'][1],2),lufs=round(q['lufs']+20*np.log10(G),1),peak=round(q['pk']*G,2)))
    json.dump(dict(order=[[s,u,c] for s,u,c in COUNT],pos=idx),open('snd/clips.json','w'),separators=(',',':'));json.dump(rows,open('snd/loudness.json','w'),indent=0)
    for r in rows:print(*r.values())
    print('gain',G)
