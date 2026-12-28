import {renderToolbox, mountComparison, mountTopic} from './formulas-toolbox.mjs?v=layout2';
import {mountFluidLab, mountStressLab} from './formulas-fluid-lab.mjs?v=fixed1';
import { formulas, formulaGroups } from './formulas-data.mjs';
import { mathSymbol } from './math-notation.mjs';
import { renderSequence } from './formulas-sequence.mjs';

const catalog = document.getElementById('formula-catalog');
const detail = document.getElementById('formula-detail');
const grid = document.getElementById('formula-grid');
const breadcrumbs = document.querySelector('.formula-breadcrumbs');
const groupFilters = document.getElementById('formula-group-filters');
const formulaCount = document.getElementById('formula-count');
let activeGroup = 'all';
let catalogOrigin = null;
let catalogScroll = 0;
history.scrollRestoration = 'manual';

const escape = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paragraphs = (items) => items.map((text) => `<p>${escape(text)}</p>`).join('');
const equations = (items = []) => items.map((entry) => `<figure class="formula-equation" role="group" tabindex="0" aria-label="${escape(entry.label)}：${escape(entry.text)}">${entry.math}<figcaption>${escape(entry.label)}</figcaption></figure>`).join('');

const groupFor = (item) => formulaGroups.find((group) => group.id === item.group);
function renderCatalog() {
  window.MathJax?.typesetClear?.([grid]);
  const visibleGroups = formulaGroups.filter((group) => activeGroup === 'all' || group.id === activeGroup);
  grid.innerHTML = visibleGroups.map((group) => {
    const members = formulas.filter((item) => item.group === group.id);
    return `<section class="formula-collection" data-formula-group="${group.id}" aria-labelledby="formula-collection-${group.id}">
      <h2 class="formula-group-title" id="formula-collection-${group.id}">${escape(group.label)} <span class="formula-group-count">${members.length} 张卡片</span></h2>
      <p class="formula-group-description">${escape(group.description)}</p>
      <div class="formula-grid">${members.map((item) => `<a class="formula-card" data-formula-group="${group.id}" href="#${item.id}">
        <div class="formula-card-top"><span class="formula-symbol" aria-hidden="true">${mathSymbol(item.symbol)}</span><span class="formula-group-badge">${escape(group.label)}</span></div>
        <h3>${escape(item.name)}</h3><p>${escape(item.summary)}</p><span class="formula-card-foot">${item.operatorGroups ? '运算索引 · 例题 · 乘积法则' : '公式 · 推导 · 物理意义'}</span>
      </a>`).join('')}</div></section>`;
  }).join('');
  const shown = formulas.filter((item) => activeGroup === 'all' || item.group === activeGroup).length;
  formulaCount.textContent = `显示 ${shown} / ${formulas.length} 张卡片 · ${visibleGroups.length} 类`;
}
groupFilters.innerHTML = `<button type="button" data-formula-group="all" aria-pressed="true">全部</button>${formulaGroups.map((group) => `<button type="button" data-formula-group="${group.id}" aria-pressed="false">${escape(group.label)}</button>`).join('')}`;
groupFilters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-formula-group]');
  if (!button) return;
  activeGroup = button.dataset.formulaGroup;
  groupFilters.querySelectorAll('button').forEach((entry) => entry.setAttribute('aria-pressed', String(entry === button)));
  renderCatalog();
});

