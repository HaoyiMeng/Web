// Render score events to mono stems. Pan and mute after synthesis so comparing
// tracks does not restart the music. No samples, downloads or media permissions.
import {compose, grid, tracks} from './song-score.mjs?v=atlas';
export const rate=24000;
const tau=Math.PI*2;
const {sin, exp, tanh, min, max}=Math;
const length=4096, mask=length-1;
const wave=(partials,drive=0)=>Float32Array.from({length},(_,i)=>{
  const x=tau*i/length;
  const y=partials.reduce((s,a,j)=>s+a*sin((j+1)*x),0);
  return drive?tanh(y*drive):y;
});
const sine=wave([1]);
const timbres={
  bass:wave([1,.48,.22,.07,.045],1.28),
  pulse:wave([1,.04,.32,.02,.18,.01,.1],1.4),
  organ:wave([1,.63,.04,.32,.01,.14]),
  strings:wave([1,.53,.36,.25,.18,.12,.08,.07,.06,.04,.02]),
  clean:wave([1,.48,.27,.11,.08,.04,.025]),
  drive:wave([1,.53,.26,.18,.1],2.2),
  fuzz:wave([1,.61,.41,.19,.15,.12,.08],4.6),
  chug:wave([1,.38,.15,.09],2.5),
  echo:wave([1,.38,.24,.1,.05]),
  sing:wave([1,.4,.18,.14,.08],1.4),
  pad:wave([1,.34,.12,.16,.09]),
  piano:wave([1,.39,.2,.13,.06,.02]),
  vocal:wave([1,.4,.27,.08,.07,.025])
};
const levels={drums:.22,bass:.216,rhythm:.104,keys:.058,vocal:.127,lead:.115};
const drumCache=new Map();
function drumSample(type) {
  if(drumCache.has(type))return drumCache.get(type);
  let seed=298, prev=0, low=0;
  const sound=Float32Array.from({length:rate},(_,i)=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const t=i/rate,n=seed/2147483648-1;
    const hi=n-prev;prev=n;low+=.5*(n-low);
    switch(type) {
      case 'kick':return 1.65*sin(tau*(49*t+2.6*(1-exp(-42*t))))*exp(-15*t)+.21*n*exp(-360*t);
      case 'snare':return (.75*sin(tau*193*t)*exp(-25*t)+1.08*(n-low*.6)*exp(-15*t));
      case 'tom':return sin(tau*(118*t+1.6*(1-exp(-24*t))))*exp(-11*t);
      case 'clap':return .79*(n-low)*exp(-19*(t<.036?t%.012:t-.036));
      case 'crash':return .27*hi*exp(-4.3*t);
      case 'hat':return .29*hi*exp(-55*t);
    }
  });
  drumCache.set(type,sound);
  return sound;
}
function addNote(pcm,track,e,hz,start,N,amp,detune=1) {
  const name=e.tone||track, table=timbres[name]||timbres.clean;
  const pitch=length*hz*detune/rate;
  const vibrato=name==='sing'||name==='vocal';
  const pluck={bass:1.55,clean:5.2,echo:3.3,drive:2.6,chug:15,piano:5,fuzz:1.6,sing:.83,pulse:4,strings:.72,organ:1.6,pad:.46,vocal:.42}[name]??3;
  const decay=exp(-pluck/rate);
  const attack=min(.28*N,rate*(name==='strings'?.04:name==='pad'?.086:name==='vocal'?.024:.0028));
  const release=min(N*.34,rate*(name==='pad'?.14:vibrato?.06:.022));
  let phase=0,energy=amp;
  for(let i=0;i<N;i++) {
    const vib=vibrato?sine[(i*length*5.45/rate)&mask]*.004*min(1,i/4100):0;
    phase+=pitch*(1+vib);
    const v=table[phase&mask]*energy*min(1,i/attack,(N-i-1)/release);
    pcm[start+i]+=v;
    energy*=decay;
  }
}
export function render(track,events,bars,tempo) {
  const unit=rate*15/tempo,pcm=new Float32Array(Math.round(unit*bars*16));
  for (const e of events) {
    const start=Math.round(unit*e.pos);
    const N=min(pcm.length-start,Math.round(unit*e.dur));
    const level=e.level*levels[track];
    if(track==='drums') {
      const buf=drumSample(e.note);
      for(let i=0;i<min(N,buf.length);i++) pcm[start+i]+=buf[i]*level*min(1,i/10,(N-i-1)/140);
      continue;
    }
    const notes=[e.note].flat();
    const amp=level/Math.sqrt(notes.length);
    notes.forEach((note,j)=>{
      const hz=440*2**((note-69)/12);
      const shift=track==='rhythm'?min(j*76,Math.floor(N/5)):0;
      const doubled=['strings','pad','drive','fuzz'].includes(e.tone);
      addNote(pcm,track,e,hz,start+shift,N-shift,amp*(doubled?.72:1));
      if(doubled)addNote(pcm,track,e,hz,start+shift,N-shift,.43*amp,1.005);
    });
  }
  if(events.some(e=>e.tone==='echo')) {
    const delay=Math.round(3*unit);
    for(let i=delay;i<pcm.length;i++)pcm[i]+=.45*pcm[i-delay];
  }
  for(let i=0;i<pcm.length;i++){
    const edge=min(1,i/80,(pcm.length-1-i)/240);
    pcm[i]=tanh(pcm[i]*1.18)*edge;
  }
  return pcm;
}

