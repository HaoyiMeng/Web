import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {byId} from '../js/blender-search.mjs';

const read = file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const pages = ['index','study-notes','blender','blender-character-controls','blender-outline','blender-dictionary'];
const site = new Map(pages.map(name=>[name,read(name+'.html')]));
test('3D Studio opens the hub and keeps tutorial deep links valid',()=>{
  assert.match(site.get('index'),/href="\.\/blender\.html"/);
  for (const [name,html] of site){
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,name);
    for(const [,target,hash] of html.matchAll(/href="(?:\.\/(blender[\w-]*)\.html)?#([\w-]+)"/g)){
      const dest=target||name;
      if(dest==='blender-dictionary' && byId.has(hash)) continue;
      assert.ok(site.get(dest)?.includes('id="'+hash+'"'),name+' → '+dest+'#'+hash);
    }
    if(name.startsWith('blender-')) {
      assert.ok(html.includes('href="./blender.html"'));
      assert.ok(site.get('blender').includes('href="./'+name+'.html"'));
    }
  }
});
test('Whole mesh and local mask have separate wiring lists and one shared shader',()=>{
  const html=site.get('blender-outline');
  const nets=[...html.matchAll(/data-network="(\d)"[\s\S]*?<ol class="wire-list">([\s\S]*?)<\/ol>/g)];
  assert.equal(nets.length,3);
  const links=Object.fromEntries(nets.map(([,id,body])=>[id,body.split('<li>').slice(1).map(row=>
    [...row.matchAll(/<(?:b|em)>([^<]+)<\//g)].map(m=>m[1]).join('/'))]));
  for(const [id,n] of [[2,7],[0,9],[1,4]]) assert.equal(new Set(links[id]).size,n);
  assert.ok(links[2].includes('Group Input/Geometry/Set Position/Geometry'));
  assert.ok(links[0].includes('Named Attribute/Attribute/Separate Geometry/Selection'));
  for(const id of [0,2]){
    assert.ok(links[id].includes('Vector Math/Vector/Set Position/Offset'));
    assert.ok(links[id].includes('Group Input/Geometry/Join Geometry/Geometry'));
    assert.ok(links[id].includes('Set Material/Geometry/Join Geometry/Geometry'));
  }
  assert.ok(links[1].includes('Geometry/Backfacing/Mix Shader/Fac'));
});
