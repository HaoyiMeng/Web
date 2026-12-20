import test from 'node:test';
import assert from 'node:assert/strict';
import {split,pair,column,angle,flow,norm,dot,cross,trace} from '../js/formulas-fluid-pairs.mjs';
function close(actual,expected,tol=1e-10) {
  assert.ok(Math.abs(actual-expected)<tol,actual+' vs '+expected);
}
for (const [i,j,axis] of [[0,1,'+z'],[0,2,'−y'],[1,2,'+x']]) {
  const p=pair(i,j);
  test(p.plane+' rotation and angular deformation',()=>{
    assert.equal(p.axis,axis);
    for(const [a,b] of [[1,-1],[1,1],[1,0],[0,1],[-1.2,.6]]) {
      const A=Array(9).fill(0);
      A[p.a]=a;A[p.b]=b;
      const [,S,W]=split(A);
      close(S[p.a],(a+b)/2);
      close(W[p.b],(b-a)/2);
      const h=1e-6,F=flow(A,h);
      close((Math.PI/2-angle(column(F,i),column(F,j)))/h,a+b,1e-8);
      const R=flow(W,.4);
      close(norm(column(R,i)),1);
      close(angle(column(R,i),column(R,j)),Math.PI/2);
      close(R[p.b],Math.sin(.4*(b-a)/2));
      if(b===0)close(flow(A,.4)[p.a],.4*a);
    }
  });
}
test('volume ratio, reconstruction and edge lengths',()=>{
  for(const A of [[1,0,0,0,-1,0,0,0,0],Array(9).fill(2),[.9,-1,2,.75,.9,-1.7,-2,-1,.45]]){
    const [,S,W]=split(A);
    A.forEach((v,n)=>close(S[n]+W[n],v));
    for(const M of [A,S,W]){
      const F=flow(M,.4);
      close(dot(column(F,0),cross(column(F,1),column(F,2))),Math.exp(.4*trace(M)));
      if(M===W) for(const i of [0,1,2])close(norm(column(F,i)),1);
    }
  }
});

import {cubeView} from '../js/fluid-cube.mjs';
test('reference cube keeps its pixel scale through rotation, edits, playback and mode changes',t=>{
  const paths=[];
  const ctx=new Proxy({
    clearRect(){paths.length=0;},
    moveTo(x,y){paths.push([[x,y]]);},
    lineTo(x,y){paths.at(-1).push([x,y]);}
  },{get:(obj,key)=>obj[key]||(()=>{})});
  const canvas={clientWidth:660,clientHeight:405,getContext:()=>ctx,addEventListener(){}};
  globalThis.devicePixelRatio=1;
  globalThis.ResizeObserver=class {observe(){} disconnect(){}};
  t.after(()=>{delete globalThis.ResizeObserver;delete globalThis.devicePixelRatio;});
  const view=cubeView(canvas);
  // Orthographic projection of three unit vectors has squared lengths summing to 2.
  function size(){
    return Math.sqrt(paths.slice(0,3).reduce((sum,[[x,y],[a,b]])=>sum+(x-a)**2+(y-b)**2,0)/2);
  }
  const render=(M,time)=>view.render({M,F:flow(M,time),p:pair(0,1),ghost:true,grid:true,arcs:true});
  render(Array(9).fill(0),0);
  const base=size();
  assert.ok(base>120);
  for(const M of split([2,1.9,-1.7,.1,2,-1,.4,.6,1.8])){
    for(const time of [0,.12,.4]){
      render(M,time);
      close(size(),base);
      canvas.onkeydown({key:'ArrowRight',preventDefault(){}});
      close(size(),base);
    }
  }
  render(Array(9).fill(2),.4);
  view.fit();assert.ok(size()<base);
  const manual=size();
  render(Array(9).fill(0),0);close(size(),manual);
  view.home();close(size(),base);
  view.dispose();
});
