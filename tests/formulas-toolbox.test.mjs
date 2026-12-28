import test from 'node:test';
import assert from 'node:assert/strict';
import {entries,lookup} from '../js/equation-index.mjs';
import {vectorToolsFormula as item} from '../js/formulas-vector.mjs';
import {renderToolbox, mountComparison} from '../js/formulas-toolbox.mjs';

const helpers={escape:String, equations:eqs=>eqs.map(e=>e.math).join('')};
const topics=item.operatorGroups;

test('all nine operators have a direct URL, calculation, rules and cross-link',()=>{
  const index=renderToolbox(item,null,helpers);
  assert.equal(topics.length,9);
  for(const g of topics){
    const hash='#vector-tools/'+g.id;
    assert.ok(index.includes('href="'+hash+'"'));
    const record=entries.find(r=>r.id===g.id);
    assert.ok(record.url.endsWith(hash));
    assert.ok(topics.some(t=>t.id===g.next));
    const page=renderToolbox(item,g,helpers);
    assert.equal((page.match(/aria-current="page"/g)||[]).length,1);
    for(const text of [g.method,g.formula.math,g.problem,g.work.math,g.answer]){
      assert.ok(text && page.includes(text));
    }
    assert.ok(g.rules.some(r=>r.kind==='definition'));
    for(const r of g.rules){
      assert.ok(page.includes(r.note));
      for(const eq of r.equations) assert.ok(page.includes(eq.math));
    }
    assert.doesNotMatch(page,/undefined|NaN/);
  }
  assert.equal(topics.flatMap(t=>t.rules).length,27);
  for(const [q,id] of [['∇×','curl'],['∇·','divergence'],['∇²','laplacian'],['D/Dt','material'],['∇·T','tensor-divergence']]){
    assert.equal(lookup(q)[0]?.id,id,q);
  }
});

test('planar gradient, trace and vorticity use the correct entries',()=>{
  const cells=Array.from({length:4},()=>({classList:{toggle(_,v){this.used=v;}}}));
  const modes=Array.from({length:3},()=>({addEventListener(_,fn){this.select=fn;},setAttribute(_,s){this.pressed=s;}}));
  const fields={'.nb-result':{},'.nb-explain':{},'.nb-deep':{}};
  mountComparison({querySelector:()=>({querySelectorAll:s=>s==='button'?modes:cells,querySelector:s=>fields[s]})});
  assert.equal(modes[1].pressed,'true');
  for(const [i,id,used,value] of [[0,'vector-gradient',[0,1,2,3],'四个'],[1,'divergence',[0,3],'= 0'],[2,'curl',[1,2],'= 4']]){
    modes[i].select();
    assert.deepEqual(cells.flatMap((c,j)=>c.classList.used?[j]:[]),used);
    assert.equal(fields['.nb-deep'].href,'#vector-tools/'+id);
    assert.ok(fields['.nb-result'].textContent.includes(value));
    assert.equal(modes.filter(m=>m.pressed==='true').length,1);
  }
});
