import test from 'node:test';
import assert from 'node:assert/strict';
import {plateProfile, pipeFractions} from '../js/viscous.mjs';
import {formulas} from '../js/formulas-data.mjs';

test('Plate boundary conditions, centre, and mean for either sign of pressure gradient',()=>{
  for(const p of [-2,-1,0,0.5,1,2]){
    assert.equal(plateProfile(-1,p),-1);
    assert.equal(plateProfile(1,p),1);
    assert.equal(plateProfile(0,p),p);
    const mean=(plateProfile(-1,p)+4*plateProfile(0,p)+plateProfile(1,p))/6;
    assert.ok(Math.abs(mean-2*p/3)<1e-12);
  }
  assert.equal(plateProfile(.5,1),1.25);
  for (const eta of [-1,0,1]) assert.equal(plateProfile(eta,0,true),1-eta*eta);
});

test('Pipe area and integrated flux agree at centre, half-radius and wall',()=>{
  assert.deepEqual(pipeFractions(0),{area:0,flow:0,speed:1});
  assert.deepEqual(pipeFractions(.5),{area:.25,flow:.4375,speed:.75});
  assert.deepEqual(pipeFractions(1),{area:1,flow:1,speed:0});
});

test('Parallel flow and general equations link in both directions',()=>{
  const find=id=>formulas.find(f=>f.id===id);
  assert.ok(find('navier-stokes').related.includes('parallel-flow'));
  assert.ok(find('parallel-flow').related.includes('navier-stokes'));
});
