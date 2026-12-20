import test from 'node:test';
import assert from 'node:assert/strict';
import {entries,groups,lookup,orderedEquations} from '../js/equation-index.mjs';
import {numbers} from '../js/numbers-data.mjs';
import {formulas} from '../js/formulas-data.mjs';

test('standalone lookup covers every formula topic and dimensionless number',()=>{
  const keys=new Set(entries.map(e=>e.id));
  assert.equal(keys.size,entries.length);
  for(const item of entries){
    assert.ok(groups.some(g=>g.id===item.group));
    assert.ok(item.name && item.equations.length);
    assert.ok(item.equations.every(e=>typeof e.math==='string' && e.label));
  }
  for(const f of formulas) {
    for(const c of f.chapters||f.cards||[f]) assert.ok(keys.has(c.id));
    for(const op of f.operatorGroups||[]) assert.ok(keys.has(op.id));
  }
  for(const n of numbers) assert.equal(lookup(n.symbol)[0].id,n.id);
});
test('search by derivative, symbol, name and language',()=>{
  for(const [q,first] of Object.entries({
    Sxy:'shear-strain','∇·τ':'stress-divergence','∇×':'curl',
    '剪切 应变':'shear-strain','N-S':'navier-stokes', '动量':'momentum',
    'vorticity':'spin-tensor','雷诺数':'reynolds', 'C_p':'pressure','Gₙ':'glauert-integral',
    'Gradiente di velocità':'velocity-gradient'
  }))assert.equal(lookup(q)[0]?.id,first,q);
  assert.ok(lookup('∂u/∂y').some(r=>r.id==='shear-strain'));
  assert.equal(lookup('不存在的词条').length,0);
  assert.equal(lookup('',entries.slice(0,2)).length,2);
  assert.equal(orderedEquations(lookup('Glauert')[0],'零阶系数')[0].label,'零阶系数');
});