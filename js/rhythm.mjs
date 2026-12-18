import {preset, randomPattern, sequence} from './rhythm-pattern.mjs';

const $ = id => document.getElementById('rh-' + id);
const sub = $('sub'), bars = $('bars'), rest = $('rest'), mute = $('mute');
const bpm = $('bpm'), play = $('play'), state = $('state');
const beats = document.querySelectorAll('.rh-pulse i');
const action = {'1': '拨弦', '0': '休止', x: '闷音'};
const cycle = {'1': '0', '0': 'x', x: '1'};
const options = () => ({sub: +sub.value, bars: +bars.value, rests: +rest.value, mutes: +mute.value});
const randomize = previous => randomPattern(options(), previous);
let pattern = ['10x0101x10x00x11'];
let automatic = false, repeats, score, visibleGroup;
let ctx, bus, timer, frame, startTime, duration, nextStep, lastStep;
let running = false, pending = false, token = 0;
const voices = new Set();
const samples = new Map();

function setCounts(zeros, dead) {
  const size = +sub.value * 4;
  for (const [select, count] of [[rest, zeros], [mute, dead]]) {
    select.replaceChildren(...Array.from({length: size + 1}, (_, i) => new Option(i, i)));
    select.value = count;
  }
}
function draw(target, lines, preview = false) {
  target.replaceChildren();
  const division = +sub.value;
  const names = division === 2 ? ['', '&'] : ['', 'e', '&', 'a'];
  lines.forEach((bar, b) => {
    const row = document.createElement('div');
    row.className = 'rh-bar';
    row.style.setProperty('--sub', division);
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', '第 ' + (b + 1) + ' 小节');
    row.classList.toggle('rh-sixteenths', division === 4);
    for (let beat = 0; beat < 4; beat++) {
      const group = document.createElement('div');
      group.className = 'rh-beat';
      for (let part = 0; part < division; part++) {
        const i = beat * division + part;
        const cell = document.createElement(preview ? 'span' : 'button');
        const label = document.createElement('span');
        label.textContent = names[part] || beat + 1;
        const symbol = document.createElement('b');
        symbol.textContent = bar[i];
        cell.append(label, symbol);
        cell.className = 'rh-cell';
        cell.dataset.note = bar[i];
        if (!preview) {
          cell.type = 'button';
          cell.dataset.step = b * bar.length + i;
          cell.setAttribute('aria-label', '第' + (b + 1) + '小节第' + (beat + 1) + '拍' +
            (names[part] || '正拍') + '，' + action[bar[i]] + '，改为' + action[cycle[bar[i]]]);
          cell.addEventListener('click', () => {
            stop();
            pattern[b] = bar.slice(0, i) + cycle[bar[i]] + bar.slice(i + 1);
            prepare();
            target.querySelector('[data-step="' + (b * bar.length + i) + '"]').focus({preventScroll:true});
          });
        }
        group.append(cell);
      }
      row.append(group);
    }
    target.append(row);
  });
}

function showGroup(index) {
  visibleGroup = index;
  draw($('pattern'), pattern);
  const preview = score.preview(index);
  $('preview').hidden = !preview;
  if (preview) {
    draw($('next'), preview, true);
    $('when').textContent = new Set(preview.join('')).size === 1
      ? '只有一种动作，调整数量可增加变化' : '每 ' + repeats + ' 轮换谱';
  }
}
function prepare() {
  repeats = automatic ? +$('repeat').value : Infinity;
  score = sequence(pattern, repeats, randomize);
  showGroup(0);
  $('count').textContent = '';
  $('loop').setAttribute('aria-pressed', !automatic);
  $('auto').setAttribute('aria-pressed', automatic);
  $('repeat').hidden = !automatic;
}
function generate() {
  stop();
  pattern = randomize(pattern);
  prepare();
}
function clearHighlight() {
  document.querySelectorAll('.rh-now').forEach(el => el.classList.remove('rh-now'));
}
function stop() {
  token++;
  running = pending = false;
  clearInterval(timer);
  cancelAnimationFrame(frame);
  if (bus) {
    bus.disconnect();
    bus = null;
  }
  for (const voice of voices) voice.stop();
  voices.clear();
  clearHighlight();
  play.textContent = '开始跟练';
  state.textContent = '准备就绪';
  $('count').textContent = '';
}

