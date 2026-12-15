import {byId, lookup, scopes, norm} from './blender-search.mjs';

// The lesson only adds examples. Names, sockets and search ranking come from the full dictionary.
const examples = {
  ShaderNodeBsdfGlass:'用于实体文字。把 BSDF 接 Surface，透射光线才能看到文字后方的发光板。',
  ShaderNodeBsdfTransparent:'用在发光板上。颜色保持白色，接上方 Shader，让暗区透出蔷薇。',
  ShaderNodeMixShader:'隐形墙里，上方接透明，下方接发光。Fac 从 0 到 1，发光比例逐渐增大。',
  ShaderNodeValToRGB:'左色标控制最暗处的底光，移动两枚色标可改变发光区域和边界。',
  CompositorNodeGlare:'用 Fog Glow 把高光向字外扩散。它处理渲染好的图像，不能代替玻璃背后的发光板。',
  ShaderNodeTexCoord:'取 Window 输出。一根线给噪声，另一根保留原始坐标。相机视图左下角是 (0, 0)。',
  ShaderNodeTexImage:'Vector 决定读图的位置，Color 才是读出的颜色。先直连 Window，再换成 Add 的结果。',
  ShaderNodeEmission:'底图用 Strength 1 直连 Surface。隐形墙用青蓝色、强度 3，接 Mix Shader 下方输入。',
  ShaderNodeOutputMaterial:'用 Surface 接住 Emission。颜色先交给着色器，这里才是材质的终点。',
  ShaderNodeBsdfPrincipled:'本例用自发光显示底图，可以断开这个默认着色器，留下材质输出。',
  ShaderNodeTexNoise:'磨砂用 Color 控制横纵偏移，隐形墙用 Fac 控制发光比例。Scale 越大，纹理越密。',
  ShaderNodeVectorMath:'选 Subtract 减去 0.5，再用 Multiply 控制两轴幅度，最后 Add 加回 Window。调色时用 Minimum 限制各通道上限。',
  ShaderNodeGamma:'接在底图和颜色增益之间。指数 1 不改变颜色，大于 1 时，0 到 1 之间的中间调变暗。',
  CompositorNodeRLayers:'准备两个节点。BG 取 Image 供玻璃取色，Letters 取 Alpha 决定字形范围。',
  CompositorNodeViewer:'把文字层的 Alpha 接到 Image，开启 Backdrop。先确认字白、底黑，再处理颜色。',
  ShaderNodeMix:'选择颜色类型。A 放底图，B 放平移后的底图，Factor 接文字 Alpha。白字区域会显示 B。',
  CompositorNodeTranslate:'只移动送往 B 的背景副本。暂设 X 为 8 像素，Y 为 0，别把文字遮罩也移走。',
  CompositorNodeComposite:'接收最终混合图。只接 Viewer 能预览，但还需要把结果接到这里才能输出。',
  CompositorNodeBlur:'先模糊文字遮罩再重映射，可以磨圆尖角。细笔画断开时，先减小半径。',
  ShaderNodeMapRange:'把模糊遮罩的 0.423 到 0.500 拉伸到 0 到 1，打开 Clamp，重新收紧文字边缘。',
  ShaderNodeMath:'用 Maximum 给分母设一个很小的正下限，再用 Divide 做覆盖率校正。',
  CompositorNodeScale:'围绕中心微调红、蓝两层的大小，绿色保持原尺寸。离中心越远，通道错位越明显。',
  CompositorNodeSeparateColor:'三个缩放分支都设成 RGB 模式，从各支分别取出红、绿、蓝。',
  CompositorNodeCombineColor:'把三个分支取出的通道按红、绿、蓝接回去，检查 Alpha 是否仍在限定字形。',
  CompositorNodeDefocus:'原案例在背景分支做散焦。先让文字保持清晰，再逐渐柔化花瓣。'
};
const $ = id => document.getElementById(id);
const panel = $('node-index'), opener = $('index-open'), query = $('index-query');
const result = $('index-result'), chapterBox = $('index-chapter'), scroll = $('index-scroll');
const layout = panel.parentElement, narrow = matchMedia('(max-width: 979px)');
const refs = [...layout.querySelectorAll('.node-ref')];
const toc = layout.querySelector('.toc');
let origin, selected, matches = [], chapter;
query.placeholder = '搜索 ' + byId.size + ' 个词条 · 中 / EN';

