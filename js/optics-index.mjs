import {explain} from './blender-explanations.mjs?v=1';
import {byId, lookup, scopes, norm} from './blender-search.mjs?v=roles1';

const $ = id => document.getElementById(id);
const panel = $('node-index'), opener = $('index-open'), query = $('index-query');
const result = $('index-result'), chapterBox = $('index-chapter'), scroll = $('index-scroll');
const layout = panel.parentElement, narrow = matchMedia('(max-width: 979px)');
const refs = [...layout.querySelectorAll('.node-ref')];
const toc = layout.querySelector('.toc');
const lessonIds = new Set(refs.map(a=>a.hash.slice(1)));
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
  if (!items.length) items.push(...[...lessonIds].map(id => byId.get(id)).filter(Boolean));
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
    const preferred = byId.get(local[norm(q)]) || matches.find(e => lessonIds.has(e.id) && [e.en,e.zh].some(name => norm(name) === norm(q)));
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
function show(entry, focus = false, term = query.value) {
  selected = entry.id;
  const back = action(query.value.trim() ? '← 搜索结果' : '← 本节索引', () => {
    browse();
    query.focus({preventScroll:true});
  }, 'index-back');
  result.replaceChildren(back, element('h3',entry.zh),element('div',entry.en,'index-en'),
    element('small',[...entry.scope].map(k => scopes[k]).join(' · ')), element('p',entry.summary));
  explain(result,entry,term);
  const a = element('a','查看完整词条 ↗');
  const mode = result.querySelector('.dict-mode select');
  const syncLink = () => {
    const suffix=mode?.value ? '?q='+encodeURIComponent(mode.value) : '';
    a.href='./blender-dictionary.html'+suffix+'#'+entry.id;
  };
  mode?.addEventListener('change',syncLink);
  syncLink();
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
  show(entry, event.detail === 0, a.dataset.operation || a.textContent);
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
