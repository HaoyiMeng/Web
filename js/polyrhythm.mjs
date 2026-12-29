const $ = selector => document.querySelector(selector);
const play = $('#play');
const visual = $('#visual');
const period = $('#period');
const parts = ['low', 'high'].map((name, i) => ({
  panel: $('#' + name), ring: i ? $('#inner') : $('#outer'),
  count: i ? 4 : 3, frequency: i ? 1360 : 490, muted: false, active: -1
}));
let audio, loop, frame, starting = false;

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
    for (let j = 0; j < rate * .068; j++) {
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
  for (const {source, gain} of loop.tracks) {
    gain.gain.cancelScheduledValues(audio.currentTime);
    gain.gain.setTargetAtTime(0, audio.currentTime, .002);
    source.stop(audio.currentTime + .016);
  }
  loop = null;
}

function startCycle() {
  silence();
  const length = Math.round(audio.sampleRate * Number(period.value));
  const tracks = parts.map(part => {
    const source = audio.createBufferSource();
    source.buffer = clickTrack(audio, length, part.count, part.frequency);
    source.loop = true;
    const gain = audio.createGain();
    gain.gain.value = part.muted ? 0 : 1;
    source.connect(gain).connect(audio.destination);
    return {source, gain};
  });
  const start = audio.currentTime + .035;
  tracks.forEach(({source}) => source.start(start));
  loop = {start, tracks, duration:length / audio.sampleRate};
  play.textContent = '停止';
  play.classList.add('playing');
  animate();
}

function stop() {
  silence();
  play.textContent = '播放';
  play.classList.remove('playing');
  paint(-1);
}

play.onclick = async () => {
  if (loop) return stop();
  if (starting) return;
  starting = true;
  $('#warning').hidden = true;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    await audio.resume();
    if (!document.hidden) startCycle();
  } catch {
    stop();
    $('#warning').textContent = '音频无法启动，请检查浏览器的声音权限后重新播放。';
    $('#warning').hidden = false;
  } finally {
    starting = false;
  }
};
window.addEventListener('pagehide', stop);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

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
  if (!visual.checked || !loop) return;
  const now = audio.getOutputTimestamp?.().contextTime ?? audio.currentTime;
  const cycles = (now - loop.start) / loop.duration;
  paint(cycles < 0 ? -1 : cycles % 1);
  frame = requestAnimationFrame(animate);
}

visual.onchange = () => {
  $('#display').hidden = !visual.checked;
  cancelAnimationFrame(frame);
  animate();
};

function update() {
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
period.oninput = () => {
  $('#seconds').value = period.value + ' 秒';
  period.setAttribute('aria-valuetext', period.value + ' 秒');
};
period.onchange = () => {
  $('#duration').textContent = period.value + ' 秒 / 圈';
  if (loop) startCycle();
};
period.oninput();
period.onchange();
update();
