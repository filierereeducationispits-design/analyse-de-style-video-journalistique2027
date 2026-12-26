# python mix.py   (needs numpy, soundfile, ffmpeg, node; run voice.js first)
# voice/voice.m4a + audio/music.wav + audio/crowd.wav + audio/kick.wav + effects made here -> audio/mix.m4a and stems in audio/
import json,re,subprocess,os,sys,numpy as np,soundfile as sf
os.chdir(os.path.dirname(os.path.abspath(__file__)))
R=48000;T=json.loads(subprocess.check_output(['node','-e','console.log(JSON.stringify(require("./story.js").T))']))
SC={s['k']:s for s in T};D=T[-1]['t']+T[-1]['d'];N=int(D*R);rng=np.random.default_rng(7)
db=lambda x:10**(x/20)
def load(f):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ar',str(R),'-ac','2','audio/_t.wav'],check=True);a,_=sf.read('audio/_t.wav');os.remove('audio/_t.wav');return a
at=lambda k,p:SC[k]['t']+p*SC[k]['d']/SC[k]['d0']   # p = time inside the scene as written in draw.js
fx=np.zeros((N,2))
def put(a,t,g=0,pan=0):
    if a.ndim==1:a=np.stack([a*(1-max(0,pan)),a*(1+min(0,pan))],1)
    i=int(t*R);j=max(0,-i);i=max(0,i);n=min(len(a)-j,N-i)
    if n>0:fx[i:i+n]+=a[j:j+n]*db(g)
tm=lambda d:np.arange(int(d*R))/R
def band(d,f0,f1,w=.5):   # noise through a moving band: air, not a tone
    t=tm(d);x=rng.standard_normal(len(t));f=f0*(f1/f0)**(t/d);l=b=0.;o=np.empty(len(t));F=2*np.sin(np.pi*np.minimum(f,7000)/R)
    for i in range(len(t)):l+=F[i]*b;h=x[i]-l-w*b;b+=F[i]*h;o[i]=b
    return o/np.abs(o).max()
def whoosh(d=.55,a=300,b=2600):t=tm(d);return band(d,a,b,.7)*np.sin(np.pi*(t/d)**1.6)**2
WH=[whoosh(.5,300,2400),whoosh(.6,2200,350),whoosh(.45,500,3200)]
def hit(f=52,d=1.1):t=tm(d);return np.sin(2*np.pi*(f*t+f*.9*(1-np.exp(-t*28))/28))*np.exp(-t*4.2)*np.minimum(1,t/.004)
def pop():t=tm(.16);return (np.sin(2*np.pi*(190*t+4*(1-np.exp(-t*60))))*np.exp(-t*38)+.35*rng.standard_normal(len(t))*np.exp(-t*160))*np.minimum(1,t/.001)
def tick(f=2100):t=tm(.035);return np.sin(2*np.pi*f*t)*np.exp(-t*190)*np.minimum(1,t/.0008)
def bell(f):t=tm(1.1);return sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*(3.2+m))*g for m,g in((1,1),(2.01,.4),(3.9,.15)))*np.minimum(1,t/.002)
def riser(d):t=tm(d);return band(d,250,4200,.8)*(t/d)**2.4*np.minimum(1,(d-t)/.03)
def count(k,a,b,n,g=-31):   # counter ticks follow the same ease as the number on screen
    for i in range(n):
        u=(i+.5)/n;v=.5-np.sin(np.arcsin(1-2*u)/3);put(tick(1700+500*u),at(k,a+(b-a)*v),g+3*u,pan=.3*np.sin(i))
H,P=hit(),pop()
for i,s in enumerate(T[1:]):put(WH[i%3],s['t']-.24,-25,pan=[-.4,.4,0][i%3])
for k,ps in {'pele':[1.5],'cr':[1.5],'gap':[2.7],'cal69':[1.8,3.4],'crowd':[.7,2.5],'ages':[.15,.95,2],'half2':[1.2],'filter':[.5],'globe':[.05,1.9],'folha':[.5],'eight':[2,3.9],'derby':[1],'ask':[1]}.items():
    for p in ps:put(P,at(k,p),-17)
