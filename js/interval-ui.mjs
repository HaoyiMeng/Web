import { INTERVALS, DEFAULT_POOL, validPool, makeQuestion, noteName, START_NOTES } from './interval-theory.mjs';
import { createIntervalAudio } from './interval-audio.mjs';

const $ = id => document.getElementById(id);
const KEY = 'haoyi-interval-trainer-v1';
let preferences;
try { preferences = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* Storage is optional. */ }
let pool = Array.isArray(preferences?.pool) ? validPool(preferences.pool) : [...DEFAULT_POOL];
$('direction').value = ['mixed', 'up', 'down'].includes(preferences?.direction) ? preferences.direction : 'mixed';
$('gap').value = ['0.25', '0.65', '0.05'].includes(preferences?.gap) ? preferences.gap : '0.25';
$('volume').value = Number.isFinite(preferences?.volume) ? Math.max(0, Math.min(100, preferences.volume)) : 35;
for (const midi of START_NOTES) {
  const option = document.createElement('option');
  option.value = String(midi); option.textContent = noteName(midi);
  $('start-note').append(option);
}
$('start-note').value = START_NOTES.includes(Number(preferences?.startNote)) ? String(preferences.startNote) : 'random';
const audio = createIntervalAudio();
let question = null, answered = false, heard = false, busy = false, ticket = 0;
let questionNumber = 0, total = 0, correct = 0, streak = 0;
const answerButtons = new Map(), checkboxes = new Map();

