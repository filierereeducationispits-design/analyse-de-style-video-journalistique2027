// 9:16. Scenes keep their own 1150 px high area, moved down by Y0; the app interface hides the top ~220 px and the bottom ~320 px
const W=1080,H=1920,Y0=250,B0=1150,c=document.getElementById('c').getContext('2d');c.canvas.width=W;c.canvas.height=H;
const G='#1D5B34',DK='#0f2c1d',CR='#E8E0D0',GO='#D9B34F',RE='#A51129';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),e=x=>{x=cl(x);return 1-Math.pow(1-x,3)},io=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,p)=>a+(b-a)*p;
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
function bg(a,b){const g=c.createLinearGradient(0,-Y0,300,H-Y0);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,-Y0,W,H)}
const green=()=>bg('#123a29','#1b6338'),sepia=()=>bg('#cfc1a3','#8f7f62'),dark=()=>bg('#0c1f16','#143A25');
function T_(s,x,y,z,col,o={}){c.save();c.globalAlpha*=o.a??1;c.translate(x,y);if(o.r)c.rotate(o.r);if(o.sc)c.scale(o.sc,o.sc);c.font=`${o.w||700} ${z}px R`;c.textAlign=o.al||'center';c.textBaseline='middle';c.direction=o.dir||'rtl';if(o.st){c.strokeStyle=col;c.lineWidth=o.st;c.strokeText(s,0,0)}else{c.fillStyle=col;c.fillText(s,0,0)}c.restore()}
function chip(s,y,p,o={}){const z=o.z||96;p=e(p);if(p<=0)return;c.save();c.globalAlpha=p;c.translate(o.x??540,y+(1-p)*50);c.rotate((o.r??-1.5)*Math.PI/180);c.font=`700 ${z}px R`;const w=c.measureText(s).width+90;c.shadowColor='#0008';c.shadowBlur=30;c.shadowOffsetY=12;c.fillStyle=o.bg||'#224A2E';c.fillRect(-w/2,-z*.78,w,z*1.56);c.shadowColor='transparent';c.restore();T_(s,o.x??540,y+(1-p)*50,z,o.c||CR,{a:p,r:(o.r??-1.5)*Math.PI/180})}
function ball(x,y,r,o={}){c.save();if(o.glow){c.shadowColor=o.glow;c.shadowBlur=r*1.2}c.fillStyle=o.c||'#fff';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore()}
function line(pts,col,w,dash){c.save();c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';if(dash)c.setLineDash(dash);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();c.restore()}
function goal(col){line([[210,560],[210,230],[870,230],[870,560]],col,14);c.save();c.globalAlpha*=.3;for(let i=1;i<12;i++)line([[210+i*55,230],[210+i*55,560]],col,2);for(let i=1;i<6;i++)line([[210,230+i*55],[870,230+i*55]],col,2);c.restore();line([[60,560],[1020,560]],col,6)}
function fig(x,y,s,col,num,nc){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=col;c.beginPath();c.arc(0,-150,34,0,7);c.fill();c.beginPath();c.moveTo(-62,-105);c.lineTo(62,-105);c.lineTo(48,40);c.lineTo(40,190);c.lineTo(8,190);c.lineTo(0,70);c.lineTo(-8,190);c.lineTo(-40,190);c.lineTo(-48,40);c.closePath();c.fill();c.restore();if(num)T_(num,x,y-45*s,70*s,nc)}
function cup(x,y,s,a){c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(s,s);c.fillStyle=GO;c.beginPath();c.moveTo(-60,-90);c.lineTo(60,-90);c.quadraticCurveTo(55,20,12,35);c.lineTo(12,70);c.lineTo(50,95);c.lineTo(-50,95);c.lineTo(-12,70);c.lineTo(-12,35);c.quadraticCurveTo(-55,20,-60,-90);c.fill();c.strokeStyle=GO;c.lineWidth=12;c.beginPath();c.arc(-62,-45,30,1.2,5);c.stroke();c.beginPath();c.arc(62,-45,30,-1.9,1.9);c.stroke();c.restore()}
function card(x,y,m,d,yr,p){p=e(p);c.save();c.globalAlpha*=p;c.translate(x,y+(1-p)*-90);c.rotate(.035);c.shadowColor='#0008';c.shadowBlur=30;c.fillStyle='#224A2E';c.fillRect(-220,-310,440,110);c.fillStyle=CR;c.fillRect(-220,-200,440,400);c.fillStyle='#224A2E';c.fillRect(-220,200,440,120);c.shadowColor='transparent';c.restore();const o={a:p,r:.035},yy=y-(1-p)*90;T_(m,x+9,yy-255,66,CR,o);T_(d,x,yy+8,290,'#224A2E',o);T_(yr,x-9,yy+262,84,CR,o)}
// penalty shot shared by 1969 and 2026: identical composition for the match cut
function shot(p,d,pal,yr,num){pal.bg();goal(pal.l);const k=io((p-1.1)/.55),x=mix(540,800,k),y=mix(850,300,k)-Math.sin(k*3.14)*60;c.save();c.globalAlpha=.55;ball(540,850,20,{c:pal.l});c.restore();if(k>0&&k<1)for(let i=1;i<9;i++){const q=cl(k-i*.035);c.globalAlpha=.25*(1-i/9);ball(mix(540,800,q),mix(850,300,q)-Math.sin(q*3.14)*60,mix(46,26,q),{c:pal.b});c.globalAlpha=1}ball(x,y,mix(46,26,k),{c:pal.b,glow:k>=1?pal.b:null});
 fig(mix(300,430,io((p-.3)/.8)),790,1.05,pal.f,pal.n,pal.nc);T_(yr,540,135,110,pal.l,{dir:'ltr'});if(p>1.55)chip(num,1040,(p-1.55)/.35,{bg:pal.cb,c:pal.cc,z:104})}
const P69={bg:sepia,l:'#fff8e6',b:'#fffdf5',f:'#2a241a',n:'10',nc:'#cfc1a3',cb:'#3a3021',cc:'#efe4c8'},P26={bg:green,l:'#e9f3ea',b:'#fff',f:'#0b1a12',n:'7',nc:GO,cb:'#224A2E',cc:GO};
const PX=i=>[620+(i%8)*48,1000-Math.floor(i/8)*48],RX=i=>[130+(i%8)*48,1000-Math.floor(i/8)*48];
const D={
spot(p,d){bg('#1d6a3a','#0f3f24');for(let i=0;i<1000;i++){c.globalAlpha=.16;const x=rnd(i)*W,y=rnd(i+999)*H-Y0;line([[x,y],[x+6,y-26]],i%2?'#3a9458':'#0a2c18',4)}c.globalAlpha=1;const z=io((p-.6)/2.2),r=mix(330,42,z),y=mix(620,880,z);ball(540,y,r,{glow:'#fff8'});if(z>.7){const q=e((p-2.3)/.9);line([[540,820],[540,mix(820,270,q)]],GO,9,[26,20]);if(q>.8)line([[200,250],[880,250]],'#fff',12);T_('11',700,520,190,CR,{a:q});T_('مترًا',700,655,80,GO,{a:q})}},
pele(p,d){shot(p,d,P69,'1969','الهدف 1000')},
cr(p,d){shot(p,d,P26,'2026','الهدف 992')},
gap(p,d){const q=e(p/.7);green();c.save();c.beginPath();c.rect(mix(1080,540,q),-Y0,W,H);c.clip();sepia();c.restore();T_('1969',810,300,130,'#2a241a',{a:q});T_('2026',270,300,130,CR,{a:q});const n=Math.round(57*io((p-.5)/1.4));ball(540,600,190,{glow:'#fff9'});T_(String(n),540,585,190,G);T_('سنة',540,700,56,G);if(p>2.7)chip('من يملك الألف؟',960,(p-2.7)/.4,{z:112})},
cal69(p,d){sepia();c.globalAlpha=.25;for(let i=0;i<5;i++){c.strokeStyle='#2a241a';c.lineWidth=10;c.beginPath();c.ellipse(540,1050,620+i*70,230+i*60,0,3.14,6.28);c.stroke()}c.globalAlpha=1;card(540,470,'نوفمبر','19','1969',p/.6);if(p>1.8)chip('ماراكانا',905,(p-1.8)/.4,{x:p>3.4?760:760,z:92,bg:'#3a3021',c:'#efe4c8'});if(p>3.4)chip('عمره 29',905,(p-3.4)/.4,{x:300,z:92,bg:CR,c:'#2a241a',r:1.5})},
crowd(p,d){sepia();const k=io((p-.2)/2.3);const lift=io((p-2.6)/1);for(let i=0;i<520;i++){const a=rnd(i)*6.283,R=900+rnd(i+50)*500,tx=540+Math.cos(a)*(60+Math.sqrt(rnd(i+9))*430),ty=830+Math.sin(a)*(20+Math.sqrt(rnd(i+9))*230);const x=mix(540+Math.cos(a)*R,tx,k),y=mix(700+Math.sin(a)*R,ty,k)+Math.sin(p*9+i)*5;ball(x,y,15,{c:i%3?'#3a3021':'#5b4d36'})}fig(540,mix(720,470,lift),1.15,'#17130c','10','#cfc1a3');ball(540+90,mix(640,300,lift),30,{glow:'#fff'});if(p>1.2)chip('اقتحموا الملعب',165,(p-1.2)/.4,{bg:'#3a3021',c:'#efe4c8'})},
ages(p,d){green();const f=(x,n,l,bgc,cc,q)=>{q=e(q);c.save();c.globalAlpha=q;c.fillStyle=bgc;c.fillRect(x-215,330+(1-q)*80,430,470);c.restore();T_(String(Math.round(n*io(q))),x,530+(1-q)*80,240,cc,{a:q});T_(l,x,715+(1-q)*80,64,cc,{a:q})};f(790,29,'بيليه','#cfc1a3','#2a241a',p/.7);f(290,41,'رونالدو','#224A2E',GO,(p-.8)/.7);T_('العمر',540,220,90,CR);if(p>2)chip('وما زال يعدّ',960,(p-2)/.4)},
half1(p,d){path(p,d,0)},half2(p,d){path(p,d,1)},
tower(p,d){tw(p,0)},filter(p,d){tw(9,p)},
globe(p,d){dark();const cx=540,cy=600,R=330;for(let i=0;i<900;i++){const y=1-2*(i+.5)/900,r=Math.sqrt(1-y*y),a=i*2.39996+p*.55,z=Math.sin(a)*r,x=Math.cos(a)*r;const land=Math.sin(3*(a-p*.55)+y*4)+Math.cos(5*y+2*(a-p*.55))>.25;if(z>-.05){c.globalAlpha=(land?.95:.22)*(.35+.65*cl(z));ball(cx+x*R,cy-y*R,land?6.5:3.5,{c:land?GO:CR})}}c.globalAlpha=1;for(let i=14;i>=0;i--){const a=p*2.1-i*.05,z=Math.sin(a),x=cx+Math.cos(a)*430,y=cy+Math.cos(a)*-120+z*90;if(z>-.35||Math.abs(x-cx)>R){c.globalAlpha=i?.3*(1-i/15):1;ball(x,y,i?20:28,{glow:i?null:'#fff'})}}c.globalAlpha=1;if(p<1.9)chip('هل هذا عادل؟',1040,p/.35,{bg:CR,c:'#224A2E'});else chip('سانتوس حول العالم',1040,(p-1.9)/.35)},
cups(p,d){green();c.fillStyle='#cfc1a3';c.fillRect(540,-Y0,540,H);T_('بيليه',810,210,92,'#2a241a');T_('رونالدو',270,210,92,CR);[0,1,2].forEach(i=>{const q=e((p-.4-i*.45)/.4);if(q>0)cup(810,390+i*215,.95*mix(1.5,1,q),q)});const q=e((p-2.9)/.45);if(q>0){c.save();c.globalAlpha=q;c.strokeStyle='#fff';c.lineWidth=34;c.beginPath();c.ellipse(270,600,120,165,0,0,6.283*q);c.stroke();c.restore()}T_('كأس العالم',540,1075,1,'#0000')},
folha(p,d){bg('#efe8d8','#d8ccb2');c.save();c.translate(540,560);c.rotate(-.03);c.shadowColor='#0006';c.shadowBlur=40;c.fillStyle='#fbf7ec';c.fillRect(-440,-400,880,800);c.shadowColor='transparent';c.fillStyle='#b9ae97';for(let i=0;i<7;i++)for(let j=0;j<3;j++)c.fillRect(-390+j*270,150+i*32,240-((i*37+j*53)%90),10);c.fillStyle='#2a241a';c.fillRect(-390,-290,780,6);c.restore();T_('1995',530,215,72,'#2a241a',{r:-.03});const f=io((p-3.6)/.5);T_('100',400,484,270,'#2a241a',{r:-.03,dir:'ltr'});c.save();c.beginPath();c.rect(640,310,320,320);c.clip();T_('0',742,mix(474,130,f),270,'#2a241a',{r:-.03});T_('1',728,mix(820,474,f),270,RE,{r:-.03});c.restore();if(p>2&&p<3.9){const q=io((p-2)/1.5);ball(mix(-60,742,q),mix(1000,560,q)-Math.sin(q*3.1)*220,40,{c:'#fff',glow:'#0005'})}if(p>1.9)chip(p<4.2?'هدف منسي':'ربما 1001؟',1040,p<4.2?(p-1.9)/.35:(p-4.2)/.35,{bg:p<4.2?'#224A2E':RE,c:'#fff'})},
eight(p,d){green();T_('8',540,265,300,GO,{sc:mix(1.6,1,e(p/.5)),a:e(p/.4)});for(let i=0;i<8;i++){const q=e((p-.4-i*.12)/.35),x=225+(i%4)*210,y=555+Math.floor(i/4)*210;c.save();c.globalAlpha=q;c.strokeStyle='#fff';c.lineWidth=9;c.setLineDash([22,16]);c.lineDashOffset=-p*30;c.beginPath();c.arc(x,y,78*q,0,7);c.stroke();c.restore()}if(p>1.9)chip(p<3.4?'اعتزل دوليًا':'النصر فقط',1010,p<3.4?(p-1.9)/.35:(p-3.4)/.35,p<3.4?{}:{bg:GO,c:'#17351f'})},
derby(p,d){green();card(540,480,'يناير','1','2027',p/.5);if(p>1)chip('ديربي الرياض',955,(p-1)/.35)},
zero(p,d){dark();const z=io((p-.3)/1.8);[[170,'1'],[350,'0'],[585,'0']].forEach(([x,s],i)=>T_(s,x,600,330,CR,{a:e((p-1.6-i*.22)/.5)}));const x=mix(540,835,z),r=mix(300,112,z);ball(x,mix(640,612,z),r,{glow:'#fffb'});if(p>2.6){const q=e((p-2.6)/.6);T_('؟',x,612,170,G,{a:q})}if(p>2.8)chip('نقطة بيضاء',980,(p-2.8)/.4,{bg:'#fff',c:'#17351f',r:0})},
ask(p,d){green();c.save();const q=e(p/.6);c.beginPath();c.moveTo(580,0);c.lineTo(W,0);c.lineTo(W,H);c.lineTo(500,H);c.closePath();c.clip();sepia();c.restore();fig(mix(1250,815,q),590,1.5,'#2a241a','10','#cfc1a3');fig(mix(-170,265,q),590,1.5,'#0b1a12','7',GO);T_('بيليه',815,955,96,'#2a241a',{a:q});T_('رونالدو',265,955,96,CR,{a:q});ball(540,600+Math.abs(Math.sin(p*3))*-60,44,{glow:'#fff'});if(p>1)chip('من صاحب الألف؟',175,(p-1)/.4,{z:108})}};
function path(p,d,h){green();const f=u=>[mix(930,150,u),mix(900,330,u)-Math.sin(u*9.4)*45];const N=120,k=h?mix(.5,.996,io((p-.6)/(d-1.8))):mix(0,.5,io((p-.6)/(d-1.8)));line([...Array(N+1)].map((_,i)=>f(i/N)),'#ffffff30',16);line([...Array(N+1)].map((_,i)=>f(k*i/N)),h?GO:CR,20);if(h)line([...Array(61)].map((_,i)=>f(.5*i/60)),CR,20);[[0,'2002','1'],[.5,'2015','500'],[1,'؟','1000']].forEach(([u,y,n])=>{const[a,b]=f(u);const on=k>=u-.004;c.globalAlpha=on?1:.4;ball(a,b,26,{c:on?GO:CR});T_(n,a,b+88,62,CR);T_(y,a,b+150,44,GO);c.globalAlpha=1});const[x,y]=f(k);ball(x,y,44,{glow:'#fff'});const n=h?Math.round((k-.5)/.496*492):Math.max(1,Math.round(k*1000));T_((h?'+':'')+n,320,h?1010:175,180,h?GO:CR,{dir:'ltr',...(h?{}:{})});if(h&&p>1.2)chip('بعد الثلاثين',190,(p-1.2)/.35,{x:700,z:84})}
function tw(p,q){dark();const NP=128,NR=99,keep=77;T_('بيليه',788,1068,64,'#e6d9b8');T_('رونالدو',298,1068,64,CR);line([[90,1028],[990,1028]],'#fff5',5);
 const g=io((p-.2)/2.6);for(let i=0;i<NR;i++){const a=cl(g*NP*1.06-i,0,1);if(a>0){const[x,y]=RX(i);ball(x,y-(1-a)*260,20,{c:GO})}}
 for(let i=0;i<NP;i++){const a=cl(g*NP*1.06-i,0,1);if(a<=0)continue;let[x,y]=PX(i);const dr=i>=keep;let al=1;if(dr&&q>1.5){const s=Math.max(0,q-1.5-rnd(i)*.9-(NP-i)*.012),v=(rnd(i+7)-.4)*420;x+=v*s;y+=-320*s+1500*s*s;al=y>1700?0:1}c.globalAlpha=al;ball(x,y-(1-a)*260,20,{c:dr&&q>.6?'#b7a27a':'#f3ead2'});c.globalAlpha=1}
 const y0=1000-keep/8*48-18;if(q>.6){const s=e((q-.6)/.7);line([[1010,y0],[mix(1010,600,s),y0]],RE,10);}
 const down=io((q-1.7)/1.8),nR=Math.round(992*cl(g*1.3)),nP=Math.round(1281*g);const lo=q>3.4;T_(lo?'أقل من 800':String(lo?0:Math.round(mix(nP,800,down))),788,lo?450:165,lo?78:120,lo?'#fff':'#f3ead2');T_(String(nR),298,345,lo?150:120,GO,{sc:lo?1+.06*Math.sin(q*6):1});
 if(q>.5&&q<3.4)chip('بلا وديات',150,(q-.5)/.35,{x:290,z:80,bg:RE,c:'#fff'});}
function wrap(s,z,m){c.font=`500 ${z}px R`;const o=[];let l='';for(const w of s.split(' ')){const n=l?l+' '+w:w;if(c.measureText(n).width>m){o.push(l);l=w}else l=n}o.push(l);return o}
// real footage. CLIPS[key].shots: {file, at, a:[cx,cy,zoom], b:[cx,cy,zoom]}; cx/cy are 0..1 in the picture, zoom 1 = cover the frame
let F={};const S_={},OV={};
const cover=(g,im,cx,cy,z,X,Y,w0,h0)=>{const k=Math.max(w0/im.width,h0/im.height)*z,w=im.width*k,h=im.height*k;g.drawImage(im,X+cl(w0/2-cx*w,w0-w,0),Y+cl(h0/2-cy*h,h0-h,0),w,h)};
const mk=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return k},BL=new Map(),band=mk(W,B0);
// portrait pictures fill the frame; landscape ones keep their framing in a band over their own blurred copy
function pic(im,cx,cy,z,full){if(full||im.height>im.width*1.1)return cover(c,im,cx,cy,z,0,-Y0,W,H);
 if(!BL.has(im)){const k=mk(W,H),g=k.getContext('2d');g.filter='blur(38px) brightness(.42)';cover(g,im,.5,.5,1.12,0,0,W,H);BL.set(im,k)}c.drawImage(BL.get(im),0,-Y0);
 const g=band.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,W,B0);cover(g,im,cx,cy,z,0,0,W,B0);g.globalCompositeOperation='destination-in';const m=g.createLinearGradient(0,0,0,B0);m.addColorStop(0,'#0000');m.addColorStop(.07,'#000');m.addColorStop(.93,'#000');m.addColorStop(1,'#0000');g.fillStyle=m;g.fillRect(0,0,W,B0);c.drawImage(band,0,0)}