// Short synthesized samples share the audio clock. A dead note has a damped
// noise transient, a pluck has a pitched body and audible upper harmonics.
function sample(kind, frequency) {
  const key = kind + frequency;
  if (samples.has(key)) return samples.get(key);
  const seconds = kind === '1' ? 1 : kind === 'x' ? 0.06 : 0.045;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let low = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / ctx.sampleRate;
    const phase = 2 * Math.PI * frequency * t;
    const noise = Math.random() * 2 - 1;
    low += 0.28 * (noise - low);
    if (kind === '1') {
      data[i] = Math.min(1, t * 350) * (0.32 * Math.sin(phase) * Math.exp(-3.8*t)
        + 0.24 * Math.sin(2*phase) * Math.exp(-5*t) + 0.13 * Math.sin(3*phase) * Math.exp(-9*t)
        + (0.10 * Math.sin(5*phase) + 0.16 * low) * Math.exp(-45*t));
    } else if (kind === 'x') {
      data[i] = (0.78 * low + 0.26 * Math.sin(phase)) * Math.exp(-85*t);
    } else {
      data[i] = 0.27 * Math.sin(phase) * Math.exp(-115*t);
    }
  }
  samples.set(key, buffer);
  return buffer;
}
function sound(time, kind, frequency) {
  const voice = ctx.createBufferSource(), gain = ctx.createGain();
  voice.buffer = sample(kind, frequency);
  const length = Math.min(voice.buffer.duration, duration);
  gain.gain.setValueAtTime(1, time + length - 0.012);
  gain.gain.linearRampToValueAtTime(0, time + length);
  voice.connect(gain).connect(bus);
  voices.add(voice);
  voice.onended = () => {
    voices.delete(voice);
    voice.disconnect();
    gain.disconnect();
  };
  voice.start(time, 0, length);
}
function schedule() {
  const div = +sub.value;
  // Skip overdue notes after a stall without replaying them in a burst.
  nextStep = Math.max(nextStep, Math.ceil((ctx.currentTime - startTime - 0.02) / duration));
  while (startTime + nextStep * duration < ctx.currentTime + 0.10) {
    const time = startTime + nextStep * duration;
    if (nextStep % div === 0 && (nextStep < 0 || $('click').checked)) {
      sound(time, 'beat', nextStep % (div * 4) === 0 ? 1320 : 920);
    }
    if (nextStep >= 0 && $('reference').checked) {
      const {pattern: lines, slot} = score.at(nextStep);
      const note = lines[Math.floor(slot / (4 * div))][slot % (4 * div)];
      if (note !== '0') sound(time, note, note === 'x' ? 235 : +$('string').value);
    }
    nextStep++;
  }
}
function animate() {
  const div = +sub.value;
  const step = Math.floor((ctx.currentTime - startTime) / duration);
  if (step !== lastStep) {
    lastStep = step;
    clearHighlight();
    if (step >= -4 * div) beats[(Math.floor(step / div) + 4) % 4].classList.add('rh-now');
    if (step < 0) {
      state.textContent = '预备 · ' + Math.max(1, 5 + Math.floor(step / div));
    } else {
      const current = score.at(step);
      if (current.index !== visibleGroup) {
        pattern = current.pattern;
        showGroup(current.index);
      }
      state.textContent = automatic ? '第 ' + (current.index + 1) + ' 组' : '固定循环';
      $('count').textContent = automatic
        ? '第 ' + (current.round % repeats + 1) + ' / ' + repeats + ' 轮'
        : '第 ' + (current.round + 1) + ' 轮';
      if ($('cursor').checked) {
        $('pattern').querySelector('[data-step="' + current.slot + '"]').classList.add('rh-now');
      }
    }
  }
  frame = requestAnimationFrame(animate);
}
async function toggle() {
  if (running || pending) return stop();
  pending = true;
  const request = ++token;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    ctx ||= new Audio();
    await ctx.resume();
    if (request !== token) return;
    if (ctx.state !== 'running') throw Error('Audio unavailable');
    bus = ctx.createGain();
    bus.gain.value = 0.8;
    bus.connect(ctx.destination);
    sample('1', +$('string').value);
    sample('x', 235);
    if (visibleGroup > 0) prepare();
    const div = +sub.value;
    duration = 60 / +bpm.value / div;
    nextStep = -4 * div;
    startTime = ctx.currentTime + 0.08 - nextStep * duration;
    lastStep = null;
    running = true;
    pending = false;
    play.textContent = '停止';
    schedule();
    timer = setInterval(schedule, 25);
    animate();
  } catch (error) {
    if (request === token) {
      stop();
      state.textContent = '声音无法启动，请重试';
    }
  }
}

for (const mode of ['loop', 'auto']) {
  $(mode).addEventListener('click', () => {
    if (automatic === (mode === 'auto')) return;
    stop();
    automatic = mode === 'auto';
    prepare();
  });
}
$('repeat').addEventListener('change', () => { stop(); prepare(); });
$('random').addEventListener('click', generate);
bars.addEventListener('change', generate);
sub.addEventListener('change', () => {
  const ratio = +sub.value === 2 ? 0.5 : 2;
  const zeros = Math.round(+rest.value * ratio);
  setCounts(zeros, Math.min(+sub.value * 4 - zeros, Math.round(+mute.value * ratio)));
  generate();
});
for (const [select, other] of [[rest, mute], [mute, rest]]) {
  select.addEventListener('change', () => {
    other.value = Math.min(+other.value, +sub.value * 4 - +select.value);
    generate();
  });
}
for (const name of ['groove', 'offbeat', 'switch']) {
  $(name).addEventListener('click', () => {
    stop();
    automatic = false;
    pattern = preset(name, +sub.value);
    bars.value = pattern.length;
    prepare();
  });
}
function setTempo(value) {
  stop();
  bpm.value = Math.max(30, Math.min(240, Math.round(value || 60)));
}
bpm.addEventListener('input', stop);
bpm.addEventListener('change', () => setTempo(+bpm.value));
$('slower').addEventListener('click', () => setTempo(+bpm.value - 1));
$('faster').addEventListener('click', () => setTempo(+bpm.value + 1));
$('cursor').addEventListener('change', () => { lastStep = null; });
play.addEventListener('click', toggle);
document.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.repeat || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest('button, input, select, textarea, a, dialog, [contenteditable]')) return;
  event.preventDefault();
  toggle();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
window.addEventListener('pagehide', stop);
setCounts(6, 4);
prepare();
