export function mountFluidLab(host) {
  host.innerHTML='<h2>三维流体微元实验</h2><p>拖动模型改变观察角度。九个速度梯度独立控制；虚线是初始立方体。变形采用瞬时一阶近似 Δt=0.15 s。</p><div data-presets></div><div data-matrix style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px"></div><svg data-scene viewBox="0 0 360 340" width="100%" style="touch-action:none;cursor:grab" role="img" aria-label="可旋转三维流体微元"></svg><pre data-values style="white-space:pre-wrap"></pre><h3>六面应力与净力</h3><p>选择面法向，调整该对面上的应力列。正面牵引为 τ·n，负面方向相反。面值独立变化用于演示力的积分，不代表任意组合都满足局部角动量平衡。</p><div data-stress></div><svg data-force viewBox="0 0 360 250" width="100%" style="touch-action:none;cursor:grab" role="img" aria-label="三维六面应力"></svg><p data-net></p>';
  let A=[0,1,0,0,0,0,0,0,0], yaw=.65,pitch=.4;
  let faces=Array.from({length:6},(_,i)=>Array.from({length:3},(_,j)=>j===Math.floor(i/2)?1:0));
  const q=s=>host.querySelector(s), names=['x','y','z'], vel=['u','v','w'];
  const controls=q('[data-matrix]');
  const inputs=[];
  A.forEach((v,i)=>{const l=document.createElement('label');l.textContent='∂'+vel[Math.floor(i/3)]+'/∂'+names[i%3]+' ';const out=document.createElement('output');const input=document.createElement('input');input.type='range';input.min=-2;input.max=2;input.step=.1;input.style.width='100%';l.append(out,input);controls.append(l);inputs.push([input,out]);input.oninput=()=>{A[i]=+input.value;draw();};});
  const presets={'简单剪切':[0,1,0,0,0,0,0,0,0],'纯旋转':[0,-1,0,1,0,0,0,0,0],'纯剪切':[0,1,0,1,0,0,0,0,0],'等体积拉伸':[1,0,0,0,-1,0,0,0,0],'三维膨胀':[1,0,0,0,1,0,0,0,1],'清零':Array(9).fill(0)};
  Object.entries(presets).forEach(([name,a])=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{A=a.slice();draw();};q('[data-presets]').append(b);});
  const verts=Array.from({length:8},(_,i)=>[i&1?1:-1,i&2?1:-1,i&4?1:-1]);
  const edges=verts.flatMap((_,i)=>[1,2,4].filter(k=>!(i&k)).map(k=>[i,i|k]));
  const project=(p,cx,cy,k)=>{const [x,y,z]=p;const X=Math.cos(yaw)*x-Math.sin(yaw)*y,Y=Math.sin(yaw)*x+Math.cos(yaw)*y;return [cx+k*X,cy-k*(Math.cos(pitch)*z-Math.sin(pitch)*Y)];};
  const line=(a,b,color,dash='',arrow=false)=>'<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="'+color+'" stroke-width="1.5" '+(dash?'stroke-dasharray="'+dash+'"':'')+(arrow?' marker-end="url(#fluid-arrow)"':'')+'/>';
  const cube=(M,cx,cy,k,color)=>{const p=verts.map(v=>project(v.map((x,i)=>x+.15*v.reduce((s,y,j)=>s+M[i*3+j]*y,0)),cx,cy,k));return edges.map(([i,j])=>line(p[i],p[j],color)).join('');};
  const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="currentColor" font-size="12">'+t+'</text>';
  const zero=Array(9).fill(0);
  const stress=q('[data-stress]');stress.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px';
  faces.forEach((f,i)=>{const box=document.createElement('fieldset');box.style.minWidth='0';const legend=document.createElement('legend');legend.textContent=(i%2?'−':'+')+names[Math.floor(i/2)]+' 面 (Pa)';box.append(legend);f.forEach((v,j)=>{const l=document.createElement('label');l.style.display='block';l.textContent='τ'+names[j]+names[Math.floor(i/2)]+' ';const out=document.createElement('output');out.textContent=v;const input=document.createElement('input');input.type='range';input.min=-3;input.max=3;input.step=.1;input.value=v;input.style.width='100%';input.oninput=()=>{faces[i][j]=+input.value;out.textContent=input.value;draw();};l.append(out,input);box.append(l);});stress.append(box);});
  function draw(){
    inputs.forEach(([i,o],j)=>{i.value=A[j];o.textContent=A[j].toFixed(1);});
    const S=A.map((a,i)=>(a+A[(i%3)*3+Math.floor(i/3)])/2), W=A.map((a,i)=>a-S[i]);
    q('[data-scene]').innerHTML=[[A,180,90,42,'A 原始运动'],[S,90,245,34,'S 纯变形'],[W,270,245,34,'Ω 纯旋转']].map(([m,x,y,k,t])=>edges.map(([i,j])=>line(project(verts[i],x,y,k),project(verts[j],x,y,k),'currentColor','3 4')).join('')+cube(m,x,y,k,'#63c7c2')+label(x,y+75,t)).join('');
    const fmt=m=>[0,3,6].map(i=>m.slice(i,i+3).map(v=>v.toFixed(2)).join('   ')).join('\n');
    q('[data-values]').textContent='S (s⁻¹)\n'+fmt(S)+'\nΩ (s⁻¹)\n'+fmt(W)+'\n膨胀率 = '+(A[0]+A[4]+A[8]).toFixed(2)+' s⁻¹\n涡量 = ('+[A[7]-A[5],A[2]-A[6],A[3]-A[1]].map(v=>v.toFixed(2)).join(', ')+') s⁻¹';
    const net=[0,0,0], torque=[0,0,0];
    let html='<defs><marker id="fluid-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#63c7c2"/></marker></defs>'+cube(zero,180,125,47,'currentColor');
    faces.forEach((f,i)=>{const axis=Math.floor(i/2),sign=i%2?-1:1,p=[0,0,0];p[axis]=sign;const t=f.map(v=>v*sign);t.forEach((v,j)=>net[j]+=v);const r=p.map(v=>v/2);torque[0]+=r[1]*t[2]-r[2]*t[1];torque[1]+=r[2]*t[0]-r[0]*t[2];torque[2]+=r[0]*t[1]-r[1]*t[0];t.forEach((v,j)=>{if(Math.abs(v)<.001)return;const end=p.slice();end[j]+=.38*v;html+=line(project(p,180,125,47),project(end,180,125,47),'#63c7c2','',true);});const pos=project(p.map(v=>v*1.35),180,125,47);html+=label(pos[0],pos[1],(sign>0?'+':'−')+names[axis]);});
    q('[data-force]').innerHTML=html;
    q('[data-net]').textContent='单位边长 1 m，净力密度 = ('+net.map(v=>v.toFixed(2)).join(', ')+') N/m³；中心净力矩 = ('+torque.map(v=>v.toFixed(2)).join(', ')+') N·m。假设每面牵引均匀。';
  }
  [q('[data-scene]'),q('[data-force]')].forEach(svg=>{let last=null;svg.onpointerdown=e=>{last=[e.clientX,e.clientY];svg.setPointerCapture(e.pointerId);};svg.onpointermove=e=>{if(!last)return;yaw+=(e.clientX-last[0])*.012;pitch=Math.max(-1.5,Math.min(1.5,pitch+(e.clientY-last[1])*.012));last=[e.clientX,e.clientY];draw();};svg.onpointerup=svg.onpointercancel=()=>last=null;});
  draw();
}
