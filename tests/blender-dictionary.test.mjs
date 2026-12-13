import test from 'node:test';
import assert from 'node:assert/strict';
import {byId, lookup} from '../js/blender-search.mjs';
import {entries} from '../js/blender-entries.mjs';
import {readFileSync} from 'node:fs';

test('Blender catalog metadata and tutorial links',()=>{
  const html=readFileSync(new URL('../blender-outline.html',import.meta.url),'utf8');
  assert.equal(byId.size,entries.length);
  assert.ok(entries.length>=547);
  for (const e of entries) {
    assert.ok(e.zh && e.en && e.topic && e.summary && /^[MGSTC]+$/.test(e.scope),e.id);
    if (e.scope==='M') assert.ok(e.controls?.length,e.id);
    if (e.sockets) assert.ok(e.sockets.length===2 && e.sockets.every(Array.isArray),e.id);
    if (e.lesson) assert.ok(html.includes('id="'+e.lesson+'"'),e.id);
    for(const id of e.related||[]) assert.ok(byId.has(id),id);
  }
});
test('Search names, tasks, ports, operations and scopes',()=>{
  for (const [q,id] of Object.entries({
    '衣服加厚':'SOLIDIFY','怎么给衣服加厚':'SOLIDIFY','描边':'NODES','辉光':'CompositorNodeGlare',
    'backFacing':'ShaderNodeNewGeometry','Scale':'ShaderNodeVectorMath','Set Position':'GeometryNodeSetPosition',
    '顶点组':'GeometryNodeInputNamedAttribute','法线':'GeometryNodeInputNormal','实体化':'SOLIDIFY'
  })) assert.equal(lookup(q)[0]?.id,id,q);
  assert.equal(lookup('Normal','S')[0].id,'ShaderNodeNormal');
  assert.equal(lookup('Normal','G')[0].id,'GeometryNodeInputNormal');
  assert.equal(lookup('Normal','C')[0].id,'CompositorNodeNormal');
  assert.ok(lookup('几何 法线').some(e=>e.id==='GeometryNodeInputNormal'));
  assert.ok(lookup('材质 透明').some(e=>e.id==='ShaderNodeBsdfTransparent'));
  assert.equal(lookup('','F',new Set(['BEVEL']))[0].id,'BEVEL');
  assert.equal(lookup('','F').length,0);
  assert.equal(lookup('missingTerm98765').length,0);
});