function renderArticle(item,topic) {
  window.MathJax?.typesetClear?.([detail]);
  if (item.operatorGroups) {
    detail.dataset.formulaGroup=item.group;
    detail.innerHTML=renderToolbox(item,topic,{escape,equations});
    detail.setAttribute('aria-labelledby','formula-title');
    if (topic) mountTopic(detail);
    else mountComparison(detail);
    return;
  }
  if (item.cards) {
    detail.dataset.formulaGroup = item.group;
    detail.innerHTML = renderSequence(item, groupFor(item), {escape, equations, paragraphs});
    detail.setAttribute('aria-labelledby','formula-title');
    return;
  }
  const group = groupFor(item);
  detail.dataset.formulaGroup = item.group;
  const jumps = [{id:'formula-result',label:'公式'},{id:'formula-derivation',label:'推导过程'},{id:'formula-meaning',label:'物理意义'},{id:'formula-conditions',label:'适用条件'}];
  detail.innerHTML = `<a class="formula-back" href="#">返回公式目录</a>
    <header class="formula-detail-head"><span class="formula-group-badge">${escape(group.label)}</span><span class="formula-category">${escape(item.category)}</span>
      <h1 class="formula-title" id="formula-title" tabindex="-1">${escape(item.name)}</h1>
      <p class="formula-subtitle" lang="it">${escape(item.italian)}</p></header>
    <div class="formula-question"><h2>这个公式解决什么问题？</h2><p>${escape(item.question)}</p></div>
    <nav class="formula-jumps" aria-label="本篇内容">${jumps.map((jump) => `<button type="button" data-jump="${jump.id}">${escape(jump.label)}</button>`).join('')}</nav>
    <section class="formula-section" aria-labelledby="formula-result"><h2 id="formula-result" tabindex="-1">先看完整公式</h2><p class="formula-scroll-hint">较长公式和表格可左右滑动查看。</p>${equations(item.equations)}</section>
    <section class="formula-section"><h2>符号与约定</h2><dl class="formula-term-list">${item.terms.map(([term, definition])=>`<dt>${escape(term)}</dt><dd>${escape(definition)}</dd>`).join('')}</dl></section>
    <section class="formula-section" aria-labelledby="formula-derivation"><h2 id="formula-derivation" tabindex="-1">一步步推导</h2><ol class="formula-step-list">${item.steps.map((step)=>`<li><h3>${escape(step.title)}</h3><p>${escape(step.text)}</p>${equations(step.equations)}</li>`).join('')}</ol></section>
    <section class="formula-meaning" aria-labelledby="formula-meaning"><h2 id="formula-meaning" tabindex="-1">物理意义</h2>${paragraphs(item.meaning)}</section>
    <section class="formula-example"><h2>${escape(item.example.title)}</h2><p>${escape(item.example.text)}</p>${equations(item.example.equations)}</section>
    <section class="formula-conditions" aria-labelledby="formula-conditions"><h2 id="formula-conditions" tabindex="-1">适用条件与简化</h2><ul>${item.conditions.map((text)=>`<li>${escape(text)}</li>`).join('')}</ul></section>
    <nav class="formula-related" aria-label="相关公式"><h2>接着理解</h2>${item.related.map((id)=>{
      const target = formulas.find((entry)=>entry.id===id);
      return `<a href="#${target.id}">${escape(target.name)}</a>`;
    }).join('')}</nav>
    <section class="formula-sources"><h2>参考资料</h2><p>${escape(item.sourceNote || '公式、推导与符号采用本页明确的约定，以下公开资料可用于交叉核对。')}</p><ul>${item.sources.map((source)=>`<li><a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.title)}</a></li>`).join('')}</ul></section>`;
  detail.setAttribute('aria-labelledby','formula-title');
}

