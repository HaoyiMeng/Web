import {axes,unit,add,scale,dot,cross,norm,normal,column,transform,angle} from './formulas-fluid-pairs.mjs?v=7f5dd46';

const blue='#58dbff', amber='#ffbb72', green='#a1f2c9';
const mix=(a,b,t)=>add(scale(a,1-t),scale(b,t));
const vertices=Array.from({length:8},(_,n)=>[0,1,2].map(i=>n>>i&1));
const edges=vertices.flatMap((_,i)=>[1,2,4].filter(k=>!(i&k)).map(k=>[i,i|k]));
const faces=[0,1,2].flatMap(k=>[0,1].map(side=>{
  const n=side<<k, a=1<<((k+1)%3), b=1<<((k+2)%3);
  return {k,side,indices:[n,n+a,n+a+b,n+b]};
}));

export function cubeView(canvas) {
  const ctx=canvas.getContext('2d');
  let right,up,eye, zoom=1,pan=[0,0],model,spots=[];
  const pointers=new Map();
  function turn(dx,dy) {
    // Orbit about the camera's own axes. No pole or pitch clamp.
    right=normal(mixRotation(right,eye,-dx));
    eye=cross(right,up);
    up=normal(mixRotation(up,eye,dy));
    eye=normal(cross(right,up));
    up=cross(eye,right);
  }
  function mixRotation(u,v,t) { return add(scale(u,Math.cos(t)),scale(v,Math.sin(t))); }
  function orient(i,j,tilt=false) {
    right=unit(i); up=unit(j); eye=cross(right,up);
    if(tilt) turn(-.56,-.39);
    draw();
  }
  function home(flat=false) {
    zoom=1;pan=[0,0];
    orient(model.p.i,model.p.j,!flat);
  }
  // An orthographic unit is independent of the object, viewing direction and time.
  const unitSize=(w,h)=>Math.min(w,h)*.402;
  function fit() {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const limits=vertices.flatMap(v=>{
      const point=transform(model.F,add(v,[-.5,-.5,-.5]));
      return [(w/2-29)/Math.abs(dot(point,right)),(h/2-39)/Math.abs(dot(point,up))];
    });
    zoom=Math.max(.04,Math.min(5,Math.min(...limits)/unitSize(w,h)));
    pan=[0,0];draw();
  }
  function snap(k) {
    orient(k===0?1:0,k===2?1:2);
  }
  function magnify(ratio,at) {
    const next=Math.max(.04,Math.min(5,zoom*ratio));
    const delta=add(at,[-canvas.clientWidth/2,9-canvas.clientHeight/2]);
    pan=mix(delta,pan,next/zoom);
    zoom=next;
  }
  function draw() {
    if(!model || canvas.clientWidth<75 || canvas.clientHeight<75) return;
    const {F,p,ghost,grid,arcs,vectors,M}=model;
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,3);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.lineJoin=ctx.lineCap='round';
    function path(points,color,width=1,fill='',dash=[]) {
      ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      if(fill){ctx.fillStyle=fill;ctx.fill();}
      if(color){ctx.setLineDash(dash);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();}
    }
    function circle([x,y],r,c) {
      ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=c;ctx.fill();
    }
    function label([x,y],s,c,size=14) {
      ctx.font='600 '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.lineWidth=4;ctx.strokeStyle='#101c2a';ctx.strokeText(s,x,y);
      ctx.fillStyle=c;ctx.fillText(s,x,y);
    }
    function arrow(a,b,color,width=2) {
      const d=add(b,scale(a,-1)),len=norm(d);
      if(len<2) return;
      const back=scale(d,-Math.min(9,len*.45)/len),side=[-back[1]*.45,back[0]*.45];
      path([a,add(b,scale(back,.68))],color,width);
      path([b,add(add(b,back),side),add(add(b,back),scale(side,-1))],null,0,color);
    }

    const proj=v=>[dot(v,right),-dot(v,up)];
    const original=vertices.map(v=>add(v,[-.5,-.5,-.5]));
    const moved=original.map(v=>transform(F,v));
    const length=zoom*unitSize(w,h);
    const screen=v=>add([w/2+pan[0],h/2-9+pan[1]],scale(proj(v),length));
    const before=original.map(screen),after=moved.map(screen);
    const side=+(p.k!==1), n=side<<p.k, O=after[n];
    const faceOrder=faces.map(f=>{
      const [a,b,,c]=f.indices.map(i=>moved[i]);
      const normalVec=normal(cross(add(b,scale(a,-1)),add(c,scale(a,-1))));
      return {...f,light:(2*f.side-1)*dot(normalVec,eye)};
    }).sort((a,b)=>a.light-b.light);

    if(ghost) for(const [a,b] of edges) path([before[a],before[b]],'#b1c6e080',1.25,'',[5,5]);
    for(const [a,b] of edges) path([after[a],after[b]],'#91bfe892',1.2);
    for(const {k,side:s,indices,light} of faceOrder) {
      const active=k===p.k&&side===s;
      if(light<=0&&!active) continue;
      const points=indices.map(i=>after[i]);
      const [a,b,c,d]=points;
      const tint=active?'rgba(58,146,209,.23)':'rgba(95,150,210,'+(.065+.13*light)+')';
      path([...points,a],light>0?'#99c9ef':'#72bdfc80',1.55,tint);
      if(grid) for(const t of [.25,.5,.75]) {
        const color=active?'#91dcff5c':'#a3c6ec33';
        path([mix(a,b,t),mix(d,c,t)],color);
        path([mix(a,d,t),mix(b,c,t)],color);
      }
    }
    if(ghost) for(const i of [p.i,p.j]){
      const e=screen(add(moved[n],unit(i)));
      path([O,e],'#dae6ffba',1.3,'',[4,5]);
    }
    const u=column(F,p.i),v=column(F,p.j);
    if(arcs) {
      const a=normal(u),b=normal(v),theta=angle(u,v);
      const tangent=normal(cross(cross(a,b),a));
      const arc=(a,b,r,t)=>screen(add(moved[n],scale(mixRotation(a,b,t),r)));
      const r=Math.min(.29,norm(u)*.41,norm(v)*.41);
      const points=Array.from({length:51},(_,i)=>arc(a,tangent,r,theta*i/50));
      path([O,...points],null,0,'#76ffc126');
      path(points,green,2);
      label(arc(a,tangent,r*1.35,theta/2),'θ',green,16);
      // Signed edge turns, in their true 3D planes.
      for(const [i,d,color] of [[p.i,a,blue],[p.j,b,amber]]) {
        const start=unit(i), t=angle(start,d);
        if(t<.001) continue;
        const e=normal(cross(cross(start,d),start));
        const pts=Array.from({length:30},(_,j)=>arc(start,e,.55,t*j/29));
        path(pts,color,2);
        arrow(pts[23],pts[29],color,1.4);
      }
    }
    for(const [i,color] of [[p.i,blue],[p.j,amber]]) {
      const end=after[n|1<<i],d=add(end,scale(O,-1));
      path([O,end],'#0c1828',6);
      path([O,end],color,3.8);circle(end,4.4,color);
      if(norm(d)>8) label(add(end,scale(normal(d),15)),axes[i],color,16);
    }
    circle(O,6,'#0e1b28');circle(O,3.7,'#fff');
    if(vectors) {
      for(let i=0;i<8;i++){
        const rel=add(moved[i],scale(moved[n],-1));
        const vec=transform(M,rel);
        arrow(after[i],screen(add(moved[i],scale(vec,.12))),'#ffa1cc');
      }
    }
    const center=[w-48,48];
    spots=[0,1,2].map(k=>({k,point:add(center,scale(proj(unit(k)),30))})).sort((a,b)=>eye[a.k]-eye[b.k]);
    for(const {k,point} of spots){
      const color=['#ff838a','#a4df83','#7fb3ff'][k];
      path([center,point],color,1.8);
      circle(point,10,'#172436');label(point,axes[k].toUpperCase(),color,12);
    }
  }

  const local=e=>{const r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
  canvas.onpointerdown=e=>{
    if(e.button>1)return;
    e.preventDefault();
    canvas.focus({preventScroll:true});
    const at=local(e);
    const hit=spots.findLast(s=>norm(add(at,scale(s.point,-1)))<13);
    if(hit&&!pointers.size){snap(hit.k);return;}
    pointers.set(e.pointerId,at);
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove=e=>{
    const from=pointers.get(e.pointerId);
    if(!from)return;
    const at=local(e),delta=add(at,scale(from,-1));
    pointers.set(e.pointerId,at);
    if(pointers.size===2){
      const other=[...pointers.values()].find(x=>x!==at);
      const distance=x=>Math.max(1,norm(add(x,scale(other,-1))));
      magnify(distance(at)/distance(from),mix(from,other,.5));
      pan=add(pan,scale(delta,.5));
    } else if(e.shiftKey) pan=add(pan,delta);
    else turn(-delta[0]*.009,-delta[1]*.009);
    draw();
  };
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>pointers.delete(e.pointerId);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();magnify(Math.exp(-Math.sign(e.deltaY)*.115),local(e));draw();
  },{passive:false});
  canvas.ondblclick=()=>home();
  canvas.onkeydown=e=>{
    const keys={ArrowRight:[.13,0],ArrowLeft:[-.13,0],ArrowUp:[0,-.13],ArrowDown:[0,.13]};
    if(keys[e.key]) turn(...scale(keys[e.key],-1));
    else if(['1','3','7'].includes(e.key)) snap({'1':1,'3':0,'7':2}[e.key]);
    else if(e.key==='Home')home();
    else return;
    e.preventDefault();draw();
  };
  const observer=new ResizeObserver(draw);
  observer.observe(canvas);
  return {home,fit,dispose:()=>observer.disconnect(),render(data,reset=false){
    model=data;
    if(!right)home();else if(reset)orient(model.p.i,model.p.j,true);else draw();
  }};
}
