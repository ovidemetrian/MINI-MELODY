"use strict";
{
/* ---------- music data ---------- */
const KEYS=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
const SCALES={"Minor":[0,2,3,5,7,8,10],"Major":[0,2,4,5,7,9,11],"Romanian minor":[0,2,3,6,7,9,10],"Dorian":[0,2,3,5,7,9,10],"Phrygian dominant":[0,1,4,5,7,8,10],"Minor pentatonic":[0,3,5,7,10]};
const INST={drums:["Drums",0,3],bass:["Rolling bass",38,2],lead:["Synth lead",81,5],pad:["Warm pad",89,4],bell:["Bell",9,5],guitar:["Guitar",24,4],organ:["Organ",16,4],flute:["Pan flute",75,5],sample:["My sample",0,4]};
const PADS=["Kick","Snare","Clap","Closed hat","Open hat","Tom","Cowbell","Shaker"], PADGM=[36,38,39,42,46,45,56,70];
const COL=["#ff6b6b","#ffd23f","#5aa9ff","#ff9f43","#5fe3a1","#d59bff","#7fe7f2","#ff8fc7"];
const $=i=>document.getElementById(i), hz=m=>440*2**((m-69)/12), pick=a=>a[Math.random()*a.length|0];
const uid=()=>Math.random().toString(36).slice(2,9);
let S, sel=0, bar=0, undo=[];
const T=()=>S.tracks[sel], sc=()=>SCALES[S.scale], STEPS=()=>S.bars*16;
function pitchOf(d,key=S.key,s=sc()){const n=s.length,o=Math.floor(d/n);return key+12*o+s[d-o*n]}
function degOf(p,key=S.key,s=sc()){let best=0,bd=99;const o=Math.floor((p-key)/12);for(let d=(o-1)*s.length;d<(o+2)*s.length;d++){const x=Math.abs(pitchOf(d,key,s)-p);if(x<bd){bd=x;best=d}}return best}
const homeDeg=t=>INST[t.inst][2]*sc().length;
function mk(inst){return{id:uid(),inst,vol:inst==="pad"?.5:.75,echo:inst==="bass"?.7:inst==="drums"?0:.3,tone:.8,mute:false,base:60,sname:"",pads:{},win:0,notes:[]}}

/* ---------- ideas: a new part in the chosen key ---------- */
const PROG=[[0,0,5,6],[0,5,3,4],[0,3,6,0],[0,6,5,4]];
function write(t){
  const n=sc().length,h=homeDeg(t),N=[],add=(s,d,l=1)=>N.push({s,l,p:pitchOf(d)});
  const five=n===5?3:4;
  for(let b=0;b<S.bars;b++){
    const r=n===5?[0,0,3,4][b]:S.prog[b],o=b*16;
    if(t.inst==="drums"){
      const k=t.kit??=Math.random();
      for(let q=0;q<16;q++){
        if(q%4===0)N.push({s:o+q,l:1,p:0});
        if(q%4===2)N.push({s:o+q,l:1,p:4});
        if(q%8===4)N.push({s:o+q,l:1,p:k<.5?2:1});
        if(k>.3&&q%2)N.push({s:o+q,l:1,p:7});
      }
      if(b===S.bars-1)for(const q of[13,15])N.push({s:o+q,l:1,p:5});
    }else if(t.inst==="bass"){
      const m=t.motif??=pick([[0,0,n,0,five,n,0,five,0,0,n,five,0,n,five,0],[0,n,0,0,0,n,five,0,0,n,0,0,five,five,n,0],[0,0,0,n,0,0,five,n,0,0,0,n,five,0,n,n]]);
      m.forEach((d,q)=>add(o+q,h+r+d-(r>3?n:0)));
    }else if(t.inst==="pad"||t.inst==="organ"){
      for(const d of[0,2,4])add(o,h+((r+d)%n),16);
    }else if(t.inst==="bell"){
      const m=t.motif??=pick([[0,2,4,2],[4,2,0,2],[0,4,2,4]]);
      for(let q=0;q<16;q+=2)add(o+q,h+(r%n)+m[(q/2)%4],1);
    }
  }
  if(!["drums","bass","pad","organ","bell"].includes(t.inst)){
    const rh=pick([[0,6,8,12],[0,4,6,12],[2,4,8,14],[0,3,6,8,12],[0,8,10,12]]);
    let d=pick([0,2,4]);const shape=rh.map(()=>{const x=d;d=Math.max(-1,Math.min(7,d+pick([-2,-1,-1,1,1,2])));return x});
    for(let b=0;b<S.bars;b++){
      const last=b===S.bars-1,sh=shape.map((x,i)=>b%2&&i>=rh.length-2?x+pick([-1,1,2]):x);
      rh.forEach((q,i)=>{const e=(rh[i+1]??16)-q,end=last&&i===rh.length-1;add(b*16+q,h+(end?0:sh[i]),Math.max(1,end?16-q:e-(e>2?1:0)))});
    }
  }
  t.notes=N;t.win=0;
}
const STY={
 roll:"1977-style electronic disco, rolling analog synth bass echoing left to right, steady four-on-the-floor kick, off-beat hi-hat, warm analog synthesizers, hypnotic, instrumental",
 climb:"one long crescendo over a single repeating rhythm, quiet solo flute at the start, one instrument joins at a time, full orchestra and synthesizers at the end, instrumental",
 folk:"Romanian folk melody with modern electronic production, pan flute lead, plucked guitar, deep synth bass, warm and danceable, instrumental"};
function preset(k){
  const f={roll:["Rolling 77",9,"Minor",127,0,["bass","drums","bell","pad","lead"]],climb:["Slow Climb",0,"Major",84,0,["flute","guitar","bass","pad","lead","drums"]],folk:["Oravița",2,"Romanian minor",112,12,["guitar","flute","bass","drums","pad"]],blank:["My melody",0,"Minor",110,0,["lead"]]}[k];
  S={v:1,name:f[0],key:f[1],scale:f[2],bpm:f[3],swing:f[4],bars:4,climb:k==="climb",loops:4,style:STY[k]||"",prog:k==="roll"?PROG[0]:k==="climb"?PROG[1]:k==="folk"?PROG[2]:pick(PROG),tracks:f[5].map(mk)};
  if(k==="climb"){S.tracks.forEach(t=>{if(t.inst==="drums"){t.kit=0;t.notes=[]}})}
  if(k!=="blank")S.tracks.forEach(write);
  if(k==="climb"){const d=S.tracks[5];d.notes=[];for(let b=0;b<4;b++)for(const q of[0,3,4,6,8,11,12,13,14,15])d.notes.push({s:b*16+q,l:1,p:q%8?1:0});
    const b=S.tracks[2];b.notes=[];for(let i=0;i<4;i++)for(const q of[0,6,8,12])b.notes.push({s:i*16+q,l:q===0?5:3,p:pitchOf(homeDeg(b)+S.prog[i]-(S.prog[i]>3?7:0))})}
  sel=0;bar=0;
}

/* ---------- saving on this device ---------- */
const buf={};let idb;
const openDB=()=>new Promise((ok,no)=>{const r=indexedDB.open("mini-melody",1);r.onupgradeneeded=()=>r.result.createObjectStore("s");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function dbPut(k,v){try{idb??=await openDB();idb.transaction("s","readwrite").objectStore("s").put(v,k)}catch{}}
async function dbGet(k){try{idb??=await openDB();return await new Promise(ok=>{const r=idb.transaction("s").objectStore("s").get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>ok()})}catch{}}
let st;function save(){clearTimeout(st);st=setTimeout(()=>{try{localStorage.setItem("mini-melody",JSON.stringify(S))}catch{}},200)}
function mark(){undo.push(JSON.stringify(S));if(undo.length>40)undo.shift()}
let mt;function say(t){$("msg").textContent=t;$("msg").classList.add("show");clearTimeout(mt);mt=setTimeout(()=>$("msg").classList.remove("show"),2600)}

/* ---------- sound ---------- */
let ac,live;
const sampKey=(t,p)=>t.inst==="drums"?t.id+":"+p:t.id;
function noise(c){if(c._n)return c._n;const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return c._n=b}
const gtr={};
function guitarBuf(c,m){const k=m+"@"+c.sampleRate;if(gtr[k])return gtr[k];
  const sr=c.sampleRate,len=sr*2.4|0,b=c.createBuffer(1,len,sr),d=b.getChannelData(0),P=sr/hz(m),N=Math.max(2,Math.floor(P-.5)),fr=P-.5-N,a=(1-fr)/(1+fr);
  const l=new Float32Array(N);let pv=0;for(let i=0;i<N;i++){pv=.55*(Math.random()*2-1)+.45*pv;l[i]=pv}
  let i=0,last=0,ax=0,ay=0;for(let n=0;n<len;n++){const x=l[i];d[n]=x;const lp=.5*(x+last)*.9965;last=x;const y=a*lp+ax-a*ay;ax=lp;ay=y;l[i]=y;i=(i+1)%N}
  return gtr[k]=b}
function graph(c){
  const out=c.createGain(),cp=c.createDynamicsCompressor(),lim=c.createDynamicsCompressor();
  out.gain.value=.6;cp.threshold.value=-16;cp.ratio.value=3;cp.attack.value=.008;cp.release.value=.16;
  lim.threshold.value=-3;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.08;lim.knee.value=0;
  const fin=c.createGain();fin.gain.value=.8;out.connect(cp).connect(lim).connect(fin).connect(c.destination);
  return{c,out,ch:{}};
}
function setCh(g,t){
  const c=g.c;let h=g.ch[t.id];
  if(!h){h=g.ch[t.id]={in:c.createGain(),lp:c.createBiquadFilter(),dry:c.createStereoPanner(),d1:c.createDelay(2),d2:c.createDelay(2),hp:c.createBiquadFilter(),fb:c.createGain(),r:c.createStereoPanner(),l:c.createStereoPanner(),w:c.createGain(),v:c.createGain()};
    h.lp.type="lowpass";h.hp.type="highpass";h.hp.frequency.value=170;h.r.pan.value=.85;h.l.pan.value=-.85;
    h.in.connect(h.lp);h.lp.connect(h.dry).connect(h.v);h.lp.connect(h.hp).connect(h.w).connect(h.d1);h.d1.connect(h.r).connect(h.v);h.d1.connect(h.fb).connect(h.d2);h.d2.connect(h.l).connect(h.v);h.v.connect(g.out)}
  const st=15/S.bpm,m=t.inst==="bass"?1:3;
  h.lp.frequency.value=260*70**t.tone;h.d1.delayTime.value=st*m;h.d2.delayTime.value=st*m;
  h.w.gain.value=t.echo*(t.inst==="bass"?1:.6);h.fb.gain.value=t.inst==="bass"?0:.5;h.dry.pan.value=t.inst==="bass"?-.55*t.echo:0;
  h.v.gain.value=t.vol*t.vol*1.5;return h;
}
function env(c,t,a,pk,d,dest){const g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(pk,t+a);g.gain.setValueAtTime(pk,Math.max(t+a,t+d-.03));g.gain.linearRampToValueAtTime(0,Math.max(t+a,t+d-.03)+.06+a*.8);g.connect(dest);return g}
function osc(c,ty,f,t,e,dest,det=0){const o=c.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);o.detune.value=det;o.connect(dest);o.start(t);o.stop(e);return o}
function drum(c,p,t,out,v){
  const G=(pk,d)=>{const g=c.createGain();g.gain.setValueAtTime(pk*v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);g.connect(out);return g};
  const N=(ty,f,q,pk,d)=>{const s=c.createBufferSource(),b=c.createBiquadFilter();s.buffer=noise(c);b.type=ty;b.frequency.value=f;b.Q.value=q;s.connect(b).connect(G(pk,d));s.start(t,Math.random()*.4,d+.05)};
  const D=(f0,f1,sw,pk,d)=>{const o=osc(c,"sine",f0,t,t+d+.02,G(pk,d));o.frequency.exponentialRampToValueAtTime(f1,t+sw)};
  [()=>{D(150,48,.09,1.5,.34);N("highpass",2500,1,.18,.02)},()=>{D(230,170,.05,.6,.13);N("highpass",1500,.7,.7,.19)},()=>N("bandpass",1500,1.1,1.5,.18),()=>N("highpass",7500,1,.38,.05),()=>N("highpass",7000,1,.42,.24),()=>D(170,85,.16,1,.32),
   ()=>{const g=G(.28,.22);osc(c,"square",562,t,t+.24,g);osc(c,"square",845,t,t+.24,g)},()=>N("highpass",5500,1.5,.2,.07)][p]?.();
}
function voice(g,t,n,at,dur,v=1){
  const c=g.c,out=setCh(g,t).in,f=hz(n.p),b=buf[sampKey(t,n.p)];
  if(b&&(t.inst==="sample"||t.inst==="drums")){const s=c.createBufferSource();s.buffer=b;const dr=t.inst==="drums";if(!dr)s.playbackRate.value=2**((n.p-t.base)/12);const e=dr?b.duration:Math.max(dur,.12);s.connect(env(c,at,.003,.9*v,e,out));s.start(at);s.stop(at+e+.1);return}
  if(t.inst==="drums")return drum(c,n.p,at,out,v);
  if(t.inst==="bass"){const l=c.createBiquadFilter(),g2=env(c,at,.003,.42*v,dur*.95,out);l.type="lowpass";l.Q.value=8;l.frequency.setValueAtTime(2600,at);l.frequency.exponentialRampToValueAtTime(240,at+.13);l.connect(g2);const e=at+dur+.1;osc(c,"sawtooth",f,at,e,l);osc(c,"sawtooth",f,at,e,l,8);osc(c,"square",f/2,at,e,g2).frequency.value=f;return}
  if(t.inst==="lead"){const l=c.createBiquadFilter();l.type="lowpass";l.Q.value=2;l.frequency.setValueAtTime(900,at);l.frequency.linearRampToValueAtTime(3600,at+.09);l.connect(env(c,at,.012,.2*v,dur,out));const e=at+dur+.12,o=osc(c,"sawtooth",f,at,e,l,-6),q=osc(c,"square",f,at,e,l,6),w=c.createGain();w.gain.setValueAtTime(0,at);w.gain.linearRampToValueAtTime(9,at+.4);osc(c,"sine",5.4,at,e,w);w.connect(o.detune);w.connect(q.detune);return}
  if(t.inst==="pad"){const l=c.createBiquadFilter();l.type="lowpass";l.frequency.value=1500;l.connect(env(c,at,.22,.1*v,dur,out));for(const d of[-11,0,11])osc(c,"sawtooth",f,at,at+dur+.35,l,d);return}
  if(t.inst==="organ"){const g2=env(c,at,.01,.12*v,dur,out);for(const[m,a]of[[1,1],[2,.6],[3,.35],[4,.2]]){const x=c.createGain();x.gain.value=a;x.connect(g2);osc(c,"sine",f*m,at,at+dur+.1,x)}return}
  if(t.inst==="flute"){const g2=env(c,at,.05,.42*v,dur,out),e=at+dur+.14,o=osc(c,"sine",f*.985,at,e,g2);o.frequency.linearRampToValueAtTime(f,at+.07);const x=c.createGain();x.gain.value=.14;x.connect(g2);osc(c,"triangle",f*2,at,e,x);const w=c.createGain();w.gain.value=10;osc(c,"sine",5,at,e,w);w.connect(o.detune);const s=c.createBufferSource(),q=c.createBiquadFilter(),h=c.createGain();s.buffer=noise(c);s.loop=true;q.type="bandpass";q.frequency.value=f*2;q.Q.value=3;h.gain.setValueAtTime(.5,at);h.gain.linearRampToValueAtTime(.1,at+.12);s.connect(q).connect(h).connect(g2);s.start(at);s.stop(e);return}
  if(t.inst==="guitar"){const s=c.createBufferSource();s.buffer=guitarBuf(c,n.p);s.connect(env(c,at,.002,.95*v,Math.max(dur*1.4,.35),out));s.start(at);s.stop(at+Math.max(dur*1.4,.35)+.12);return}
  /* bell, and a sample track with nothing loaded yet */
  const ga=c.createGain(),e=at+.9;ga.gain.setValueAtTime(.34*v,at);ga.gain.exponentialRampToValueAtTime(.0008,e);ga.connect(out);const o=osc(c,"sine",f,at,e,ga),mi=c.createGain();mi.gain.setValueAtTime(f*2.2,at);mi.gain.exponentialRampToValueAtTime(1,at+.35);osc(c,"sine",f*3.01,at,e,mi);mi.connect(o.frequency);
}
const swingAt=s=>s%2?S.swing/100*.66*15/S.bpm:0;
const passes=()=>S.climb?S.tracks.filter(t=>!t.mute).length-1+S.loops:S.loops;
function plan(pass){const on=S.tracks.filter(t=>!t.mute);return S.climb?on.filter((t,i)=>i<=pass):on}
const swell=pass=>S.climb?.6+.4*Math.min(1,pass/Math.max(1,S.tracks.filter(t=>!t.mute).length-1)):1;
let playing=false,pos=0,pass=0,nextT=0,tm,vis=[];
function ensure(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();live=graph(ac)}if(ac.state!=="running")ac.resume();return ac}
function tick(){
  while(nextT<ac.currentTime+.14){
    const st=15/S.bpm;if(pos>=STEPS())pos=0;
    const at=Math.max(ac.currentTime+.002,nextT+swingAt(pos));
    for(const t of plan(pass))for(const n of t.notes)if(n.s===pos)voice(live,t,n,at,n.l*st,swell(pass));
    vis.push([nextT,pos]);nextT+=st;if(++pos>=STEPS()){pos=0;pass++;if(S.climb&&pass>=passes())pass=0}
  }
}
function play(){ensure();if(playing){halt();return}playing=true;pos=0;pass=0;vis=[];nextT=ac.currentTime+.06;S.tracks.forEach(t=>setCh(live,t));tick();tm=setInterval(tick,30);$("play").classList.add("on");$("play").textContent="Playing";requestAnimationFrame(frame)}
function halt(){playing=false;clearInterval(tm);$("play").classList.remove("on");$("play").textContent="Play";if(live){const o=live;o.out.gain.setTargetAtTime(0,ac.currentTime,.02);setTimeout(()=>o.out.disconnect(),200);live=graph(ac)}head=-1;draw()}
function retune(){if(live)S.tracks.forEach(t=>live.ch[t.id]&&setCh(live,t))}
function tap(t,p){ensure();if(!playing)voice(live,t,{p},ac.currentTime+.01,.25)}

/* ---------- the grid ---------- */
const cv=$("grid"),g2=cv.getContext("2d");let head=-1,W=0,H=0,LW=34;
const rowOf=(t,n)=>t.inst==="drums"?n.p:degOf(n.p)-homeDeg(t)-t.win;
const pOf=(t,r)=>t.inst==="drums"?r:pitchOf(homeDeg(t)+t.win+r);
const nm=p=>KEYS[((p%12)+12)%12]+(Math.floor(p/12)-1);
function draw(){
  if(!W)return;const t=T(),cw=(W-LW)/16,rh=H/8,c=COL[sel%8],n=sc().length;g2.clearRect(0,0,W,H);
  g2.font="600 12px 'Space Grotesk',sans-serif";g2.textBaseline="middle";
  for(let r=0;r<8;r++){const y=H-(r+1)*rh,root=t.inst!=="drums"&&(((homeDeg(t)+t.win+r)%n)+n)%n===0;
    for(let q=0;q<16;q++){g2.fillStyle=root?"#ffffff2b":(q>>2)%2?"#ffffff0d":"#ffffff1a";g2.fillRect(LW+q*cw+1,y+1,cw-2,rh-2)}
    g2.fillStyle=root?"#ffd23f":"#ffffffcc";g2.fillText(t.inst==="drums"?["Kick","Snr","Clap","Hat","Open","Tom","Cow","Shk"][r]:nm(pOf(t,r)),2,y+rh/2)}
  let hi=0,lo=0;
  for(const k of t.notes){const r=rowOf(t,k),a=k.s-bar*16,e=a+k.l;if(e<=0||a>=16)continue;if(r>7){hi++;continue}if(r<0){lo++;continue}
    const x0=Math.max(0,a),x1=Math.min(16,e),y=H-(r+1)*rh,on=playing&&head>=k.s&&head<k.s+k.l;
    g2.fillStyle=on?"#fff":c;g2.beginPath();g2.roundRect(LW+x0*cw+1.5,y+2,(x1-x0)*cw-3,rh-4,5);g2.fill();
    if(t.inst!=="drums"&&pitchOf(degOf(k.p))!==k.p){g2.fillStyle="#070b1e";g2.beginPath();g2.arc(LW+x0*cw+cw/2,y+rh/2,3,0,7);g2.fill()}}
  g2.fillStyle=c;if(hi){g2.beginPath();g2.moveTo(W/2-9,9);g2.lineTo(W/2+9,9);g2.lineTo(W/2,1);g2.fill()}if(lo){g2.beginPath();g2.moveTo(W/2-9,H-9);g2.lineTo(W/2+9,H-9);g2.lineTo(W/2,H-1);g2.fill()}
  if(playing&&head>=bar*16&&head<bar*16+16){g2.fillStyle="#ffffff40";g2.fillRect(LW+(head-bar*16)*cw,0,cw,H)}
}
function frame(){if(!playing)return;const now=ac.currentTime;let h=head;while(vis.length&&vis[0][0]<=now)h=vis.shift()[1];if(h!==head){head=h;if(!drag&&(head>>4)!==bar&&!hold){bar=head>>4;bars()}draw()}requestAnimationFrame(frame)}
const gro=new ResizeObserver(()=>{const r=cv.getBoundingClientRect();if(!r.width)return;const d=devicePixelRatio||1;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;g2.setTransform(d,0,0,d,0,0);draw()});gro.observe(cv);
let drag=null,hold=false;
const at=e=>{const r=cv.getBoundingClientRect(),q=Math.floor((e.clientX-r.left-LW)/((W-LW)/16));return{q:Math.max(0,Math.min(15,q)),r:Math.max(0,Math.min(7,7-Math.floor((e.clientY-r.top)/(H/8)))),lab:e.clientX-r.left<LW}};
cv.addEventListener("pointerdown",e=>{e.preventDefault();const t=T(),a=at(e),s=bar*16+a.q;if(a.lab){tap(t,pOf(t,a.r));return}
  cv.setPointerCapture(e.pointerId);const hit=t.notes.find(n=>rowOf(t,n)===a.r&&s>=n.s&&s<n.s+n.l);mark();
  if(hit)drag={n:hit,old:true,q:s,moved:false};else{const n={s,l:1,p:pOf(t,a.r)};t.notes.push(n);drag={n,q:s,moved:false};tap(t,n.p)}draw()});
cv.addEventListener("pointermove",e=>{if(!drag)return;const t=T(),a=at(e),s=bar*16+a.q;if(s!==drag.q)drag.moved=true;if(t.inst!=="drums"&&drag.moved)drag.n.l=Math.max(1,s-drag.n.s+1);else if(t.inst==="drums"&&!drag.old&&!t.notes.some(n=>n.s===s&&n.p===drag.n.p))t.notes.push({s,l:1,p:drag.n.p});
  if(!drag.old&&t.inst!=="drums"){const p=pOf(t,a.r);if(p!==drag.n.p){drag.n.p=p;tap(t,p)}}draw()});
const up=()=>{if(!drag)return;const t=T();if(drag.old&&!drag.moved)t.notes.splice(t.notes.indexOf(drag.n),1);drag=null;$("undo").disabled=false;draw();save()};
cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);

