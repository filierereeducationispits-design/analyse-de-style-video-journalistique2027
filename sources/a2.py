import soundfile as sf,numpy as np,librosa
x,sr=sf.read('v/a.wav');m=x.mean(1)
db=lambda y:20*np.log10(np.sqrt(np.mean(y**2))+1e-9)
print('first 6s per .5s',[round(db(m[int(i*.5*sr):int((i+1)*.5*sr)])) for i in range(14)])
V=[tuple(map(float,l.split())) for l in open('v/vad.txt')]
g=[(V[i][1],V[i+1][0]) for i in range(len(V)-1)]
print('gaps',[(round(a,2),round(b-a,2),round(db(m[int((a+.05)*sr):int((b-.05)*sr)]))) for a,b in g if b-a>.16])
fr=librosa.util.frame(m,frame_length=1024,hop_length=512);r=20*np.log10(np.sqrt((fr**2).mean(0))+1e-9)
print('rms pct',np.percentile(r,[1,3,5,10,20,50,90]))
a,_=sf.read('v/acc.wav');a=a.mean(1);n=sr//5
q=np.array([db(a[i*n:(i+1)*n]) for i in range(len(a)//n)]);print('acc >-38dB at',[(round(i*.2,1),round(float(v))) for i,v in enumerate(q) if v>-38])
y=librosa.resample(m,orig_sr=sr,target_sr=16000)
for s in [10,80,150,230]:
  z=y[s*16000:(s+15)*16000]
  for lo,hi in [(60,200),(60,400)]:
    f,v,p=librosa.pyin(z,fmin=lo,fmax=hi,sr=16000);print(s,lo,hi,np.nanpercentile(f[v],[10,50,90]).round(),'voiced',v.mean().round(2),p.mean().round(2))
S=np.abs(librosa.stft(m,n_fft=2048));print('energy >12k rel',db(S[int(12000/sr*2048):].ravel())-db(S.ravel()),'>16k',db(S[int(16000/sr*2048):].ravel())-db(S.ravel()))
