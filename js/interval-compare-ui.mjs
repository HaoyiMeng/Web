import { INTERVALS, noteName } from './interval-theory.mjs';
import { createIntervalAudio } from './interval-audio.mjs';
import { DEFAULTS, intervalPairs, makeComparison } from './interval-compare.mjs';

const $ = id => document.getElementById(id);
const audio = createIntervalAudio(), KEY = 'haoyi-interval-compare-v1';
const fields = ['min', 'max', 'difference', 'equal', 'startMin', 'startMax', 'roots', 'direction'];
let saved;
try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { /* Optional storage. */ }
for (const id of ['min', 'max']) for (const item of INTERVALS) {
  const option = document.createElement('option'); option.value = String(item.semitones); option.textContent = `${item.name} · ${item.semitones} 半音`; $(id).append(option);
}
for (const id of ['startMin', 'startMax']) for (let midi = 36; midi <= 72; midi++) {
  const option = document.createElement('option'); option.value = String(midi); option.textContent = noteName(midi); $(id).append(option);
}
for (const id of fields) {
  const value = saved?.[id] ?? DEFAULTS[id];
  if (id === 'equal') $(id).checked = value === true;
  else $(id).value = String(value);
}
function settings() {
  return Object.fromEntries(fields.map(id => [id, id === 'equal' ? $(id).checked : ['roots','direction'].includes(id) ? $(id).value : Number($(id).value)]));
}
try { intervalPairs(settings()); } catch {
  for (const id of fields) if (id === 'equal') $(id).checked = DEFAULTS[id]; else $(id).value = String(DEFAULTS[id]);
}
let question = null, answered = false, busy = false, heard = new Set(), ticket = 0;
let pauseTimer, pauseResolve, total = 0, correct = 0, streak = 0, number = 0;
const labels = { a: 'A 更大', b: 'B 更大', equal: '相等' };
function stop() {
  ticket++; audio.stop(); clearTimeout(pauseTimer); pauseResolve?.(); pauseResolve = null; busy = false;
}
function refresh() {
  let valid = false;
  try { valid = intervalPairs(settings()).length > 0; } catch { /* Invalid selection. */ }
  $('pool-status').textContent = valid ? '设置已就绪。最小差值仅限制不相等的题目。' : '无法出题：请检查范围、减小差值或开启相等题。';
  $('next-question').disabled = !valid;
  $('next-question').textContent = question ? '下一题 →' : '▶ 开始练习';
  for (const id of ['replay','replay-a','replay-b']) $(id).disabled = !question;
  $('stop-play').disabled = !busy;
  for (const key of Object.keys(labels)) {
    $('answer-'+key).disabled = !question || busy || answered || heard.size !== 2;
    $('answer-'+key).hidden = key === 'equal' && !$('equal').checked;
  }
  $('listen-area').classList.toggle('is-playing', busy);
}
function clearQuestion(message = '设置已就绪，点击开始比较 A 和 B。') {
  stop(); question = null; answered = false; heard.clear(); $('feedback').hidden = true;
  $('play-status').textContent = message; $('question-number').textContent = '准备开始';
  for (const key of Object.keys(labels)) $('answer-'+key).classList.remove('is-correct','is-wrong');
  refresh();
}
async function play(which = 'both') {
  if (!question) return;
  stop(); const own = ticket, active = question; busy = true; refresh();
  try {
    for (const key of which === 'both' ? ['a','b'] : [which]) {
      $('play-status').textContent = `正在播放 ${key.toUpperCase()}：请听两个音之间的距离…`;
      const done = await audio.play(active[key].notes, 0.25);
      if (own !== ticket || active !== question) return;
      if (!done) break;
      heard.add(key);
      if (which === 'both' && key === 'a') {
        $('play-status').textContent = 'A 播放完毕，接下来是 B…';
        await new Promise(resolve => { pauseResolve = resolve; pauseTimer = setTimeout(() => { pauseResolve = null; resolve(); }, 600); });
        if (own !== ticket) return;
      }
    }
    $('play-status').textContent = answered ? '可以重听比较，或进入下一题。' : '哪一组的两个音相距更远？';
  } catch (error) {
    if (own === ticket) $('play-status').textContent = error.message || '播放失败，请点击重听。';
  } finally { if (own === ticket) { busy = false; refresh(); } }
}
function stats() {
  $('stat-total').textContent = total; $('stat-rate').textContent = total ? `${Math.round(correct/total*100)}%` : '—';
  $('stat-streak').textContent = streak;
}
for (const key of Object.keys(labels)) $('answer-'+key).addEventListener('click', () => {
  if (!question || answered || busy || heard.size !== 2 || (key === 'equal' && !$('equal').checked)) return;
  answered = true; total++; const ok = key === question.answer;
  if (ok) { correct++; streak++; } else streak = 0;
  $('feedback').hidden = false; $('feedback').dataset.correct = String(ok);
  $('result-label').textContent = ok ? '✓ 答对了' : `这次选择了「${labels[key]}」`;
  $('result-name').textContent = `正确答案：${labels[question.answer]} · 相差 ${Math.abs(question.a.semitones-question.b.semitones)} 半音`;
  for (const group of ['a','b']) {
    const item = question[group], interval = INTERVALS.find(i => i.semitones === item.semitones);
    $('result-'+group).textContent = `${group.toUpperCase()} · ${interval.name}（${interval.short}）· ${item.semitones} 半音 · ${item.notes.map(noteName).join(' → ')}`;
  }
  $('answer-'+question.answer).classList.add('is-correct'); if (!ok) $('answer-'+key).classList.add('is-wrong');
  stats(); refresh();
});
$('next-question').addEventListener('click', () => {
  clearQuestion();
  try { question = makeComparison(settings()); } catch (error) { $('play-status').textContent = error.message; return; }
  number++; $('question-number').textContent = `第 ${number} 题`; void play();
});
for (const [id, which] of [['replay','both'], ['replay-a','a'], ['replay-b','b']]) $(id).addEventListener('click', () => void play(which));
$('stop-play').addEventListener('click', () => { stop(); $('play-status').textContent = '已停止，可重听 A、B 或整题。'; refresh(); });
for (const id of fields) $(id).addEventListener('change', () => {
  clearQuestion(); try { localStorage.setItem(KEY, JSON.stringify(settings())); } catch { /* Optional storage. */ }
});
$('volume').addEventListener('input', () => { audio.setVolume(Number($('volume').value)/100); $('volume-value').textContent = `${$('volume').value}%`; });
$('reset-score').addEventListener('click', () => { total = correct = streak = number = 0; clearQuestion('成绩已重置，点击开始新一轮。'); stats(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); $('play-status').textContent = '播放已暂停，返回后请点击重听。'; refresh(); } });
window.addEventListener('pagehide', stop);
clearQuestion(); stats();