const IM=(s,q)=>q.video?F[s.k]:S_[q.file];
function scene(s0,p0){const s={...s0,d:s0.d0},p=p0*s0.d0/s0.d;const C=CLIPS[s.k];if(!C)return D[s.k](p,s.d);
 let i=C.shots.length-1;while(i&&p<C.shots[i].at)i--;const q=C.shots[i],end=(C.shots[i+1]||{at:s.d}).at;if(q.draw)return D[s.k](q.from?p-q.at:p,s.d);if(s.k=='ask')return OV.ask(p,s,q);const u=cl((p-q.at)/(end-q.at));
 const v=e(u*.9)*.5+u*.5,A=q.a||[.5,.5,1],B=q.b||A;pic(IM(s,q),mix(A[0],B[0],v),mix(A[1],B[1],v),mix(A[2],B[2],v),q.full||q.ai);
 const g=c.createLinearGradient(0,650,0,1150);g.addColorStop(0,'#0000');g.addColorStop(1,'#000b');c.fillStyle=g;c.fillRect(0,-Y0,W,H);
 if(i&&p-q.at<.12){c.fillStyle='#fff';c.globalAlpha=.55*(1-(p-q.at)/.12);c.fillRect(0,-Y0,W,H);c.globalAlpha=1}
 ((q.ai?AI:OV)[s.k]||(()=>{}))(p,s.d);if(q.ai)tag(AIT+(q.inv?' · مشهد توضيحي':''),q.inv?690:0)}
