import {catalog} from './studio-catalog.mjs?v=3';
// Load the decorative theme independently so it cannot block the directory.
if(document.body.dataset.area==='blender')import('./glass-hero.mjs?v=rose4').catch(error=>console.warn('Wallpaper unavailable:',error));

const sections=catalog.filter(item=>item.short);
const trigger=document.querySelector('[data-finder]');
const dialog=document.createElement('dialog');
dialog.className='hs-finder';
dialog.setAttribute('aria-label','全站目录');
dialog.innerHTML=`
  <div class="hs-find-top">
    <input type="search" aria-label="搜索全站页面" placeholder="搜节奏、升力线、描边…" autocomplete="off" spellcheck="false">
    <button type="button" aria-label="关闭目录">关闭</button>
  </div>
  <div class="hs-filters" role="group" aria-label="筛选板块"></div>
  <div class="hs-count" role="status"></div>
  <nav class="hs-results" aria-label="匹配页面"></nav>`;
document.body.append(dialog);
const input=dialog.querySelector('input');
const results=dialog.querySelector('nav');
const count=dialog.querySelector('[role=status]');
const filters=dialog.querySelector('.hs-filters');
let group='';
const clean=text=>text.normalize('NFKC').toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff]/g,'');
const items=catalog.map(item=>{
  const section=sections.find(s=>s.id===item.group);
  const title=clean(item.title);
  const words=clean([item.id,item.subtitle,item.tags,section.title,section.subtitle.split(' · ')[0]].join(' '));
  return {item,section,title,words};
});
function render(){
  const terms=input.value.trim().split(/\s+/).map(clean).filter(Boolean);
  const hits=items.filter(({item,title,words})=>(!group||item.group===group)&&terms.every(w=>title.includes(w)||words.includes(w)));
  const rank=({title})=>terms.reduce((s,w)=>s+(title===w?4:title.startsWith(w)?2:title.includes(w)?1:0),0);
  if(terms.length)hits.sort((a,b)=>rank(b)-rank(a));
  for (const b of filters.children)b.setAttribute('aria-pressed',String(b.value===group));
  count.textContent=hits.length?hits.length+' 个页面':'没找到相关页面，换个关键词或选择全部板块。';
  results.replaceChildren();
  for(const {item,section} of hits){
    const row=document.createElement('a');
    row.href='./'+item.id+'.html';
    row.dataset.area=item.group;
    const tag=document.createElement('span');
    tag.textContent=section.short;
    const main=document.createElement('strong');
    main.textContent=item.title;
    const sub=document.createElement('small');
    sub.textContent=item.subtitle;
    row.append(tag,main,sub);
    results.append(row);
  }
  results.scrollTop=0;
}
for(const {id,short} of [{id:'',short:'全部'},...sections]){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=short;
  button.value=id;
  button.onclick=()=>{group=id;render()};
  filters.append(button);
}
function openDirectory(){
  input.value='';
  group='';
  render();
  dialog.showModal();
  input.focus({preventScroll:true});
}
trigger.hidden=false;
trigger.addEventListener('click',openDirectory);
input.addEventListener('input',render);
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{
  if (e.target.closest('a')) dialog.close();
  if (e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
});
dialog.addEventListener('keydown',e=>{
  e.stopPropagation();
  if (e.isComposing)return;
  if(e.target===input&&e.key==='Enter'){e.preventDefault();results.firstElementChild?.click()}
  if(e.key==='ArrowDown'&&(e.target===input||results.contains(e.target))){
    e.preventDefault();
    (e.target===input?results.firstElementChild:e.target.nextElementSibling)?.focus();
  }
  if(e.key==='ArrowUp'&&results.contains(e.target)){
    e.preventDefault();
    (e.target.previousElementSibling||input).focus();
  }
});

// Track the section actually being read without changing browser history.
const toc=document.querySelector('.g-toc, .reading-layout > .toc');
if(toc){
  const links=[...toc.querySelectorAll('a[href^="#"]')].map(a=>[a,document.getElementById(a.hash.slice(1))]).filter(([,target])=>target);
  let pending=false,active;
  function update(){
    pending=false;
    const threshold=Math.min(innerHeight*.3,190);
    const next=links.filter(([,el])=>el.getBoundingClientRect().top<=threshold).at(-1)?.[0];
    if(active===next)return;
    active?.removeAttribute('aria-current');
    active=next;
    active?.setAttribute('aria-current','location');
    if(active&&getComputedStyle(toc).position==='sticky'){
      const box=toc.getBoundingClientRect(),r=active.getBoundingClientRect();
      if(r.top<box.top||r.bottom>box.bottom)toc.scrollTop+=r.top-box.top-box.height/2;
    }
  }
  function queue(){if(!pending){pending=true;requestAnimationFrame(update)}}
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  window.addEventListener('load',queue);
  queue();
}
