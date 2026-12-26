// node voice.js <recording.(m4a|mp3|wav)> [folder with replacement sentences 03.wav, 09.m4a …]
// One recording, about 2 s of silence between the 18 sentences -> voice/voice.m4a, voice/timings.json, voice/subtitles_ar.srt
const {spawnSync}=require('child_process'),fs=require('fs'),path=require('path'),V=path.join(__dirname,'voice'),TM=path.join(V,'timings.json');
fs.mkdirSync(V,{recursive:true});fs.rmSync(TM,{force:true});const {T}=require('./story.js'),[rec,rep]=process.argv.slice(2),N=T.length;
const ff=a=>{const r=spawnSync('ffmpeg',['-hide_banner','-nostdin','-y',...a],{encoding:'utf8',maxBuffer:1e8});if(r.status)throw Error(r.stderr.slice(-600));return r.stderr};
const dur=f=>+spawnSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f],{encoding:'utf8'}).stdout;
const wav=(i,o)=>ff(['-i',i,'-ac','1','-ar','48000','-af','highpass=f=80',o]);
// silences are relative to the level of this recording, so a quiet phone take works too
function silences(f){const m=+/max_volume: (-?[\d.]+)/.exec(ff(['-i',f,'-af','volumedetect','-f','null','-']))[1],o=ff(['-i',f,'-af',`silencedetect=n=${m-32}dB:d=0.25`,'-f','null','-']),D=dur(f);
 const a=[...o.matchAll(/silence_start: (-?[\d.]+)/g)].map(x=>Math.max(0,+x[1])),b=[...o.matchAll(/silence_end: ([\d.]+)/g)].map(x=>+x[1]);return {D,s:a.map((x,i)=>[x,b[i]??D])}}
const trim=f=>{const {D,s}=silences(f);let a=0,b=D;if(s.length&&s[0][0]<.05)a=s[0][1];if(s.length&&s[s.length-1][1]>D-.05)b=s[s.length-1][0];return [a,b]};
const raw=path.join(V,'raw.wav');wav(rec,raw);const {s}=silences(raw),[a0,b0]=trim(raw),inner=s.filter(([a,b])=>a>a0+.05&&b<b0-.05).sort((p,q)=>(q[1]-q[0])-(p[1]-p[0]));
if(inner.length<N-1)throw Error(`only ${inner.length+1} parts found, ${N} needed: leave about 2 s between sentences`);
const cut=inner.slice(0,N-1),lo=cut[N-2],hi=inner[N-1],gl=lo[1]-lo[0],gh=hi?hi[1]-hi[0]:0;cut.sort((p,q)=>p[0]-q[0]);
let warn=gl-gh<.35?[`unclear split: shortest pause between sentences ${gl.toFixed(2)} s, longest pause inside one ${gh.toFixed(2)} s`]:[];
const seg=T.map((x,i)=>({f:raw,a:i?cut[i-1][1]:a0,b:i<N-1?cut[i][0]:b0}));
if(rep)for(const f of fs.readdirSync(rep)){const m=/^(\d{1,2})\./.exec(f);if(!m)continue;const o=path.join(V,`rep_${m[1]}.wav`);wav(path.join(rep,f),o);const [a,b]=trim(o);seg[m[1]-1]={f:o,a,b}}
const EX={gap:.8,filter:1.2,folha:.8,zero:2,ask:2,spot:1},LEAD=.15;let t=0;const out={},srt=[],P=[];
const ts=x=>{const k=Math.round(x*1000),p=(n,l=2)=>String(n).padStart(l,'0');return `${p(Math.floor(k/36e5))}:${p(Math.floor(k/6e4)%60)}:${p(Math.floor(k/1000)%60)},${p(k%1000,3)}`};
T.forEach((x,i)=>{const g=seg[i],a=Math.max(0,g.a-.06),n=g.b+.12-a,d=+Math.max(3,LEAD+n+.25+(EX[x.k]||0)).toFixed(2),r=n/(x.d-(EX[x.k]||0));if(r<.55||r>1.7)warn.push(`sentence ${i+1} lasts ${n.toFixed(1)} s, about ${(x.d-(EX[x.k]||0)).toFixed(1)} s expected: check the split`);
 const o=path.join(V,`s${i}.wav`);ff(['-ss',a,'-t',n,'-i',g.f,'-af',`afade=t=in:d=0.02,areverse,afade=t=in:d=0.05,areverse,adelay=${LEAD*1000},apad`,'-t',d,o]);P.push(o);out[x.k]=d;srt.push(`${i+1}\n${ts(t+LEAD)} --> ${ts(t+LEAD+n)}\n${x.x}\n`);t+=d});
fs.writeFileSync(path.join(V,'l.txt'),P.map(f=>`file '${f}'`).join('\n'));ff(['-f','concat','-safe','0','-i',path.join(V,'l.txt'),'-af','loudnorm=I=-14:TP=-1.5:LRA=9','-ar','48000','-c:a','aac','-b:a','192k',path.join(V,'voice.m4a')]);
fs.writeFileSync(TM,JSON.stringify(out));fs.writeFileSync(path.join(V,'subtitles_ar.srt'),srt.join('\n'));for(const f of fs.readdirSync(V))if(/\.wav$|^l\.txt$/.test(f))fs.unlinkSync(path.join(V,f));
console.log('total',t.toFixed(1),'s');warn.forEach(w=>console.log('CHECK:',w));
