import { INTERVALS, DEFAULT_POOL, validPool, makeQuestion, noteName, START_NOTES } from './interval-theory.mjs';
import { createIntervalAudio } from './interval-audio.mjs';

const $ = id => document.getElementById(id);

// Feedback styles travel with the renderer as well as a versioned stylesheet.
// Cached HTML or a stale intervals.css must not produce an unstyled black SVG.
const feedbackStyle = document.createElement('style');
feedbackStyle.id = 'ear-feedback-renderer-v2';
feedbackStyle.textContent = ".ear-pitch-chart{margin:0 0 20px;min-width:0}\n.ear-viz-section{padding:15px 0 12px;border-top:1px solid #3c4251}\n.ear-viz-heading{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:12px}\n.ear-viz-heading strong{font-size:14px;color:#e8e7ef;font-weight:650}\n.ear-viz-heading>span{font-size:10px;color:var(--ear-muted);text-align:right}\n.ear-tone-row{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px}\n.ear-tone{display:flex;align-items:center;gap:8px;min-width:0}\n.ear-tone:last-child{justify-content:flex-end}\n.ear-tone>div{display:grid;gap:2px;min-width:0}\n.ear-tone-caption,.ear-tone small{font-size:10px;color:var(--ear-muted);white-space:nowrap}\n.ear-tone strong{font-size:clamp(20px,3vw,30px);color:#f0edf8;line-height:1.12;font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}\n.ear-tone-index{display:inline-grid;place-items:center;flex:none;width:24px;height:24px;border-radius:50%;font:700 12px system-ui;color:#222033;font-style:normal}\n.ear-tone-first{fill:#bda4ef;background:#bda4ef}\n.ear-tone-second{fill:#9ad9c9;background:#9ad9c9}\n.ear-tone-distance{text-align:center;display:grid;gap:2px;justify-items:center}\n.ear-tone-distance strong{font:650 28px/1 system-ui;color:#e5d7fa;font-variant-numeric:tabular-nums}\n.ear-tone-distance span{font-size:10px;color:var(--ear-muted);white-space:nowrap}\n.ear-pitch-chart svg{display:block;width:100%;height:auto;max-width:560px;margin:12px auto 0}\n.ear-ruler-track{stroke:#444c5b;stroke-width:3;stroke-linecap:round}\n.ear-ruler-active{stroke:#c8b3ed;stroke-width:5;stroke-linecap:round}\n.ear-ruler-tick{stroke:#697184;stroke-width:1}\n.ear-ruler-number,.ear-fret-label{font:10px system-ui;fill:#bac2ce;text-anchor:middle}\n.ear-ruler-caption{font:11px system-ui;fill:#b7bfcc}\n.ear-distance-dot{stroke:#202632;stroke-width:1.5}\n.ear-dot-number{font:700 11px system-ui;fill:#202033;text-anchor:middle;dominant-baseline:central}\n.ear-fret-background{fill:#171c25}\n.ear-fret-wire{stroke:#535a68;stroke-width:1}\n.ear-fret-nut{stroke:#aab1bf;stroke-width:2.5}\n.ear-fret-string{stroke:#7c8595;stroke-linecap:round}\n.ear-string-label{font:600 11px system-ui;fill:#dce1ea;text-anchor:end;dominant-baseline:central}\n.ear-inlay{fill:#4c5363}\n.ear-fret-connection{stroke:#c8b3ed;stroke-width:2.5;stroke-linecap:round;stroke-dasharray:4 3}\n.ear-fret-legend{display:flex;flex-wrap:wrap;gap:10px 20px;justify-content:center;margin-top:3px}\n.ear-fret-legend>span{display:flex;align-items:center;gap:5px;font-size:12px;color:#b9c1cf}\n.ear-fret-legend strong{color:#e8e8f1}\n.ear-fret-legend .ear-tone-index{width:20px;height:20px;font-size:10px}\n.ear-viz-note{margin:8px 0 0;font-size:11px;line-height:1.65;color:var(--ear-muted)}\n@media(max-width:480px){.ear-tone-row{gap:5px}.ear-tone{gap:5px}.ear-tone-row .ear-tone-index{width:19px;height:19px;font-size:10px}.ear-tone strong{font-size:20px}.ear-tone-distance strong{font-size:23px}.ear-tone-distance span{font-size:9px}.ear-viz-heading>span{font-size:9px}}\n";
document.head.append(feedbackStyle);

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
// Show the heard pitches and a playable bass mapping only after an answer.
function bassPositions(notes) {
  const tuning = [28,33,38,43];
  let shift = 0;
  while (Math.max(...notes) - shift > 67) shift += 12;
  const pitches = notes.map(midi => midi - shift);
  const positions = midi => tuning.map((open, string) => ({string, fret:midi-open, midi})).filter(p => p.fret >= 0 && p.fret <= 24);
  let best = null, bestScore = Infinity;
  for (const a of positions(pitches[0])) for (const b of positions(pitches[1])) {
    const score = Math.abs(a.fret-b.fret)*3 + Math.abs(a.string-b.string)*2 + Math.max(a.fret,b.fret)*0.12;
    if (score < bestScore) { best = [a,b]; bestScore = score; }
  }
  if (!best) return null;
  const low = Math.min(...best.map(p=>p.fret)), high = Math.max(...best.map(p=>p.fret));
  const count = Math.max(8,high-low+3);
  const start = Math.max(0,Math.min(low-2,25-count));
  return {positions:best, shift, start, end:start+count-1};
}
function renderPitchChart({notes,semitones,direction}) {
  const low = Math.min(...notes);
  const x = step => 25 + step * 25.8;
  const colors = ['ear-tone-first','ear-tone-second'];
  const dots = notes.map((midi,i) => {
    const cx = x(midi-low);
    return `<circle cx="${cx}" cy="38" r="10" class="${colors[i]} ear-distance-dot"/><text x="${cx}" y="38" class="ear-dot-number">${i+1}</text>`;
  }).join('');
  const ticks = Array.from({length:13},(_,i)=>`<line x1="${x(i)}" x2="${x(i)}" y1="53" y2="${i%3===0?64:60}" class="ear-ruler-tick"/><text x="${x(i)}" y="77" class="ear-ruler-number">${i}</text>`).join('');
  const noteCards = notes.map((midi,i)=>`<div class="ear-tone"><span class="ear-tone-index ${colors[i]}">${i+1}</span><div><span class="ear-tone-caption">第 ${i+1} 音</span><strong>${noteName(midi)}</strong><small>${(440*2**((midi-69)/12)).toFixed(1)} Hz</small></div></div>`);
  const bass = bassPositions(notes);
  let fretboard = '';
  if (bass) {
    const {positions,shift,start,end} = bass;
    const columns = end-start+1, left=44, step=298/columns;
    const fx = fret => left+(fret-start+0.5)*step;
    const sy = string => 39+(3-string)*25;
    const fretLabels = Array.from({length:columns},(_,i)=>`<text x="${fx(start+i)}" y="16" class="ear-fret-label">${start+i===0?'0':start+i}</text>`).join('');
    const fretLines = Array.from({length:columns+1},(_,i)=>`<line x1="${left+i*step}" x2="${left+i*step}" y1="25" y2="128" class="ear-fret-wire${start===0&&i===1?' ear-fret-nut':''}"/>`).join('');
    const stringLines = ['E','A','D','G'].map((name,i)=>`<text x="30" y="${sy(i)}" class="ear-string-label">${name}</text><line x1="${left}" x2="342" y1="${sy(i)}" y2="${sy(i)}" class="ear-fret-string" stroke-width="${1+(3-i)*0.36}"/>`).join('');
    const inlays = Array.from({length:columns},(_,i)=>start+i).filter(f=>[3,5,7,9,12,15,17,19,21,24].includes(f)).map(f=>[12,24].includes(f)?`<circle cx="${fx(f)}" cy="63" r="2.5" class="ear-inlay"/><circle cx="${fx(f)}" cy="89" r="2.5" class="ear-inlay"/>`:`<circle cx="${fx(f)}" cy="76" r="2.5" class="ear-inlay"/>`).join('');
    const [a,b] = positions;
    const markers = positions.map((p,i)=>`<circle cx="${fx(p.fret)}" cy="${sy(p.string)}" r="10" class="${colors[i]} ear-distance-dot"/><text x="${fx(p.fret)}" y="${sy(p.string)}" class="ear-dot-number">${i+1}</text>`).join('');
    const legend = positions.map((p,i)=>`<span><i class="ear-tone-index ${colors[i]}">${i+1}</i><strong>${noteName(p.midi)}</strong> · ${['E','A','D','G'][p.string]} 弦 ${p.fret===0?'空弦':p.fret+' 品'}</span>`).join('');
    const desc = positions.map(p=>`${noteName(p.midi)}，${['E','A','D','G'][p.string]} 弦 ${p.fret} 品`).join('；');
    fretboard = `<div class="ear-viz-section"><div class="ear-viz-heading"><strong>贝斯指板</strong><span>4 弦 · E1 A1 D2 G2</span></div><svg viewBox="0 0 360 142" role="img" aria-label="${desc}"><rect x="${left}" y="25" width="298" height="103" rx="5" class="ear-fret-background"/>${fretLabels}${fretLines}${inlays}${stringLines}<line x1="${fx(a.fret)}" y1="${sy(a.string)}" x2="${fx(b.fret)}" y2="${sy(b.string)}" class="ear-fret-connection"/>${markers}</svg><div class="ear-fret-legend">${legend}</div><p class="ear-viz-note">${shift?`实际播放音高超出 24 品贝斯音域；两音统一降低 ${shift/12} 个八度展示，音程和方向不变。`:'显示实际播放音高的一组可演奏位置；同一音也可能出现在其他弦上。'}</p></div>`;
  }
  $('pitch-chart').innerHTML = `<div class="ear-viz-section"><div class="ear-viz-heading"><strong>音高距离</strong><span>十二平均律 · 1 格 = 1 半音</span></div><div class="ear-tone-row">${noteCards[0]}<div class="ear-tone-distance"><strong>${semitones}</strong><span>半音 · ${direction==='up'?'上行 ↗':'下行 ↘'}</span></div>${noteCards[1]}</div><svg viewBox="0 0 360 88" role="img" aria-label="${notes.map(noteName).join(' → ')}，${direction==='up'?'上行':'下行'} ${semitones} 个半音"><text x="25" y="15" class="ear-ruler-caption">低音</text><text x="335" y="15" text-anchor="end" class="ear-ruler-caption">高音 →</text><line x1="${x(0)}" x2="${x(12)}" y1="38" y2="38" class="ear-ruler-track"/><line x1="${x(0)}" x2="${x(semitones)}" y1="38" y2="38" class="ear-ruler-active"/>${ticks}${dots}</svg><p class="ear-viz-note">数字为相对较低音的半音数；① → ② 为实际播放顺序。</p></div>${fretboard}`;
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
