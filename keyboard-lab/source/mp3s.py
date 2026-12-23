# the downloadable previews: 55 s of typing for each profile, one side-by-side reel, and recorded / blend / modelled in a row
import json,subprocess,soundfile as sf,numpy as np,os
from sound import SR,ORDER,COUNT
from export import play,D
from multiprocessing import Pool
os.makedirs('audio',exist_ok=True);J=json.load(open('snd/clips.json'));NAME={'creamy':'Creamy','thock':'Deep thock','marbly':'Marbly','poppy':'Soft poppy','muted':'Muted creamy ASMR','jelly':'Jelly thock','porcelain':'Porcelain','gravastar':'GravaStar-inspired'}
def clips(n,a):
    x,_=sf.read(f'snd/{n}-{a}.wav');return [x[int(o*SR):int((o+d)*SR)] for o,d in J['pos'][f'{n}-{a}']]
def enc(x,f,t):
    p=np.abs(x).max();assert p<.99,p
    sf.write('/tmp/'+f+'.wav',x,SR,subtype='PCM_16');subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/'+f+'.wav','-b:a','160k','-metadata','title='+t,'audio/'+f+'.mp3'],check=True);os.remove('/tmp/'+f+'.wav');return f,round(len(x)/SR,1),round(float(p),2)
G=1.12
def one(n):return enc(play(clips(n,'blend'),D['asmr']['e'],D['asmr']['d'],9)*G*.9,f'{n}-keyboard-asmr',NAME[n]+' keyboard ASMR')
if __name__=='__main__':
    with Pool(3) as p:
        for r in p.imap(one,ORDER):print(*r)
    E=[e for e in D['natural']['e'] if e[0]<6.6];gap=np.zeros((int(.9*SR),2))
    print(*enc(np.concatenate([np.concatenate([play(clips(n,'blend'),E,6.9,3)*G*.9,gap]) for n in ORDER]),'all-eight-sounds-in-order','All eight sounds, in order'))
    print(*enc(np.concatenate([np.concatenate([play(clips(n,a),[e for e in E if e[0]<3.5],3.9,3)*G*.9,gap]) for n in('creamy','thock','gravastar') for a in('rec','model','blend')]),'recorded-modelled-blend','Creamy, Deep thock, GravaStar: recorded, modelled, blend'))
