// eta = y sqrt(U / (2 nu x)). Use the wall slope from the shooting solution.
// Integrate (f, f', f'') once. Changing x only changes the vertical scale.
export function blasiusProfile(step = 0.01) {
  const derivative = ([f, u, s]) => [u, s, -f*s];
  const advance = (a, k, dt) => a.map((v, j) => v + dt*k[j]);
  let state = [0, 0, 0.469599988361];
  const points = [];
  for (let i = 0; i <= Math.round(9 / step); i++) {
    points.push({eta: i*step, r: state[1]});
    const a = derivative(state);
    const b = derivative(advance(state, a, step/2));
    const c = derivative(advance(state, b, step/2));
    const d = derivative(advance(state, c, step));
    state = state.map((v, j) => v + step*(a[j] + 2*b[j] + 2*c[j] + d[j])/6);
  }
  return points;
}

// U = 3 m/s, nu = 1.5e-5 m²/s. The first station is 10 cm from the edge.
export const heightMM = (eta, cm) => 1000*eta*Math.sqrt(2*1.5e-5*(cm/100)/3);

function mount(panel) {
  const points = blasiusProfile();
  const colors = ['#65ddd0','#aabaff','#ffd18a'];
  const $ = sel => panel.querySelector(sel);
  panel.innerHTML = `
    <style>
    #profile-demo {font-variant-numeric:tabular-nums;container-type:inline-size}
    #profile-demo .bs-head,#profile-demo .bs-key {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
    #profile-demo .bs-head strong{font-size:17px;color:#eff8ff}
    #profile-demo button{font:inherit;font-size:14px;cursor:pointer;background:#193639;color:#99f4e3;border:1px solid #54baae;border-radius:8px;padding:7px 12px}
    #profile-demo button:hover{background:#245054}
    #profile-demo .bs-key{justify-content:flex-start;gap:6px 18px;font-size:14px;margin:12px 0}
    #profile-demo .bs-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
    #profile-demo figure{margin:0;min-width:0}
    #profile-demo figcaption{font-size:14px;color:#d4e5f2}
    #profile-demo svg{width:100%;margin:4px 0 10px;max-width:none;touch-action:pan-y;cursor:crosshair}
    #profile-demo .bs-controls{border-top:1px solid #334956;padding-top:12px}
    #profile-demo input{margin:3px 0;cursor:pointer}
    #profile-demo .bs-calc{background:#192e3d;padding:12px 14px;border-radius:8px;line-height:1.75;color:#d9e8f4;font-size:15px;overflow-wrap:anywhere}
    #profile-demo .bs-calc b{color:#86e7d8}
    #profile-demo .bs-heights{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14px;margin-top:5px}
    @container (max-width:510px){#profile-demo .bs-two{grid-template-columns:1fr;gap:4px}#profile-demo .bs-key{gap:4px 10px;font-size:13px}}
    </style>
    <div class="bs-head"><strong>用一条曲线查三个截面的速度</strong><button type="button">演示重合</button></div>
    <div class="bs-key"></div>
    <div class="bs-two">
      <figure><figcaption>① 实际高度 y（mm）</figcaption><svg role="img"></svg></figure>
      <figure><figcaption id="bs-title">② 相似坐标 η = y / (√2 ℓ)</figcaption><svg role="img"></svg></figure>
    </div>
    <div class="bs-two bs-controls">
      <label for="station">C 距前缘 x <output for="station"></output><input id="station" type="range" min="10" max="100" step="1" value="90"></label>
      <label for="bs-y">C 离壁高度 y <output for="bs-y"></output><input id="bs-y" type="range" min="0" max="13" step=".01" value="3"></label>
    </div>
    <div class="bs-calc" aria-live="polite"></div>`;
  const graphs = [...panel.querySelectorAll('svg')];
  const station = $('#station'), height = $('#bs-y');
  const outputs = panel.querySelectorAll('output');
  const caption = document.getElementById('profile-caption');
  caption.textContent = '拖动 C 的位置，观察同一高度的速度怎样变化。也可以点右图选一个 η，看三个截面在哪里达到相同速度。取 U∞ = 3 m/s，ν = 1.5 × 10⁻⁵ m²/s。图中共用的 g 来自下文的 Blasius 数值解。';
  panel.hidden = caption.hidden = false;
  let frame, progress = 1;
  const name = i => 'ABC'[i];
  const tint = (i,s) => `<span style="color:${colors[i]}">${s}</span>`;
  function draw() {
    const cm = +station.value;
    const mm = +height.value;
    const stations = [10,40,cm], scales = stations.map(x=>heightMM(1,x));
    const eta = mm/scales[2], n = Math.min(899,Math.floor(eta*100));
    const ratio = eta>=9 ? 1 : points[n].r + (points[n+1].r-points[n].r)*(eta*100-n);
    const top = Math.max(4,Math.ceil(eta));
    if (progress === 1) {
      outputs[0].value = cm+' cm';
      outputs[1].value = mm.toFixed(2)+' mm';
      $('.bs-key').innerHTML = stations.map((x,i)=>tint(i, name(i)+' · '+x+' cm')).join('');
      $('.bs-calc').innerHTML = `C 点　η ≈ ${mm.toFixed(2)} / ${scales[2].toFixed(3)} ≈ <b>${eta.toFixed(3)}</b>　→　g(η) ≈ <b>${ratio.toFixed(3)}</b><br>
        同一 η 对应同一速度，u = U∞ g(η) ≈ <b>${(3*ratio).toFixed(3)} m/s</b>
        <div class="bs-heights">${scales.map((d,i)=>tint(i,name(i)+'　'+(eta*d).toFixed(2)+' mm')).join('')}</div>`;
    }
    $('#bs-title').textContent = progress===1 ? '② 相似坐标 η = y / (√2 ℓ)' : '② 各自除以 √2 ℓ(x)';
    graphs.forEach((svg,k)=>{
      if (!k && progress!==1) return;
      const t = k ? progress : 0;
      const w = Math.max(200, Math.round(svg.getBoundingClientRect().width));
      const b = w<300 ? 176 : 213, right=w-16;
      const X = r=>32+(right-32)*r;
      const ymax = Math.max(14,2*Math.ceil(eta*Math.max(...scales)/2));
      const Y = (e,i)=> b-(b-14)*e*((1-t)*scales[i]/ymax+t/top);
      svg.setAttribute('viewBox',`0 0 ${w} ${b+31}`);
      svg.dataset.max = k ? top : ymax;
      svg.dataset.base = b;
      let html = '';
      for(let j=0;j<=4;j++){
        const a=j/4, y=b-(b-14)*a;
        html+=`<path d="M32 ${y}H${right} M${X(a)} 14V${b}" stroke="#304958"/>
        <text x="26" y="${y+4}" text-anchor="end">${t===1||!k ? a*(k?top:ymax):''}</text>
        <text x="${X(a)}" y="${b+17}" text-anchor="middle">${a}</text>`;
      }
      html+=`<text x="42" y="27">u / U∞ →</text><path d="M32 14V${b}H${right}" fill="none" stroke="#90aab9"/>`;
      const xx=X(ratio);
      html+=`<path d="M${xx} ${b}V${Math.min(...scales.map((_,i)=>Y(eta,i)))}" stroke="#c1d9e6" stroke-dasharray="3 4"/>`;
      scales.forEach((_,i)=>{
        if(t===1 && i!==2) return;
        let path='M32 '+b;
        for(let j=2;j<points.length;j+=2){
          const p=points[j], y=Y(p.eta,i);
          if(y<14) break;
          path+='L'+X(p.r).toFixed(2)+' '+y.toFixed(2);
        }
        const color=t===1?'#87e6d9':colors[i];
        html+=`<path d="${path}V14" fill="none" stroke="${color}" stroke-width="2.6"/>`;
      });
      scales.forEach((_,i)=>{
        const yy=Y(eta,i);
        html+=`<path d="M32 ${yy}H${xx}" stroke="${colors[i]}" stroke-dasharray="3 4" opacity=".65"/>
          <circle cx="${xx}" cy="${yy}" r="${7-i*2}" fill="${colors[i]}" stroke="#11202d" stroke-width=".8"/>`;
      });
      if(t===1) html+=`<text x="42" y="46" style="fill:#87e6d9;paint-order:stroke;stroke:#111e2a;stroke-width:3">g(η) ≈ ${ratio.toFixed(3)}</text>`;
      svg.innerHTML=html;
      svg.setAttribute('aria-label',k?'三个截面共用一条曲线，速度比 '+ratio.toFixed(3):'等速点高度（毫米）'+scales.map(d=>(eta*d).toFixed(2)).join('、'));
    });
  }
  function update(){cancelAnimationFrame(frame);progress=1;draw()}
  for(const slider of [station,height]) slider.addEventListener('input',update);
  graphs.forEach((svg,k)=>svg.addEventListener('click',event=>{
    const rect=svg.getBoundingClientRect(), b=+svg.dataset.base;
    const fraction=(b-(event.clientY-rect.top)*(b+31)/rect.height)/(b-14);
    height.value= Math.max(0,Math.min(1,fraction))*svg.dataset.max*(k?heightMM(1,+station.value):1);
    update();
  }));
  function replay(){
    cancelAnimationFrame(frame);
    const start=performance.now();
    function tick(now){
      const f=Math.min(1,Math.max(0,(now-start-300)/1400));
      progress=f*f*(3-2*f);
      draw();
      if(f<1) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  $('button').addEventListener('click',replay);
  new ResizeObserver(draw).observe(panel);
  draw();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.intersectionRatio>=.45)){observer.disconnect();replay()}
    },{threshold:.45});
    observer.observe(panel);
  }
}

const panel = globalThis.document?.getElementById('profile-demo');
if (panel) mount(panel);