/* ---------- MIDI out and in ---------- */
function midiBytes(){
  const vl=n=>{const o=[n&127];while(n>>=7)o.unshift(n&127|128);return o},str=s=>[...new TextEncoder().encode(s)];
  const chunk=(id,d)=>[...str(id),d.length>>>24&255,d.length>>16&255,d.length>>8&255,d.length&255,...d];
  const us=Math.round(6e7/S.bpm),nmz=str(S.name),out=[[0,255,3,...vl(nmz.length),...nmz,0,255,81,3,us>>16&255,us>>8&255,us&255,0,255,88,4,4,2,24,8,0,255,47,0]];
  let ch=0;const used=S.tracks.filter(t=>!t.mute&&t.notes.length);
  for(const t of used){const dr=t.inst==="drums",c=dr?9:ch===9?++ch:ch;if(!dr)ch++;const ev=[];
    for(let k=0;k<passes();k++){if(!plan(k).includes(t))continue;for(const n of t.notes){if(n.s>=STEPS())continue;const b=k*STEPS()+n.s,sw=n.s%2?Math.round(S.swing/100*.66*120):0,p=dr?PADGM[n.p]:n.p,v=Math.round(100*swell(k)),end=Math.min(n.s+n.l,STEPS())-n.s;if(p<0||p>127)continue;ev.push([b*120+sw,1,p,v],[(b+end)*120-6,0,p,0])}}
    ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const nm=str(INST[t.inst][0]),d=[0,255,3,...vl(nm.length),...nm];if(!dr)d.push(0,192|c,INST[t.inst][1]);let last=0;for(const[x,on,p,v]of ev){d.push(...vl(Math.max(0,x-last)),(on?144:128)|c,p,v);last=x}d.push(0,255,47,0);out.push(d)}
  return new Uint8Array([...chunk("MThd",[0,1,out.length>>8,out.length&255,1,224]),...out.flatMap(d=>chunk("MTrk",d))]);
}
function readMidi(ab){
  const u=new Uint8Array(ab);let i=0;const s4=()=>String.fromCharCode(...u.slice(i,i+=4)),n4=()=>(u[i++]*2**24)+(u[i++]<<16)+(u[i++]<<8)+u[i++],n2=()=>(u[i++]<<8)+u[i++],vl=()=>{let v=0,b;do{b=u[i++];v=v*128+(b&127)}while(b&128);return v};
  if(s4()!=="MThd")throw Error("That is not a MIDI file");const hl=n4(),he=i+hl;n2();const nt=n2(),div=n2();i=he;if(div&0x8000)throw Error("This MIDI file uses a clock I can't read");
  const G={};let bpm=0;
  for(let k=0;k<nt&&i<u.length;k++){const id=s4(),len=n4(),end=i+len;if(id!=="MTrk"){i=end;continue}let t=0,rs=0;const on={},pg={};
    while(i<end){t+=vl();let b=u[i];if(b&128){i++;if(b<240)rs=b}else b=rs;
      if(b===255){const ty=u[i++],l=vl();if(ty===81&&!bpm)bpm=6e7/((u[i]<<16)+(u[i+1]<<8)+u[i+2]);i+=l}else if(b===240||b===247){const l=vl();i+=l}
      else{const hi=b>>4,c=b&15,a=u[i++],v=hi===12||hi===13?0:u[i++];if(hi===12)pg[c]=a;else if(hi===9&&v)(on[c+":"+a]??=[]).push(t);else if(hi===8||hi===9){const s=on[c+":"+a]?.shift();if(s!==undefined)(G[k+":"+c]??={c,pg:pg[c]||0,n:[]}).n.push([s,t-s,a])}}}
    i=end}
  const list=Object.values(G).filter(x=>x.n.length);if(!list.length)throw Error("No notes in that file");
  return{bpm:bpm||120,list,q:div/4};
}
function openMidi(ab,name){
  const m=readMidi(ab),first=Math.min(...m.list.flatMap(x=>x.n.map(n=>n[0]))),off=Math.floor(first/m.q/16)*16;
  mark();const w=Array(12).fill(0);m.list.forEach(x=>x.c!==9&&x.n.forEach(n=>w[n[2]%12]+=n[1]));
  let best=[-1];for(const s of["Minor","Major"])for(let k=0;k<12;k++){const v=SCALES[s].reduce((a,d)=>a+w[(k+d)%12],0)+w[k]*.5+w[(k+7)%12]*.2;if(v>best[0])best=[v,k,s]}
  S.key=best[1];S.scale=best[2];S.bpm=Math.max(60,Math.min(180,Math.round(m.bpm)));S.swing=0;S.climb=false;S.name=name.replace(/\.midi?$/i,"").slice(0,60);S.bars=4;let cut=false;
  S.tracks=m.list.slice(0,8).map(x=>{const g=x.pg,avg=x.n.reduce((a,n)=>a+n[2],0)/x.n.length,t=mk(x.c===9?"drums":g>=32&&g<40||avg<45?"bass":g>=24&&g<32?"guitar":g>=16&&g<24?"organ":g>=72&&g<80?"flute":g>=88&&g<96||g>=48&&g<56?"pad":g>=8&&g<16?"bell":"lead");
    const seen={};for(const[a,l,p]of x.n){const s=Math.round(a/m.q)-off;if(s>=64){cut=true;continue}const pp=x.c===9?(PADGM.indexOf(p)>=0?PADGM.indexOf(p):p<37?0:p<41?1:p===44?3:p<51?5:p<60?4:7):p;if(seen[s+":"+pp])continue;seen[s+":"+pp]=1;t.notes.push({s,l:x.c===9?1:Math.max(1,Math.min(64-s,Math.round(l/m.q))),p:pp})}
    if(t.inst!=="drums"&&t.notes.length){const n=sc().length,d=Math.min(...t.notes.map(k=>degOf(k.p)))-homeDeg(t);t.win=Math.floor(d/n)*n}return t}).filter(t=>t.notes.length);
  sel=0;bar=0;ui();save();say(cut||m.list.length>8?"Opened the first 4 bars, up to 8 instruments":"MIDI opened");
}
async function renderWav(){
  const sr=44100,st=15/S.bpm,len=passes()*STEPS()*st+2,oc=new OfflineAudioContext(2,Math.ceil(len*sr),sr),g=graph(oc);
  for(let k=0;k<passes();k++)for(const t of plan(k))for(const n of t.notes)if(n.s<STEPS())voice(g,t,n,.03+(k*STEPS()+n.s)*st+swingAt(n.s),n.l*st,swell(k));
  const b=await oc.startRendering(),L=b.getChannelData(0),R=b.getChannelData(1),v=new DataView(new ArrayBuffer(44+L.length*4)),w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
  w(0,"RIFF");v.setUint32(4,36+L.length*4,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);w(36,"data");v.setUint32(40,L.length*4,true);
  let pk=0;for(let i=0;i<L.length;i++)pk=Math.max(pk,Math.abs(L[i]),Math.abs(R[i]));const k=pk>.97?.97/pk:1;
  for(let i=0;i<L.length;i++){v.setInt16(44+i*4,L[i]*k*32767,true);v.setInt16(46+i*4,R[i]*k*32767,true)}return v.buffer;
}
const fname=x=>(S.name.replace(/[^\p{L}\p{N} _-]/gu,"").trim()||"My melody")+x;
let dl=null;if(window.claude?.use)claude.use("downloads").then(d=>dl=d).catch(()=>{});
async function saveFile(data,name,type){const blob=new Blob([data],{type});if(dl){await dl.save({filename:name,data:blob});return}const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}
const note=()=>`Make this into a full song in Suno from my MIDI file. Please open the Suno MIDI upload box.\nTitle: ${S.name}\nKey: ${KEYS[S.key]} ${S.scale}, ${S.bpm} BPM\nInstruments: ${S.tracks.filter(t=>!t.mute).map(t=>INST[t.inst][0]).join(", ")}${S.climb?"\nThey join one at a time, building to the end.":""}\nStyle: ${S.style}\nKeep my melody.`;

