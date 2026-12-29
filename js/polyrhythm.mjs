import {barSeconds, Lane} from './polyrhythm-timing.mjs?v=2';

const $ = selector => document.querySelector(selector);
const play = $('#play');
const visual = $('#visual');
const sound = $('#sound');
const speed = $('#speed');
const bpm = $('#bpm');
const parts = ['low', 'high'].map((name, i) => ({
  panel: $('#' + name), ring: i ? $('#inner') : $('#outer'),
  grade: i ? $('#grade-right') : $('#grade-left'),
  pad: i ? $('#right') : $('#left'), recent: [], key: i ? '0' : '1',
  index: i, count: i ? 4 : 3, frequency: i ? 1360 : 490, muted: false, active: -1
}));
const clickSeconds = .068;
let audio, loop, frame, starting = false, practice = false;
let combo = 0, best = 0, precise = 0, offTime = 0;
const gradeColors = {
  Perfect:'#ffe087', Great:'#86e9ce', Good:'#9dcaff', Bad:'#ffac79', Miss:'#ff889b'
};

function judge(hit, error) {
  if (!hit || error > 100) return 'Bad';
  if (error <= 30) return 'Perfect';
  return error <= 60 ? 'Great' : 'Good';
}

// Keep both labels still and separate even when the hands share a beat.
// Pulse the target marker, which can differ from the sector under the needle.
function showGrade(part, grade, index) {
  const label = part.grade;
  const color = gradeColors[grade];
  $('#display').classList.add('scoring');
  label.textContent = grade;
  label.style.fill = color;
  if (!visual.checked || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  label.animate?.([{opacity:.55}, {opacity:1}], 110);
  const marker = part.ring.children[index % part.count].querySelector('.mark');
  marker.animate?.([
    {fill:color, stroke:color, strokeWidth:11},
    {fill:color, stroke:color, strokeWidth:4, offset:.5},
    {}
  ], {duration:Math.min(340, part.lane.step * .85), easing:'ease-out'});
}

function gcd(a, b) {
  return b ? gcd(b, a % b) : a;
}

// Build a whole cycle in sample frames. Each onset is measured from the
// cycle origin, so rounding never accumulates across beats or repeats.
function clickTrack(context, length, count, frequency) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, length, rate);
  const samples = buffer.getChannelData(0);
  for (let k = 0; k < count; k++) {
    const onset = Math.round(length * k / count);
    for (let j = 0; j < rate * clickSeconds; j++) {
      const t = j / rate;
      const phase = 2 * Math.PI * frequency * t;
      const env = Math.min(1, t * 1200) * Math.exp(-100 * t);
      samples[onset + j] = .34 * env * (Math.sin(phase) + .25 * Math.sin(2.4 * phase));
    }
  }
  return buffer;
}

function silence() {
  cancelAnimationFrame(frame);
  if (!loop) return;
  const now = audio.currentTime;
  const gain = loop.master.gain;
  gain.cancelScheduledValues(now);
  gain.setTargetAtTime(0, now, .002);
  for (const {source} of loop.tracks) source?.stop(now + .016);
  loop = null;
}

function startCycle() {
  silence();
  const length = Math.round(audio.sampleRate * barSeconds(+speed.value));
  const duration = length / audio.sampleRate;
  const master = audio.createGain();
  master.gain.value = sound.checked ? 1 : 0;
  master.connect(audio.destination);
  const tracks = parts.map(part => {
    const gain = audio.createGain();
    gain.gain.value = part.muted ? 0 : 1;
    gain.connect(master);
    if (practice) {
      // Prepare just one click. No scheduled sounds, even during count-in.
      const sample = clickTrack(audio, Math.ceil(clickSeconds * audio.sampleRate), 1, part.frequency);
      return {sample, gain};
    }
    const source = audio.createBufferSource();
    source.buffer = clickTrack(audio, length, part.count, part.frequency);
    source.loop = true;
    source.connect(gain);
    return {source, gain};
  });
  if (practice) {
    resetPractice();
    lockSettings(true);
    parts.forEach(part => { part.lane = new Lane(duration * 1000, part.count); });
    loop = {tracks, master, duration, downbeatMs:performance.now() + duration * 1000};
  } else {
    const start = audio.currentTime + .045;
    tracks.forEach(({source}) => source.start(start));
    loop = {tracks, master, duration, start};
  }
  play.textContent = practice ? '结束' : '停止';
  play.classList.add('playing');
  animate();
}

