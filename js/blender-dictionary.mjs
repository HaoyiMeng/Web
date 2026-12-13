import {byId, scopes, lookup, norm} from './blender-search.mjs';

const $ = id => document.getElementById(id);
const query = $('query'), topic = $('topic'), sort = $('sort'), list = $('results'), detail = $('detail');
const compact = matchMedia('(max-width: 800px)');
const pageSize = 16;
const key = 'haoyi.blender.favorites.v1';
const saved = new Set();
try {
  for (const id of JSON.parse(localStorage.getItem(key) || '[]')) if (byId.has(id)) saved.add(id);
} catch {}
let scope = 'A', page = 0, selected = '', results = [], expanded = false;

function el(tag, name, text) {
  const node = document.createElement(tag);
  if (name) node.className = name;
  if (text != null) node.textContent = text;
  return node;
}
function button(label, fn, cls) {
  const node = el('button', cls, label);
  node.addEventListener('click', fn);
  return node;
}
function link(label, href, cls) {
  const node = el('a', cls, label);
  node.href = href;
  return node;
}
const names = e => [...e.scope].map(k => scopes[k]).join(' · ');
const label = e => e.flags?.includes('蜡笔物体') ? '蜡笔修改器' : names(e);
const editor = {G:'Geometry Node Editor',S:'Shader Editor',C:'Compositor（启用 Use Nodes）',T:'Texture Node Editor'};
function locationHint(e) {
  if (e.scope !== 'M') return [...e.scope].map(k => editor[k]).join(' / ') + ' → Shift + A → 搜索';
  if (e.id === 'PARTICLE_SYSTEM') return '粒子属性 → 添加粒子系统，自动生成修改器';
  if (['CLOTH','COLLISION','DYNAMIC_PAINT','FLUID','SOFT_BODY'].includes(e.id)) return '物理属性（Physics）→ 启用对应模拟';
  return (e.flags?.includes('蜡笔物体') ? '选中蜡笔物体 → ' : '选中适用物体 → ') + '扳手 → Add Modifier → 搜索';
}
const portNames = {
  Geometry:'几何体',Selection:'选区',Position:'位置',Offset:'偏移量',Inverted:'反选',Normal:'法线',
  'True Normal':'真实法线',Name:'名称',Attribute:'属性',Exists:'是否存在',Material:'材质',Value:'数值',
  Vector:'向量',Scale:'缩放',Backfacing:'是否为背面',Fac:'系数',Factor:'系数',Shader:'着色器',
  Surface:'表面',Volume:'体积',Displacement:'置换',Thickness:'厚度',Color:'颜色',Strength:'强度',
  'Base Color':'基础色',Metallic:'金属度',Roughness:'粗糙度',IOR:'折射率',Alpha:'不透明度',
  Rotation:'旋转',Image:'图像',Mask:'遮罩',Distance:'距离',Result:'结果',Instances:'实例',
  Points:'点',Mesh:'网格',Curve:'曲线',Tangent:'切线',Index:'索引',Depth:'深度',Size:'尺寸'
};
function group(title, values, cls='') {
  const box = el('div', 'group '+cls);
  box.append(el('h3','',title));
  const tags = el('div','tags');
  for (const value of values) {
    const chip = el('span','',value);
    if (cls && Object.hasOwn(portNames,value)) chip.append(el('small','',portNames[value]));
    tags.append(chip);
  }
  box.append(tags);
  return box;
}
function renderDetail(e) {
  detail.replaceChildren();
  detail.hidden = !e;
  if (!e) return;
  const heading = el('div','entry-head');
  const star = button(saved.has(e.id)?'★ 已收藏':'☆ 收藏', () => {
    if (saved.has(e.id)) saved.delete(e.id); else saved.add(e.id);
    try { localStorage.setItem(key,JSON.stringify([...saved])); }
    catch { $('save-status').textContent = '此浏览器未允许保存，收藏仅在当前页面生效。'; }
    if (scope === 'F') { refresh(); return; }
    star.textContent = saved.has(e.id)?'★ 已收藏':'☆ 收藏';
    star.setAttribute('aria-pressed',String(saved.has(e.id)));
    updateScopes();
  }, 'star');
  star.setAttribute('aria-pressed',String(saved.has(e.id)));
  heading.append(el('div','entry-kind',[names(e),e.topic,...(e.flags||[])].join(' / ')),star);
  detail.append(heading,el('h2','',e.zh),el('div','english',e.en),el('p','definition',e.summary),
    el('div','location',locationHint(e)));
  if (e.controls) detail.append(group('常用设置',e.controls));
  if (e.sockets) {
    const ports = el('div','ports');
    e.sockets.forEach((items,i) => ports.append(group(i?'输出 · Output':'输入 · Input',items.length?items:['无'],items.length?(i?'output':'input'):'')));
    detail.append(ports,el('p','note','这里列出默认接口。切换模式、数据类型或节点组后，接口会随之变化。'));
  }
  if (e.tip) detail.append(el('p','tip',e.tip));
  const lesson = {
    GeometryNodeInputNamedAttribute:'local', GeometryNodeSeparateGeometry:'local',
    LINEART:'inner', SOLIDIFY:'parts'
  }[e.id] || e.lesson;
  if (lesson) detail.append(link('在描边教程中查看相关步骤 ↗','./blender-outline.html#'+lesson,'lesson'));
  if (e.modes) {
    const modes = el('details','modes');
    modes.append(el('summary','', '运算模式 · '+e.modes.length));
    const tags = el('div','tags');
    const words = query.value.split(/\s+/).map(norm).filter(Boolean);
    for (const mode of e.modes) {
      const match = words.some(w => norm(mode).includes(w));
      if (match) modes.open = true;
      tags.append(el(match?'mark':'span','',mode));
    }
    modes.append(tags);
    detail.append(modes);
  }
  const peers = e.related?.map(id=>byId.get(id)) ||
    [...byId.values()].filter(item=>item.scope===e.scope && item.topic===e.topic && item!==e).slice(0,4);
  if (peers.length) {
    const related = el('div','group related');
    related.append(el('h3','',e.related?'相关词条':'同类词条'));
    for (const item of peers) {
      const a = link(item.zh+' · '+item.en,'#'+item.id);
      a.append(el('small','',label(item)+' ↗'));
      related.append(a);
    }
    detail.append(related);
  }
}

