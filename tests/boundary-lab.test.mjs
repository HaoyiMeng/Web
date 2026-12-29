import test from 'node:test';
import assert from 'node:assert/strict';
import {profile,integrals,weights,sample,D,U,mu} from '../js/boundary-profile-model.mjs';

const near=(x,y,tol=1e-8)=>assert.ok(Math.abs(x-y)<tol, x+' vs '+y);
test('Matching conditions, pressure gradient, wall shear and inflection',()=>{
  for(const g of [-12,-8,0,3,6,12,18]){
    const p=profile(g);
    near(p.wall[0],0);
    near(mu*p.wall[2],p.gradient);
    near(sample(1,g)[0],U);
    near(sample(1,g)[1],0);
    near(sample(1,g)[2],0);
    near(sample(p.delta99/D,g)[0],.99*U);
    assert.equal(Math.sign(p.shear),Math.sign(12-g));
    if(g>0)near(sample(p.inflection,g)[2],0);
    for(const z of [.1,.45,.9]){
      const h=1e-5, a=sample(z-h,g), b=sample(z+h,g);
      for(let j=0;j<2;j++)near((b[j]-a[j])/(2*h*D),sample(z,g)[j+1],.004);
    }
  }
});
test('Mass, momentum and energy deficits agree with integrated profiles',()=>{
  for(const g of [-12,0,6,12,18]){
    const a=integrals(g);
    near(a.displacement,profile(g).displacement,1e-11);
    near(a.H,a.displacement/a.theta);
    if(g<=12)assert.ok(a.energy>a.theta&&a.energy<2*a.theta);
  }
  near(integrals(0).theta/D,37/315);
  assert.deepEqual(weights(0,0),[1,0,0]);
  assert.deepEqual(weights(1,0),[0,0,0]);
});
