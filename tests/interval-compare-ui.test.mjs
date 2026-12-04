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
const html=readFileSync(new URL('../interval-compare.html',import.meta.url),'utf8');
const elements=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(([,id])=>[id,new Element()]));
elements.feedback.hidden=true;
const document=new EventTarget();document.hidden=false;
document.getElementById=id=>{assert(elements[id],`Unknown element ${id}`);return elements[id];};
document.createElement=()=>new Element();document.createElementNS=()=>new Element();document.createTextNode=text=>text;
globalThis.document=document;globalThis.window=new EventTarget();
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const played=[];const stopped=[];
const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}});
class AudioContext {
  state='running';currentTime=0;destination={};
  createGain(){return {gain:param(),connect(){return this;},disconnect(){}};}
  createOscillator(){return {type:'sine',frequency:param(),connect(){return this;},disconnect(){},start(at){played.push({hz:this.frequency.value,at});},stop(){stopped.push(this);}};}
}
globalThis.AudioContext=AudioContext;
const realTimer=globalThis.setTimeout;
globalThis.setTimeout=(fn,ms)=>realTimer(fn,Math.min(ms,5));
const settle=()=>new Promise(resolve=>realTimer(resolve,20));
await import('../js/interval-compare-ui.mjs');
const change=(id,value)=>{elements[id].value=String(value);elements[id].dispatchEvent(new Event('change'));};
const click=id=>elements[id].click();
const midi=hz=>Math.round(69+12*Math.log2(hz/440));
const listen=async()=>{click('next-question');await settle();await settle();};
const result=()=>{const p=played.slice(-4).map(n=>midi(n.hz)),a=Math.abs(p[1]-p[0]),b=Math.abs(p[3]-p[2]);return a===b?'equal':a>b?'a':'b';};
assert.equal(elements.startMin.value,'48');assert.equal(elements.startMax.value,'59');assert.equal(elements.direction.value,'up');
click('next-question');assert(elements['answer-a'].disabled);await settle();await settle();
assert(!elements['answer-a'].disabled);const pair=played.slice(-4);
click('replay-a');await settle();assert.deepEqual(played.slice(-2).map(p=>p.hz),pair.slice(0,2).map(p=>p.hz));
click('replay-b');await settle();assert.deepEqual(played.slice(-2).map(p=>p.hz),pair.slice(2).map(p=>p.hz));
click('replay');await settle();await settle();click('answer-'+result());
assert.equal(elements['stat-total'].textContent,1);assert.equal(elements['stat-rate'].textContent,'100%');assert(!elements.feedback.hidden);assert(elements['result-a'].textContent.includes('半音'));
click('answer-a');assert.equal(elements['stat-total'].textContent,1);
for(let i=1;i<20;i++){await listen();click('answer-'+result());}
assert.equal(elements['stat-streak'].textContent,20);assert(!html.includes('streak-progress'));assert(!html.includes('20 连对'));
await listen();click('answer-'+(result()==='a'?'b':'a'));assert.equal(elements['stat-streak'].textContent,0);
click('next-question');const old=played.length;click('next-question');assert(stopped.length>0);await settle();await settle();assert.equal(played.length-old,4); // old A cancelled; new A+B only
click('next-question');change('roots','independent');await settle();assert(elements.replay.disabled);assert(elements.feedback.hidden);assert(elements['answer-a'].disabled);
change('min',5);change('max',5);assert(elements['next-question'].disabled);
elements.equal.checked=true;elements.equal.dispatchEvent(new Event('change'));assert(!elements['next-question'].disabled);await listen();click('answer-equal');assert.equal(elements.feedback.dataset.correct,'true');
click('next-question');click('stop-play');await settle();assert(!elements['replay-a'].disabled);assert(elements['stop-play'].disabled);
click('next-question');document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));await settle();assert(elements['answer-a'].disabled);document.hidden=false;click('replay');await settle();await settle();assert(!elements['answer-equal'].disabled);
click('next-question');click('reset-score');await settle();assert.equal(elements['stat-total'].textContent,0);assert(elements.replay.disabled);
assert.equal(JSON.parse(storage.get('haoyi-interval-compare-v1')).roots,'independent');
const Audio=globalThis.AudioContext;delete globalThis.AudioContext;click('next-question');await settle();assert(elements['play-status'].textContent.includes('不支持'));assert(elements['answer-a'].disabled);globalThis.AudioContext=Audio;
globalThis.setTimeout=realTimer;
console.log('PASS: compare UI playback, replay, grading, duplicate answers, streak counting, cancellation, settings, equality, reset, hidden page and audio errors.');
