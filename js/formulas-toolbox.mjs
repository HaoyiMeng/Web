// The same four derivatives feed all three readings of the planar flow.
const readings = [
  {id:'vector-gradient',label:'梯度',cells:[0,1,2,3],result:'∇v 记录四个偏导数',text:'一行对应一个速度分量，一列对应一个方向。例如右上角的 −1 表示沿 +y 走一步，水平速度减少 1。'},
  {id:'divergence',label:'散度',cells:[0,3],result:'∇·v = 2 + (−2) = 0',text:'主对角线相加。沿 x 的伸长和沿 y 的压缩恰好抵消，微元面积不变。'},
  {id:'curl',label:'旋度',cells:[2,1],result:'(∇×v)₃ = 3 − (−1) = 4',text:'左下减右上。微元逆时针旋转，角速度为涡量的一半。这个流场同时满足散度为零、旋度非零。'},
];
function comparison() {
  const values = [['∂u/∂x','2'],['∂u/∂y','−1'],['∂v/∂x','3'],['∂v/∂y','−2']];
  return `<section class="nb-compare" aria-label="速度梯度矩阵对照">
    <h2>同一个速度场，三种读法</h2>
    <p class="nb-field"><span>u = 2x − y</span><span>v = 3x − 2y</span></p>
    <div class="nb-modes" role="group" aria-label="选择运算">${readings.map((m,i)=>`<button type="button" aria-pressed="${i===1}">${m.label}</button>`).join('')}</div>
    <div class="nb-matrix">${values.map(([term,value])=>`<div><span>${term}</span><b>${value}</b></div>`).join('')}</div>
    <div aria-live="polite" aria-atomic="true"><strong class="nb-result"></strong><p class="nb-explain"></p></div>
    <a class="nb-deep"></a>
  </section>`;
}
export function mountComparison(root) {
  const panel=root.querySelector('.nb-compare');
  const buttons=panel.querySelectorAll('button');
  function show(index) {
    const m=readings[index];
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    panel.querySelectorAll('.nb-matrix div').forEach((el,i)=>el.classList.toggle('is-used',m.cells.includes(i)));
    panel.querySelector('.nb-result').textContent=m.result;
    panel.querySelector('.nb-explain').textContent=m.text;
    const link=panel.querySelector('.nb-deep');
    link.href='#vector-tools/'+m.id;
    link.textContent='查看'+m.label+'的完整计算 →';
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>show(i)));
  show(1);
}

export function renderToolbox(item,topic,{escape,equations}) {
  const groups=item.operatorGroups;
  const href=g=>'#'+item.id+'/'+g.id;
  const arrow='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.5 10.5 8 6 12.5"/></svg>';
  const links=groups.map(g=>`<a href="${href(g)}"${topic===g?' aria-current="page"':''}>
      <span class="nb-sign">${escape(g.symbol)}</span>
      <span><strong>${escape(g.title)}</strong>${topic?'':`<small>${escape(g.description)}</small>`}</span>
      ${topic?'':`<span class="nb-type">${escape(g.type)}</span>${arrow}`}
    </a>`).join('');
  const notes=`<details class="nb-more"><summary>符号、下标与适用条件</summary>
      ${equations(item.equations)}
      <dl class="formula-term-list">${item.terms.map(([key,value])=>`<dt>${escape(key)}</dt><dd>${escape(value)}</dd>`).join('')}</dl>
      <ul>${item.conditions.map(t=>`<li>${escape(t)}</li>`).join('')}</ul></details>`;
  if(!topic) return `<div class="nb nb-index">
    <h1 class="formula-title" id="formula-title" tabindex="-1">${escape(item.name)}</h1>
    <p class="nb-intro">∇·a 求向量场的散度，(a·∇)f 求沿 a 的变化率。留意点号的位置和求导对象。</p>
    <div class="nb-layout">
      <nav class="nb-list" aria-label="运算索引">${links}</nav>
      ${comparison()}
    </div>
    <div class="nb-rules">${notes}
    <details class="nb-more"><summary>参考资料</summary><ul>${item.sources.map(s=>`<li><a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.title)}</a></li>`).join('')}</ul></details></div>
    <nav class="formula-related" aria-label="相关公式"><a href="#gauss">高斯定理</a><a href="#stokes">斯托克斯定理</a><a href="#reynolds-transport">雷诺输运定理</a><a href="#momentum">动量守恒</a></nav>
  </div>`;
  const next=groups.find(g=>g.id===topic.next);
  const heading=(n,title)=>`<h2><span aria-hidden="true">0${n}</span>${title}</h2>`;
  return `<div class="nb nb-topic">
    <header class="nb-head">
      <span class="nb-mark" aria-hidden="true">${escape(topic.symbol)}</span>
      <div>
        <h1 class="formula-title" id="formula-title" tabindex="-1">${escape(topic.title)}</h1>
        <p lang="it">${escape(topic.italian)}</p>
      </div>
      <button class="nb-switch" type="button" aria-expanded="false" aria-controls="nb-rail">切换运算${arrow}</button>
    </header>
    <nav class="nb-rail" id="nb-rail" aria-label="切换运算">
      <a class="nb-home" href="#${item.id}">${arrow}运算索引</a>
      <div class="nb-list">${links}</div>
    </nav>
    <div class="nb-body">
      <section>
        <div class="nb-line">${heading(1,'计算方法')}<span class="nb-type">${escape(topic.type)}</span></div>
        <p>${escape(topic.method)}</p>
        ${equations([topic.formula])}
      </section>
      <section>
        ${heading(2,'例题')}
        <p>${escape(topic.problem)}</p>
        ${equations([topic.work])}
        <p>${escape(topic.answer)}</p>
        <a class="nb-next" href="${href(next)}">对照看 · ${escape(next.title)}${arrow}</a>
      </section>
      <section>
        ${heading(3,'运算规则与例子')}
        <div class="nb-rules">
          ${topic.rules.map(rule=>`<details class="nb-more">
            <summary>${escape(rule.title)}</summary>
            ${equations(rule.equations)}
            <p>${escape(rule.note)}</p>
          </details>`).join('')}
          ${notes}
        </div>
      </section>
    </div>
  </div>`;
}

export function mountTopic(root) {
  const button=root.querySelector('.nb-switch');
  const menu=root.querySelector('.nb-rail');
  const toggle=open=>button.setAttribute('aria-expanded', String(open));
  button.addEventListener('click',()=>toggle(button.getAttribute('aria-expanded')!=='true'));
  menu.addEventListener('click',event=>{
    if(event.target.closest('a[aria-current]')) {
      toggle(false);
      if(button.offsetWidth) button.focus();
    }
  });
  root.querySelector('.nb-topic').addEventListener('keydown',event=>{
    if(event.key==='Escape' && button.getAttribute('aria-expanded')==='true'){
      toggle(false);
      button.focus();
    }
  });
}