const buttons = new Map();
for (const [k,name] of Object.entries(scopes)) {
  const b = button(name,()=>{ scope=k; resetView(); });
  b.append(el('span'));
  buttons.set(k,b);
  $('scopes').append(b);
}
function updateScopes() {
  const hits = lookup(query.value);
  for (const [k,b] of buttons) {
    b.setAttribute('aria-pressed',String(k===scope));
    b.lastChild.textContent = k==='A'?hits.length:hits.filter(e=>k==='F'?saved.has(e.id):e.scope.includes(k)).length;
  }
}
function setUrl() {
  const url = new URL(location.href);
  for (const [k,v] of Object.entries({q:query.value,scope:scope==='A'?'':scope,topic:topic.value,sort:sort.value==='popular'?'':sort.value})) {
    if (v) url.searchParams.set(k,v); else url.searchParams.delete(k);
  }
  url.hash = expanded ? selected : '';
  if (url.href!==location.href) history.replaceState(null,'',url);
}
function refresh(target='', keepTopic=topic.value) {
  updateScopes();
  const all = lookup(query.value,scope,saved,sort.value);
  topic.replaceChildren(new Option('全部功能',''));
  const categories = [...new Set(all.map(e=>e.topic))].sort((a,b)=>a.localeCompare(b,'zh'));
  for (const name of categories) topic.add(new Option(name,name));
  if (categories.includes(keepTopic)) topic.value = keepTopic;
  results = all.filter(e=>!topic.value || e.topic===topic.value);
  if (target && !results.some(e=>e.id===target)) {
    query.value=''; scope='A'; sort.value='popular';
    return refresh(target,'');
  }
  if (target) page=Math.floor(results.findIndex(e=>e.id===target)/pageSize);
  page=Math.max(0,Math.min(page,Math.ceil(results.length/pageSize)-1));
  selected=target||results[page*pageSize]?.id||'';
  expanded=Boolean(target);
  $('matches').textContent=results.length+' 条结果';
  const empty=$('empty');
  empty.hidden=results.length>0;
  empty.querySelector('strong').textContent=scope==='F'&&!saved.size?'还没有收藏':'没有匹配的词条';
  empty.querySelector('p').textContent=scope==='F'&&!saved.size?'打开词条，点「☆ 收藏」即可保存在本机。':'试试更短的词，或切换到「全部」。';
  drawPage();
  setUrl();
}
function resetView() { page=0; refresh('',''); }
function drawPage() {
  list.replaceChildren();
  for (const e of results.slice(page*pageSize,(page+1)*pageSize)) {
    const row = button('',()=>choose(e.id,compact.matches && selected===e.id && expanded),'row');
    row.dataset.id=e.id;
    row.setAttribute('aria-controls','detail');
    const title=el('span','row-title',e.zh);
    title.append(el('span','',e.en));
    row.append(title,el('small','',label(e)),el('span','desc',e.summary));
    list.append(row);
  }
  const pages=Math.ceil(results.length/pageSize);
  if (pages>1) {
    const turn = step => {
      page+=step; refresh();
      list.querySelector('.row').focus({preventScroll:true});
      $('matches').scrollIntoView({block:'start'});
    };
    const nav=el('div','pager');
    const prev=button('上一页',()=>turn(-1)), next=button('下一页',()=>turn(1));
    prev.disabled=!page; next.disabled=page+1===pages;
    nav.append(prev,el('span','',(page+1)+' / '+pages),next);
    list.append(nav);
  }
  positionDetail();
}
function positionDetail() {
  let active;
  for (const row of list.querySelectorAll('.row')) {
    const match=row.dataset.id===selected;
    row.setAttribute('aria-current',String(match && (!compact.matches || expanded)));
    if (compact.matches) row.setAttribute('aria-expanded',String(match&&expanded));
    else row.removeAttribute('aria-expanded');
    if (match) active=row;
  }
  if (compact.matches && active) active.after(detail);
  else document.querySelector('.browser').append(detail);
  renderDetail(compact.matches&&!expanded?null:byId.get(selected));
  detail.scrollTop=0;
  return active;
}
function choose(id,collapse=false) {
  selected=id; expanded=!collapse;
  const row=positionDetail();
  setUrl();
  if (compact.matches && expanded) row.scrollIntoView({block:'start'});
}
function readUrl() {
  const params=new URLSearchParams(location.search);
  query.value=params.get('q')||'';
  scope=buttons.has(params.get('scope'))?params.get('scope'):'A';
  sort.value=params.get('sort')||'popular';
  if (!sort.value) sort.value='popular';
  const id=location.hash.slice(1);
  page=0;
  refresh(byId.has(id)?id:'',params.get('topic')||'');
  if (expanded) list.querySelector('[aria-current=true]').scrollIntoView({block:compact.matches?'start':'nearest'});
}
query.addEventListener('input',resetView);
query.addEventListener('keydown',e=>{
  if (e.isComposing || !selected) return;
  if (e.key==='Enter'||e.key==='ArrowDown') {
    e.preventDefault();
    choose(selected);
    list.querySelector('[aria-current=true]').focus();
  }
});
document.addEventListener('keydown',e=>{
  if (e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target!==query) {
    e.preventDefault(); query.focus(); query.select();
  }
});
$('examples').addEventListener('click',e=>{
  if (!e.target.matches('button')) return;
  scope='A'; query.value=e.target.textContent; sort.value='popular'; resetView();
});
$('clear').onclick=()=>{scope='A'; query.value=''; resetView(); query.focus();};
topic.onchange=sort.onchange=()=>{page=0; refresh();};
window.addEventListener('hashchange',readUrl);
compact.addEventListener('change',positionDetail);
$('total').textContent=byId.size;
readUrl();
