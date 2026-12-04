import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
// A deliberately small DOM/audio harness: exercises the actual event handlers,
// async playback cancellation and oscillator frequencies without an audio device.
class Element extends EventTarget {
  constructor() { super(); this.children=[]; this.value=''; this.textContent=''; this.disabled=false; this.hidden=false; this.dataset={}; this.attributes={}; this.classes=new Set(); this.classList={add:(...ns)=>ns.forEach(n=>this.classes.add(n)),remove:(...ns)=>ns.forEach(n=>this.classes.delete(n)),toggle:(n,on)=>on?this.classes.add(n):this.classes.delete(n)}; }
  replaceChildren(...nodes) { this.children = nodes; }
  append(...nodes) { this.children.push(...nodes); }
  setAttribute(n,v) { this.attributes[n]=v; }
  removeAttribute(n) { delete this.attributes[n]; }
  click() { if(!this.disabled)this.dispatchEvent(new Event('click')); }
}
const html=readFileSync(new URL('../intervals.html',import.meta.url),'utf8');
const elements=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,new Element()]));
elements.feedback.hidden=true;
const document=new EventTarget();document.hidden=false;document.head=new Element();
document.getElementById=id=>{assert(elements[id],`Unknown element ${id}`);return elements[id];};
document.createElement=()=>new Element();document.createElementNS=()=>new Element();document.createTextNode=text=>text;
globalThis.document=document;globalThis.window=new EventTarget();
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const played=[];
const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}});
class AudioContext {
  state='running';currentTime=0;destination={};
  createGain(){return {gain:param(),connect(){return this;},disconnect(){}};}
  createOscillator(){return {type:'sine',frequency:param(),connect(){return this;},disconnect(){},start(at){played.push({hz:this.frequency.value,at});},stop(){}};}
}
globalThis.AudioContext=AudioContext;
const realTimer=globalThis.setTimeout;
globalThis.setTimeout=(fn,ms)=>realTimer(fn,Math.min(ms,5));
const settle=()=>new Promise(resolve=>realTimer(resolve,20));
await import('../js/interval-ui.mjs');
const answers=elements['answer-grid'].children;
const boxes=elements['pool-grid'].children.map(l=>l.children[0]);
assert.equal(answers.length,12);assert.deepEqual(boxes.filter(c=>c.checked).map(c=>c.value),Array.from({length:12},(_,i)=>i+1));
elements['next-question'].click();assert(answers.every(b=>b.disabled));await settle();
assert.equal(answers.filter(b=>!b.disabled).length,12);assert.equal(elements.feedback.hidden,true);
const pair=played.slice(-2);const distance=Math.abs(Math.round(12*Math.log2(pair[1].hz/pair[0].hz)));
assert(distance>=1 && distance<=12);assert(pair[1].at>pair[0].at);
elements.replay.click();await settle();assert.deepEqual(played.slice(-2),pair);
answers[distance-1].click();assert.equal(elements['stat-total'].textContent,1);assert.equal(elements['stat-rate'].textContent,'100%');
assert.equal(elements.feedback.hidden,false);assert.equal(elements.feedback.dataset.correct,'true');
answers[distance-1].dispatchEvent(new Event('click'));assert.equal(elements['stat-total'].textContent,1);
assert(elements['pitch-chart'].innerHTML.includes(`${distance} 个半音`));
assert(elements['pitch-chart'].innerHTML.includes('ear-ruler-active'));
assert.equal(document.head.children[0].id,'ear-feedback-renderer-v2');
elements['reference-play'].click();await settle();assert(played.at(-1).hz>played.at(-2).hz);
elements['next-question'].click();assert.equal(elements['pitch-chart'].children.length,0);await settle();
const n=Math.abs(Math.round(12*Math.log2(played.at(-1).hz/played.at(-2).hz)));
answers[[5,7,12].find(x=>x!==n)-1].click();assert.equal(elements['stat-rate'].textContent,'50%');assert.equal(elements['stat-streak'].textContent,0);
elements['preset-none'].click();assert.equal(elements['next-question'].disabled,true);assert.equal(elements.feedback.hidden,true);
boxes[11].checked=true;boxes[11].dispatchEvent(new Event('change'));
elements.direction.value='down';elements.direction.dispatchEvent(new Event('change'));
elements['next-question'].click();await settle();assert.equal(Math.round(12*Math.log2(played.at(-1).hz/played.at(-2).hz)),-12);
assert.equal(answers.filter(b=>!b.disabled).length,1);answers[11].click();
elements['next-question'].click();elements['preset-all'].click();await settle();
assert(answers.every(b=>b.disabled));assert.equal(elements.replay.disabled,true);assert.equal(elements.feedback.hidden,true);
elements['next-question'].click();document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));await settle();assert(answers.every(b=>b.disabled));
document.hidden=false;elements.replay.click();await settle();assert.equal(answers.filter(b=>!b.disabled).length,12);
elements['preset-all'].click();assert.equal(boxes.filter(c=>c.checked).length,12);
assert.equal(JSON.parse(storage.get('haoyi-interval-trainer-v1')).pool.length,12);
// Fixed pitch survives both direction changes and interval filters.
for (const start of [60, 66, 71]) {
  elements['start-note'].value=String(start);elements['start-note'].dispatchEvent(new Event('change'));
  assert.equal(elements.feedback.hidden,true);assert.equal(elements['pitch-chart'].children.length,0);
  for (const direction of ['up','down']) {
    elements.direction.value=direction;elements.direction.dispatchEvent(new Event('change'));
    elements['preset-none'].click();boxes[11].checked=true;boxes[11].dispatchEvent(new Event('change'));
    elements['next-question'].click();await settle();
    const midi=hz=>Math.round(69+12*Math.log2(hz/440));
    assert.equal(midi(played.at(-2).hz),start);
    assert.equal(midi(played.at(-1).hz),start+(direction==='up'?12:-12));
    answers[11].click();
    const markup=elements['pitch-chart'].innerHTML;
    assert(markup.includes(`${direction==='up'?'上行':'下行'} 12 个半音`));
    assert(markup.includes('ear-ruler-active'));
    assert(markup.includes('ear-fret-background'));
  }
}
assert.equal(JSON.parse(storage.get('haoyi-interval-trainer-v1')).startNote,'71');
assert(!html.includes('preset-basic'));
elements['reset-score'].click();assert.equal(elements['stat-total'].textContent,0);
globalThis.setTimeout=realTimer;
console.log('PASS: UI grading, replay identity, frequencies, duplicate submissions, empty/single/full banks, direction, cancellation, visibility pause and preferences.');
