import {sample,profile,integrals,weights,D,U,mu} from './boundary-profile-model.mjs';

const $ = id=>document.getElementById(id);
const presets=[...document.querySelectorAll('[data-g]')];
const colors=['#74e3d2','#95bcff','#ffcc84'];
const fmt=(x,d=2)=>Number(x.toFixed(d)).toFixed(d).replace('-','−');
const mm=z=>fmt(z*D*1000)+' mm';
const line=(x,y,a,b,stroke,dash='')=>`<path d="M${x} ${y}L${a} ${b}" stroke="${stroke}" stroke-dasharray="${dash}"/>`;
const label=(x,y,s,anchor='middle',cls='')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${s}</text>`;
const dot=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="4" fill="${c}" stroke="#0a1119" stroke-width="1.5"/>`;
let integral=false, area=false, snapF=false, probe=.25, g=6;
const config=[
  ['速度 u','m/s',[-2,0,5,10],1],
  ['斜率 uᵧ','10³ s⁻¹',[-2,0,2,4,6,8],1000],
  ['二阶导数 uᵧᵧ','10⁶ m⁻¹s⁻¹',[-6,-3,0,3,6,9],1e6]
];
function draw(panel,i,m) {
  const box=panel.querySelector('svg');
  const w=Math.max(224,Math.round(panel.clientWidth-18)), h=Math.min(264,Math.round(w*.74));
  const top=25, bottom=h-35, left=34, right=w-17;
  const [name,unit,ticks,scale]=integral?
    [['位移 · 1 − r','动量 · r(1 − r)','能量 · r(1 − r²)'][i],'积分权重',[-.2,0,.25,.5,.75,1],1]:config[area?0:i];
  const valueAt=z=>integral?weights(z,g)[i]:sample(z,g)[area?0:i]/scale;
  const low=ticks[0],high=ticks.at(-1), color=colors[i];
  const X=z=>left+(right-left)*z;
  const Y=v=>bottom-(v-low)/(high-low)*(bottom-top);
  box.setAttribute('viewBox',`0 0 ${w} ${h}`);
  box.setAttribute('aria-label',(area?['剖面亏损','等面积矩形'][i]:name)+' 随高度 y 变化，横轴单位毫米');
  panel.style.setProperty('--ink',color);
  const title=area?['速度亏损 Uₑ − u','等面积矩形'][i]:name;
  const value=integral?fmt(valueAt(probe),3):area?(i?fmt(m.displacement*1000)+' mm':fmt(U-sample(probe,g)[0])+' m/s'):fmt(sample(probe,g)[i]/scale)+(i?' × ':' ')+unit;
  panel.querySelector('strong').textContent=title;
  panel.querySelector('output').textContent=value;
  const zero=Y(0);
  let s='';
  for(let k=0;k<=5;k++){
    const x=X(k/5);
    s+=line(x,top,x,bottom,'#253648')+label(x,bottom+16,k);
  }
  for(const v of ticks)s+=line(left,Y(v),right,Y(v),v?'#253648':'#708397')+label(left-7,Y(v)+4,v,'end');
  s+=label(w/2,h-3,'y  /  mm')+label(left,15,area?'u  /  m/s':unit,'start');
  const path=Array.from({length:151},(_,k)=>{
    const z=k/150;
    return (k?'L':'M')+X(z).toFixed(2)+' '+Y(valueAt(z)).toFixed(2);
  }).join('');
  if(area&&i===1){
    const width=X(m.displacement/D)-left;
    s+=`<rect x="${left}" y="${Y(U)}" width="${width}" height="${zero-Y(U)}" fill="${color}" fill-opacity=".26" stroke="${color}"/>`;
    s+=label(left+width/2,Y(5),'δ*','middle','label');
    s+=`<path d="${path}" fill="none" stroke="#71839a" stroke-dasharray="4 4"/>`;
  } else {
    if(area) s+=`<path d="${path} L${right} ${top} H${left} Z" fill="${color}" opacity=".21"/>`;
    else s+=`<path d="${path} L${right} ${zero} H${left} Z" fill="${color}" opacity=".08"/>`;
    s+=`<path d="${path}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round"/>`;
    if(m.inflection!==null&&!area&&!integral){
      const x=X(m.inflection),y=Y(sample(m.inflection,g)[i]/scale);
      s+=dot(x,y,colors[2])+label(x+7,y-9,'F','start','label');
    }
    const x=X(probe),y=Y(valueAt(probe));
    if(area){
      const x99=X(m.delta99/D);
      s+=line(x99,top,x99,zero,colors[2],'3 3')+label(x99,15,'δ₉₉');
      s+=line(x,top,x,y,color);
    }else if(!i&&!integral){
      // Tangent in physical y coordinates; clip the segment at the plot bounds.
      const [u,slope]=sample(probe,g), ends=[-.18,.18].map(d=>{
        let z=Math.max(0,Math.min(1,probe+d));
        const v=u+slope*D*(z-probe);
        if(v>high||v<low)z=probe+((v>high?high:low)-u)/(slope*D);
        return [X(z),Y(u+slope*D*(z-probe))];
      });
      s+=line(...ends[0],...ends[1],'#fff');
      if(g>12){
        const min=(g-12)/(24+4*g);
        const speed=sample(min,g)[0];
        s+=dot(X(min),Y(speed),'#ff938f')+label(X(min)+8,zero+17,fmt(speed,3)+' m/s','start');
      }
    }
    s+=line(x,top,x,bottom,'#d7e2eb','3 4')+dot(x,y,'#fff');
  }
  box.innerHTML=s;
  if(area&&i===1){box.style.cursor='default';return}
  box.onpointerdown=box.onpointermove=e=>{
    if(e.type==='pointermove'&&!(e.buttons&1))return;
    if(e.type==='pointerdown')box.setPointerCapture(e.pointerId);
    const px=new DOMPoint(e.clientX,e.clientY).matrixTransform(box.getScreenCTM().inverse()).x;
    setProbe((px-left)/(right-left));
  };
}
function setProbe(z,snap=false){
  snapF=snap;
  probe=Math.min(1,Math.max(0,z));
  render();
}
function render(){
  const m=profile(g),p=fmt(m.gradient,2)+' Pa/m';
  if(snapF&&m.inflection!==null)probe=m.inflection;
  else snapF=false;
  $('gradient').value=g;
  $('pressure').textContent=p;
  $('gradient').setAttribute('aria-valuetext',p);
  $('position').textContent=mm(probe);
  $('height').value=Math.round(1000*probe);
  $('height').setAttribute('aria-valuetext',mm(probe));
  for(const b of presets)b.setAttribute('aria-pressed',Number(b.dataset.g)===g);
  $('inflect').hidden=m.inflection===null||area||integral;
  $('inflect').setAttribute('aria-pressed',snapF);
  $('wall').setAttribute('aria-pressed',probe===0);
  $('state').textContent=g<0?'顺压 · 外流加速':g===0?'零压梯度 · 外流匀速':g<12?'逆压 · 仍然附着':g===12?'逆压 · 临界分离':'逆压 · 回流示意';
  $('question').textContent=integral?'同一高度，对三种厚度的贡献一样吗？':area?'同样的流量亏损，等效壁面抬高多少？':g<0?'速度在增加，为什么斜率在减小？':g===0?'壁面二阶导数为零，摩擦也为零吗？':g<12?'剖面已经有拐点，流动分离了吗？':g===12?'壁面切线变平，剪应力是多少？':'近壁速度在哪一段变成负值？';
  [...$('plots').children].filter(el=>!el.hidden).forEach((el,i)=>draw(el,i,m));
  const sums=integrals(g);
  const metrics=integral?[
    ['位移厚度 δ*',mm(sums.displacement/D)],['动量厚度 θ',mm(sums.theta/D)],['能量厚度 δᴇ',mm(sums.energy/D)]
  ]:area?[
    ['恢复高度 δ₉₉',mm(m.delta99/D)],['位移厚度 δ*',mm(m.displacement/D)],['单位宽度流量亏损',fmt(U*m.displacement*1000)+' L/(s·m)']
  ]:[
    ['壁面斜率 uᵧ(0)',fmt(m.wall[1],1)+' s⁻¹'],['壁面剪应力 τw',fmt(m.shear*1000,2)+' mPa'],['拐点高度 y(F)',m.inflection===null?'无内部拐点':mm(m.inflection)]
  ];
  $('metrics').innerHTML=metrics.map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('');
  const context=g<0?'近壁速度增长很快，斜率从壁面向外减小。压力沿程降低，壁面二阶导数为负。':g===0?'壁面二阶导数为零，但一阶导数仍为正。切换到壁面，比较第二、三幅图的读数。':g<12?'F 处二阶导数变号，一阶导数达到峰值。壁面斜率仍为正，近壁流体仍在向前运动。':g===12?'壁面速度和斜率同时为零。此时拐点 F 仍在壁面上方，两个判据对应不同位置。':'壁面剪应力变为负值，靠近壁面的流体反向运动。这里只延拓多项式来示意回流，不能用于分离后的定量预测。';
  const numeric=integral
    ? 'H = '+fmt(sums.displacement*1000,3)+' mm ÷ '+fmt(sums.theta*1000,3)+' mm ≈ '+fmt(sums.H,2)+'。探针处 r = '+fmt(sample(probe,g)[0]/U,3)+'。'
    :area
      ? 'δ* = '+fmt(U*m.displacement*1000,3)+' × 10⁻³ m²/s ÷ '+U+' m/s ≈ '+fmt(m.displacement*1000,3)+' mm。'
      : 'τw = '+fmt(mu*1e5,1)+' × 10⁻⁵ Pa·s × ('+fmt(m.wall[1],1)+' s⁻¹) ≈ '+fmt(m.shear*1000,2)+' mPa。';
  $('explain').textContent=numeric+(integral||area?(g>12?' 回流段仅作数学延拓示意。':''):context);
}
function mode(reset=false){
  integral=location.hash==='#integrals';
  area=location.hash==='#area';
  if(reset)g=location.hash==='#separation'?12:integral?0:6;
  for(const a of document.querySelectorAll('#modes a')){
    if(a.hash===(integral?'#integrals':area?'#area':'#profile'))a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  $('plots').classList.toggle('area',area);
  const view=integral?'integrals':area?'area':'profile';
  // Keep the typeset equations mounted while switching views or sampling.
  $('plots').lastElementChild.hidden=area;
  for(const el of document.querySelectorAll('.bl [data-view]'))el.hidden=el.dataset.view!==view;
  $('legend').textContent=integral?'r = u/Uₑ 是当地速度比。图上方读探针处的权重，曲线与零轴之间的带符号面积给出厚度。':area?'横轴 y 是离壁高度，纵轴 u 是速度。外缘速度 Uₑ = 10 m/s，两块着色区域等面积。':'横轴 y 是离壁高度，纵轴依次是速度、斜率和斜率的变化率。白点是同一高度的读数，壁面在最左端。';
  $('guideText').textContent=integral?'先把探针移到壁面，再往外拖。动量权重在 r = 0.5 时最大，能量权重在 r = 1/√3 时最大。零压梯度下本近似给出 H ≈ 2.55，讲义的层流参考值约为 2.6。':area?'拖动探针，观察绿色竖线的长度。再提高逆压梯度，比较蓝色矩形的宽度与 δ₉₉ 的变化。':'点按或拖动图上的白点，白色短线给出速度曲线的切线。先找拐点 F，再回到壁面比较斜率。调节压力梯度时，观察 τw 何时变号。';
  $('lesson').href='./boundary-profiles.html#'+(integral?'momentum':area?'thickness':g===12?'separation':'profiles');
  if(reset)setProbe(g===12?0:integral ? .25 : .1);
  else render();
}
$('height').oninput=e=>setProbe(+e.target.value/1000);
$('gradient').oninput=e=>{g=+e.target.value;render()};
for(const b of presets)b.onclick=()=>{g=+b.dataset.g;setProbe(!area&&!integral&&g>=12?0:probe)};
$('wall').onclick=()=>setProbe(0);
$('inflect').onclick=()=>setProbe(profile(g).inflection,true);
$('reset').onclick=()=>mode(true);
window.addEventListener('hashchange',()=>mode(location.hash==='#separation'));
mode(true);
let width=0;
new ResizeObserver(([entry])=>{
  if(entry.contentRect.width!==width){width=entry.contentRect.width;render()}
}).observe($('plots'));
