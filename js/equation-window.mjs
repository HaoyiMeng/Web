// Store position as a fraction of free space so the window stays reachable
// when the viewport changes, including while a mobile keyboard is open.
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const minW=260, minH=224;
export function layout(area,preferences){
  const small=area.width<600;
  const w=clamp(preferences?.w??(small?294:336),minW,area.width);
  const h=clamp(preferences?.h??(small?364:456),minH,area.height);
  return {x:Math.round((area.width-w)*clamp(preferences?.x??1,0,1)),
    y:Math.round((area.height-h)*clamp(preferences?.y??.18,0,1)),w,h};
}
export function adjust(box,area,edge,dx,dy){
  const {x,y,w,h}=box;
  const minWidth=Math.min(minW,area.width),minHeight=Math.min(minH,area.height);
  if(edge==='move')return {...box,x:clamp(x+dx,0,area.width-w),y:clamp(y+dy,0,area.height-h)};
  const l=edge.includes('w')?clamp(x+dx,0,x+w-minWidth):x;
  const t=edge.includes('n')?clamp(y+dy,0,y+h-minHeight):y;
  const r=edge.includes('e')?clamp(x+w+dx,x+minWidth,area.width):x+w;
  const b=edge.includes('s')?clamp(y+h+dy,y+minHeight,area.height):y+h;
  return {x:l,y:t,w:r-l,h:b-t};
}

export function attachWindow(root){
  const title=root.querySelector('.eb-top');
  const side=root.querySelector('[data-side]');
  const viewport=window.visualViewport;
  const storageKey='haoyi-equation-window-v1';
  let prefs,area,box,drag;
  try{
    const p=JSON.parse(localStorage.getItem(storageKey));
    if(p&&[p.x,p.y,p.w,p.h].every(Number.isFinite))prefs=p;
  }catch{/* No stored layout. */}
  function bounds(){
    const w=Math.min(document.documentElement.clientWidth,viewport?.width??innerWidth);
    const h=viewport?.height??innerHeight;
    const inset=w<600?7:14;
    return {left:(viewport?.offsetLeft||0)+inset,top:(viewport?.offsetTop||0)+inset,
      width:Math.max(1,Math.floor(w-2*inset)),height:Math.max(1,Math.floor(h-2*inset))};
  }
  function paint(next){
    box=next;
    const {x,y,w,h}=box;
    Object.assign(root.style,{left:area.left+x+'px',top:area.top+y+'px',width:w+'px',height:h+'px'});
    const label=x<(area.width-w)/2?'移到右侧':'移到左侧';
    if(side.title!==label){side.title=label;side.setAttribute('aria-label',label);}
  }
  function refresh(){
    if(root.hidden)return;
    drag=null;
    root.classList.remove('eb-adjusting');
    area=bounds();
    paint(layout(area,prefs));
  }
  function remember(){
    const {x,y,w,h}=box;
    prefs={x:x/Math.max(1,area.width-w),y:y/Math.max(1,area.height-h),w,h};
    try{localStorage.setItem(storageKey,JSON.stringify(prefs));}catch{}
  }
  function reset(){
    prefs=undefined;
    try{localStorage.removeItem(storageKey);}catch{}
    refresh();
  }
  side.onclick=()=>{
    paint({...box,x:box.x<(area.width-box.w)/2?area.width-box.w:0});
    remember();
  };
  root.querySelector('[data-default-size]').onclick=reset;
  title.ondblclick=e=>{if(!e.target.closest('button'))reset();};

  function handle(el,edge){
    el.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||drag||e.target.closest('button'))return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,box};
      root.classList.add('eb-adjusting');
    });
    el.addEventListener('pointermove',e=>{
      if(drag?.id!==e.pointerId)return;
      paint(adjust(drag.box,area,edge,Math.round(e.clientX-drag.x),Math.round(e.clientY-drag.y)));
    });
    const finish=e=>{
      if(drag?.id!==e.pointerId)return;
      if(box!==drag.box)remember();
      drag=null;
      root.classList.remove('eb-adjusting');
    };
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,finish);
    el.addEventListener('keydown',e=>{
      if(e.target!==el)return;
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
      if(!delta)return;
      e.preventDefault();
      const step=e.shiftKey?32:8;
      paint(adjust(box,area,edge,delta[0]*step,delta[1]*step));
      remember();
    });
  }
  handle(title,'move');
  for(const edge of ['n','s','e','w','ne','nw','se','sw']){
    const el=document.createElement('span');
    el.className='eb-grip';
    el.dataset.edge=edge;
    el.style.cursor=edge+'-resize';
    if(edge==='se'||edge==='sw'){
      el.tabIndex=0;
      el.title='拖动或按方向键调整大小';
      el.setAttribute('aria-label',el.title);
      el.setAttribute('role','group');
    }
    root.append(el);
    handle(el,edge);
  }
  window.addEventListener('resize',refresh);
  viewport?.addEventListener('resize',refresh);
  viewport?.addEventListener('scroll',refresh);
  return refresh;
}