kick=load('audio/kick.wav')[:int(1.3*R)].copy();kick[-int(.25*R):]*=np.linspace(1,0,int(.25*R))[:,None]
put(kick,SC['pele']['t']-.72,-7)                       # shot heard just before the picture of the ball in the net
crowd=load('audio/crowd.wav');n=len(crowd);env=np.minimum(1,np.minimum(np.arange(n)/(.3*R),(n-np.arange(n))/(2.5*R)))[:,None]
put(crowd*env,SC['pele']['t']-.6,-23)                  # far away under the first image
put(crowd*env,at('crowd',2.5)-.75,-15)                 # roar with the pitch invasion
for i in range(8):put(tick(1500),at('eight',.45+i*.12),-23,pan=.5*np.cos(i))
for i,p in enumerate([.4,.85,1.3]):put(bell([587.3,698.5,880][i]),at('cups',p),-27)
put(H,at('cups',2.9),-13)
count('gap',.5,1.9,16);count('half1',.6,SC['half1']['d0']-1.2,26);count('half2',.4,SC['half2']['d0']-1.4,30);count('tower',.2,2.8,34)
for i in range(60):put(tick(700+900*rng.random()),at('filter',2.1+2.2*rng.random()**.8),-33,pan=rng.uniform(-.7,.7))   # the friendly-match balls falling
put(H,at('filter',3.4),-10);put(hit(44,1.5),at('folha',5.1),-8);put(riser(1.3),at('folha',5.1)-1.3,-24)
for i in range(3):put(P,at('zero',1.65+i*.22),-14)
put(riser(1.5),at('zero',2.6)-1.5,-25);put(hit(41,1.7),at('zero',2.6),-8);put(H,at('ask',1),-11);put(H,0,-14)

if '--library' in sys.argv:   # save every effect made here as its own file
    O=sys.argv[sys.argv.index('--library')+1];os.makedirs(O,exist_ok=True)
    for n_,a in {'whoosh_up':WH[0],'whoosh_down':WH[1],'whoosh_fast':WH[2],'hit_deep':H,'hit_low_long':hit(41,1.7),'pop_text':P,'tick_counter':tick(2000),'bell_1':bell(587.3),'bell_2':bell(698.5),'bell_3':bell(880),'riser_1.5s':riser(1.5)}.items():sf.write(f'{O}/{n_}.wav',a/np.abs(a).max()*.7,R,subtype='PCM_16')
v=load('voice/voice.m4a');v=np.pad(v,((0,max(0,N-len(v))),(0,0)))[:N]
m=load('audio/music.wav');A,B=50.34654,60.39919;x=int(.03*R);a,b=int(A*R),int(B*R)   # repeat 4 bars, cut on downbeats
r=np.linspace(0,1,x)[:,None];m=np.concatenate([m[:b],m[b:b+x]*(1-r)+m[a:a+x]*r,m[a+x:]])
m=np.pad(m,((0,max(0,N-len(m))),(0,0)))[:N];f=int(1.6*R);m[-f:]*=np.linspace(1,0,f)[:,None]**1.5
# level the swells of the track first, so the distance to the voice stays steady
k=np.ones(700)/700;lv=np.sqrt(np.convolve((m.mean(1)**2)[::48],k,'same'))+1e-6;md=np.median(lv);m*=np.interp(np.arange(N),np.arange(len(lv))*48,np.minimum(1.3,(md/lv)**.8))[:,None]
# ducking: music sits low under the words and comes back up in the pauses
e=np.sqrt(np.convolve((v.mean(1)**2)[::48],np.ones(60)/60,'same'));on=(e>db(-38)).astype(float);g=np.empty(len(on));s=0.
for i,o in enumerate(np.maximum.reduce([np.roll(on,-k) for k in(0,60,120)])):s+=(o-s)*(.02 if o>s else .0035);g[i]=s
G=np.interp(np.arange(N),np.arange(len(g))*48,g)
m*=db(-9.5-7*G)[:,None];fx*=db(-3.5*G)[:,None]
for n_,s_ in(('voice',v),('music',m),('fx',fx)):sf.write(f'audio/stem_{n_}.wav',s_,R,subtype='FLOAT')
sf.write('audio/_mix.wav',v+m+fx,R,subtype='FLOAT')
c=lambda *o:subprocess.run(['ffmpeg','-hide_banner','-y','-i','audio/_mix.wav',*o],check=True,capture_output=True,text=True).stderr
j=json.loads(re.search(r'\{[^{}]*input_i[^{}]*\}',c('-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-')).group())
c('-af','loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:'+':'.join(f'measured_{a}={j["input_"+b]}' for a,b in(('I','i'),('TP','tp'),('LRA','lra'),('thresh','thresh')))+f':offset={j["target_offset"]}','-ar','48000','-c:a','aac','-b:a','256k','audio/mix.m4a');os.remove('audio/_mix.wav')
rms=lambda z,q:20*np.log10(np.sqrt((z.mean(1)[q]**2).mean())+1e-9);q=G>.9;w=G<.35
print(f'length {D:.2f}  under speech: voice {rms(v,q):.1f}, music {rms(m,q):.1f}, effects {rms(fx,q):.1f} dB | pauses: music {rms(m,w):.1f}, effects {rms(fx,w):.1f} dB | share of pauses {w.mean():.2f}')
