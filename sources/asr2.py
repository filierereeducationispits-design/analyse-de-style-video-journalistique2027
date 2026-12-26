import sherpa_onnx as s, soundfile as sf, sys
k=int(sys.argv[1]);n=int(sys.argv[2])
x,sr=sf.read('v/a16.wav',dtype='float32')
c=s.VadModelConfig();c.silero_vad.model='m/vad.onnx';c.silero_vad.min_silence_duration=.18;c.silero_vad.threshold=.4;c.silero_vad.max_speech_duration=14;c.sample_rate=sr
v=s.VoiceActivityDetector(c,buffer_size_in_seconds=300)
for i in range(0,len(x)-512,512): v.accept_waveform(x[i:i+512])
v.flush();S=[]
while not v.empty(): S.append((v.front.start,list(v.front.samples)));v.pop()
G=[]
for st,sm in S:
    e=st+len(sm)
    if G and e-G[-1][0]<sr*9: G[-1][1]=e
    else: G.append([st,e])
if k==0: open('v/vad.txt','w').write('\n'.join(f'{a/sr:.2f} {(a+len(b))/sr:.2f}' for a,b in S))
d='m/sherpa-onnx-whisper-turbo/turbo-'
r=s.OfflineRecognizer.from_whisper(d+'encoder.int8.onnx',d+'decoder.int8.onnx',d+'tokens.txt',language='ar',num_threads=2)
f=open(f'v/bsr{k}.txt','w')
for j,(a,b) in enumerate(G):
    if j%n!=k: continue
    t=r.create_stream();t.accept_waveform(sr,x[max(0,a-1600):b+2400]);t.set_option('max_tokens_per_second','14');r.decode_stream(t)
    f.write(f'{a/sr:07.2f}-{b/sr:07.2f} {t.result.text}\n');f.flush()
