import {axes,derivative,split,pair,flow,trace,column,angle,norm} from './formulas-fluid-pairs.mjs?v=7f5dd46';
import {cubeView} from './fluid-cube.mjs?v=fixed1';

// A 0.05 slider step can produce 0.025 in S and Ω. Keep that half-step visible.
const fmt = (x, digits = Math.abs(x*100-Math.round(x*100))>1e-7 ? 3 : 2) =>
  (Math.abs(x)<.00001?0:x).toFixed(digits).replace('-','−');
const signed = x => (x>1e-6?'+':'')+fmt(x);
const sym = n => '<i>'+ 'uvw'[Math.floor(n/3)] +'<sub>'+axes[n%3]+'</sub></i>';
const planes = [pair(0,1),pair(0,2),pair(1,2)];
const modes = ['完整运动','只看形变','只看旋转'];
const names = ['A','S','Ω'];
const examples = ['两边不同速','只动橙边','只动蓝边','纯剪切','刚体旋转','等体积拉伸','均匀膨胀','全部清零'];
const buttons=(attr,items)=>items.map((label,i)=>`<button type="button" data-${attr}="${i}">${label}</button>`).join('');
const cells = Array.from({length:9},(_,i)=>i);
const matrix = (id,editable=false)=>`<div class="fc-matrix" data-matrix="${id}">${cells.map(n=>editable?
  `<button type="button" data-cell="${n}" title="${derivative(n)}">${sym(n)}<b></b></button>`:'<span></span>').join('')}</div>`;

const markup = `
<div class="fc-work">
  <div class="fc-left">
    <div class="fc-tools">
      <div class="fc-seg">${buttons('mode',modes.map((m,i)=>names[i]+' '+m))}</div>
      <button type="button" data-fit title="将当前形状完整放入视窗，随后保持此比例">适应画面</button><button type="button" data-flat>正视</button><button type="button" data-home>复位</button>
    </div>
    <div class="fc-stage">
      <canvas tabindex="0" aria-label="三维流体微元。拖动或按方向键旋转，滚轮缩放，Shift 拖动平移。按 Home 复位。"></canvas>
      <div class="fc-read"><small></small><strong></strong><span></span></div>
      <div class="fc-legend"><span class="fc-blue"></span><span class="fc-amber"></span><span>rad/s · 初始</span><span data-dashed>初始轮廓</span></div>
    </div>
    <div class="fc-time">
      <button type="button" data-play>▶ 演示</button>
      <input type="range" min="0" max="0.4" step="0.001" value="0.32" aria-label="演化时间，秒" data-time>
      <output data-clock></output>
    </div>
    <div class="fc-options">
    ${[['ghost','原形'],['grid','网格'],['arcs','转角'],['vectors','相对速度']].map(([key,title],n)=>
      `<label><input type="checkbox" data-show="${key}" ${n<3?'checked':''}>${title}</label>`).join('')}
    </div>
  </div>
  <div class="fc-panel">
    <div class="fc-control"><strong>速度梯度 <i>A</i></strong>
      <select aria-label="运动预设" data-example>
        ${examples.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}<option disabled value="-1">自定义</option>
      </select>
    </div>
    <div class="fc-seg fc-planes">${buttons('plane',['xy','xz','yz','对角项'])}</div>
    <div class="fc-caption">点选矩阵元素调节偏导 <span>s⁻¹</span></div>
    ${matrix('edit',true)}
    <div class="fc-sliders">${[0,1,2].map(n=>`<label><span></span><input type="range" min="-2" max="2" step="0.05" data-slider="${n}"><output></output></label>`).join('')}</div>
    <div class="fc-live"></div>
  </div>
</div>
<div class="fc-hint"><span>拖动旋转 · 滚轮缩放 · Shift 拖动平移 · 双击复位</span><span>单指旋转 · 双指缩放或平移</span><span>正交投影 · 固定比例</span></div>
<section class="fc-explain">
  <div class="fc-caption"><h2 data-question></h2><span>完整运动 A · t = 0</span></div>
  <div class="fc-reason"></div>
  <div class="fc-decomp">${['速度梯度','对称部分','反对称部分'].map((m,i)=>`
    ${i?'<b>'+(i===1?'=':'+')+'</b>':''}
    <button type="button" data-mode="${i}"><strong>${names[i]}　${m}</strong>${matrix(i)}<small>${['δv = A δr','S = (A + Aᵀ) / 2','Ω = (A − Aᵀ) / 2'][i]}</small></button>`).join('')}
  </div>
  <div class="fc-meaning"></div>
  <details><summary>怎样从矩阵算出这一帧的立方体？</summary>
    <p>跟着微元中心平移。假设速度梯度在这段时间内保持不变，任意一条边都满足 dℓ/dt = Mℓ。选中的 M 可以是 A、S 或 Ω。经过 t 秒，沿第 j 个坐标轴的单位边变为 exp(tM) 的第 j 列。虚线表示初始形状，彩色实线表示同两条物质边。</p>
    <p data-length></p>
    <p>θ 由两条实际空间边算出，斜视时屏幕投影会改变。打开相对速度会显示各顶点相对两条彩边交点的瞬时速度，粉色箭长按 0.12 s 缩放。A = S + Ω 分解的是同一瞬间的速度，三种模式各自演化后的形状一般不能直接相加。</p>
  </details>
</section>`;

