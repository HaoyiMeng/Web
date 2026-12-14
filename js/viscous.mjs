// Velocity is scaled with U for moving plates and with the centre speed for fixed plates.
export function plateProfile(eta, pressure, fixed = false) {
  return fixed ? 1 - eta * eta : eta + pressure * (1 - eta * eta);
}
export function pipeFractions(a) {
  const area = a * a;
  return {area, flow: area * (2 - area), speed: 1 - area};
}

const sea = '#78e1cc', gold = '#ffcf88', grid = '#466175';
const line = (x,y,X,Y,color=grid,width=1) =>
  '<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+color+'" stroke-width="'+width+'"/>';
const dot = (x,y) => '<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="'+gold+'"/>';
const label = (x,y,text,anchor='middle') =>
  '<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+text+'</text>';
const stat = (title,value) => '<span>'+title+' <b>'+value+'</b></span>';
function curve(point) {
  const points = Array.from({length:121},(_,i)=>point(i/120).join(',')).join(' ');
  return '<polyline points="'+points+'" fill="none" stroke="'+sea+'" stroke-width="2.4"/>';
}
function arrow(x,y,end,color) {
  if (Math.abs(end-x)<2) return '';
  const base = end - Math.sign(end-x)*Math.min(5,Math.abs(end-x));
  return line(x,y,end,y,color,1.3)+line(base,y-2.5,end,y,color,1.3)+line(base,y+2.5,end,y,color,1.3);
}

function plates(el, input, output, svg, result) {
  const presets = el.querySelectorAll('button');
  let fixed = false;
  function draw() {
    const p = Number(input.value);
    const scale = fixed ? 'uₘₐₓ' : 'U';
    output.value = fixed ? 'U = 0，P 未定义' : p.toFixed(2);
    input.disabled = fixed;
    presets.forEach(b => b.setAttribute('aria-pressed', b.dataset.preset === (fixed ? 'fixed' : String(p))));
    const x = e => 184 + 69 * plateProfile(e,p,fixed);
    const y = e => 110 - e*80;
    let s = label(12,17,'y/h','start') + label(12,34,'+1','start') + label(12,114,'0','start') + label(12,194,'−1','start');
    for(let i=-2;i<=2;i++){
      const X = 184+69*i;
      s += line(X,30,X,196,i ? '#253948' : '#8298a7') + label(X,211,i);
    }
    s += label(184,231,'速度  u / '+scale) + line(31,110,341,110);
    for(const e of [-1,1]){
      s += line(31,y(e),341,y(e),'#a6bace',3);
      if(!fixed) s += arrow(184,y(e)-e*11,x(e),gold);
    }
    for(let j=-7;j<=7;j++){
      const e = j/8;
      s += arrow(184,y(e),x(e),x(e)<184 ? gold : sea);
    }
    svg.innerHTML = s + curve(t=>[x(2*t-1),y(2*t-1)]) + dot(x(0),y(0));
    result.innerHTML = stat('中心速度',(fixed ? 1 : p).toFixed(2)+' '+scale)
      + stat('平均速度',((fixed ? 1 : p)*2/3).toFixed(3)+' '+scale)
      + stat('净流向',fixed || p>0 ? '向右' : p<0 ? '向左' : '流量抵消');
  }
  presets.forEach(b=>b.addEventListener('click',()=>{
    fixed = b.dataset.preset === 'fixed';
    if (!fixed) input.value = b.dataset.preset;
    draw();
  }));
  input.addEventListener('input',draw);
  draw();
}

function pipe(input,output,svg,result) {
  function draw() {
    const a = Number(input.value);
    const {area,flow,speed} = pipeFractions(a);
    output.value = a.toFixed(2);
    const x=202+138*a, y=145-115*speed;
    svg.innerHTML = label(81,14,'圆截面')+label(271,14,'局部速度  u / uₘₐₓ')
      + '<circle cx="81" cy="89" r="63" stroke="#7993ad" fill="#172f44"/>'
      + '<circle cx="81" cy="89" r="'+(63*a)+'" fill="#235657" stroke="'+sea+'"/>'
      + line(81,89,81+63*a,89,gold,2)+dot(81+63*a,89)+label(81,172,'内圈半径  aR')
      + line(202,30,202,145)+line(202,145,340,145)+line(202,30,340,30,'#263f52')
      + label(191,34,'1')+label(202,161,'0')+label(340,161,'1')+label(271,172,'r / R')
      + line(x,145,x,y,gold)+line(202,y,x,y,gold)
      + curve(t=>[202+138*t,145-115*(1-t*t)])+dot(x,y);
    const pct = v => (100*v).toFixed(2)+'%';
    result.innerHTML = stat('内圈面积',pct(area))+stat('内圈流量',pct(flow))+stat('局部速度',pct(speed)+' uₘₐₓ');
  }
  input.addEventListener('input',draw);
  draw();
}

if (typeof document !== 'undefined') {
  for (const el of document.querySelectorAll('[data-flow]')) {
    const parts = ['input','output','svg','.vf-result'].map(selector=>el.querySelector(selector));
    if(el.dataset.flow==='plates') plates(el,...parts);
    else pipe(...parts);
    el.hidden = false;
  }
}
