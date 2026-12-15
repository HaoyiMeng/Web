import {entries} from './blender-entries.mjs?v=roles1';

export const scopes = {A:'全部',M:'修改器',G:'几何节点',S:'着色节点',C:'合成节点',T:'旧版纹理',F:'收藏'};
export const byId = new Map(entries.map(e=>[e.id,e]));
const common = [
  'GeometryNodeSetPosition','SOLIDIFY','ShaderNodeValToRGB','GeometryNodeInputNamedAttribute',
  'SUBSURF','ShaderNodeVectorMath','ShaderNodeBsdfPrincipled','ARMATURE','CompositorNodeGlare',
  'GeometryNodeInputNormal','MIRROR','NODES','ShaderNodeNewGeometry','GeometryNodeSeparateGeometry',
  'ShaderNodeMixShader','BEVEL','GeometryNodeInstanceOnPoints','LINEART','ShaderNodeShaderToRGB',
  'SHRINKWRAP','ShaderNodeTexImage','CompositorNodeDenoise','GeometryNodeSetMaterial'
];
export const norm = s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g,'');
const aliases = {M:'modifier modifiers 扳手',G:'gn geometry nodes',S:'材质 shader nodes shading',C:'后期 compositor compositing',T:'texture nodes 纹理节点'};
const intent = {
  '衣服加厚':'SOLIDIFY','加厚衣服':'SOLIDIFY','衣服厚度':'SOLIDIFY','加厚':'SOLIDIFY','增加厚度':'SOLIDIFY',
  '减面':'DECIMATE','圆角':'BEVEL','镜像':'MIRROR','挖洞':'BOOLEAN','绑骨':'ARMATURE','贴合':'SHRINKWRAP',
  '防穿模':'COLLISION','发光':'ShaderNodeEmission','辉光':'CompositorNodeGlare','光晕':'CompositorNodeGlare',
  '描边':'NODES','手部描边':'NODES','勾线':'LINEART','线稿':'LINEART','透明':'ShaderNodeBsdfTransparent',
  '三渲二':'ShaderNodeShaderToRGB','二次元':'ShaderNodeValToRGB','赛璐璐':'ShaderNodeValToRGB',
  '法线':'GeometryNodeInputNormal','顶点组':'GeometryNodeInputNamedAttribute','偏移':'GeometryNodeSetPosition',
  'backfacing':'ShaderNodeNewGeometry','offset':'GeometryNodeSetPosition','scale':'ShaderNodeVectorMath'
};
const synonyms = {
  '手部描边':'描边','左手描边':'描边','右手描边':'描边','手指描边':'描边','手部勾线':'描边',
  '反向外壳':'描边','勾线':'描边','加粗线条':'厚度','衣服穿模':'碰撞','给衣服加厚':'衣服加厚',
  '加个厚度':'加厚','细分曲面':'表面细分','correctivesmooth':'smoothcorrective',
  'laplaciansmooth':'smoothlaplacian','卡通渲染':'三渲二','物体发光':'发光','物体透明':'透明'
};
const cache = entries.map(e=>{
  const rank=common.indexOf(e.id);
  const fields=[e.zh,e.en,e.id,e.alias||'',(e.modes||[]).join(' '),
    [...(e.sockets?.flat()||[]),...(e.controls||[])].join(' '),
    [e.topic,...[...e.scope].map(k=>scopes[k]+' '+aliases[k]),...(e.flags||[])].join(' '),
    e.summary,e.tip||''].map(norm);
  return {e,fields,order:rank<0?100:rank};
});
function weight(fields,term){
  const [zh,en,id,aka,modes,ports,kind,usage,tip]=fields;
  if(zh===term||en===term||id===term)return 120;
  if(zh.startsWith(term)||en.startsWith(term))return 95;
  if(zh.includes(term)||en.includes(term))return 82;
  if(aka.includes(term))return 70;
  if(modes.includes(term))return 62;
  if(usage.includes(term))return 55;
  if(ports.includes(term))return 45;
  if(kind.includes(term))return 35;
  if(tip.includes(term))return 25;
  return 0;
}
const cmp=new Intl.Collator('zh-Hans-CN',{numeric:true});
export function lookup(query,scope='A',favorites=new Set(),sort='popular'){
  const raw=query.trim().toLowerCase().replace(/^(怎么|如何)(才能|可以)?(让|给|把)?/,'');
  const clean=synonyms[norm(raw)]||raw;
  const words=clean.split(/\s+/).map(norm).filter(Boolean);
  const whole=norm(clean);
  const hits=[];
  for(const {e,fields,order} of cache){
    if(scope==='F'?!favorites.has(e.id):scope!=='A'&&!e.scope.includes(scope))continue;
    const scores=words.map(w=>weight(fields,w));
    const exact=whole?weight(fields,whole):0;
    const target=(intent[norm(raw)]||intent[whole])===e.id;
    if(!target&&!exact&&scores.some(s=>!s))continue;
    const score=(target?100:0)+Math.max(exact,scores.length?scores.reduce((a,b)=>a+b)/scores.length:0);
    hits.push({e,score,order});
  }
  hits.sort((a,b)=>sort==='zh'?cmp.compare(a.e.zh,b.e.zh):sort==='az'?a.e.en.localeCompare(b.e.en,'en'):
    b.score-a.score||a.order-b.order||a.e.en.localeCompare(b.e.en,'en'));
  return hits.map(h=>h.e);
}
