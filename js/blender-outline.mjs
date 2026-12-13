// Only the diagrams depend on JS. Each ordered list is also the wiring data.
const width = document.querySelector('#width');
const reset = document.querySelector('#reset');
function preview() {
  const mm = Number(width.value);
  document.querySelector('#sample-lines').setAttribute('stroke-width', mm * 4.6);
  document.querySelector('#mm').value = mm.toFixed(1) + ' mm';
  document.querySelector('#scale').textContent = 'Scale = ' + (mm / 1000).toFixed(4);
}
width.disabled = reset.disabled = false;
width.addEventListener('input', preview);
reset.addEventListener('click', () => { width.value = '1'; preview(); });
preview();

// Each row is an output (>), an input (<) or a setting. Connections use the
// very same socket names as the reading list, including both Join inputs.
const layouts = [
  {size:[1012,472], nodes:[
    ['Group Input',18,24,'mesh','>Geometry'],
    ['Named Attribute',18,192,'value','>Attribute','Float','InkMask'],
    ['Separate Geometry',222,138,'mesh','>Selection','>Inverted','Point','<Geometry','<Selection'],
    ['Normal',18,363,'value','>Normal'],
    ['Vector Math',222,326,'vector','>Vector','Scale','<Vector','0.001'],
    ['Set Position',428,149,'mesh','>Geometry','<Geometry','<Selection','<Position','<Offset'],
    ['Set Material',634,166,'mesh','>Geometry','<Geometry','<Selection','Ink'],
    ['Join Geometry',634,14,'mesh','>Geometry','<Geometry'],
    ['Group Output',838,24,'mesh','<Geometry']
  ]},
  {size:[688,338], nodes:[
    ['Geometry',20,18,'value','>Backfacing'],
    ['Transparent BSDF',20,117,'shader','>BSDF','Color · White'],
    ['Emission',20,228,'shader','>Emission','#48283C · 1.0'],
    ['Mix Shader',264,88,'shader','>Shader','<Fac','<Shader ↑','<Shader ↓'],
    ['Material Output',504,88,'value','<Surface']
  ]}
];
// The whole mesh bypasses Named Attribute and Separate Geometry.
layouts.push({size:[1012,390],nodes:[
  ['Group Input',18,24,'mesh','>Geometry'],
  ['Normal',18,289,'value','>Normal'],
  ['Vector Math',222,252,'vector','>Vector','Scale','<Vector','0.001'],
  ...layouts[0].nodes.slice(5)
]});
const svgNS = 'http://www.w3.org/2000/svg';
function draw(parent, tag, attrs, label) {
  const elem = document.createElementNS(svgNS, tag);
  for (const [k,v] of Object.entries(attrs)) elem.setAttribute(k, v);
  if (label) elem.textContent = label;
  parent.append(elem);
  return elem;
}
function diagram(root) {
  const type = Number(root.dataset.network);
  const {size:[w,h],nodes} = layouts[type];
  const view = root.querySelector('.node-view');
  const pan = root.querySelector('.pan');
  const svg = draw(pan,'svg',{viewBox:'0 0 '+w+' '+h, width:w, height:h, 'aria-hidden':'true'});
  const lines = draw(svg,'g',{fill:'none'});
  const ports = new Map(), boxes = new Map();
  const boxWidth = 156;
  for (const [name,x,y,kind,...rows] of nodes) {
    const group = draw(svg,'g',{transform:'translate('+x+' '+y+')',class:'block '+kind});
    boxes.set(name,group);
    draw(group,'rect',{width:boxWidth,height:36+rows.length*25,rx:7,fill:'#28313e',stroke:'#475865'});
    draw(group,'path',{d:'M0 27V7Q0 0 7 0H149Q156 0 156 7V27Z',class:'node-title'});
    draw(group,'text',{x:10,y:18,'font-weight':700},name);
    rows.forEach((row,i)=>{
      const cy = 45 + i * 25;
      const output = row.startsWith('>');
      if (!output && !row.startsWith('<')) {
        draw(group,'rect',{x:9,y:cy-10,width:138,height:21,rx:4,fill:'#18202b'});
        draw(group,'text',{x:78,y:cy+5,'text-anchor':'middle'},row);
        return;
      }
      const label = row.slice(1);
      const cx = output ? boxWidth : 0;
      const color = /Shader|BSDF|Emission|Surface/.test(label) ? '#91da78'
        : /Geometry|Inverted/.test(label) || (output && label==='Selection') ? '#65dcc2'
        : /Normal|Vector|Offset|Position/.test(label) ? '#b9a2ff' : '#e1cdd4';
      draw(group,'circle',{cx,cy,r:name==='Join Geometry'&&!output?7:4,fill:color});
      draw(group,'text',{x:output?144:12,y:cy+5,'text-anchor':output?'end':'start'},label);
      ports.set(name+row,[x+cx,y+cy,color]);
    });
  }
  const links = [...root.querySelectorAll('li')].map((li,index)=>{
    const [a,p,b,q] = [...li.querySelectorAll('b,em')].map(el=>el.textContent);
    const [x,y,color] = ports.get(a+'>'+p);
    const [u,v] = ports.get(b+'<'+q);
    const dx = Math.max(25,(u-x)*.47);
    let d = 'M'+x+' '+y+' C'+(x+dx)+' '+y+' '+(u-dx)+' '+v+' '+u+' '+v;
    if (a==='Set Material') d='M790 211 C841 211 839 135 791 135 H632 C599 135 602 89 634 89';
    if (a==='Group Input' && b==='Join Geometry') d='M174 69 C290 69 514 79 634 79';
    const path = draw(lines,'path',{d,stroke:color,'stroke-width':2.6});
    const button = document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label','高亮第 '+(index+1)+' 条连线，'+a+' '+p+' 到 '+b+' '+q);
    button.append(...li.firstElementChild.childNodes);
    li.firstElementChild.replaceWith(button);
    button.addEventListener('click',()=>select(index,true));
    return {path,button,li,a,p,b,q,mid:(x+u)/2};
  });
  let active=-1;
  function select(index, jump=false) {
    active=index;
    const link=links[index];
    for (const [name,g] of boxes) g.style.opacity=!link||link.a===name||link.b===name?'1':'.45';
    links.forEach((item,i)=>{
      item.path.style.opacity=!link||index===i?'1':'.15';
      item.path.setAttribute('stroke-width',index===i?4.5:2.6);
      item.button.setAttribute('aria-pressed',String(index===i));
    });
    view.querySelector('[aria-live]').textContent=link
      ? (index+1)+' / '+links.length+'　'+link.a+' · '+link.p+' → '+link.b+' · '+link.q
      : '全部连线 · '+links.length+' 条';
    view.querySelector('.wire-note').textContent=link ? link.li.querySelector('p').textContent
      : '点左右箭头逐条查看，或点下方任意一组接口定位接线。窄屏可左右拖动图纸。';
    if (jump) view.scrollIntoView({block:'nearest'});
    pan.scrollLeft=link ? link.mid*svg.getBoundingClientRect().width/w-pan.clientWidth/2 : 0;
  }
  view.querySelector('[data-prev]').onclick=()=>select(active<=0?links.length-1:active-1);
  view.querySelector('[data-next]').onclick=()=>select((active+1)%links.length);
  view.querySelector('[data-all]').onclick=()=>select(-1);
  view.hidden=false;
  select(-1);
}
document.querySelectorAll('.wiring').forEach(diagram);

// Without scripts both lists remain readable. Preserve the chosen path while
// moving among tutorial sections.
const choices = [...document.querySelectorAll('.range-switch a')];
function showPath(hash) {
  for (const a of choices) {
    const active = a.hash === hash;
    document.querySelector(a.hash).hidden = !active;
    if (active) a.setAttribute('aria-current','true');
    else a.removeAttribute('aria-current');
  }
}
function followPath() {
  if (!choices.some(a=>a.hash===location.hash)) return;
  showPath(location.hash);
  document.querySelector('.range-switch').scrollIntoView({block:'start',behavior:'instant'});
}
showPath(location.hash==='#local'?'#local':'#whole');
window.addEventListener('hashchange',followPath);
if (choices.some(a=>a.hash===location.hash)) window.addEventListener('load',followPath,{once:true});
