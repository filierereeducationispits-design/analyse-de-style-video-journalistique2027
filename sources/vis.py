import subprocess,numpy as np
from PIL import Image
W,H=54,68
raw=subprocess.run(['ffmpeg','-v','error','-i','v/ref.mp4','-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
F=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3).astype(np.int16)
d=np.abs(F[1:]-F[:-1]).mean((1,2,3))
# activity: static share, and events = runs of d>thr
act=d>1.0
print('frames',len(F),'mean diff',d.mean(),'static(<.15)',(d<.15).mean())
ev=[];i=0
while i<len(d):
    if d[i]>1.2:
        j=i
        while j<len(d) and d[j:j+3].max()>.8: j+=1
        ch=np.abs(F[min(j+1,len(F)-1)]-F[max(i-1,0)]).mean()
        ev.append((round(i/30,2),round((j-i)/30,2),round(float(ch),1)));i=j+1
    else:i+=1
print('events',len(ev),'median len',np.median([e[1] for e in ev]));print([e for e in ev if e[2]>9])
for t,x,y in [(9,60,600),(9,1040,60),(9,100,1300),(9,1000,1300),(9,1050,560),(49,30,30),(6.2,1,1),(14,1,1)]:
    pass
im=Image.open('v/f/9.png').convert('RGB');print('9s corners/top/bottom',[im.getpixel(p) for p in [(5,5),(530,5),(200,40),(5,668),(530,668)]],'cream',im.getpixel((20,290)),'chip',im.getpixel((80,600)))
im=Image.open('v/f/49.png').convert('RGB');print('red',im.getpixel((10,10)))
im=Image.open('v/f/14.png').convert('RGB');print('gold cand',sorted(im.crop((60,120,480,240)).getcolors(99999),reverse=True)[:0]);
a=np.array(im)[120:240,60:480].reshape(-1,3);g=a[(a[:,0]>200)&(a[:,2]<110)];print('gold',np.median(g,0))
a=np.array(Image.open('v/f/84.png').convert('RGB'))[525:630,100:490].reshape(-1,3);g=a[(a[:,0]>150)&(a[:,1]<80)];print('red chip',np.median(g,0))
a=np.array(Image.open('v/f/9.png').convert('RGB'))[330:410,40:500].reshape(-1,3);g=a[a[:,0]<60];print('green on cream',np.median(g,0))
