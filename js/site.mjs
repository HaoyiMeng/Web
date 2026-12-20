import {catalog} from './studio-catalog.mjs?v=3';
const year = document.querySelector('#current-year');
if (year) year.textContent = String(new Date().getFullYear());

const RECENT_KEY = 'haoyi-studio-recent-v1';
const icons = {
  "blender": "M12 2L2 7v10l10 5 10-5V7zM2 7l10 5 10-5m-10 5v10",
  "blender-character-controls": "M21 12a9 9 0 1 1-3-7M18 1v5h-5M9 12h6M12 9v6",
  "blender-dictionary": "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6",
  "blender-outline": "M2 4h6v5H2zM2 15h6v5H2zM16 9h6v6h-6zM8 6h2q2 0 2 3v6q0 2-2 2H8M12 12h4",
  "intervals": "M5 18V5l14-2v13M5 8l14-2M2 18h3M16 16h3",
  "potential-flow": "M4 8c5-5 11-5 16 0M4 16c5 5 11 5 16 0",
  "glauert": "M2 17c5-8 13-12 20-8M3 19h18M5 13l3-4 3 4",
  "perturbation": "M2 15c5-7 10-8 20-3-8 1-14 3-20 3zM2 15h20",
  "study-notes": "M7 3h10l4 4v14H7V3Zm10 0v4h4M10 12h8M10 16h6M3 7v14",
  "numbers": "M9 3 5 21M18 3l-4 18M3 9h18M2 15h18",
  "formulas": "M18 4H6l7 8-7 8h12M4 4h2M4 20h2",
  "conformal": "M2 15c5-7 10-8 20-3-8 1-14 3-20 3zM2 15h20",
  "nozzle": "M2 5h4l5 5h3l5-5h3M2 19h4l5-5h3l5 5h3M3 12h18",
  "metronome": "M12 3a9 9 0 1 0 9 9M12 12l4-4M12 3v4",
  "bass": "M4 4v16m5-16v16m5-16v16m5-16v16M2 8h20M2 15h20",
  "reading-paths": "M12 20c-2.5-2-5.5-3-9-3V4c3.5 0 6.5 1 9 3 2.5-2 5.5-3 9-3v13c-3.5 0-6.5 1-9 3Zm0-13v13",

};
const pages = Object.fromEntries(catalog.filter(p=>!p.short).map(({id,group,title,subtitle})=>[
  id+'.html',{kind:group,title,subtitle,icon:icons[id]||icons[({music:'intervals',language:'reading-paths',library:'study-notes',physics:'nozzle'})[group]]||icons['reading-paths']}
]));
const isPage = (path) => Object.prototype.hasOwnProperty.call(pages, path);
const slug = window.location.pathname.split('/').pop() || 'index.html';
const currentPage = isPage(slug + '.html') ? slug + '.html' : slug;

function readRecent() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(saved) ? [...new Set(saved.filter(isPage))].slice(0, 2) : [];
  } catch {
    return [];
  }
}

const recent = readRecent();
if (isPage(currentPage)) {
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify([currentPage, ...recent.filter((path) => path !== currentPage)].slice(0, 2)));
  } catch {
    // The site still works when browser storage is unavailable.
  }
}

const panel = document.querySelector('[data-quick-panel]');
if (panel && recent.length) {
  const rows = [...panel.querySelectorAll('[data-quick-row]')];
  const destinations = [...new Set([...recent, 'nozzle.html', 'metronome.html', 'formulas.html', 'bass.html', 'reading-paths.html'])].slice(0, rows.length);
  const heading = panel.querySelector('[data-quick-heading]');
  if (heading) heading.textContent = '继续学习';

  rows.forEach((row, index) => {
    const path = destinations[index];
    if (!path) return;
    row.href = `./${path}`;
    row.dataset.category = pages[path].kind;
    const title = row.querySelector('[data-quick-title]');
    const subtitle = row.querySelector('[data-quick-subtitle]');
    const icon = row.querySelector('[data-quick-icon]');
    if (title) title.textContent = pages[path].title;
    if (subtitle) subtitle.textContent = pages[path].subtitle;
    if (icon) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.7');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      shape.setAttribute('d', pages[path].icon);
      svg.append(shape);
      icon.replaceChildren(svg);
    }
  });
}

// A non-modal reference panel. Keep study data and math rendering off the
// critical path on pages that don't normally use them.
const bookStyle=document.createElement('link');
bookStyle.rel='stylesheet';
bookStyle.href=new URL('../assets/equation-book.css?v=float1',import.meta.url).href;
document.head.append(bookStyle);
const bookTab=document.createElement('button');
bookTab.id='hs-book-tab';
bookTab.type='button';
bookTab.title='公式速查 · Alt + Q · 可上下拖动';
bookTab.setAttribute('aria-label','打开公式速查');
bookTab.setAttribute('aria-keyshortcuts','Alt+Q');
bookTab.setAttribute('aria-expanded','false');
bookTab.innerHTML='<span aria-hidden="true">∑</span>公式';
document.body.append(bookTab);
let book, loading=false;
async function toggleBook(){
  if(loading || document.querySelector('dialog:modal'))return;
  if(!book){
    loading=true;
    bookTab.setAttribute('aria-busy','true');
    try{
      const {createBook}=await import('./equation-book.mjs?v=float1');
      book=createBook(bookTab);
    }catch(error){
      console.warn('Equation book unavailable',error);
      bookTab.textContent='重试';
      bookTab.title='公式加载失败，点击重试';
      return;
    }finally{
      loading=false;
      bookTab.removeAttribute('aria-busy');
    }
  }
  book.toggle();
}
// The tab can be parked clear of page-specific controls without moving the page.
let drag=null,moved=false;
bookTab.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0)return;
  moved=false;
  drag={id:event.pointerId,y:event.clientY,top:bookTab.getBoundingClientRect().top};
  bookTab.setPointerCapture(event.pointerId);
});
bookTab.addEventListener('pointermove',event=>{
  if(drag?.id!==event.pointerId)return;
  const dy=event.clientY-drag.y;
  if(!moved&&Math.abs(dy)<6)return;
  moved=true;
  const pct=100*(drag.top+dy)/window.innerHeight;
  bookTab.style.setProperty('--dock-y',Math.max(0,Math.min(100,pct))+'%');
});
bookTab.addEventListener('lostpointercapture',()=>{drag=null;});
bookTab.addEventListener('click',event=>{
  if(!moved||event.detail===0)toggleBook();
  moved=false;
});
window.addEventListener('keydown',event=>{
  if(event.isComposing||event.repeat||event.ctrlKey||event.metaKey||event.shiftKey)return;
  if(event.altKey&&event.code==='KeyQ'){
    event.preventDefault();
    toggleBook();
  }else if(event.key==='Escape'&&book?.isOpen()&&!document.querySelector('dialog:modal')){
    event.preventDefault();
    book.close();
  }
},true);