export function mountFluidLab(host) {
  host.innerHTML=markup;
  const q=s=>host.querySelector(s), all=s=>[...host.querySelectorAll(s)];
  const view=cubeView(q('canvas'));
  const toggles=Object.fromEntries(all('[data-show]').map(el=>[el.dataset.show,el.checked]));
  const clock=q('[data-time]'),select=q('[data-example]'),play=q('[data-play]');
  const sliders=all('[data-slider]'), edit=all('[data-cell]');
  let A,parts,M,mode=0,p=planes[0],diagonal=false,frame=0;
  let time=+clock.value;
  const selected=()=>diagonal?[0,4,8]:[p.a,p.b];

  function setExample(index) {
    const {a,b,i,j}=p;
    A=Array(9).fill(0);
    if(index<5) [A[a],A[b]]=[[1.2,.4],[1.2,0],[0,1.2],[1,1],[-1,1]][index];
    if(index===5){A[4*i]=1;A[4*j]=-1;}
    if(index===6) A[0]=A[4]=A[8]=.8;
    if(index!==7) diagonal=index>=5;
    select.value=index;
    mode=0;
    update();
  }

  function draw(reset=false) {
    const F=flow(M,time);
    view.render({F,p,M,...toggles},reset);
    const edges=[0,1,2].map(i=>column(F,i));
    const theta=angle(edges[p.i],edges[p.j])*180/Math.PI;
    q('.fc-read small').textContent=names[mode]+'  /  '+p.plane.toUpperCase()+' 边夹角';
    q('.fc-read strong').textContent='θ = '+fmt(theta,2)+'°';
    q('.fc-read span').textContent='V / V₀ = '+Math.exp(trace(M)*time).toFixed(3);
    q('[data-length]').textContent='当前 x、y、z 三条边的长度依次为初始值的 '+edges.map(e=>norm(e).toFixed(3)).join('、')+' 倍。';
    q('[data-clock]').textContent=time.toFixed(3)+' s';
    clock.value=time;
    q('[data-dashed]').hidden=!toggles.ghost;
  }

  function update(reset=false) {
    parts=split(A); M=parts[mode];
    const indices=selected();
    all('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.mode===mode));
    all('[data-plane]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.plane===(diagonal?3:planes.indexOf(p))));
    const tone=n=>!indices.includes(n)?'':diagonal?'green':n===p.a?'amber':'blue';
    edit.forEach((el,n)=>{
      el.dataset.tone=tone(n);
      el.setAttribute('aria-pressed',indices.includes(n));
      el.setAttribute('aria-label',derivative(n)+' = '+fmt(A[n])+' 每秒');
      el.lastElementChild.textContent=fmt(A[n]);
    });
    sliders.forEach((slider,i)=>{
      const label=slider.parentElement,n=indices[i];
      label.hidden=n===undefined;
      if(label.hidden)return;
      label.dataset.tone=tone(n);
      label.firstElementChild.textContent=derivative(n);
      slider.value=A[n];
      label.lastElementChild.textContent=fmt(A[n]);
    });
    parts.forEach((part,i)=>[...q('[data-matrix="'+i+'"]').children].forEach((el,n)=>{
      el.dataset.tone=tone(n);el.textContent=fmt(part[n]);
    }));
    q('.fc-legend .fc-blue').textContent=p.x+' 边 '+signed(M[p.b]);
    q('.fc-legend .fc-amber').textContent=p.y+' 边 '+signed(-M[p.a]);
    q('.fc-explain .fc-caption span').textContent=mode?'以下拆解完整运动 A · t = 0':'完整运动 A · t = 0';
    q('[data-flat]').textContent=p.plane+' 正视';
    explain();
    draw(reset);
  }
  function explain() {
    const {x,y,a,b,plane,axis}=p;
    const Aij=sym(a),Aji=sym(b),s=parts[1][a],w=parts[2][b];
    const live=q('.fc-live'),reason=q('.fc-reason'),meaning=q('.fc-meaning');
    const rate=(name,value,unit)=>`<div><span>${name}</span><b>${fmt(value)} ${unit}</b></div>`;
    const step=(title,text,formula)=>`<div><h3>${title}</h3><p>${text}</p><strong>${formula}</strong></div>`;
    const col=i=>'('+column(A,i).map(value=>fmt(value)).join(', ')+')ᵀ';
    const sub=(m,key)=>m+'<sub>'+key+'</sub>';
    const S=sub('S',plane),omega=sub('Ω',y+x);
    q('[data-question]').textContent=diagonal?'边长的变化怎样合成体积变化？':'为什么 '+derivative(a)+' 和 '+derivative(b)+' 要配成一组？';
    if(diagonal){
      live.innerHTML='<small>'+names[mode]+' · 三条单位边的初始伸长率</small>'+
        '<div class="fc-axial">'+[0,4,8].map(n=>axes[n/4]+' '+signed(M[n])).join('　')+'</div>'+
        rate('膨胀率 · tr '+names[mode],trace(M),'s⁻¹');
      reason.innerHTML=[0,1,2].map(i=>{
        const v=A[i*4];
        return step(axes[i]+' 边 · '+(v>0?'拉长':v<0?'缩短':'瞬时等长'),
          '第 '+(i+1)+' 列 '+col(i)+' 给出这条单位边两端的速度差。沿边分量决定瞬时伸长率。',derivative(i*4)+' = '+fmt(v)+' s⁻¹');
      }).join('');
      meaning.innerHTML=`<p>初始三边互相垂直。每条边的长度乘上 (1 + 对应的对角项 × dt)，三项相乘后保留一阶项，所以 V̇/V = ${sym(0)} + ${sym(4)} + ${sym(8)} = ${fmt(trace(A))} s⁻¹。Ω 的对角线恒为零。</p><p>试试「等体积拉伸」，一条边伸长，另一条缩短。两项相抵，体积比保持 1。</p>`;
      return;
    }
    const shear=M[a]+M[b],spin=(M[b]-M[a])/2;
    const direction=Math.abs(shear)<1e-8?'直角瞬时不变':shear>0?'直角收窄':'直角张开';
    const rotation=Math.abs(spin)<1e-8?'无自旋':spin>0?'正向自旋':'反向自旋';
    // Blue and orange track the signed angular speeds about the same oriented axis.
    const pos=v=>50+v*23;
    const left=pos(Math.min(M[b],-M[a])), width=Math.abs(shear)*23;
    live.innerHTML=`<small>${names[mode]} · 绕 ${axis} · ${direction}，${rotation}</small>
      <div class="fc-axis" aria-label="两边的初始转速。蓝点减橙点为剪切率，紫色中点为自旋。">
        <b aria-hidden="true">0</b><span style="left:${left}%;width:${width}%"></span>
        <i style="left:${pos(M[b])}%" class="fc-blue"></i>
        <i style="left:${pos(-M[a])}%" class="fc-amber"></i>
        <em style="left:${pos(spin)}%"></em>
      </div>`+
      rate('<span class="fc-op">蓝减橙</span>剪切率　'+symShort(mode,a)+' + '+symShort(mode,b),shear,'s⁻¹')+
      rate('<span class="fc-op">中点</span>自旋　('+symShort(mode,b)+' − '+symShort(mode,a)+') / 2',spin,'rad/s');
    reason.innerHTML=step('01　读两列，找两条边',
      `沿 <span class="fc-blue">${x} 边</span>走 ℓ，端点沿 ${y} 的速度差为 ${Aji}ℓ。经过 dt，这个方向的位移除以边长给出平面内的小转角 ${Aji} dt。`+
      `<br>沿 <span class="fc-amber">${y} 边</span>同理，但正的 ${Aij} 让它往 ${x} 偏，转向相反。`,
      `<span class="fc-blue">${x} 边 ${signed(A[b])}</span>　<span class="fc-amber">${y} 边 ${signed(-A[a])}</span> rad/s`)+
      step('02　看夹角，为什么相加？',
      `从 ${x} 转向 ${y} 为正。夹角 θ 等于橙边方向角减蓝边方向角。因此 θ̇ = (−${Aij}) − ${Aji}。两边都往直角里面偏时，缩小量自然相加。`,
      `−θ̇ = ${Aij} + ${Aji} = ${fmt(2*s)} s⁻¹`)+
      step('03　看共同转动，为什么相减？',
      `把两个带符号的转速取平均，相向倾斜的部分互相抵消，留下共同的自旋。绕 ${axis} 为正，沿此轴的涡量是自旋的两倍。`,
      `${omega} = (${Aji} − ${Aij}) / 2 = ${fmt(w)} rad/s`);
    meaning.innerHTML=`<p>把共同自旋从两条边分别扣掉，剩下的转速大小相等、方向相反，各承担一半的夹角变化。所以 ${S} = ${sub('S',y+x)} = ${fmt(s)} s⁻¹，而 ${sub('Ω',plane)} = −${omega}。</p>
      <p>沿 ${x}、${y} 的单位边分别读取 A 的第 ${p.i+1} 列 ${col(p.i)} 和第 ${p.j+1} 列 ${col(p.j)}。上面两种颜色标出了决定这个直角初始变化的两个分量。切换矩阵即可单独观察对应运动。</p>`;
  }
  function symShort(m,n) {
    return m===0?sym(n):names[m]+'<sub>'+axes[Math.floor(n/3)]+axes[n%3]+'</sub>';
  }
  function choose(index) {
    const changed=index!==3&&p!==planes[index];
    diagonal=index===3;
    if(changed||diagonal!==[5,6].includes(+select.value))select.value=-1;
    if(!diagonal)p=planes[index];
    update(changed);
  }
  all('[data-mode]').forEach(el=>el.onclick=()=>{mode=+el.dataset.mode;update();});
  all('[data-plane]').forEach(el=>el.onclick=()=>choose(+el.dataset.plane));
  edit.forEach((el,n)=>el.onclick=()=>{
    const index=planes.findIndex(({a,b})=>n===a||n===b);
    choose(index<0?3:index);
    sliders[selected().indexOf(n)].focus({preventScroll:true});
  });
  sliders.forEach((el,i)=>el.oninput=()=>{
    A[selected()[i]]=+el.value;
    select.value=-1;
    update();
  });
  select.onchange=()=>setExample(+select.value);
  q('[data-fit]').onclick=view.fit;
  q('[data-flat]').onclick=()=>view.home(true);
  q('[data-home]').onclick=()=>view.home();
  all('[data-show]').forEach(el=>el.onchange=()=>{toggles[el.dataset.show]=el.checked;draw();});
  function stop(){
    cancelAnimationFrame(frame);frame=0;play.textContent='▶ 演示';
  }
  clock.oninput=()=>{stop();time=+clock.value;draw();};
  play.onclick=()=>{
    if(frame){stop();play.textContent='▶ 继续';return;}
    if(time>=.4||play.textContent.includes('演示'))time=0;
    const start=performance.now()-time*8000;
    play.textContent='Ⅱ 暂停';
    function tick(now){
      time=Math.min(.4,Math.max(0,(now-start)/8000));
      draw();
      if(time<.4)frame=requestAnimationFrame(tick);
      else stop();
    }
    frame=requestAnimationFrame(tick);
  };
  setExample(0);
  return ()=>{stop();view.dispose();};
}

// Independent traction balance on a unit cube.
export function mountStressLab(host) {
  host.innerHTML='<h3>六面应力与净力</h3><p>调整各面应力列，拖动下方模型旋转观察。正面牵引为 τ·n，负面方向相反。面值独立变化用于演示力的积分，不代表任意组合都满足局部角动量平衡。</p><div data-stress></div><svg data-force viewBox="0 0 360 250" width="100%" style="touch-action:none;cursor:grab" role="img" aria-label="三维六面应力"></svg><p data-net></p>';
  let yaw=.65,pitch=.4;
  let faces=Array.from({length:6},(_,i)=>Array.from({length:3},(_,j)=>j===Math.floor(i/2)?1:0));
  const q=s=>host.querySelector(s), names=['x','y','z'];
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
    const net=[0,0,0], torque=[0,0,0];
    let html='<defs><marker id="fluid-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6Z" fill="#63c7c2"/></marker></defs>'+cube(zero,180,125,47,'currentColor');
    faces.forEach((f,i)=>{const axis=Math.floor(i/2),sign=i%2?-1:1,p=[0,0,0];p[axis]=sign;const t=f.map(v=>v*sign);t.forEach((v,j)=>net[j]+=v);const r=p.map(v=>v/2);torque[0]+=r[1]*t[2]-r[2]*t[1];torque[1]+=r[2]*t[0]-r[0]*t[2];torque[2]+=r[0]*t[1]-r[1]*t[0];t.forEach((v,j)=>{if(Math.abs(v)<.001)return;const end=p.slice();end[j]+=.38*v;html+=line(project(p,180,125,47),project(end,180,125,47),'#63c7c2','',true);});const pos=project(p.map(v=>v*1.35),180,125,47);html+=label(pos[0],pos[1],(sign>0?'+':'−')+names[axis]);});
    q('[data-force]').innerHTML=html;
    q('[data-net]').textContent='单位边长 1 m，净力密度 = ('+net.map(v=>v.toFixed(2)).join(', ')+') N/m³；中心净力矩 = ('+torque.map(v=>v.toFixed(2)).join(', ')+') N·m。假设每面牵引均匀。';
  }
  [q('[data-force]')].forEach(svg=>{let last=null;svg.onpointerdown=e=>{last=[e.clientX,e.clientY];svg.setPointerCapture(e.pointerId);};svg.onpointermove=e=>{if(!last)return;yaw+=(e.clientX-last[0])*.012;pitch=Math.max(-1.5,Math.min(1.5,pitch+(e.clientY-last[1])*.012));last=[e.clientX,e.clientY];draw();};svg.onpointerup=svg.onpointercancel=()=>last=null;});
  draw();
}
