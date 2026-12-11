const angleInput = document.querySelector('#demo-angle');
const angleOutput = document.querySelector('#demo-angle-output');
const modeButtons = [...document.querySelectorAll('[data-demo-mode]')];
const objectDiagram = document.querySelector('#object-diagram');
const orbitDiagram = document.querySelector('#orbit-diagram');
const demoObject = document.querySelector('#demo-object');
const cursorOrbitPath = document.querySelector('#cursor-orbit-path');
const observer = document.querySelector('#observer');
const explanation = document.querySelector('#demo-explanation');
let mode = 'origin';

function updateDemo() {
  if (!angleInput) return;
  const angle = Number(angleInput.value);
  angleOutput.textContent = `${angle}°`;
  const centerX = mode === 'cursor' ? 340 : 230;
  demoObject.setAttribute('transform', `rotate(${-angle} ${centerX} 165)`);
  observer.setAttribute('transform', `rotate(${angle} 320 165)`);
  objectDiagram.toggleAttribute('hidden', mode === 'orbit');
  orbitDiagram.toggleAttribute('hidden', mode !== 'orbit');
  cursorOrbitPath.toggleAttribute('hidden', mode !== 'cursor');
  modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.demoMode === mode)));
  explanation.textContent = {
    origin: '物体绕自己的原点转，原点的位置保持不变。',
    cursor: '物体围绕外部的 3D 游标转动，自己的原点也沿圆弧移动。',
    orbit: '物体的位置和姿态保持不变，观察者围绕它移动。改变的是观察方向。',
  }[mode];
}
modeButtons.forEach(button => button.addEventListener('click', () => {
  mode = button.dataset.demoMode;
  updateDemo();
}));
angleInput?.addEventListener('input', updateDemo);
document.querySelector('#demo-reset')?.addEventListener('click', () => {
  angleInput.value = '0';
  updateDemo();
});
updateDemo();

const searchInput = document.querySelector('#shortcut-search');
const rows = [...document.querySelectorAll('#shortcut-table tbody tr')];
const searchStatus = document.querySelector('#shortcut-status');
const emptyMessage = document.querySelector('#shortcut-empty');
const normalize = value => value.normalize('NFKC').trim().toLocaleLowerCase();
const searchTexts = rows.map(row => normalize(`${row.textContent} ${row.dataset.search || ''}`));

function filterShortcuts() {
  const terms = normalize(searchInput?.value || '').split(/\s+/).filter(Boolean);
  let visible = 0;
  rows.forEach((row, i) => {
    const matches = terms.every(term => searchTexts[i].includes(term));
    row.hidden = !matches;
    if (matches) visible++;
  });
  if (searchStatus) searchStatus.textContent = `显示 ${visible} / ${rows.length} 项`;
  if (emptyMessage) emptyMessage.hidden = visible !== 0;
}
searchInput?.addEventListener('input', filterShortcuts);
filterShortcuts();
