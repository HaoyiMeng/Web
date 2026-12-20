import {attachWindow} from './equation-window.mjs?v=1';
import {entries,groups,lookup,orderedEquations} from './equation-index.mjs?v=1';

const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ids=new Map(entries.map(r=>[r.id,r]));
const prefix='haoyi-equation-book-';
function read(key){
  try{
    const values=JSON.parse(localStorage.getItem(prefix+key)||'[]');
    return Array.isArray(values)?values.filter(id=>ids.has(id)):[];
  }catch{return [];}
}
function save(key,values){
  try{localStorage.setItem(prefix+key,JSON.stringify(values));}
  catch{/* Keep in-memory bookmarks available in private sessions. */}
}
function typeset(container){
  // Formula and study pages already have the shared renderer. Other sections
  // can show MathML natively and need it only for TeX entries.
  if(!window.MathJax && container.querySelector('[data-tex]')){
    import('./math-typeset.mjs?v=20261123a').catch(()=>{});
  }
  document.dispatchEvent(new CustomEvent('haoyi:math-update',{detail:{root:container}}));
}
const icon=(name)=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${{
  reset:'M4 10a8 8 0 1 1 2 7M4 4v6h6',side:'M4 4h16v16H4z M11 4v16 M7 9v6',close:'M6 6l12 12M6 18L18 6',
  search:'M18 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15.5 15.5L21 21',
  back:'M20 12H4m7-7-7 7 7 7',star:'M12 2.5l2.9 6.1 6.7.9-4.9 4.7 1.2 6.7-5.9-3.2-5.9 3.2 1.2-6.7-4.9-4.7 6.7-.9Z'
}[name]}"/></svg>`;

