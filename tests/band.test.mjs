import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {arrange, render, tracks, length, bpm} from '../js/band-audio.mjs';

const html = readFileSync(new URL('../band.html',import.meta.url),'utf8');

test('All stage links, pairings, crew and listening panels resolve',()=>{
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for (const [,id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id),id);
  const pairs = Object.fromEntries([...html.matchAll(/<article id="(\w+)" data-partner="(\w+)"/g)].map(m=>m.slice(1)));
  assert.equal(Object.keys(pairs).length,6);
  for (const id of Object.keys(tracks)) {
    assert.equal(pairs[pairs[id]],id);
    assert.ok(ids.includes(id+'-notes'));
    assert.ok(html.includes('data-role="'+id+'"'));
  }
  for(const id of ['bv','mc','dj','manager','monitor','tech','foh','lighting','vj']) {
    assert.ok(html.includes('class="crew" id="'+id+'"'));
  }
});

test('Arrangement examples match the listening notes',()=>{
  const {drums,bass,lead,vocal} = arrange('verse');
  const onsets = notes => notes.filter(n=>n.start<8).map(n=>n.start);
  assert.deepEqual(onsets(drums.filter(e=>e.note==='kick')),[0,3,4]);
  assert.deepEqual(onsets(bass),[0,3,4,7]);
  assert.deepEqual(onsets(lead),[6,7]);
  assert.equal(vocal[2].start+vocal[2].duration,6);
  const build = arrange('prechorus').bass;
  assert.deepEqual([0,1,2,3].map(bar=>build.filter(e=>Math.floor(e.start/8)===bar).length),[4,5,6,8]);
  assert.equal(arrange('chorus').bass.length,32);
  assert.deepEqual(onsets(arrange('bridge').drums.filter(e=>e.note==='snare')),[4]);
});

for (const form of ['verse','prechorus','chorus','bridge']) {
  test(form+' has six audible, aligned stems with headroom and silent boundaries',()=>{
    assert.ok(html.includes('id="arrangement-'+form+'"'));
    const score = arrange(form);
    const sum = new Float32Array(24000*length);
    assert.equal(length,16*60/bpm);
    for(const id of Object.keys(tracks)) {
      for(const {start,duration} of score[id]) {
        assert.ok(start>=0 && duration>0 && start+duration<=32);
      }
      const buf = render(id,score[id]);
      assert.equal(buf.length,sum.length);
      assert.ok(buf.some(x=>Math.abs(x)>.01));
      assert.ok(Math.abs(buf[0])+Math.abs(buf.at(-1))<.0001);
      for(let i=0;i<buf.length;i++) sum[i]+=Math.abs(buf[i]);
    }
    assert.ok(sum.every(x=>x<1));
  });
}
