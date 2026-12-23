"""Seeded, human typing: each gap depends on which fingers follow each other, words come in bursts, and thoughts get pauses."""
import numpy as np,json
ROW=["`1234567890-=","qwertyuiop[]","asdfghjkl;'","zxcvbnm,./"];FING={}
for r in ROW:
    o=1 if r[0]=='`' else 0
    for i,c in enumerate(r):FING[c]=[0,1,2,3,3,4,4,5,6,7,7,7,7][max(0,i-o)]
def code(c):
    if c.isalpha():return 'Key'+c.upper()
    return {' ':'Space','\n':'Enter','\b':'Backspace','.':'Period',',':'Comma',"'":'Quote',';':'Semicolon','-':'Minus'}.get(c,'Digit'+c)
def typed(text,cps,seed,loose=.22,think=1.0):
    r=np.random.default_rng(seed);t=.35;ev=[];prev=None;base=1/cps;drift=0;end=0
    for i,ch in enumerate(text):
        if ch=='|':t+=r.uniform(.7,1.25)*think;prev=None;continue
        lo=ch.lower();f=4 if ch==' ' else FING.get(lo,7);g=1.
        if prev is not None:
            if prev==f and ch!=' ':g=1.0 if text[i-1].lower()==lo else 1.38      # same finger has to travel
            elif (prev<4)!=(f<4):g=.80                                            # hands alternate
        if i and text[i-1]==' ':g*=1.22+ (r.random()<.16)*r.uniform(.5,1.4)*think
        if i and text[i-1] in '.,':g*=1.6*think
        drift=.86*drift+r.normal(0,.055);dt=base*g*np.exp(drift+r.normal(0,loose));t+=max(.042,dt);v=float(np.clip(r.normal(.86 if ch!=' ' else .92,.07),.66,1))
        hold=float(np.clip(r.normal(.092,.018)*(1 if cps>5 else 1.25),.05,.17))
        if ch.isupper():ev.append([round(t-.085*(1+r.random()*.4),4),round(t+hold*.9,4),'ShiftLeft' if f>3 else 'ShiftRight',round(v*.9,2)])
        ev.append([round(t,4),round(t+hold,4),code(ch),round(v,2)]);end=t+hold;prev=f
    ev.sort();return ev,round(end+.35,2)
S='The more I learn, the more ambitious I become about what I can create.'
A=("The more I learn, the more ambitious I become|\b\b\b\b\b\bbecome about what I can create.|\n|That curiosity has shaped my work across creative direction, |marketing strategy, business analytics, and the communities I've had|\b\b\b\bve had the opportunity to lead.|\n")
D={}
for k,(t,c,s,l,th) in {'slow':(S[:43].replace(',',',|'),3.3,4,.16,1),'natural':(S,6.2,11,.2,1),'fast':(S,10.2,23,.17,.45),'asmr':(A,5.0,8,.23,1.15)}.items():
    e,d=typed(t,c,s,l,th);D[k]=dict(d=d,e=e)
if __name__=='__main__':
    json.dump(D,open('snd/typing.json','w'),separators=(',',':'))
    for k,v in D.items():g=np.diff([e[0] for e in v['e']]);print(k,v['d'],len(v['e']),'gap median',round(float(np.median(g)),3),'spread',round(float(g.std()/g.mean()),2))