export function createBook(tab){
  const root=document.createElement('aside');
  root.id='hs-equation-book';
  root.setAttribute('aria-label','公式速查');
  root.hidden=true;
  tab.setAttribute('aria-controls',root.id);
  root.innerHTML=`
    <div class="eb-top" tabindex="0" role="group" aria-label="拖动或按方向键移动公式窗" title="拖动移动 · 双击恢复默认布局">
      <strong><i>∑</i> 公式速查</strong>
      <button type="button" data-default-size title="恢复默认大小和位置" aria-label="恢复默认大小和位置">${icon('reset')}</button>
      <button type="button" data-side title="切换到左侧" aria-label="切换到左侧">${icon('side')}</button>
      <button type="button" data-close title="关闭 · Esc" aria-label="关闭公式速查">${icon('close')}</button>
    </div>
    <div class="eb-search">${icon('search')}<input type="search" aria-label="查找公式" placeholder="搜索公式，如 剪切、∇·τ、Re" autocomplete="off" spellcheck="false"></div>
    <div class="eb-filters">
      <button type="button" data-filter="all">全部</button>
      <button type="button" data-filter="stars">收藏</button>
      <button type="button" data-filter="recent">最近</button>
      <select aria-label="公式分类"><option value="">所有分类</option>${groups.map(g=>`<option value="${g.id}">${escape(g.label)}</option>`).join('')}</select>
    </div>
    <div class="eb-list">
      <div role="status" class="eb-count"></div>
      <div class="eb-results"></div>
    </div>
    <div class="eb-detail" hidden>
      <div class="eb-nav"><button type="button" data-back>${icon('back')} 返回结果</button>
      <button type="button" data-save>${icon('star')}<span></span></button></div>
      <article></article>
    </div>`;
  document.body.append(root);
  const q=s=>root.querySelector(s), input=q('input'),filter=q('select');
  const list=q('.eb-list'),results=q('.eb-results'),detail=q('.eb-detail'),article=q('article');
  const tabs=[...root.querySelectorAll('[data-filter]')];
  let stars=read('stars'),recent=read('recent'),mode='all',current=null,origin;
  let listY=0;
  const refreshWindow=attachWindow(root);
  function starLabel(item){
    return (stars.includes(item.id)?'取消收藏':'收藏')+item.name;
  }
  function showList(restore=false){
    const was=current;
    current=null;
    detail.hidden=true;
    q('.eb-search').hidden=false;
    q('.eb-filters').hidden=false;
    list.hidden=false;
    const source=mode==='all'?entries:(mode==='stars'?stars:recent).map(id=>ids.get(id));
    const hits=lookup(input.value,source.filter(item=>!filter.value||item.group===filter.value));
    for(const btn of tabs)btn.setAttribute('aria-pressed',String(mode===btn.dataset.filter));
    q('.eb-count').textContent=hits.length+' 个词条';
    results.innerHTML=hits.map(item=>`
      <div class="eb-row">
        <button type="button" data-open="${item.id}">
          <span class="eb-symbol">${escape(item.symbol)}</span>
          <span><strong>${escape(item.name)}</strong><small>${escape(item.label)} · ${item.equations.length} 条公式</small></span>
        </button>
        <button type="button" data-star="${item.id}" aria-label="${escape(starLabel(item))}" aria-pressed="${stars.includes(item.id)}" title="${escape(starLabel(item))}">${icon('star')}</button>
      </div>`).join('');
    if(!hits.length){
      const empty=!source.length&&mode==='stars'?'点公式旁的星标，即可在这里找到它。':
        !source.length&&mode==='recent'?'打开过的词条会显示在这里。':'没找到匹配的公式。试试更短的名称或符号。';
      results.innerHTML=`<p>${empty}</p><button type="button" data-reset>查看全部公式</button>`;
    }
    list.scrollTop=restore?listY:0;
    if(restore&&was)(q('[data-open="'+was.id+'"]')||input).focus({preventScroll:true});
  }
  function refreshStar(){
    const btn=q('[data-save]'),saved=stars.includes(current.id);
    btn.setAttribute('aria-pressed',String(saved));
    btn.querySelector('span').textContent=saved?'已收藏':'收藏';
  }
  function showEntry(item){
    listY=list.scrollTop;
    current=item;
    recent=[item.id,...recent.filter(id=>id!==item.id)].slice(0,15);
    save('recent',recent);
    list.hidden=true;
    q('.eb-filters').hidden=true;
    q('.eb-search').hidden=true;
    detail.hidden=false;
    refreshStar();
    window.MathJax?.typesetClear?.([article]);
    const ordered=orderedEquations(item,input.value);
    const description=item.meaning||item.summary;
    article.innerHTML=`
      <small>${escape(item.label)}</small>
      <h2>${escape(item.name)}</h2>
      <div class="eb-subtitle">${escape(item.subtitle)}</div>
      ${ordered.map((eq,k)=>`
        <section>
          <h3>${escape(eq.label)}</h3>
          <div class="eb-formula" tabindex="0" role="group" aria-label="${escape(eq.label)}"><div>${eq.math}</div></div>
          ${eq.context&&eq.context!==ordered[k-1]?.context?'<p>'+escape(eq.context)+'</p>':''}
        </section>`).join('')}
      ${description?'<p>'+escape(description)+'</p>':''}
      ${item.terms.length?`<details><summary>符号与单位</summary><dl>${item.terms.map(([name,value])=>'<dt>'+escape(name)+'</dt><dd>'+escape(value)+'</dd>').join('')}</dl></details>`:''}
      ${item.note?'<p>'+escape(item.note)+'</p>':''}
      <a target="_blank" rel="noopener" href="${item.url}">在新标签页查看完整笔记 ↗</a>`;
    article.scrollTop=0;
    q('[data-back]').focus({preventScroll:true});
    typeset(article);
  }
  function changeStar(item){
    stars=stars.includes(item.id)?stars.filter(id=>id!==item.id):[item.id,...stars];
    save('stars',stars);
    if(current){refreshStar();return;}
    if(mode==='stars'){
      listY=list.scrollTop;
      showList(true);
      return;
    }
    const btn=q('[data-star="'+item.id+'"]');
    btn.title=starLabel(item);
    btn.setAttribute('aria-label',btn.title);
    btn.setAttribute('aria-pressed',String(stars.includes(item.id)));
  }
  function close(){
    const restore=root.contains(document.activeElement);
    root.hidden=true;
    tab.hidden=false;
    tab.setAttribute('aria-expanded','false');
    if(restore)(origin?.isConnected?origin:tab).focus({preventScroll:true});
  }
  function toggle(){
    if(!root.hidden){close();return;}
    origin=document.activeElement===document.body?tab:document.activeElement;
    tab.hidden=true;
    tab.setAttribute('aria-expanded','true');
    root.hidden=false;
    refreshWindow();
    if(!current&&!results.children.length)showList();
    if(current)q('[data-back]').focus({preventScroll:true});
    else if(!matchMedia('(pointer:coarse)').matches){input.focus({preventScroll:true});input.select();}
    else q('[data-close]').focus({preventScroll:true});
  }
  function reset(){
    input.value='';filter.value='';mode='all';showList();
    input.focus({preventScroll:true});
  }
  root.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    const d=button.dataset;
    if('close' in d)close();
    else if('back' in d)showList(true);
    else if(d.filter){mode=d.filter;showList();}
    else if('reset' in d)reset();
    else if(d.star)changeStar(ids.get(d.star));
    else if('save' in d)changeStar(current);
    else if(d.open)showEntry(ids.get(d.open));
  });
  input.addEventListener('input',()=>showList());
  filter.onchange=()=>showList();
  root.addEventListener('keydown',event=>{
    event.stopPropagation();
    if(event.isComposing)return;
    if(event.target===input&&event.key==='Enter'){
      event.preventDefault();
      if(current)showList();
      results.querySelector('[data-open]')?.click();
    }
    if(event.target===input&&event.key==='ArrowDown'&&!current){
      event.preventDefault();results.querySelector('[data-open]')?.focus();
    }
  });
  for(const name of ['keyup','keypress'])root.addEventListener(name,e=>e.stopPropagation());
  window.addEventListener('storage',e=>{
    if(![prefix+'stars',prefix+'recent'].includes(e.key))return;
    stars=read('stars');recent=read('recent');
    if(current)refreshStar();else showList();
  });
  return {toggle,close,isOpen:()=>!root.hidden};
}