function stop() {
  if (practice && loop) {
    expire(elapsed());
    lockSettings(false);
    $('#state').textContent = '本次结束';
    showRecap();
    $('#combo').textContent = '最高 ' + best + ' 连击';
  }
  silence();
  play.textContent = practice ? '开始练习' : '播放';
  play.classList.remove('playing');
  $('#display').classList.remove('scoring');
  $('#center').textContent = $('#ratio').textContent;
  paint(-1);
}

play.onclick = async () => {
  if (loop) return stop();
  if (starting) return;
  starting = true;
  $('#warning').hidden = true;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)({latencyHint:'interactive'});
    await audio.resume();
    if (!document.hidden) startCycle();
  } catch {
    stop();
    lockSettings(false);
    $('#warning').textContent = '音频无法启动，请检查浏览器的声音权限后重新播放。';
    $('#warning').hidden = false;
  } finally {
    starting = false;
  }
};
window.addEventListener('pagehide', stop);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

// In practice the dial and input share the monotonic event clock, even when
// the audio device is idle. Only listening follows the output timestamp.
function elapsed(stamp = performance.now()) {
  const time = stamp > 1e12 ? stamp - performance.timeOrigin : stamp;
  if (practice) return time - loop.downbeatMs;
  const pos = audio.getOutputTimestamp?.();
  if (pos && pos.performanceTime > 0) {
    return (pos.contextTime - loop.start) * 1000 + time - pos.performanceTime;
  }
  const latency = (audio.baseLatency || 0) + (audio.outputLatency || 0);
  return (audio.currentTime - latency - loop.start) * 1000 + time - performance.now();
}

function drawRing(part, radius) {
  const step = 360 / part.count;
  const arc = 2 * Math.PI * radius / part.count - 5;
  part.ring.innerHTML = Array.from({length:part.count}, (_, i) => `
    <g transform="rotate(${i * step})">
      <circle class="segment" r="${radius}" transform="rotate(-90)"
        stroke-dasharray="${arc} 1200"/>
      <circle class="mark" cy="-${radius}" r="6"/>
    </g>`).join('');
  part.active = -1;
}

function paint(phase) {
  $('#needle').setAttribute('transform', 'rotate(' + Math.max(0, phase) * 360 + ')');
  for (const part of parts) {
    const next = phase < 0 ? -1 : Math.floor(phase * part.count);
    if (next === part.active) continue;
    part.ring.children[part.active]?.classList.remove('active');
    part.ring.children[next]?.classList.add('active');
    part.active = next;
  }
}

function animate() {
  if (!loop || (!visual.checked && !practice)) return;
  const ms = elapsed();
  const cycles = ms / (loop.duration * 1000);
  if (practice) {
    const count = Math.min(4, Math.ceil(-cycles * 4));
    const label = count > 0 ? '预备  ' + count : '跟打中';
    if ($('#state').textContent !== label) {
      $('#state').textContent = label;
      $('#center').textContent = count > 0 ? label : $('#ratio').textContent;
    }
    // Leave time for queued input events; tap() uses the original timestamp.
    expire(ms - 32);
  }
  if (visual.checked) paint(cycles < 0 ? -1 : cycles % 1);
  frame = requestAnimationFrame(animate);
}

visual.onchange = () => {
  $('#display').hidden = !visual.checked;
  cancelAnimationFrame(frame);
  animate();
};
sound.onchange = () => {
  if (loop) loop.master.gain.setTargetAtTime(sound.checked ? 1 : 0, audio.currentTime, .003);
};

function lockSettings(locked) {
  for (const el of document.querySelectorAll('.beats button, #presets button, .tempo button, #speed, #bpm')) {
    el.disabled = locked;
  }
}

