import sherpa_onnx as s, soundfile as sf, numpy as np, librosa
x,sr=sf.read('v/a.wav',dtype='float32',always_2d=True)
d='m/sherpa-onnx-spleeter-2stems-fp16/'
c=s.OfflineSourceSeparationConfig(model=s.OfflineSourceSeparationModelConfig(spleeter=s.OfflineSourceSeparationSpleeterModelConfig(vocals=d+'vocals.fp16.onnx',accompaniment=d+'accompaniment.fp16.onnx'),num_threads=2))
o=s.OfflineSourceSeparation(c).process(sample_rate=sr,samples=np.ascontiguousarray(x.T))
for nm,q in zip(['voc','acc'],o.stems): sf.write(f'v/{nm}.wav',np.array(q.data).T,o.sample_rate)
sr=o.sample_rate
V,A=[np.array(q.data).mean(0) for q in o.stems]
db=lambda y:20*np.log10(np.sqrt(np.mean(y**2))+1e-9)
print('stereo diff dB',db(x[:,0]-x[:,1]),'mix',db(x.mean(1)))
print('sec: voc acc');n=5*sr
print(' '.join(f'{i*5}:{db(V[i*n:(i+1)*n]):.0f}/{db(A[i*n:(i+1)*n]):.0f}' for i in range(len(V)//n+1)))
a=librosa.resample(A,orig_sr=sr,target_sr=22050)
for w in [(0,60),(60,120),(120,180),(180,257)]:
    y=a[w[0]*22050:w[1]*22050];t,_=librosa.beat.beat_track(y=y,sr=22050);ch=librosa.feature.chroma_cqt(y=y,sr=22050).mean(1)
    print(w,'bpm',t,'chroma',np.round(ch,2),'centroid',librosa.feature.spectral_centroid(y=y,sr=22050).mean().round())
v=librosa.resample(V,orig_sr=sr,target_sr=16000)
f0,vf,_=librosa.pyin(v[:60*16000],fmin=65,fmax=350,sr=16000);print('f0 pct',np.nanpercentile(f0[vf],[10,50,90]))
E=librosa.onset.onset_strength(y=a,sr=22050);p=librosa.util.peak_pick(E,pre_max=6,post_max=6,pre_avg=30,post_avg=30,delta=2.5,wait=8)
print('acc onsets',len(p),np.round(librosa.frames_to_time(p,sr=22050),2).tolist())
