// Socket notation: > output, < input, plain rows are settings. Endpoints
// reference a node key and row number, so repeated Vector Math nodes stay distinct.
import {byId} from './blender-search.mjs?v=roles1';
const types = {
  coord:'ShaderNodeTexCoord', image:'ShaderNodeTexImage', emit:'ShaderNodeEmission',
  surface:'ShaderNodeOutputMaterial', noise:'ShaderNodeTexNoise', vec:'ShaderNodeVectorMath',
  gamma:'ShaderNodeGamma', layers:'CompositorNodeRLayers', move:'CompositorNodeTranslate',
  mix:'ShaderNodeMix', viewer:'CompositorNodeViewer', final:'CompositorNodeComposite',
  blur:'CompositorNodeBlur', range:'ShaderNodeMapRange', ramp:'ShaderNodeValToRGB',
  clear:'ShaderNodeBsdfTransparent', blend:'ShaderNodeMixShader'
};
const diagrams = {
  base:{
    title:'底图 · 从坐标到表面',
    nodes:{
      pos:['coord',0,40,'>Window'],
      pic:['image',1,12,'>Color','蔷薇 · sRGB','<Vector'],
      light:['emit',2,34,'>Emission','<Color','Strength  1'],
      out:['surface',3,28,'<Surface']
    },
    wires:[
      ['pos0','pic2','Window 告诉图像纹理，当前像素应该读底图的哪个位置。'],
      ['pic0','light1','给自发光的是图像颜色。不要把 Alpha 当作颜色。'],
      ['light0','out0','最后这根绿色线传递着色器。按 F12，检查底图是否铺满取景框。']
    ]
  },
  frost:{
    title:'磨砂 · 坐标分成两路再相加',
    nodes:{
      pos:['coord',0,10,'>Window'],
      noise:['noise',1,138,'>Color','3D · fBM','Scale  17','<Vector'],
      sub:['vec',2,144,'>Vector','Subtract','<Vector ①','②  .5, .5, .5'],
      amp:['vec',3,144,'>Vector','Multiply','<Vector ①','②  .016, .029, 0'],
      sum:['vec',4,8,'>Vector','Add','<Vector ①','<Vector ②'],
      pic:['image',5,0,'>Color','Extend','<Vector']
    },
    wires:[
      ['pos0','noise3','把原坐标送进噪波纹理，让不同位置得到不同的噪声。'],
      ['noise0','sub2','Color 接第一个输入。第二个输入手填 0.5、0.5、0.5，得到有正有负的偏移。'],
      ['sub0','amp2','用 Multiply 的第二个向量分别控制两个方向的幅度，第三项填 0。'],
      ['pos0','sum2','从 Window 再拉一根直达 Add 的线。少了它，整张图会挤到角落。'],
      ['amp0','sum3','偏移接下方输入。原坐标和偏移在这里相加。'],
      ['sum0','pic2','替换原来的 Window 直连。图像颜色仍按第一张图接到自发光。']
    ]
  },
  color:{
    title:'透光 · 分别计算底色与明暗',
    nodes:{
      pic:['image',0,2,'>Color','已接扰动坐标'],
      gamma:['gamma',1,4,'>Color','<Color','Gamma  1.18'],
      tint:['vec',2,6,'>Vector','Multiply','<Vector ①','②  12, 40, 124'],
      sub:['vec',0,192,'>Vector','Subtract','沿用上图'],
      gain:['vec',1,186,'>Vector','Multiply','<Vector ①','②  1.9, 1.65, .42'],
      bias:['vec',2,186,'>Vector','Add','<Vector ①','②  1, 1, 1'],
      product:['vec',3,87,'>Vector','Multiply','<Vector ①','<Vector ②'],
      limit:['vec',4,88,'>Vector','Minimum','<Vector ①','②  .68, 1.03, 1.08'],
      light:['emit',5,92,'>Emission','<Color','Strength  1']
    },
    wires:[
      ['pic0','gamma1','从磨砂接线的 Image Texture 取色，先调中间调。'],
      ['gamma0','tint2','上路调底色。建议先用 (1, 1, 1)，再试图里的案例增益。'],
      ['sub0','gain2','下路从减去 0.5 后的噪声分线。这里画的是上一张图里的同一个 Subtract。'],
      ['gain0','bias2','把明暗变化移到 1 附近，噪声为零时画面保持原亮度。'],
      ['tint0','product2','上方的 Multiply 负责底色，接到汇合点的第一个输入。'],
      ['bias0','product3','下方的 Add 负责局部明暗，接到汇合点的第二个输入。'],
      ['product0','limit2','逐通道限制峰值。过曝时优先减小上路增益。'],
      ['limit0','light1','把调好的 RGB 接回自发光，材质输出沿用第一张图。']
    ]
  },
  text:{
    title:'合成 · 用字形选择两张背景',
    nodes:{
      type:['layers',0,4,'>Alpha','Letters'],
      bg:['layers',0,148,'>Image','BG'],
      shift:['move',1,209,'>Image','<Image','X  8 px    Y  0'],
      mix:['mix',2,35,'>Result','Color · Mix','<Factor','<A','<B'],
      view:['viewer',3,2,'<Image'],
      out:['final',3,141,'<Image']
    },
    wires:[
      ['bg0','mix3','原图进 A。背景从这里分成两路。'],
      ['bg0','shift1','再从 BG 的同一个 Image 输出拉线给 Translate。'],
      ['shift0','mix4','平移后的副本进 B，先不要移动文字本身。'],
      ['type0','mix2','用 Letters 的 Alpha 控制 Factor。黑选 A，白选 B，灰色把两张图混合。'],
      ['mix0','view0','用预览器检查字形边界，确认背景没有整体移动。'],
      ['mix0','out0','同一结果也接到合成输出，确保最终渲染包含这一步。']
    ]
  },
  edge:{
    title:'圆角 · 替换上图的遮罩线',
    nodes:{
      type:['layers',0,14,'>Alpha','Letters'],
      blur:['blur',1,32,'>Image','Gaussian','<Image'],
      map:['range',2,6,'>Result','Linear · Clamp','<Value','From  .423 → .5','To  0 → 1'],
      mix:['mix',3,30,'>Result','Color · Mix','<Factor','A、B 保持不变']
    },
    wires:[
      ['type0','blur2','只模糊遮罩，让尖角先变圆。'],
      ['blur0','map2','把模糊后的灰度送到 Value，用较窄的范围拉开黑白。'],
      ['map0','mix2','用新的遮罩替换直连的 Alpha。细笔画断开时先减小模糊半径。']
    ]
  },
  wall:{
    title:'隐形墙 · 用噪声控制透光和发光的比例',
    nodes:{
      noise:['noise',0,2,'>Fac','3D · fBM','Scale  9','Detail  2'],
      ramp:['ramp',1,0,'>Color','Linear','左 .47   右 .72','<Fac'],
      clear:['clear',1,166,'>BSDF','Color  白色'],
      emit:['emit',1,272,'>Emission','Color  青蓝','Strength  3'],
      mix:['blend',2,103,'>Shader','<Fac','<Shader ↑','<Shader ↓'],
      out:['surface',3,85,'<Surface']
    },
    wires:[
      ['clear0','mix2','白色透明着色器接上方 Shader。Fac 为 0 时，光线穿过板，看见蔷薇。'],
      ['emit0','mix3','青蓝自发光接下方 Shader。Fac 为 1 时，玻璃后的这块区域只显示发光板。'],
      ['mix0','out0','混合结果接发光板自己的 Surface。先手动试 Fac = 0 和 1，再接下面两根线。'],
      ['noise0','ramp3','用 Fac 输出一张灰度图。Scale 控制字内亮斑的大小。'],
      ['ramp0','mix1','渐变的 Color 接混合系数。暗处更透明，亮处更发光。提高左色标的亮度可以保住暗笔画。']
    ]
  }
};

