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
  const atOne = points.find(p => p.eta === 1).r;
  const svg = panel.querySelector('svg');
  const slider = panel.querySelector('#station');
  const controls = panel.querySelectorAll('[data-mode]');
  let mode = 'height';
  const colors = ['#69d9cc', '#f1ce8d'];
  panel.hidden = false;
  document.getElementById('profile-caption').hidden = false;
  panel.querySelector('#ratio').textContent = atOne.toFixed(3);

  function draw() {
    const cm = Number(slider.value);
    const scaled = mode === 'eta';
    const width = Math.max(220, Math.round(svg.getBoundingClientRect().width));
    const right = width - 18;
    const bottom = 236;
    const x = r => 36 + (right-36)*r;
    const maxY = scaled ? 4 : 12;
    const y = value => bottom - (bottom-42)*value/maxY;
    svg.setAttribute('viewBox', '0 0 '+width+' 278');
    let markup = '<text x="5" y="16">'+ (scaled ? 'η' : 'y (mm)') +'</text>';
    for (let i = 0; i <= 4; i++) {
      const h = maxY*i/4, xx = x(i/4), yy = y(h);
      markup += `<path d="M36 ${yy}H${right} M${xx} 42V${bottom}" stroke="#304857" fill="none"/>
        <text x="27" y="${yy+4}" text-anchor="end">${h}</text>
        <text x="${xx}" y="253" text-anchor="middle">${i/4}</text>`;
    }
    markup += `<path d="M36 42V${bottom}H${right}" fill="none" stroke="#90aab9"/>
      <text x="${x(.5)}" y="274" text-anchor="middle">u / U∞</text>`;
    [10, cm].forEach((station, i) => {
      const scale = scaled ? 1 : heightMM(1, station);
      const legend = width - 164 + i*82;
      const dash = i ? 'stroke-dasharray="6 5"' : '';
      let path = 'M36 '+bottom;
      for (const p of points) {
        if (p.eta*scale > maxY) break;
        path += ' L'+x(p.r).toFixed(2)+' '+y(p.eta*scale).toFixed(2);
      }
      if (9*scale < maxY) path += ' V42';
      markup += `<path d="M${legend} 13h25" stroke="${colors[i]}" stroke-width="2.5" ${dash}/>
        <text x="${legend+31}" y="17">${station} cm</text>
        <path d="${path}" stroke="${colors[i]}" stroke-width="${i ? 2.5 : 3.5}" ${dash} fill="none"/>
        <circle cx="${x(atOne)}" cy="${y(scale)}" r="${i ? 3 : 5.5}" fill="${colors[i]}"/>`;
    });
    svg.innerHTML = markup;
    const together = scaled || cm === 10;
    svg.setAttribute('aria-label', '10 cm 和 '+cm+' cm 截面的速度比随'+
      (scaled ? '相似坐标' : '高度')+'的变化。'+(together ? '两条曲线重合。' : '下游达到相同速度比的位置更高。'));
    panel.querySelector('#station-value').value = cm+' cm';
    slider.setAttribute('aria-valuetext', cm+' 厘米');
    panel.querySelector('#heights').textContent = '1.00 / '+heightMM(1, cm).toFixed(2)+' mm';
  }
  for (const button of controls) button.addEventListener('click', () => {
    mode = button.dataset.mode;
    for (const other of controls) other.setAttribute('aria-pressed', String(other === button));
    draw();
  });
  slider.addEventListener('input', draw);
  new ResizeObserver(draw).observe(panel);
  draw();
}

const panel = globalThis.document?.getElementById('profile-demo');
if (panel) mount(panel);
