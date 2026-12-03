import assert from 'node:assert/strict';
import { INTERVALS, makeQuestion, validPool, frequency, START_NOTES, DEFAULT_POOL } from '../js/interval-theory.mjs';

assert.deepEqual(INTERVALS.map(i => i.semitones), Array.from({length:12}, (_,i) => i+1));
assert.deepEqual(validPool([0,5,5,7,12,13,'3',null]), [5,7,12]);
assert.throws(() => makeQuestion([]), RangeError);
assert.equal(frequency(69), 440);
assert.equal(frequency(72) / frequency(60), 2);
for (const n of [1,2,3,4,5,6,7,8,9,10,11,12]) {
  for (const direction of ['up','down','mixed']) {
    for (const random of [() => 0, () => .5, () => .999999]) {
      const q = makeQuestion([n], direction, random);
      assert.equal(Math.abs(q.notes[1] - q.notes[0]), n);
      assert(q.notes.every(note => note >= 48 && note <= 72));
      if (direction === 'up') assert(q.notes[1] > q.notes[0]);
      if (direction === 'down') assert(q.notes[1] < q.notes[0]);
    }
  }
}
// Every selected distance is reachable, including both ends of a filtered bank.
const pool = [5,7,12];
assert.deepEqual(pool.map((_,i) => makeQuestion(pool,'up',() => (i+.5)/3).semitones),pool);
console.log('PASS: 12 intervals, filtered selection, directions, pitch bounds and octave tuning.');

assert.equal(DEFAULT_POOL.length,12);
for (const start of START_NOTES) for (let n=1;n<=12;n++) {
  for (const direction of ['up','down','mixed']) for (const r of [0,.5,.999999]) {
    const q=makeQuestion([n],direction,()=>r,start);
    assert.equal(q.notes[0],start);
    assert.equal(q.notes[1],start+(q.direction==='up'?n:-n));
    assert(q.notes.every(note=>note>=48 && note<=83));
  }
}
console.log('PASS: all 12 fixed absolute pitches, all distances and directions.');
