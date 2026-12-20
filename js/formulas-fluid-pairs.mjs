export function mountPairLesson(host, i, j) {
 const axes=['x','y','z'], vel=['u','v','w'], k=3-i-j, plane=axes[i]+axes[j], aName='∂'+vel[i]+'/∂'+axes[j], bName='∂'+vel[j]+'/∂'+axes[i];
 host.innerHTML='<h3>'+plane+' 平面：为什么这两个偏导是一组？</h3><p>蓝色是原 '+axes[i]+' 边，橙色是原 '+axes[j]+' 边。沿 '+axes[j]+' 方向的速度差使橙边向蓝边倾斜；沿 '+axes[i]+' 方向的速度差使蓝边向橙边倾斜。两个偏导都改变同一个直角。</p><div data-sliders></div><div data-buttons></div><p>拖动任意立方体旋转观察；切换正视图可直接读角度。虚线为初始边，实线为变形边。</p><div data-models style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px"></div><p data-angles></p><p data-rates></p><p>取平面内从 '+axes[i]+' 指向 '+axes[j]+' 为正旋转。蓝边有符号偏角 β=atan(bΔt)，橙边向蓝边的偏角 α=atan(aΔt)，所以夹角 θ=90°−α−β；两边有符号转角分别为 β 与 −α，平均为 (β−α)/2。令 Δt→0，得到剪切率 a+b、张量分量 (a+b)/2、旋转率 (b−a)/2。对于 xz 平面，正旋转轴是 −y；其余两组为 +z、+x。</p>';
 let a=1,b=.5,dt=.18,yaw=.65,pitch=.45,front=false;
 const q=s=>host.querySelector(s), inputs=[];
 [[aName,-2,2,.1,a],[bName,-2,2,.1,b],['Δt (s)',.02,.25,.01,dt]].forEach(([name,min,max,step,v],n)=>{const l=document.createElement('label');l.style.display='block';l.textContent=name+' ';const out=document.createElement('output'),input=document.createElement('input');input.type='range';Object.assign(input,{min,max,step,value:v});input.style.width='100%';l.append(out,input);q('[data-sliders]').append(l);inputs.push([input,out]);input.oninput=()=>{[a,b,dt]=inputs.map(([x])=>+x.value);draw();};});
 [['只改变橙边',1,0],['只改变蓝边',0,1],['纯剪切',1,1],['纯旋转',-1,1],['清零',0,0]].forEach(([name,x,y])=>{const btn=document.createElement('button');btn.type='button';btn.textContent=name;btn.onclick=()=>{a=x;b=y;draw();};q('[data-buttons]').append(btn);});
 const view=document.createElement('button');view.type='button';view.textContent='正视 / 三维';view.onclick=()=>{front=!front;draw();};q('[data-buttons]').append(view);
 const models=['仅 '+aName,'仅 '+bName,'两项叠加','对称部分 S','反对称部分 Ω'].map(name=>{const div=document.createElement('div');div.innerHTML='<strong>'+name+'</strong><svg viewBox="0 0 240 210" width="100%" style="touch-action:none;cursor:grab" role="img" aria-label="'+name+'"></svg>';q('[data-models]').append(div);const svg=div.querySelector('svg');let last;svg.onpointerdown=e=>{last=[e.clientX,e.clientY];svg.setPointerCapture(e.pointerId);};svg.onpointermove=e=>{if(!last)return;front=false;yaw+=(e.clientX-last[0])*.012;pitch=Math.max(-1.5,Math.min(1.5,pitch+(e.clientY-last[1])*.012));last=[e.clientX,e.clientY];draw();};svg.onpointerup=svg.onpointercancel=()=>last=null;return svg;});
 const v=(x,y,z)=>{const p=[0,0,0];p[i]=x;p[j]=y;p[k]=z;return p;};
 const proj=p=>{const x=p[i],y=p[j],z=p[k];if(front)return [48+105*x,158-105*y];return [62+100*(Math.cos(yaw)*x+Math.sin(yaw)*z),150-100*(Math.cos(pitch)*y+Math.sin(pitch)*(Math.sin(yaw)*x-Math.cos(yaw)*z))];};
 const line=(p,r,c,dash=false,w=1.5)=>{const [x,y]=proj(p),[X,Y]=proj(r);return '<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+w+'" '+(dash?'stroke-dasharray="4 4" opacity=".55"':'')+'/>';};
 const vertices=Array.from({length:8},(_,n)=>v(n&1?1:0,n&2?1:0,n&4?.65:0));
 const edges=vertices.flatMap((_,n)=>[1,2,4].filter(m=>!(n&m)).map(m=>[n,n|m]));
 function draw(){
  inputs.forEach(([input,out],n)=>{input.value=[a,b,dt][n];out.textContent=(+[a,b,dt][n]).toFixed(2);});
  const s=(a+b)/2,w=(b-a)/2;
  [[a,0],[0,b],[a,b],[s,s],[-w,w]].forEach(([aa,bb],n)=>{
   const transform=p=>v(p[i]+aa*dt*p[j],p[j]+bb*dt*p[i],p[k]);
   let html=edges.map(([m,l])=>line(vertices[m],vertices[l],'currentColor',true)).join('');
   html+=edges.map(([m,l])=>line(transform(vertices[m]),transform(vertices[l]),'#75b8bd')).join('');
   html+=line(v(0,0,0),transform(v(1,0,0)),'#559eff',false,3)+line(v(0,0,0),transform(v(0,1,0)),'#f3a34c',false,3);
   const beta=Math.atan(bb*dt),alpha=Math.atan(aa*dt);
   const arc=Array.from({length:25},(_,l)=>{const t=beta+(Math.PI/2-alpha-beta)*l/24;return proj(v(.28*Math.cos(t),.28*Math.sin(t),0)).join(',');}).join(' ');
   html+='<polyline points="'+arc+'" fill="none" stroke="#dc83dc" stroke-width="2"/>';
   const txt=(p,t,c)=>{const [x,y]=proj(p);return '<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="12">'+t+'</text>';};
   html+=txt(transform(v(1.08,0,0)),axes[i],'#559eff')+txt(transform(v(0,1.08,0)),axes[j],'#f3a34c');
   html+='<text x="120" y="200" text-anchor="middle" fill="currentColor" font-size="12">夹角 '+((Math.PI/2-alpha-beta)*180/Math.PI).toFixed(1)+'°</text>';
   models[n].innerHTML=html;
  });
  const deg=x=>(x*180/Math.PI).toFixed(2)+'°',alpha=Math.atan(a*dt),beta=Math.atan(b*dt);
  q('[data-angles]').textContent='橙边偏角 α = '+deg(alpha)+'；蓝边偏角 β = '+deg(beta)+'；直角减少 α+β = '+deg(alpha+beta)+'；平均旋转 (β−α)/2 = '+deg((beta-alpha)/2)+'。';
  q('[data-rates]').textContent='瞬时工程剪切率 = '+(a+b).toFixed(2)+' s⁻¹；S'+plane+' = '+s.toFixed(2)+' s⁻¹；平面正向自旋 = '+w.toFixed(2)+' rad/s。有限步长模型为 I+AΔt，不是精确有限旋转。';
 }
 draw();
}