let disposeLab;
function kinematicsLab(item) {
  detail.dataset.formulaGroup=item.group;
  detail.innerHTML=`
    <header class="fc-head">
      <h1 id="formula-title" class="formula-title" tabindex="-1">${escape(item.name)}</h1>
      <a class="formula-back" href="#">返回公式目录</a>
    </header>
    <section class="fc-lab" data-fluid-lab aria-label="三维流体微元实验"></section>
    <div class="formula-subcards">${item.chapters.map((chapter,i)=>`
      <details class="formula-subcard" ${location.hash==='#'+chapter.id?'open':''}>
        <summary><span class="formula-subcard-order">${String(i+1).padStart(2,'0')}</span><strong>${escape(chapter.name)}</strong></summary>
        <div class="formula-subcard-body">
          <p>${escape(chapter.question)}</p>${equations(chapter.equations)}
          ${chapter.steps.map(s=>'<h3>'+escape(s.title)+'</h3><p>'+escape(s.text)+'</p>'+equations(s.equations)).join('')}
          ${paragraphs(chapter.meaning)}
          <h3>${escape(chapter.example.title)}</h3><p>${escape(chapter.example.text)}</p>
          ${paragraphs(chapter.conditions)}
          ${chapter.id==='stress-divergence'?'<section data-traction></section>':''}
        </div>
      </details>`).join('')}</div>
    <nav class="formula-related"><a href="#navier-stokes">继续：Navier–Stokes 方程</a><a href="#momentum">动量守恒</a></nav>`;
  disposeLab=mountFluidLab(detail.querySelector('[data-fluid-lab]'));
  mountStressLab(detail.querySelector('[data-traction]'));
}
function route(initial = false) {
  disposeLab?.();
  disposeLab=null;
  const hash = location.hash.slice(1);
  const id = hash.startsWith('vector-tools/') ? 'vector-tools' : hash;
  const item = formulas.find((entry)=>entry.id===id || entry.chapters?.some(chapter=>chapter.id===id));
  if (item) {
    const topic=item.operatorGroups?.find(g=>hash===item.id+'/'+g.id);
    if (!catalog.hidden) { catalogOrigin=item.id; catalogScroll=window.scrollY; }
    if(item.chapters) kinematicsLab(item); else renderArticle(item,topic);
    catalog.hidden=true;
    detail.hidden=false;
    breadcrumbs.innerHTML=`<a href="./library.html">Library</a><span aria-hidden="true">/</span><a href="#">公式</a><span aria-hidden="true">/</span>${topic ? `<a href="#${item.id}">${escape(item.name)}</a><span aria-hidden="true">/</span>` : ''}<span aria-current="page">${escape(topic?.title || item.name)}</span>`;
    document.title=`${topic?.title || item.name} — 公式 — Haoyi Studio`;
    document.getElementById('formula-title').focus({preventScroll:true});
    window.scrollTo({top:0,behavior:'instant'});
  } else {
    detail.hidden=true;
    catalog.hidden=false;
    breadcrumbs.innerHTML='<a href="./library.html">Library</a><span aria-hidden="true">/</span><a href="#" aria-current="page">公式</a>';
    document.title='公式 — Haoyi Studio';
    if (!initial && catalogOrigin) {
      (grid.querySelector(`a[href="#${catalogOrigin}"]`) || groupFilters.querySelector('button[aria-pressed="true"]')).focus({preventScroll:true});
      window.scrollTo({top:catalogScroll,behavior:'instant'});
    }
  }
}

function markSequenceChapter(id) {
  detail.querySelectorAll('.formula-sequence-nav button[data-jump]').forEach(button => {
    if(button.dataset.jump === id) button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  });
}
detail.addEventListener('click',(event)=>{
  const expand=event.target.closest('button[data-formula-expand]');
  if(expand) {
    const shouldOpen=expand.dataset.formulaExpand === 'all';
    detail.querySelectorAll('.formula-subcards > details').forEach(card=>{card.open=shouldOpen;});
    return;
  }
  const summary=event.target.closest('.formula-subcard > summary');
  if(summary) {
    const heading=summary.querySelector('[id^="thin-"]');
    if(heading) markSequenceChapter(heading.id);
    return;
  }
  const button=event.target.closest('button[data-jump]');
  if(!button) return;
  const target=document.getElementById(button.dataset.jump);
  if(!target) return;
  const card=target.closest('details');
  if(card) card.open=true;
  markSequenceChapter(button.dataset.jump);
  target.focus({preventScroll:true});
  target.scrollIntoView({behavior:'instant',block:'start'});
});
document.querySelector('.formula-skip').addEventListener('click',(event)=>{
  event.preventDefault();
  const main=document.getElementById('main-content');
  main.focus({preventScroll:true});
  main.scrollIntoView({behavior:'instant'});
});
window.addEventListener('hashchange',()=>route());
renderCatalog();
route(true);