/* ---------- screens ---------- */
const opt=(el,list)=>{el.replaceChildren(...list.map(([v,t])=>new Option(t,v)))};
const label=(t,i)=>t.inst==="sample"&&t.sname?t.sname:INST[t.inst][0];
function btn(txt,on,fn,c,cls=""){const b=document.createElement("button");b.className="b "+cls;b.textContent=txt;b.setAttribute("aria-pressed",!!on);if(c)b.style.setProperty("--c",c);b.onclick=fn;return b}
function bars(){$("bars").replaceChildren(...Array.from({length:S.bars},(_,i)=>btn("Bar "+(i+1),i===bar,()=>{bar=i;hold=playing;bars();draw()})))}
function ui(){
  sel=Math.min(sel,S.tracks.length-1);bar=Math.min(bar,S.bars-1);const t=T(),dr=t.inst==="drums";
  $("chips").replaceChildren(...S.tracks.map((x,i)=>btn(label(x),i===sel,()=>{sel=i;ui()},COL[i%8])));
  const cur=$("chips").children[sel];if(cur)$("chips").scrollLeft=cur.offsetLeft-$("chips").offsetLeft-40;
  $("slots").replaceChildren(...S.tracks.map((x,i)=>btn(label(x),i===sel,()=>{sel=i;ui()},COL[i%8],x.mute?"off":"")),...(S.tracks.length<8?[btn("+ Add",false,()=>{mark();const have=S.tracks.map(t=>t.inst);S.tracks.push(mk(["guitar","flute","bell","pad","lead","bass","drums","organ"].find(k=>!have.includes(k))||"lead"));sel=S.tracks.length-1;ui();save()})]:[]));
  bars();$("inst").value=t.inst;$("vol").value=t.vol;$("echo").value=t.echo;$("tone").value=t.tone;$("base").value=t.base;
  $("basewrap").hidden=t.inst!=="sample";$("padwrap").hidden=!dr;$("mute").textContent=t.mute?"Unmute":"Mute";$("mute").setAttribute("aria-pressed",t.mute);
  $("load").textContent=dr?"Load on this pad":t.sname?"Change my sample":"Load my sample";
  $("up").disabled=$("down").disabled=dr;$("earlier").disabled=sel===0;$("remove").disabled=S.tracks.length===1;$("undo").disabled=!undo.length;
  $("key").value=S.key;$("scale").value=S.scale;$("bpm").value=S.bpm;$("bpmv").textContent=S.bpm;$("swing").value=S.swing;$("swv").textContent=S.swing;$("nbars").value=S.bars;
  $("climb").setAttribute("aria-pressed",S.climb);const sec=Math.round(passes()*STEPS()*15/S.bpm);
  $("climbnote").textContent=S.climb?"Order: "+S.tracks.filter(t=>!t.mute).map(t=>label(t)).join(", ")+".":"";
  $("name").value=S.name;$("loops").value=S.loops;$("style").value=S.style;$("savewav").textContent=`Save WAV (${Math.floor(sec/60)}:${String(sec%60).padStart(2,"0")})`;
  draw();
}
opt($("inst"),Object.entries(INST).map(([k,v])=>[k,v[0]]));opt($("key"),KEYS.map((k,i)=>[i,k]));opt($("scale"),Object.keys(SCALES).map(k=>[k,k]));opt($("pad"),PADS.map((p,i)=>[i,p]));opt($("base"),Array.from({length:61},(_,i)=>[i+36,nm(i+36)]));
$("presets").replaceChildren(...[["roll","Rolling 77"],["climb","Slow climb"],["folk","Oravița"],["blank","Blank"]].map(([k,n])=>btn(n,false,()=>{mark();if(playing)halt();preset(k);ui();save();say(n+" is ready. Press Play.")})));
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>show(b.dataset.p));
function show(p){document.querySelectorAll("#tabs button").forEach(b=>b.setAttribute("aria-selected",b.dataset.p===p));for(const k of["melody","inst","feel","send"])$("p-"+k).hidden=k!==p;ui()}
$("play").onclick=play;$("stop").onclick=()=>{hold=false;if(playing)halt()};
$("idea").onclick=()=>{mark();const t=T();delete t.motif;delete t.kit;write(t);if(playing)hold=false;ui();save();if(!playing)play()};
$("undo").onclick=()=>{if(undo.length){S=JSON.parse(undo.pop());ui();save();retune()}};
const act=(id,fn)=>$(id).onclick=()=>{mark();fn();ui();save()};
act("clear",()=>T().notes=T().notes.filter(n=>n.s>>4!==bar));
act("copybar",()=>{const t=T(),a=t.notes.filter(n=>n.s>>4===bar);t.notes=Array.from({length:S.bars},(_,b)=>a.map(n=>({...n,s:n.s%16+b*16}))).flat();say("Bar "+(bar+1)+" copied to every bar")});
act("up",()=>T().win+=sc().length);act("down",()=>T().win-=sc().length);
act("mute",()=>T().mute=!T().mute);
act("earlier",()=>{if(sel){[S.tracks[sel-1],S.tracks[sel]]=[S.tracks[sel],S.tracks[sel-1]];sel--}});
act("remove",()=>{if(S.tracks.length>1)S.tracks.splice(sel,1)});
act("climb",()=>S.climb=!S.climb);
$("inst").onchange=e=>{mark();const t=T(),was=t.inst;t.inst=e.target.value;if((was==="drums")!==(t.inst==="drums"))t.notes=[];else if(was!=="drums"){const d=INST[t.inst][2]-INST[was][2];t.notes.forEach(n=>n.p+=12*d)}delete t.motif;ui();save();if(t.inst==="sample"&&!buf[t.id])say("Now tap Load my sample")};
for(const k of["vol","echo","tone"]){$(k).oninput=e=>{T()[k]=+e.target.value;retune();save()};$(k).onpointerdown=mark}
$("base").onchange=e=>{mark();T().base=+e.target.value;save()};
$("key").onchange=e=>{mark();let d=+e.target.value-S.key;S.tracks.forEach(t=>t.inst!=="drums"&&t.notes.forEach(n=>n.p+=d));S.key=+e.target.value;ui();save()};
$("scale").onchange=e=>{mark();const o=sc(),n=SCALES[e.target.value];S.tracks.forEach(t=>{if(t.inst==="drums")return;t.notes.forEach(k=>{const d=degOf(k.p,S.key,o);k.p=o.length===n.length?pitchOf(d,S.key,n):pitchOf(degOf(k.p,S.key,n),S.key,n)});t.win=0});S.scale=e.target.value;ui();save()};
$("bpm").oninput=e=>{S.bpm=+e.target.value;$("bpmv").textContent=S.bpm;retune();save()};$("swing").oninput=e=>{S.swing=+e.target.value;$("swv").textContent=S.swing;save()};
$("nbars").onchange=e=>{mark();S.bars=+e.target.value;ui();save()};$("loops").onchange=e=>{S.loops=+e.target.value;ui();save()};
$("name").oninput=e=>{S.name=e.target.value;save()};$("style").oninput=e=>{S.style=e.target.value;save()};
$("load").onclick=()=>$("fs").click();$("openmid").onclick=()=>$("fm").click();
$("fs").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{const ab=await f.arrayBuffer(),b=await ensure().decodeAudioData(ab.slice(0));mark();const t=T();if(t.inst!=="drums"){if(t.inst!=="sample"){const d=INST.sample[2]-INST[t.inst][2];t.notes.forEach(n=>n.p+=12*d);t.inst="sample"}t.sname=f.name.replace(/\.[^.]+$/,"").slice(0,18)}const k=sampKey(t,+$("pad").value);buf[k]=b;dbPut(k,ab);ui();save();tap(t,t.inst==="drums"?+$("pad").value:t.base);say("Sample loaded")}catch{say("I couldn't read that sound file. Try WAV or MP3.")}};
$("fm").onchange=async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;try{if(playing)halt();openMidi(await f.arrayBuffer(),f.name)}catch(x){say(x.message||"I couldn't read that MIDI file")}};
$("savemid").onclick=async()=>{try{await saveFile(midiBytes(),fname(".mid"),"audio/midi");say("MIDI saved")}catch{say("The MIDI was not saved")}};
$("savewav").onclick=async()=>{const b=$("savewav");b.disabled=true;say("Making the WAV");try{await saveFile(await renderWav(),fname(".wav"),"audio/wav");say("WAV saved")}catch{say("The WAV was not saved")}b.disabled=false};
$("copy").onclick=async()=>{try{await navigator.clipboard.writeText(note());say("Copied. Paste it in Claude.")}catch{$("style").focus();say("Copy was blocked. Select the style words by hand.")}};
addEventListener("keydown",e=>{if(e.code==="Space"&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)){e.preventDefault();play()}});
try{const x=JSON.parse(localStorage.getItem("mini-melody"));if(x?.v===1&&x.tracks?.length)S=x}catch{}
if(!S)preset("roll");
show("melody");
(async()=>{for(const t of S.tracks){const ks=t.inst==="drums"?PADS.map((_,i)=>t.id+":"+i):t.inst==="sample"?[t.id]:[];for(const k of ks){const ab=await dbGet(k);if(ab)try{buf[k]=await new OfflineAudioContext(1,1,44100).decodeAudioData(ab.slice(0))}catch{}}}})();
document.fonts?.ready.then(draw);
window.miniMelody={midiBytes,renderWav,openMidi,preset,ui,get S(){return S}};
if("serviceWorker"in navigator&&location.hostname.endsWith("github.io"))navigator.serviceWorker.register("sw.js").catch(()=>{});
}