const boxWidth=158, pitch=210, inset=18;
function el(tag, cls, label) {
  const node=document.createElement(tag);
  node.className=cls;
  if (label!=null) node.textContent=label;
  return node;
}
function control(label, fn) {
  const b=el('button','',label);
  b.type='button';
  b.onclick=fn;
  return b;
}
function diagram(root) {
  const {title,nodes,wires}=diagrams[root.dataset.graph];
  const pan=el('div','patch-pan'), sheet=el('div','patch-sheet');
  pan.tabIndex=0;
  pan.setAttribute('role','region');
  pan.setAttribute('aria-label',title+'，可横向滚动');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');
  sheet.append(svg);
  pan.append(sheet);
  const boxes={},ports={};
  let w=0,h=0;
  for (const [key,[type,col,y,...rows]] of Object.entries(nodes)) {
    const x=inset+col*pitch, top=y+inset;
    const entry=byId.get(types[type]);
    const box=el('div','patch-node patch-'+type);
    const heading=el('a','node-ref',entry.en);
    heading.href='./blender-dictionary.html#'+entry.id;
    if (type==='vec') heading.dataset.operation=rows[1];
    heading.target='_blank';
    heading.rel='noopener';
    heading.title='查词典 · '+entry.zh;
    box.append(heading);
    boxes[key]=box;
    box.style.left=x+'px';
    box.style.top=top+'px';
    w=Math.max(w,x+boxWidth+inset);
    h=Math.max(h,top+36+rows.length*25+inset);
    rows.forEach((row,i)=>{
      const output=row.startsWith('>');
      if (!output && !row.startsWith('<')) {
        box.append(el('div','patch-setting',row));
        return;
      }
      const label=row.slice(1);
      const color=/Shader|BSDF|Emission|Surface/.test(label)?'#95dc80':
        /Vector|Window/.test(label)?'#b9a2ff':
        /Color|Image|^(A|B)$/.test(label)||type==='mix'&&output?'#f5cb6b':'#d0d5df';
      const socket=el('div',output?'patch-out':'patch-in',label);
      socket.style.setProperty('--pin',color);
      box.append(socket);
      const name=type==='vec'||type==='layers'?rows[1]:entry.en;
      ports[key+i]={x:x+(output?boxWidth:0),y:top+42.5+i*25,color,key,text:name+' · '+label};
    });
    sheet.append(box);
  }
  sheet.style.width=w+'px';
  sheet.style.height=h+'px';
  const select=el('select','patch-select');
  select.setAttribute('aria-label',title+'，选择要高亮的连线');
  select.add(new Option('全部连线 · '+wires.length+' 条','-1'));
  const links=wires.map(([from,to,note],i)=>{
    const a=ports[from],b=ports[to];
    const d=(b.x-a.x)*.46;
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d','M'+a.x+' '+a.y+' C'+(a.x+d)+' '+a.y+' '+(b.x-d)+' '+b.y+' '+b.x+' '+b.y);
    path.setAttribute('stroke',a.color);
    svg.append(path);
    const label=a.text+' → '+b.text;
    select.add(new Option((i+1)+'　'+label,String(i)));
    return {a,b,path,note,label};
  });
  const caption=el('div','patch-note');
  caption.setAttribute('aria-live','polite');
  const toolbar=el('div','patch-controls');
  let active=-1, fit=false;
  function sizeSheet() {
    if (!pan.clientWidth) return;
    const scale=Math.min(1,pan.clientWidth/w);
    sheet.style.zoom=String(fit?scale:scale>=.86?scale:1);
    const link=links[active];
    if (link) {
      const zoom=sheet.getBoundingClientRect().width/w;
      const middle=(link.a.x+link.b.x)*.5*zoom;
      // For a long bypass, land on the receiving socket instead of empty wire.
      pan.scrollLeft=(link.b.x-link.a.x)*zoom>pan.clientWidth-48 ?
        link.b.x*zoom-pan.clientWidth*.42 : middle-pan.clientWidth/2;
    } else pan.scrollLeft=0;
  }
  function show(index){
    active=index;
    select.value=String(index);
    const link=links[index];
    for (const [key,box] of Object.entries(boxes))
      box.classList.toggle('dim',!!link && key!==link.a.key && key!==link.b.key);
    for (const item of links) {
      item.path.style.opacity=!link||link===item?'1':'.13';
      item.path.style.strokeWidth=link===item?'4.5':'2.6';
    }
    caption.replaceChildren();
    if (link) caption.append(el('strong','',(index+1)+' / '+links.length+'　'+link.label));
    caption.append(el('span','',link?link.note:'用箭头逐条接线，或从列表选一根线。点节点标题查词典，左右滑动可看全图。'));
    sizeSheet();
  }
  select.onchange=()=>show(Number(select.value));
  const prev=control('←',()=>show(active<=0?links.length-1:active-1));
  const next=control('→',()=>show((active+1)%links.length));
  prev.setAttribute('aria-label','上一根连线');
  next.setAttribute('aria-label','下一根连线');
  toolbar.append(prev,select,next,control('全部',()=>show(-1)));
  const heading=el('div','patch-title',title);
  const zoomButton=control('看全图',()=>{
    fit=!fit;
    zoomButton.textContent=fit?'原尺寸':'看全图';
    sizeSheet();
  });
  heading.append(zoomButton);
  root.append(heading,pan,toolbar,caption);
  new ResizeObserver(sizeSheet).observe(pan);
  show(-1);
}

document.querySelectorAll('[data-graph]').forEach(diagram);
const samples=document.querySelectorAll('[data-card-stage]');
const render=document.getElementById('card-render');
for (const btn of samples) btn.addEventListener('click',()=>{
  const text=btn.dataset.caption;
  render.src='./assets/optics/wall-'+btn.dataset.cardStage+'.jpg';
  render.alt='Haoyistudio 玻璃字 · '+btn.textContent;
  document.getElementById('card-caption').textContent=text;
  for(const other of samples) other.setAttribute('aria-pressed',String(other===btn));
});