function element(tag, text, cls) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function action(text, fn, cls) {
  const btn = element('button', text, cls);
  btn.type = 'button';
  btn.onclick = fn;
  return btn;
}
function row(entry) {
  const btn = action(entry.zh, () => show(entry, true), 'index-row');
  btn.append(element('small', entry.en));
  btn.title = [...entry.scope].map(k => scopes[k]).join(' · ');
  btn.dataset.key = entry.id;
  return btn;
}
function mark() {
  for (const a of refs) a.classList.toggle('is-reading', !panel.hidden && a.hash === '#' + selected);
  for (const btn of chapterBox.querySelectorAll('button'))
    btn.setAttribute('aria-pressed', String(btn.dataset.key === selected));
}
function updateChapter() {
  const link = toc.querySelector('a[aria-current]') || toc.querySelector('a');
  if (link === chapter) return;
  chapter = link;
  const section = $(link.hash.slice(1));
  const keys = new Set([...section.querySelectorAll('.node-ref')].map(a => a.hash.slice(1)));
  const items = [...keys].map(id => byId.get(id)).filter(Boolean);
  chapterBox.replaceChildren(element('h3', items.length ? link.textContent : '本课常用节点'));
  if (!items.length) items.push(...Object.keys(examples).map(id => byId.get(id)).filter(Boolean));
  chapterBox.append(...items.map(row));
  mark();
}
function browse() {
  selected = '';
  const q = query.value.trim();
  result.replaceChildren();
  chapterBox.hidden = !!q;
  matches = [];
  if (!q) {
    result.append(element('p','点图中的节点标题、正文中的虚线词，或从本节选一个节点。滚动正文时，列表会跟随章节更新。','index-tip'));
  } else {
    matches = lookup(q);
    const local = {隐形墙:'ShaderNodeMixShader',玻璃字:'ShaderNodeBsdfGlass',发光板:'ShaderNodeEmission',光晕:'CompositorNodeGlare',window:'ShaderNodeTexCoord', alpha:'CompositorNodeRLayers', 噪声:'ShaderNodeTexNoise',
      磨砂:'ShaderNodeTexNoise', 波纹:'ShaderNodeTexNoise', 色散:'CompositorNodeScale',
      色散层:'CompositorNodeScale', 遮罩:'CompositorNodeRLayers', 透光:'ShaderNodeMix',
      subtract:'ShaderNodeVectorMath', multiply:'ShaderNodeVectorMath', minimum:'ShaderNodeVectorMath', add:'ShaderNodeVectorMath'};
    const preferred = byId.get(local[norm(q)]) || matches.find(e => examples[e.id] && [e.en,e.zh].some(name => norm(name) === norm(q)));
    if (preferred) matches = [preferred, ...matches.filter(e => e !== preferred)];
    result.append(element('p',matches.length ? matches.length + ' 条结果' : '未找到词条。试试「噪声」或 Blur。','index-tip'));
    for (const entry of matches) {
      const btn = row(entry);
      btn.append(element('small',btn.title,'index-scope'));
      result.append(btn);
    }
  }
  scroll.scrollTop = 0;
  mark();
}
function show(entry, focus = false) {
  selected = entry.id;
  const back = action(query.value.trim() ? '← 搜索结果' : '← 本节索引', () => {
    browse();
    query.focus({preventScroll:true});
  }, 'index-back');
  result.replaceChildren(back, element('h3',entry.zh),element('div',entry.en,'index-en'),
    element('small',[...entry.scope].map(k => scopes[k]).join(' · ')), element('p',entry.summary));
  if (examples[entry.id]) result.append(element('p',examples[entry.id],'index-example'));
  const ports = entry.sockets || [entry.controls];
  ports.forEach((items,i) => {
    if (!items?.length) return;
    result.append(element('strong',entry.sockets ? (i ? '输出' : '输入') : '常用设置'),
      element('div',items.join(' · '),'index-ports'));
  });
  const a = element('a','查看完整词条 ↗');
  a.href = './blender-dictionary.html#' + entry.id;
  a.target = '_blank';
  a.rel = 'noopener';
  result.append(a);
  chapterBox.hidden = false;
  scroll.scrollTop = 0;
  mark();
  if (focus) back.focus({preventScroll:true});
}
function toggle(open) {
  // Keep the passage in view when a desktop column is added or removed.
  const anchor = !narrow.matches && [...layout.querySelectorAll('.chapter h2, .chapter h3, .chapter p, .chapter li, .lab canvas, .controls label')]
    .find(el => el.getBoundingClientRect().bottom > 40 && el.getBoundingClientRect().top < innerHeight);
  const oldTop = anchor && anchor.getBoundingClientRect().top;
  panel.hidden = !open;
  opener.hidden = open;
  opener.setAttribute('aria-expanded',String(open));
  layout.classList.toggle('index-shown',open);
  document.body.classList.toggle('sheet-open',open && narrow.matches);
  mark();
  if (anchor) window.scrollBy({top:anchor.getBoundingClientRect().top-oldTop,behavior:"instant"});
}
function keepVisible(anchor) {
  if (narrow.matches && innerHeight > 520) {
    const bottom = anchor.getBoundingClientRect().bottom;
    const limit = panel.getBoundingClientRect().top - 16;
    if (bottom > limit) window.scrollBy({top:bottom-limit,behavior:'instant'});
  }
}
function close() {
  toggle(false);
  (origin?.isConnected ? origin : opener).focus({preventScroll:true});
}
layout.addEventListener('click', event => {
  const a = event.target.closest('.node-ref');
  if (!a || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button) return;
  const entry = byId.get(a.hash.slice(1));
  if (!entry) return;
  event.preventDefault();
  origin = a;
  const y = a.getBoundingClientRect().top;
  toggle(true);
  query.value = '';
  matches = [];
  show(entry, event.detail === 0);
  window.scrollBy({top:a.getBoundingClientRect().top-y,behavior:'instant'});
  keepVisible(a);
});
opener.onclick = () => {
  origin = opener;
  toggle(true);
  if (!narrow.matches) query.focus({preventScroll:true});
};
$('index-close').onclick = close;
query.addEventListener('input',browse);
query.addEventListener('keydown',event => {
  if (!event.isComposing && event.key === 'Enter' && matches.length) show(matches[0],true);
});
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && !panel.hidden && !event.isComposing && !document.querySelector('dialog[open]')) {
    if (event.target === query && query.value) {
      event.preventDefault();
      query.value = '';
      browse();
    } else close();
  }
});
new MutationObserver(updateChapter).observe(toc,{attributes:true,subtree:true,attributeFilter:['aria-current']});
narrow.addEventListener('change',()=>toggle(!narrow.matches));
updateChapter();
browse();
toggle(!narrow.matches);
