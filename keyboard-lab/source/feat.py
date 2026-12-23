import subprocess,sys,numpy as np,glob
SR=44100
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def feat(x):
    n=8192;x=np.pad(x,(0,max(0,n-len(x))))[:n];X=np.abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(n,1/SR);T=X.sum()+1e-20
    c=(f*X).sum()/T;b=[10*np.log10(X[(f>=lo)&(f<hi)].sum()/T+1e-9) for lo,hi in((60,250),(250,600),(600,1200),(1200,2500),(2500,5000),(5000,10000),(10000,20000))]
    e=np.convolve(x*x,np.ones(88)/88,'same');p=e.argmax();E=np.cumsum(x[p:][::1]**2);E=E/E[-1];return dict(cent=int(c),bands=[round(v) for v in b],pk=round(np.abs(x).max(),2),t0=round(p/SR*1000,1),t60=round(np.searchsorted(E,.9)/SR*1000,1),pkf=[int(f[i]) for i in np.argsort(-np.convolve(X,np.ones(5),'same'))[:40:13]])
if __name__=='__main__':
    for g in sys.argv[1:]:
        for f in sorted(glob.glob(g)):print('/'.join(f.split('/')[-2:]).ljust(38),feat(rd(f)))
