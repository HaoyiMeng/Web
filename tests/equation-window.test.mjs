import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,adjust} from '../js/equation-window.mjs';
const desktop={width:1400,height:840};
const initial={x:390,y:110,w:380,h:415};
test('moving does not change window size; resizing anchors the opposite corner',()=>{
  assert.deepEqual(adjust(initial,desktop,'move',90,-20),{x:480,y:90,w:380,h:415});
  assert.deepEqual(adjust(initial,desktop,'nw',30,20),{x:420,y:130,w:350,h:395});
  assert.deepEqual(adjust(initial,desktop,'se',30,20),{...initial,w:410,h:435});
  assert.deepEqual(adjust(initial,desktop,'sw',-30,-20),{x:360,y:110,w:410,h:395});
});
test('phone, keyboard and desktop sizes keep every handle on screen',()=>{
  for(const area of [desktop,{width:361,height:665},{width:295,height:240},{width:245,height:190}]){
    for(const pref of [null,{x:1,y:.3,w:900,h:640},{x:0,y:1,w:260,h:224}]){
      const start=layout(area,pref);
      for(const edge of ['move','n','e','s','w','ne','nw','se','sw']){
        for(const d of [2000,-2000]){
          const {x,y,w,h}=adjust(start,area,edge,d,-d);
          assert.ok(x>=0&&y>=0&&x+w<=area.width&&y+h<=area.height);
          assert.ok(w>=Math.min(260,area.width)&&h>=Math.min(224,area.height));
        }
      }
    }
  }
});
test('a saved layout restores after a temporary viewport change',()=>{
  const prefs={x:.25,y:.75,w:400,h:560};
  const before=layout(desktop,prefs);
  layout({width:370,height:300},prefs);
  assert.deepEqual(layout(desktop,prefs),before);
  assert.deepEqual(before,{x:250,y:210,w:400,h:560});
});