for (const interval of INTERVALS) {
  const button = document.createElement('button');
  button.type = 'button'; button.dataset.interval = interval.semitones;
  const name = document.createElement('span'), short = document.createElement('small');
  name.textContent = interval.name; short.textContent = interval.short;
  button.append(name, short); button.addEventListener('click', () => answer(interval.semitones));
  answerButtons.set(interval.semitones, button); $('answer-grid').append(button);
  const label = document.createElement('label'), input = document.createElement('input');
  input.type = 'checkbox'; input.value = interval.semitones; input.checked = pool.includes(interval.semitones);
  input.addEventListener('change', () => {
    pool = [...checkboxes].filter(([, checkbox]) => checkbox.checked).map(([n]) => n);
    resetQuestion(); save();
  });
  label.append(input, document.createTextNode(interval.name));
  checkboxes.set(interval.semitones, input); $('pool-grid').append(label);
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({pool, startNote: $('start-note').value, direction: $('direction').value, gap: $('gap').value, volume: Number($('volume').value)})); } catch { /* Private browsing still supports practice. */ }
}
function refresh() {
  $('next-question').disabled = !pool.length || busy || Boolean(question && !answered);
  $('next-question').textContent = question ? '下一题 →' : '▶ 开始练习';
  $('replay').disabled = !question || busy;
  $('reference-play').disabled = !answered || busy;
  $('listen-area').classList.toggle('is-playing', busy);
  for (const [n, button] of answerButtons) button.disabled = !pool.includes(n) || !question || !heard || answered || busy;
  $('pool-status').textContent = pool.length ? `已选 ${pool.length} 种音程${pool.length === 1 ? ' · 单项熟悉模式' : ''}` : '请至少勾选一种音程，才能开始。';
}
function cancelAudio() { ticket++; audio.stop(); busy = false; }
function resetQuestion() {
  cancelAudio(); question = null; heard = false; answered = false;
  $('feedback').hidden = true;
  $('pitch-chart').replaceChildren();
  for (const button of answerButtons.values()) { button.classList.remove('is-correct', 'is-wrong'); button.removeAttribute('aria-label'); }
  $('play-status').textContent = pool.length ? '题库已就绪，点击开始听两个音。' : '先在题库中勾选想练的音程。';
  $('question-number').textContent = '准备开始'; refresh();
}
async function play(reference = false) {
  if (!question || busy) return;
  const active = question, ownTicket = ++ticket;
  busy = true;
  $('play-status').textContent = reference ? '正在播放上行参考音程…' : '正在播放，请听完两个音…';
  refresh();
  try {
    // Reference is an isolated interval transposed to C4, not a song recording.
    const finished = await audio.play(reference ? [60, 60 + active.semitones] : active.notes, Number($('gap').value));
    if (ownTicket !== ticket || active !== question) return;
    if (finished && !reference) heard = true;
    $('play-status').textContent = answered ? '可以重听比较，或进入下一题。' : '听到了吗？选出它们之间的音程。';
  } catch (error) {
    if (ownTicket !== ticket) return;
    $('play-status').textContent = error.message || '播放失败，请点击“再听一次”重试。';
  } finally {
    if (ownTicket === ticket) { busy = false; refresh(); }
  }
}
function answer(choice) {
  if (!question || !heard || answered || busy || !pool.includes(choice)) return;
  answered = true; total++;
  const isCorrect = choice === question.semitones;
  if (isCorrect) { correct++; streak++; } else streak = 0;
  const interval = INTERVALS.find(item => item.semitones === question.semitones);
  const correctButton = answerButtons.get(interval.semitones);
  correctButton.classList.add('is-correct'); correctButton.setAttribute('aria-label', `${interval.name}，正确答案`);
  if (!isCorrect) { answerButtons.get(choice).classList.add('is-wrong'); answerButtons.get(choice).setAttribute('aria-label', `${INTERVALS[choice - 1].name}，你的答案，错误`); }
  $('result-label').textContent = isCorrect ? '✓ 答对了' : `这次选了${INTERVALS[choice - 1].name}，正确答案是`;
  $('result-name').textContent = `${interval.name} · ${interval.semitones} 个半音`;
  $('result-notes').textContent = `${question.notes.map(noteName).join(' → ')}  ·  ${question.direction === 'up' ? '上行 ↗' : '下行 ↘'}`;
  renderPitchChart(question);
  $('song-title').textContent = interval.song; $('song-cue').textContent = interval.cue;
  $('direction-note').textContent = question.direction === 'down' ? '本题是下行；歌曲提示是上行。可点击参考播放，比较同样距离在相反方向的听感。' : '参考音程统一从 C4 起音；歌曲原调和本题起音可能不同，但音程距离相同。';
  $('feedback').dataset.correct = String(isCorrect); $('feedback').hidden = false;
  $('play-status').textContent = '答案已揭晓。重听巩固，准备好再下一题。';
  renderStats(); refresh();
}
// A stable absolute-pitch axis makes equal semitone distances equally tall.
function renderPitchChart({ notes, semitones, direction }) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const node = (tag, attrs, text) => {
    const el = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const svg = node('svg', { viewBox: '0 0 400 290', role: 'img', 'aria-labelledby': 'pitch-chart-title pitch-chart-description' });
  svg.append(node('title', { id: 'pitch-chart-title' }, '两音音高距离 · Pitch distance'));
  svg.append(node('desc', { id: 'pitch-chart-description' }, `${notes.map(noteName).join(' → ')}，${direction === 'up' ? '上行' : '下行'} ${semitones} 个半音。纵轴每格一个半音，横轴为播放顺序。`));
  const y = midi => 234 - (midi - 48) * 5.5;
  for (let midi = 48; midi <= 83; midi++) {
    svg.append(node('line', { x1: 58, x2: 374, y1: y(midi), y2: y(midi), class: midi % 12 === 0 ? 'ear-grid-octave' : 'ear-grid-semitone' }));
    if (midi % 12 === 0 || midi === 83) svg.append(node('text', { x: 48, y: y(midi) + 4, 'text-anchor': 'end', class: 'ear-axis-label' }, noteName(midi)));
  }
  svg.append(node('text', { x: 58, y: 18, class: 'ear-axis-label' }, '音高 ↑ · 每格 1 半音'));
  svg.append(node('path', { d: `M 120 ${y(notes[0])} L 310 ${y(notes[1])}`, class: 'ear-pitch-line' }));
  notes.forEach((midi, i) => {
    const x = i === 0 ? 120 : 310;
    svg.append(node('circle', { cx: x, cy: y(midi), r: 6, class: 'ear-pitch-point' }));
    svg.append(node('text', { x, y: y(midi) - 13, 'text-anchor': 'middle', class: 'ear-pitch-name' }, noteName(midi)));
    svg.append(node('text', { x, y: 257, 'text-anchor': 'middle', class: 'ear-axis-label' }, `第 ${i + 1} 音`));
  });
  svg.append(node('text', { x: 215, y: 282, 'text-anchor': 'middle', class: 'ear-pitch-name' }, `${direction === 'up' ? '上行 ↗' : '下行 ↘'} · ${semitones} 个半音`));
  $('pitch-chart').replaceChildren(svg);
}
function renderStats() {
  $('stat-total').textContent = total;
  $('stat-rate').textContent = total ? `${Math.round(correct / total * 100)}%` : '—';
  $('stat-streak').textContent = streak;
}
function preset(values) {
  pool = [...values];
  for (const [n, input] of checkboxes) input.checked = pool.includes(n);
  resetQuestion(); save();
}
$('next-question').addEventListener('click', () => {
  if (busy || !pool.length || (question && !answered)) return;
  resetQuestion(); question = makeQuestion(pool, $('direction').value, Math.random, Number($('start-note').value)); questionNumber++;
  $('question-number').textContent = `第 ${questionNumber} 题`; play();
});
$('replay').addEventListener('click', () => play());
$('reference-play').addEventListener('click', () => play(true));
$('preset-all').addEventListener('click', () => preset(INTERVALS.map(item => item.semitones)));
$('preset-none').addEventListener('click', () => preset([]));
$('start-note').addEventListener('change', () => { resetQuestion(); save(); });
$('direction').addEventListener('change', () => { resetQuestion(); save(); });
$('gap').addEventListener('change', () => { save(); });
function updateVolume() { audio.setVolume(Number($('volume').value) / 100); $('volume-value').textContent = `${$('volume').value}%`; }
$('volume').addEventListener('input', () => { updateVolume(); save(); });
$('reset-score').addEventListener('click', () => { total = 0; correct = 0; streak = 0; renderStats(); });
function pause() {
  cancelAudio();
  if (question) $('play-status').textContent = '播放已暂停，点击“再听一次”继续。';
  refresh();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
window.addEventListener('pagehide', pause);
updateVolume(); refresh();
