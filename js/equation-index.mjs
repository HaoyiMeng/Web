// Build the lookup from the same material as the two Library pages.
import {formulas,formulaGroups} from './formulas-data.mjs';
import {numbers} from './numbers-data.mjs';

export const groups = [...formulaGroups,{id:'numbers',label:'无量纲数'}];
const aliases = {
  'flow-scales':'动力相似 nondimensionalization dynamic similarity',
  'temperature-equation':'热相似 温度场 temperature thermal similarity',
  'flow-limits':'欧拉方程 斯托克斯方程 creeping flow',
  'boundary-layer':"边界层方程 Prandtl boundary layer UeUe' UeUe′ Ue dUe/dx 外缘速度",
  'wall-shear':'壁面剪切应力 tauw wall shear separation',
  'integral-thickness':'displacement thickness momentum thickness energy thickness shape factor delta* theta',
  'velocity-gradient':'速度梯度矩阵 velocity gradient jacobian ∂u/∂y ∂v/∂x',
  'normal-strain':'正应变 拉伸 压缩 normal strain',
  'shear-strain':'剪应变率 剪切率 切应变率 剪切形变 直角 夹角 shear strain rate ∂u/∂y ∂v/∂x du/dy dv/dx',
  'spin-tensor':'自旋 角速度 旋度 旋转率 涡量 vorticity spin tensor omega ∂v/∂x ∂u/∂y',
  'gradient-split':'对称矩阵 反对称矩阵 形变 分解 速度梯度 strain rate tensor',
  'dilatation':'膨胀率 体积变化率 速度散度 divergence',
  'stress-symmetry':'剪应力 应力矩阵 应力对称 stress tensor tau',
  'stress-divergence':'应力散度 黏性力 粘性力 div tau ∇·τ',
  'continuity':'连续性方程 连续方程 质量守恒 mass conservation continuity',
  'momentum':'动量守恒 momentum',
  'navier-stokes':'NS N-S 纳维斯托克斯 纳维叶斯托克斯 纳维',
  'parallel-flow':'库埃特 泊肃叶 couette poiseuille',
  'thin-airfoil':'薄翼理论 thin airfoil',
  'glauert':'升力系数 零升力迎角 格劳尔特 Cl',
  'vector-tools':'nabla 哈密顿算子',
  'vector-gradient':'grad Jacobian 雅可比','material':'物质导数 随体导数 对流加速度',
  'gradient':'grad ∇f','divergence':'div ∇·','curl':'curl ∇×','laplacian':'∇² laplace',
  'pressure':'压力系数 Cp','tangency':'切向条件 tangency'
};
const symbols={gradient:'∇f',divergence:'∇·',curl:'∇×',laplacian:'∇²',
  pressure:'Cₚ',tangency:'v′',sources:'q(ξ)',vortices:'γ',perturbations:'V′'};
const clean=s=>String(s??'').normalize('NFKD').toLowerCase()
  .replace(/[′’]/g,"'").replace(/[\p{M}\s_{}()\[\],，:：\-–—−]/gu,'');
const keys=query=>query.trim().split(/\s+/).map(clean).filter(Boolean);
const gather=(items=[])=>items.flatMap(item=>(item.equations||[]).map(eq=>({
  ...eq,section:item.title,context:item.note||item.text
})));
const eqKey=e=>clean([e.section,e.label,e.text,e.context,e.math.match(/data-tex="([^"]*)"/)?.[1]].join(' '));
function record(source,part=source){
  const id=part.id;
  const name=part.name||part.title;
  const number=!!part.formulaText;
  const symbol=symbols[id]||part.symbol||source.symbol;
  const group=number?'numbers':source.group;
  const label=groups.find(g=>g.id===group).label;
  const summary=part.summary||part.description||part.question||'';
  const meaning=part.takeaway||[].concat(part.meaning||[])[0]||'';
  const terms=part.variables||part.terms||source.terms||[];
  const primary=number?[{label:name,text:part.formulaText,math:part.formula}]:part.equations || (part.formula && part.work ? [part.formula,part.work] : []);
  const equations=[...primary,...gather(part.blocks||part.rules||part.steps)].map(e=>({...e,key:eqKey(e)}));
  const subtitle=part.english||part.italian||(part!==source?source.name:label);
  const title=clean([name,subtitle,id,aliases[id],symbol,part.symbol].join(' '));
  const body=clean([source.name,source.italian,aliases[source.id],label,summary,meaning,part.question,part.method,part.problem,terms.flat(),part.conditions].join(' '));
  const url='./'+(number?'numbers':'formulas')+'.html#'+(source.chapters?id:source.id)+
    (source.operatorGroups && part!==source ? '/'+id : '');
  return {id,name,symbol,group,label,summary,meaning,terms,equations,subtitle,title,body,url,
    note:part.caution||part.conditions?.[0]||source.conditions?.[0]||''};
}
export const entries=[
  ...formulas.flatMap(f=>f.chapters?f.chapters.map(c=>record(f,c)):
    f.cards?f.cards.map(c=>record(f,c)):
    [record(f),...(f.operatorGroups||[]).map(g=>record(f,g))]),
  ...numbers.map(n=>record(n))
];
export function lookup(query,items=entries){
  const parts=keys(query);
  if(!parts.length)return items;
  // A short code like Re should not match the middle of unrelated Italian words.
  if(parts.length===1 && /^[a-z]{2}$/.test(parts[0])){
    const direct=items.filter(r=>clean(r.symbol)===parts[0]||
      (parts[0]==='ns'&&r.id==='navier-stokes'));
    if(direct.length)return direct;
  }
  const score=(r,k)=>clean(r.symbol)===k||clean(r.name)===k?30:
    clean(r.name).startsWith(k)?16:clean(r.name).includes(k)?12:r.title.includes(k)?7:
    r.equations.some(e=>e.key.includes(k))?3:r.body.includes(k)?1:0;
  return items.map(r=>({r,scores:parts.map(k=>score(r,k))}))
    .filter(x=>x.scores.every(Boolean))
    .map(x=>({r:x.r,rank:x.scores.reduce((a,b)=>a+b,0)}))
    .sort((a,b)=>b.rank-a.rank).map(x=>x.r);
}
export function orderedEquations(entry,query){
  const parts=keys(query);
  const rank=e=>parts.filter(k=>e.key.includes(k)).length;
  return [...entry.equations].sort((a,b)=>rank(b)-rank(a));
}
