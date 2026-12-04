import assert from 'node:assert/strict';
import { DEFAULTS, intervalPairs, makeComparison } from '../js/interval-compare.mjs';
for (const roots of ['same','independent']) for (const direction of ['up','down','mixed']) for (const equal of [false,true]) {
  const counts = {a:0,b:0,equal:0};
  for (let i=0;i<2000;i++) {
    const q=makeComparison({roots,direction,equal,min:3,max:9,difference:3});counts[q.answer]++;
    assert(q.a.semitones>=3 && q.a.semitones<=9);
    assert(q.b.semitones>=3 && q.b.semitones<=9);
    assert(q.a.semitones===q.b.semitones ? equal : Math.abs(q.a.semitones-q.b.semitones)>=3);
    for (const item of [q.a,q.b]) {
      assert(item.notes[0]>=48 && item.notes[0]<=59);
      assert.equal(Math.abs(item.notes[1]-item.notes[0]),item.semitones);
      if(direction!=='mixed') assert.equal(Math.sign(item.notes[1]-item.notes[0]),direction==='up'?1:-1);
    }
    if(roots==='same') assert.equal(q.a.notes[0],q.b.notes[0]);
  }
  assert(counts.a>400 && counts.b>400);assert(equal ? counts.equal>400 : counts.equal===0);
}
assert.equal(makeComparison({min:5,max:5,equal:true}).answer,'equal');
assert.equal(intervalPairs({min:5,max:5}).length,0);
assert.throws(()=>makeComparison({min:5,max:5}),RangeError);
for (const settings of [{min:0},{max:13},{difference:0},{min:9,max:2},{startMin:60,startMax:59},{startMin:NaN}]) assert.throws(()=>makeComparison(settings),RangeError);
for (const start of [36,72]) {const q=makeComparison({startMin:start,startMax:start});assert.equal(q.a.notes[0],start);assert.equal(q.b.notes[0],start);}
const q=makeComparison({},()=>0);assert.equal(q.direction,'up');assert.equal(q.a.notes[0],DEFAULTS.startMin);
console.log('PASS: comparison bounds, directions, roots, minimum differences, equality, invalid configurations and category balance.');
