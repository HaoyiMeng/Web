// Positions and durations are in eighth notes. The score drives both the grid and the audio.
export const tracks = {
  drums: ['鼓组', '#aca4ff'], bass: ['贝斯', '#79ddcb'],
  rhythm: ['节奏吉他', '#ffc28b'], keys: ['键盘', '#ffe29e'],
  vocal: ['人声旋律', '#ffacca'], lead: ['主音吉他', '#a8ceff']
};
export const bpm = 96;
const step = 30 / bpm;
export const length = 32 * step;
const harmony = [[60,64,67],[60,64,69],[60,65,69],[59,62,67]];
const root = [36,33,29,31], approach = [32,28,30,35];
const tune = [[64,67,64],[64,60,57],[60,64,65],[62,59,55]];
const answer = [[72,71],[69,67],[69,72],[67,71]];
const high = [[72,71,67,64],[72,71,69,64],[72,69,65,69],[71,69,67,71]];

export function arrange(form) {
  const score = Object.fromEntries(Object.keys(tracks).map(id => [id, []]));
  const bridge = form === 'bridge', chorus = form === 'chorus', pre = form === 'prechorus';
  for (let bar = 0; bar < 4; bar++) {
    function put(id, pos, duration, note) {
      score[id].push({start: bar * 8 + pos, duration, note});
    }
    const kicks = bridge ? [0,5] : chorus ? [0,2,4,6] : [0,3,4];
    for (const pos of kicks) put('drums',pos,0.78,'kick');
    for (const pos of bridge ? [4] : [2,6]) put('drums',pos,0.65,'snare');
    for (let i=0;i<8;i+=bridge ? 2 : 1) put('drums',i,0.33,'hat');

    const pulses = [
      [0,2,4,6], [0,2,4,6,7], [0,2,4,5,6,7], [0,1,2,3,4,5,6,7]
    ];
    const beats = bridge ? [0,5] : pre ? pulses[bar] : chorus ? pulses[3] : [0,3,4,7];
    beats.forEach((pos,i) => {
      const note = pos===7 ? approach[bar] : root[bar] + (chorus && pos===5 ? 12 : 0);
      put('bass',pos,((beats[i+1] ?? 8) - pos) * (bridge ? .95 : .82),note);
    });
    const chord = harmony[bar];
    for (const pos of bridge ? [0] : chorus ? [0,2,3,4,6,7] : [1,3,5,7]) {
      put('rhythm',pos,bridge ? 3.8 : chorus ? .86 : .5,[root[bar]+12,root[bar]+19,root[bar]+24]);
    }
    if (pre) {
      [0,1,2,1].forEach((n,i) => put('keys',i*2,1.9,[chord[n],chord[n]+12]));
    } else {
      put('keys',0,8,chord);
    }
    if (bridge) {
      put('vocal',4,3.8,chord[1]);
      [0,1,2].forEach(i => put('lead',i, i===2 ? 2 : .95,tune[bar][i]+12));
    } else if (chorus || pre) {
      high[bar].forEach((n,i) => put('vocal',2*i,1.86,pre ? n-12 : n));
      put('lead',chorus ? 0 : 6,chorus ? 3.8 : 1.8,chord[2]+12);
    } else {
      tune[bar].forEach((n,i) => put('vocal',i*2,2,n));
      answer[bar].forEach((n,i) => put('lead',6+i,.92,n));
    }
  }
  return score;
}

// Each B take changes a single musician. The six baseline stems keep playing
// in sync with the alternative, so an A/B switch never resets the downbeat.
export function comparison(id) {
  const score = arrange('verse');
  const alt = [];
  if (id==='drums') {
    alt.push(...score.drums.filter(e=>e.note!=='snare'));
  }
  for (let bar=0;bar<4;bar++) {
    const put = (beat,duration,note) => alt.push({start:bar*8+beat,duration,note});
    switch (id) {
      case 'drums':
        put(4,.65,'snare');
        break;
      case 'bass':
        for (let i=0;i<8;i++) put(i,.82,root[bar]+(i%2)*12);
        break;
      case 'lead':
        tune[bar].forEach((note,i)=>put(2*i,2,note+12));
        break;
      case 'vocal':
        tune[bar].forEach((note,i)=>put(2*i+1,i===2?1:2,note));
        break;
      case 'keys':
        [0,1,2,1].forEach((n,i)=>put(2*i,1.9,[harmony[bar][n]]));
        break;
      case 'rhythm':
        for (const e of score.rhythm.slice(4*bar,4*bar+4)) put(e.start%8-1,e.duration,e.note);
        break;
      default: throw new Error('Unknown performer');
    }
  }
  return {...score,[id+'-b']:alt};
}

