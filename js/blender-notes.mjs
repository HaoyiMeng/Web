const angleInput = document.querySelector('#demo-angle');
const angleOutput = document.querySelector('#demo-angle-output');
const modeButtons = [...document.querySelectorAll('[data-demo-mode]')];
const poseDiagram = document.querySelector('#pose-diagram');
const orbitDiagram = document.querySelector('#orbit-diagram');
const forearm = document.querySelector('#forearm');
const observer = document.querySelector('#observer');
const explanation = document.querySelector('#demo-explanation');
let mode = 'pose';

function updateDemo() {
  if (!angleInput) return;
  const angle = Number(angleInput.value);
  angleOutput.textContent = `${angle}°`;
  forearm.setAttribute('transform', `rotate(${-angle} 277 150)`);
  observer.setAttribute('transform', `rotate(${angle} 320 150)`);
  poseDiagram.toggleAttribute('hidden', mode !== 'pose');
  orbitDiagram.toggleAttribute('hidden', mode !== 'orbit');
  modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.demoMode === mode)));
  explanation.textContent = mode === 'pose'
    ? '肘部留在原处，前臂发生旋转。改变的是人物姿势。'
    : '人物的位置和姿势保持不变，观察者围绕躯干移动。改变的是观察方向。';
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