const pan={bass:0,drums:0,rhythm:-.37,keys:.35,lead:.15,vocal:0};
export class Player {
  cache=new Map();
  queue=[];
  playing=false;
  position=0;
  enabled=new Set(Object.keys(tracks));
  repeat=false;
  configure(list,tempo,index=0,offset=0) {
    this.stop();
    this.tempo=tempo;
    let left=0;
    this.list=list.map((id,i)=>{
      const map=grid(id),bars=map.bars.length;
      const duration=Math.round(map.total*15/tempo*rate)/rate;
      const item={id,index:i,left,bars,duration,map};
      left+=duration;
      return item;
    });
    this.total=left;
    this.position=this.list[index].left+offset*this.list[index].duration;
  }
  at(seconds=this.position) {
    return this.list.find(s=>seconds<s.left+s.duration)??this.list.at(-1);
  }
  init() {
    if(this.ctx)return;
    const ctx=this.ctx=new AudioContext();
    this.master=ctx.createGain();
    this.master.gain.value=.81;
    const comp=ctx.createDynamicsCompressor();
    comp.threshold.value=-7;comp.ratio.value=8;comp.knee.value=5;
    this.master.connect(comp).connect(ctx.destination);
    this.faders={};
    for (const id of Object.keys(tracks)) {
      const gain=ctx.createGain();
      const p=ctx.createStereoPanner();
      p.pan.value=pan[id];
      gain.connect(p).connect(this.master);
      gain.gain.value=Number(this.enabled.has(id));
      this.faders[id]=gain;
    }
  }
  mix(enabled){
    this.enabled=new Set(enabled);
    if(this.ctx)for(const [id,g] of Object.entries(this.faders)){
      g.gain.setTargetAtTime(Number(this.enabled.has(id)),this.ctx.currentTime,.009);
    }
  }
  buffers(item) {
    const key=item.id+'/'+this.tempo;
    if(this.cache.has(key))return this.cache.get(key);
    const result={};
    for(const [id,events] of Object.entries(compose(item.id))) {
      if(!events.length)continue;
      const samples=render(id,events,item.map.total/16,this.tempo);
      const buf=this.ctx.createBuffer(1,samples.length,rate);
      buf.copyToChannel(samples,0);result[id]=buf;
    }
    // Bound memory for long studies, particularly on mobile.
    const size=stems=>Object.values(stems).reduce((n,b)=>n+b.length*4,0);
    while(this.cache.size&&(this.cache.size>=8||size(result)+[...this.cache.values()].reduce((n,s)=>n+size(s),0)>48*1024*1024))
      this.cache.delete(this.cache.keys().next().value);
    this.cache.set(key,result);
    return result;
  }
  schedule(item,when,offset=0) {
    const ctx=this.ctx,buffers=this.buffers(item);
    const start=when??ctx.currentTime+.025;
    const nodes=[];
    for (const [id,buffer] of Object.entries(buffers)) {
      const src=ctx.createBufferSource(), gain=ctx.createGain();
      src.buffer=buffer;src.connect(gain).connect(this.faders[id]);
      gain.gain.setValueAtTime(0,start);
      gain.gain.linearRampToValueAtTime(1,start+.006);
      src.start(start,offset);
      nodes.push({src,gain});
    }
    this.queue.push({item,start,offset,nodes,end:start+item.duration-offset});
  }
  play() {
    if(this.playing)return;
    this.init();
    const ready=this.ctx.resume();
    if(this.position>=this.total-.005)this.position=0;
    const item=this.at();
    this.schedule(item,null,this.position-item.left);
    this.playing=true;
    this.timer=setInterval(()=>this.sync(),75);
    return ready;
  }
  sync(){
    if(!this.playing)return;
    const now=this.ctx.currentTime;
    while(this.queue.length>1&&now>=this.queue[0].end)this.queue.shift();
    const current=this.queue[0];
    const {item,start,end,offset}=current;
    this.position=item.left+offset+max(0,now-start);
    if(this.queue.length===1 && end-now<1.6) {
      const next=this.repeat?item:this.list[item.index+1];
      if(next)this.schedule(next,max(end,now));
      else if(now>=end) {this.stop();this.position=this.total;}
    }
    if(this.playing)this.position=min(this.position,item.left+item.duration-.00001);
  }
  stop(){
    clearInterval(this.timer);
    this.playing=false;
    for(const entry of this.queue)for(const {src,gain} of entry.nodes){
      const now=this.ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0,now,.004);
      src.stop(now+.023);
    }
    this.queue=[];
  }
}