function resetPractice() {
  combo = best = precise = offTime = 0;
  $('#display').classList.remove('scoring');
  $('#state').textContent = '准备';
  $('#combo').textContent = '0 连击';
  $('#total').textContent = '命中 0　精准 0　偏差大 0　漏拍 0　多按 0';
  $('#recap').hidden = true;
  $('#guide').hidden = false;
  for (const {pad, key, recent, grade} of parts) {
    grade.textContent = '—';
    grade.style.fill = '';
    recent.length = 0;
    pad.querySelector('.result').textContent = '待击打';
    pad.querySelector('.record').textContent = '按 ' + key + ' 或点这里';
    pad.querySelector('i').hidden = true;
    for (const dot of pad.querySelectorAll('.past')) dot.remove();
    pad.classList.remove('off');
  }
}

function mode(training) {
  if (practice === training) return;
  stop();
  practice = training;
  $('#listen').setAttribute('aria-pressed', !training);
  $('#practice').setAttribute('aria-pressed', training);
  $('#sound-label').textContent = training ? '击打音' : '声音';
  $('#training').hidden = $('.poly-help').hidden = !training;
  $('.poly-tip').hidden = training;
  $('.poly').classList.toggle('training', training);
  play.textContent = training ? '开始练习' : '播放';
  if (training) resetPractice();
}
$('#listen').onclick = () => mode(false);
$('#practice').onclick = () => mode(true);

function report() {
  const [a, b] = parts.map(p => p.lane);
  $('#combo').textContent = combo + ' 连击';
  $('#total').textContent = '命中 ' + (a.hits + b.hits - offTime) + '　精准 ' + precise +
    '　偏差大 ' + offTime + '　漏拍 ' + (a.misses + b.misses) +
    '　多按 ' + (a.extra + b.extra);
  for (const {pad, lane} of parts) {
    const mean = lane.hits ? Math.round(lane.error / lane.hits) + ' ms' : '—';
    pad.querySelector('.record').textContent = '平均误差 ' + mean + ' · 漏 ' + lane.misses;
  }
}

function expire(ms) {
  let changed = false;
  for (const part of parts) {
    const {lane, pad} = part;
    if (!lane.expire(ms)) continue;
    showGrade(part, 'Miss', lane.next - 1);
    changed = true;
    combo = 0;
    pad.classList.add('off');
    pad.querySelector('.result').textContent = '漏拍';
    pad.querySelector('i').hidden = true;
  }
  if (changed) report();
}

function showRecap() {
  if (!parts.some(p => p.recent.length)) return;
  for (const {pad, recent} of parts) {
    const list = $('#' + pad.id + '-history');
    list.replaceChildren();
    for (const {value, hit} of recent) {
      const entry = document.createElement('li');
      entry.textContent = (hit ? '' : '× ') + value;
      if (!hit) entry.className = 'extra';
      list.append(entry);
    }
    if (!recent.length) list.textContent = '未按键';
  }
  $('#guide').hidden = true;
  $('#recap').hidden = false;
}

function showOffset(pad, offset) {
  const scale = pad.querySelector('.scale');
  const marker = pad.querySelector('i');
  if (!marker.hidden) {
    const past = document.createElement('span');
    past.className = 'past';
    past.style.left = marker.style.left;
    scale.append(past);
    if (scale.childElementCount > 6) scale.children[1].remove();
  }
  marker.hidden = false;
  marker.style.left = (50 + 50 * Math.max(-1, Math.min(1, offset))) + '%';
}

function strike(part, stamp) {
  if (!practice || !loop) return;
  // Sound the physical hit immediately, including early, late and extra
  // presses. A fresh source per press lets simultaneous notes overlap.
  if (sound.checked && !part.muted) {
    const {sample, gain} = loop.tracks[part.index];
    const voice = audio.createBufferSource();
    voice.buffer = sample;
    voice.connect(gain);
    voice.start();
  }
  const ms = elapsed(stamp);
  expire(ms);
  const {pad, lane} = part;
  const result = lane.tap(ms);
  if (!result) return;
  const n = Math.round(result.delta);
  const grade = judge(result.hit, Math.abs(n));
  showGrade(part, grade, Math.round(ms / lane.step));
  if (grade === 'Perfect') precise++;
  if (grade === 'Bad' && result.hit) offTime++;
  if (result.skipped || grade === 'Bad') combo = 0;
  if (grade !== 'Bad') best = Math.max(best, ++combo);
  const sign = n > 0 ? '+' : n < 0 ? '−' : '';
  const label = !result.hit ? '多按' : n < 0 ? '抢拍' : n > 0 ? '拖拍' : '正中';
  const value = sign + Math.abs(n);
  part.recent.push({value, hit:result.hit});
  if (part.recent.length > 8) part.recent.shift();
  pad.querySelector('.result').textContent = label + ' ' + value + ' ms';
  pad.classList.toggle('off', grade === 'Bad');
  showOffset(pad, result.delta / lane.window);
  const flash = grade === 'Bad' ? '#753541' : grade === 'Perfect' ? '#33604f' : '#514338';
  pad.animate?.([{backgroundColor:flash}, {}], 155);
  report();
}