const AIT='مولّد بالذكاء الاصطناعي';
function tag(t,y=0){c.font='500 30px R';const w=c.measureText(t).width+44;c.fillStyle='#000a';c.fillRect(1020-w,y,w,54);T_(t,1020-w/2,y+28,30,'#fff',{w:500})}
async function loadStills(m){await Promise.all(Object.entries(m).map(async([k,u])=>{const i=new Image();i.src='data:image/jpeg;base64,'+u;await i.decode();S_[k]=i}))}
OV.pele=p=>{T_('1969',540,150,130,'#fff',{dir:'ltr'});if(p>1.5)chip('الهدف 1000',310,(p-1.5)/.35,{bg:'#3a3021',c:'#efe4c8',z:96})};
OV.cr=p=>{tag('أرشيف 2025 · ليست لحظة الهدف');T_('2026',200,140,120,'#fff',{dir:'ltr'});if(p>1.5)chip('الهدف 992',1030,(p-1.5)/.35,{c:GO,z:104})};
OV.crowd=p=>{if(p>.7)chip(p<2.5?'التقط الكرة':'اقتحموا الملعب',1030,p<2.5?(p-.7)/.35:(p-2.5)/.35,{bg:'#3a3021',c:'#efe4c8'})};
OV.half2=(p,d)=>{T_('+'+Math.round(492*io((p-.4)/(d-1.8))),225,330,160,GO,{dir:'ltr'});if(p>1.2)chip('بعد الثلاثين',1030,(p-1.2)/.35)};
OV.folha=p=>{tag('كرة الهدف الألف الحقيقية');chip('ربما 1001؟',1030,1,{bg:RE,c:'#fff',z:110})};
OV.eight=p=>{if(p<3.9)chip('اعتزل دوليًا',1030,(p-2)/.35);else chip('النصر فقط',1030,(p-3.9)/.35,{bg:GO,c:'#17351f'})};
// final question: stacked halves, Pelé above and Ronaldo below
OV.ask=(p,s,a)=>{const q=e(p/.6),M=420,half=(im,y,h,dx,cx,cy,z)=>{c.save();c.beginPath();c.rect(0,y,W,h);c.clip();cover(c,im,cx,cy,z,dx,y,W,h);c.restore()},A=a.a||[.52,.5,1.04],B=a.b||[.52,.5,1.12],v=cl(p/s.d);
 half(a.ai?IM(s,a):S_['pele_3_picks_ball.jpg'],-Y0,M+Y0,(1-q)*W,mix(A[0],B[0],v),mix(A[1],B[1],v),mix(A[2],B[2],v));half(S_['ronaldo_bench_2026.jpg'],M,H-Y0-M,(q-1)*W,.5,.36,1.02+p*.015);
 c.fillStyle='#fff';c.fillRect(0,M-4,W*q,8);chip('بيليه',M-190,p/.5,{x:200,z:70,bg:'#3a3021',c:'#efe4c8',r:0});chip('رونالدو',M+560,p/.5,{x:185,z:60,r:0});if(p>1)chip('من صاحب الألف؟',M,(p-1)/.4,{z:104});else ball(540,M,44,{glow:'#fff'});if(a.ai)tag(AIT,M-218)};