// Render one loop per stem once. Switching stems only changes gain, never the beat.
const rate = 24000;
const tau = Math.PI * 2;
const {sin, exp} = Math;
function percussion(note,t,noise) {
  if (note==='kick') return .31 * exp(-16*t) * sin(tau*(51*t + 1.9*(1-exp(-46*t))));
  if (note==='snare') return .16*exp(-19*t)*(noise + .74*sin(tau*184*t));
  return .068 * exp(-47*t) * noise;
}
function voice(id,x,t) {
  switch (id) {
    case 'bass': return .21*(sin(x)+.42*sin(2*x)+.15*sin(3*x)*exp(-9*t))*exp(-1.6*t);
    case 'keys': return .036*(sin(x)+.29*sin(2.003*x)+.15*sin(3*x))*exp(-.38*t);
    case 'rhythm': return .067*(sin(x)+.45*sin(2*x)+.31*sin(3*x)+.18*sin(5*x))*exp(-7*t);
    case 'lead': return .097*(sin(x)+.36*sin(2*x)+.16*sin(4*x))*exp(-3.2*t);
    case 'vocal': return .103*(sin(x+.075*sin(tau*5*t))+.20*sin(2*x)+.12*sin(3*x));
  }
}
export function render(id, events) {
  const pcm = new Float32Array(length*rate);
  let seed = 41;
  for (const {start, duration, note} of events) {
    const size = Math.round(duration*step*rate);
    const offset = Math.round(start*step*rate);
    const hit = id==='drums';
    const attack = hit ? .0008 : id==='keys' ? .04 : id==='vocal' ? .022 : .004;
    for (const pitch of [note].flat()) {
      const hz = hit ? 0 : 440 * 2 ** ((pitch-69)/12);
      let prev = 0;
      for (let i=0;i<size;i++) {
        const t=i/rate;
        const envelope = Math.min(1,t/attack,(size-1-i)/(rate*.019));
        if (hit) {
          seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
          const noise = seed/2147483648-1;
          const v = percussion(note,t,note==='hat' ? noise-prev : noise);
          pcm[offset+i] += v*envelope*(note==='hat' && start%2 ? .55 : 1);
          prev = noise;
        } else {
          pcm[offset+i] += voice(id,tau*hz*t,t)*envelope;
        }
      }
    }
  }
  return pcm;
}

export class Ensemble {
  cache = new Map();
  nodes = new Map();
  start(score,form,enabled) {
    this.stop();
    const ctx = this.ctx ??= new AudioContext();
    const ready = ctx.resume();
    const buffers = {};
    for (const id of Object.keys(score)) {
      const key = form + id;
      if (!this.cache.has(key)) {
        const buffer = ctx.createBuffer(1,length*rate,rate);
        buffer.copyToChannel(render(id.replace(/-b$/,''),score[id]),0);
        this.cache.set(key,buffer);
      }
      buffers[id] = this.cache.get(key);
    }
    this.origin = ctx.currentTime + .035;
    for (const [id,buffer] of Object.entries(buffers)) {
      const source = ctx.createBufferSource(), gain = ctx.createGain();
      gain.gain.value = enabled.has(id) ? .74 : 0;
      source.buffer = buffer;
      source.loop = true;
      source.connect(gain).connect(ctx.destination);
      source.start(this.origin);
      this.nodes.set(id,{source,gain});
    }
    return ready;
  }
  mix(enabled) {
    for (const [id,{gain}] of this.nodes) {
      gain.gain.setTargetAtTime(enabled.has(id) ? .74 : 0,this.ctx.currentTime,.009);
    }
  }
  get position() {
    return Math.max(0,this.ctx.currentTime - this.origin) % length / length;
  }
  stop() {
    for (const {source,gain} of this.nodes.values()) {
      gain.gain.setTargetAtTime(0,this.ctx.currentTime,.004);
      source.stop(this.ctx.currentTime+.03);
    }
    this.nodes.clear();
  }
}
