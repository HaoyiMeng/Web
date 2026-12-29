import test from 'node:test';
import assert from 'node:assert/strict';
import {formulas} from '../js/formulas-data.mjs';
import {entries,lookup} from '../js/equation-index.mjs';

test('balance cards keep the dimensional result and index the scaled form',()=>{
  const balances=formulas.filter(f=>f.group==='balance');
  assert.ok(balances.length>=7);
  for(const f of balances){
    const indexed=entries.find(e=>e.id===f.id);
    assert.ok(f.equations.some(e=>!e.label.includes('无量纲')),f.id);
    assert.ok(indexed.equations.some(e=>e.label.includes('无量纲')),f.id);
    assert.ok(f.steps.some(step=>step.title.includes('无量纲化')),f.id);
  }
});
test('chapter five has stable search targets and related links',()=>{
  for(const [term,id] of [['Ec','eckert'],['UₑUₑ′','boundary-layer'],["UeUe'",'boundary-layer'],['边界层','boundary-layer'],['位移厚度','integral-thickness'],['壁面剪应力','wall-shear'],['热相似','temperature-equation']]){
    assert.equal(lookup(term)[0]?.id,id,term);
  }
  for(const f of formulas.filter(f=>f.category?.startsWith('5.'))){
    for(const id of f.related)assert.ok(formulas.some(x=>x.id===id),id);
  }
});