// overlays for the generated clips (footage/ai)
const AI={
spot(p){const q=e((p-1.8)/.7);T_('11',540,190,230,'#fff',{a:q});T_('مترًا',540,350,84,GO,{a:q})},
cal69(p){card(300,300,'نوفمبر','19','1969',p/.6);if(p>1.8)chip('ماراكانا',1000,(p-1.8)/.4,{x:760,z:88,bg:'#3a3021',c:'#efe4c8'});if(p>3.4)chip('عمره 29',1000,(p-3.4)/.4,{x:300,z:88,bg:CR,c:'#2a241a',r:1.5})},
tower(p){chip('بيليه',1010,p/.35,{bg:'#3a3021',c:'#efe4c8'})},
globe:p=>OV.globe(p),
cups(p){[0,1,2].forEach(i=>{const q=e((p-.4-i*.45)/.4);if(q>0)cup(790-i*250,850,.95*mix(1.5,1,q),q)});if(p>2.9)chip('رونالدو: 0',1060,(p-2.9)/.35,{z:88})},
folha(p){chip('إعادة العدّ',1010,(p-.4)/.35)},
eight(p){T_('8',540,230,330,GO,{sc:mix(1.6,1,e(p/.5)),a:e(p/.4)})},
derby(p){card(300,300,'يناير','1','2027',p/.5);if(p>1)chip('ديربي الرياض',1010,(p-1)/.35)},
zero(p){[[150,'1'],[320,'0'],[520,'0']].forEach(([x,s],i)=>T_(s,x,575,300,CR,{a:e((p-2.4-i*.22)/.5)}));if(p>3.4)chip('نقطة بيضاء',1000,(p-3.4)/.4,{bg:'#fff',c:'#17351f',r:0})}};
OV.globe=(p)=>{if(p<1.9)chip('هل هذا عادل؟',1010,p/.35,{bg:CR,c:'#224A2E'});else chip('سانتوس حول العالم',1010,(p-1.9)/.35)};
async function setF(m){F={};await Promise.all(Object.entries(m).map(async([k,u])=>{const i=new Image();i.src='data:image/jpeg;base64,'+u;await i.decode();F[k]=i}))}
function cred(s,p){const C=CLIPS[s.k];if(!C)return s.s;let i=C.shots.length-1;while(i&&p<C.shots[i].at)i--;const q=C.shots[i];return q.draw?s.s:q.ai?(s.k=='ask'?'بيليه: صورة مولّدة · رونالدو: Jahrenvisuals، ‏2026 (CC BY 4.0)':'صورة مولّدة بالذكاء الاصطناعي، وليست أرشيفًا'):C.credit}
const prev=mk(W,H);
function draw(t,cap=true){let i=T.findIndex(s=>t<s.t+s.d);if(i<0)i=T.length-1;const s=T[i],p=t-s.t;c.setTransform(1,0,0,1,0,Y0);c.globalAlpha=1;scene(s,p);
 const x=.22;if(i&&p<x&&!['cr','filter','half2'].includes(s.k)){prev.getContext('2d').drawImage(c.canvas,0,0);scene(T[i-1],T[i-1].d-.001);c.globalAlpha=p/x;c.drawImage(prev,0,-Y0)}
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;const g=c.createLinearGradient(0,1370,0,1460);g.addColorStop(0,'#07130d00');g.addColorStop(1,'#07130de6');c.fillStyle=g;c.fillRect(0,1370,W,H-1370);
 if(cap){const L=wrap(s.x,44,830);L.forEach((l,j)=>T_(l,540,1505+(j-(L.length-1)/2)*58,44,'#fff',{w:500}))}
 let z=25;const cr=cred(s,p*s.d0/s.d);c.font=`400 ${z}px R`;while(c.measureText(cr).width>880&&z>18)c.font=`400 ${--z}px R`;T_(cr,540,1640,z,'#ffffffb0',{w:400});
 // narration is an AI voice: said on the first and last scene
 if(Object.keys(window.VT||{}).length&&(s.k=='spot'||s.k=='ask'))T_(window.MIX?'التعليق والموسيقى والمؤثرات الصوتية مولّدة بالذكاء الاصطناعي':'التعليق الصوتي مولّد بالذكاء الاصطناعي',540,1690,25,'#ffffffb0',{w:400})}