document.addEventListener('keydown', event => {
  if (!practice || !loop || event.repeat || event.isComposing || event.defaultPrevented ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
      event.target.closest?.('input:not([type=checkbox]), textarea, select, [contenteditable], dialog')) return;
  const part = parts.find(p => event.code === 'Digit' + p.key ||
    event.code === 'Numpad' + p.key || event.key === p.key);
  if (part) {
    event.preventDefault();
    strike(part, event.timeStamp);
  }
});
for (const part of parts) {
  part.pad.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    event.preventDefault();
    strike(part, event.timeStamp);
  });
  // Keyboard activation and assistive clicks have no pointerdown.
  part.pad.addEventListener('click', event => {
    if (event.detail === 0) strike(part, event.timeStamp);
  });
}

function update() {
  if (practice) resetPractice();
  const [a, b] = parts.map(p => p.count);
  const hits = gcd(a, b);
  $('#ratio').textContent = $('#center').textContent = a + ' : ' + b;
  $('#coincidences').textContent = hits === 1 ? '每圈只在起点重合' :
    '每圈重合 ' + hits + ' 次，从起点开始每隔 1/' + hits + ' 圈一次';
  for (const button of $('#presets').children) {
    button.setAttribute('aria-pressed', button.textContent === a + ':' + b);
  }
  parts.forEach((part, i) => {
    drawRing(part, i ? 104 : 146);
    [...part.panel.querySelectorAll('.beats button')].forEach((button, index) =>
      button.setAttribute('aria-pressed', index + 1 === part.count));
  });
  if (loop) startCycle();
}

for (const [index, part] of parts.entries()) {
  const mute = part.panel.querySelector('.mute');
  mute.onclick = () => {
    part.muted = !part.muted;
    mute.setAttribute('aria-pressed', part.muted);
    mute.textContent = part.muted ? '已静音' : '静音';
    part.ring.classList.toggle('muted', part.muted);
    if (loop) loop.tracks[index].gain.gain.setTargetAtTime(part.muted ? 0 : 1, audio.currentTime, .003);
  };
  for (let n = 1; n <= 8; n++) {
    const button = document.createElement('button');
    button.textContent = n;
    button.onclick = () => {
      if (part.count === n) return;
      part.count = n;
      update();
    };
    part.panel.querySelector('.beats').append(button);
  }
}
for (const [low, high] of [[2,3], [3,4], [3,5], [4,5], [7,8]]) {
  const button = document.createElement('button');
  button.textContent = low + ':' + high;
  button.onclick = () => {
    parts[0].count = low;
    parts[1].count = high;
    update();
  };
  $('#presets').append(button);
}
function showTempo(value) {
  bpm.value = speed.value = value;
  const seconds = Number(barSeconds(value).toFixed(2)) + ' 秒 / 圈';
  $('#seconds').textContent = $('#duration').textContent = seconds;
  speed.setAttribute('aria-valuetext', value + ' BPM');
}
let tempo = +speed.value;
function setTempo(value) {
  const next = Math.min(240, Math.max(30, Math.round(Number(value) || tempo)));
  showTempo(next);
  if (next === tempo) return;
  tempo = next;
  if (practice) resetPractice();
  if (loop) startCycle();
}
speed.oninput = () => showTempo(+speed.value);
speed.onchange = () => setTempo(speed.value);
bpm.onchange = () => setTempo(bpm.value);
bpm.onkeydown = event => { if (event.key === 'Enter') bpm.blur(); };
$('#slower').onclick = () => setTempo(tempo - 1);
$('#faster').onclick = () => setTempo(tempo + 1);
showTempo(tempo);
update();
