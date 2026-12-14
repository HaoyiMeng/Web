import {arrange, comparison, Ensemble, tracks} from './band-audio.mjs?v=3';

const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const get = id => document.getElementById(id);
const roles = $$('.floor a');
const ids = Object.keys(tracks);
const pressed = (button,on) => button.setAttribute('aria-pressed',String(on));

function selectRole(id) {
  if (preview && preview.id!==id) stop();
  get('take-error').hidden = true;
  const article = get(id);
  const partner = article.dataset.partner;
  for (const role of roles) {
    const key = role.dataset.role;
    const active = key===id;
    const linked = key===partner;
    if (active) role.setAttribute('aria-current','true');
    else role.removeAttribute('aria-current');
    role.classList.toggle('linked',linked);
    get(key).hidden = !active;
    const notes = get(key+'-notes');
    notes.hidden = !active;

    if (active || linked) {
      for (const axis of ['x','y']) {
        $('.wire line').setAttribute(axis+(active ? 1 : 2),role.style.getPropertyValue('--'+axis).replace('%',''));
      }
    }
  }
}

function followHash() {
  const key = location.hash.slice(1);
  const role = key.replace(/-notes$/,'');
  if (ids.includes(role)) {
    selectRole(role);
    if (key!==role) {
      get(key).scrollIntoView({block:'start',behavior:'instant'});
      return;
    }
    if (key===role) {
      get('stage').scrollIntoView({block:'start',behavior:'instant'});
      return;
    }
  } else if (!key || key==='top') selectRole('bass');
  if (get(key)?.tagName==='DETAILS') {
    get(key).open = true;
    get(key).scrollIntoView({block:'start',behavior:'instant'});
  }
  const form = key.replace('arrangement-','');
  if (key.startsWith('arrangement-') && get(key)) {
    setForm(form);
    get('mix').scrollIntoView({block:'start',behavior:'instant'});
  }
}
for (const role of roles) {
  role.addEventListener('click',e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    if (location.hash!==role.hash) history.pushState(null,'',role.hash);
    selectRole(role.dataset.role);
  });
}
// A/B playback and the stem mixer share one audio context and one stop control.
let preview = null;
function takeMix() {
  const {id,dataset} = preview;
  const mix = new Set(preview.querySelector('input').checked ? [id,dataset.partner] : ids);
  if (preview.querySelector('[data-take="b"]').getAttribute('aria-pressed')==='true') {
    mix.delete(id);
    mix.add(id+'-b');
  }
  return mix;
}
async function audition(article,button) {
  if (button.getAttribute('aria-pressed')==='true') {
    stop();
    return;
  }
  const switching = preview===article;
  if (!switching) stop();
  preview = article;
  get('take-error').hidden = true;
  for (const option of article.querySelectorAll('[data-take]')) pressed(option, option===button);
  if (switching) {
    player.mix(takeMix());
    return;
  }
  const token = session;
  observeTransport(article.querySelector('.takes'));
  try {
    await player.start(comparison(article.id),'verse',takeMix());
  } catch {
    if (token!==session) return;
    stop();
    get('take-error').textContent = '未能播放，请检查浏览器的声音权限。';
    get('take-error').hidden = false;
  }
}
for (const article of $$('.profiles article')) {
  article.querySelector('.compare').hidden = false;
  for (const button of article.querySelectorAll('[data-take]')) {
    pressed(button,false);
    button.onclick = () => audition(article,button);
  }
  article.querySelector('input').onchange = () => {
    if (preview===article) player.mix(takeMix());
  };
  article.querySelector('.split').onclick = () => {
    stop();
    activate([article.id,article.dataset.partner]);
    setForm('verse',false);
    start();
    get('play').focus({preventScroll:true});
    get('mix').scrollIntoView({block:'start'});
  };
}

const player = new Ensemble();
let enabled = new Set(ids), form, score, frame, session = 0, playing = false, previousMix;
const play = get('play'), consolePanel = $('.console');
const grid = get('score');
const line = document.createElement('i');
line.hidden = true;
const soloIcon = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 16v-4a9 9 0 0 1 18 0v4M3 14h5v7H5a2 2 0 0 1-2-2Zm18 0h-5v7h3a2 2 0 0 0 2-2Z"/></svg>';
grid.innerHTML = '<div class="ruler"><span>和弦</span><div><b>C</b><b>Am</b><b>F</b><b>G</b></div></div>';
for (const [id,[name,color]] of Object.entries(tracks)) {
  const row = document.createElement('div');
  row.className='track';
  row.style.setProperty('--ink',color);
  row.id='track-'+id;
  row.innerHTML = '<button class="toggle" aria-label="启用'+name+'">'+name+'</button>'+
    '<button class="solo" title="单听'+name+'" aria-label="单听'+name+'">'+soloIcon+'</button>'+
    '<div class="lane" aria-hidden="true"></div>';
  grid.append(row);
  row.querySelector('.toggle').onclick = () => {
    const next = new Set(enabled);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    activate(next);
  };
  row.querySelector('.solo').onclick = () => {
    if (enabled.size===1 && enabled.has(id)) activate(previousMix ?? ids);
    else {
      previousMix ??= enabled;
      activate([id],true);
    }
  };
}
const playhead = document.createElement('div');
playhead.className = 'playhead';
playhead.append(line);
grid.append(playhead);

function preset(key) {
  if (key==='all') return ids;
  if (key==='minus') return ids.filter(id=>id!=='bass');
  return key.split(' ');
}
function updateGuide() {
  const tips = {
    'drums bass': '底鼓和贝斯在哪些位置一起进？看鼓组最下排，再对照下面的贝斯轨。',
    'rhythm keys': '留意扫弦停下后，键盘的和弦还响多久。',
    'vocal lead': '主歌里听吉他接住句尾，切到桥段再听两者的先后顺序。',
    minus: '用贝斯跟弹每小节的第 1 拍，依次弹 C、A、F、G。熟悉后再加经过音。'
  };
  const key = $('.presets [aria-pressed=true]')?.dataset.mix;
  const guide = get('guide');
  guide.textContent = tips[key] ?? '';
  guide.hidden = !guide.textContent;
}
function activate(next,solo=false) {
  if (preview) stop();
  if (!solo) previousMix = null;
  enabled = new Set(next);
  player.mix(enabled);
  for (const id of ids) {
    const row = get('track-'+id);
    const on = enabled.has(id);
    row.classList.toggle('muted',!on);
    pressed(row.querySelector('.toggle'),on);
    pressed(row.querySelector('.solo'),on && enabled.size===1);
  }
  for (const button of $$('[data-mix]')) {
    const group = preset(button.dataset.mix);
    pressed(button,group.length===enabled.size && group.every(id=>enabled.has(id)));
  }
  updateGuide();
  if (!enabled.size) stop();
  play.disabled = !enabled.size;
  if (!enabled.size) get('audio-error').textContent = '所有声部已静音，点一个声部或「全队」即可恢复。';
  else get('audio-error').textContent = '';
}

function setForm(key,restart=true) {
  if (preview) stop();
  form = key;
  score = arrange(form);
  for (const button of $$('[data-form]')) {
    const active = button.dataset.form===form;
    pressed(button,active);
    get('arrangement-'+button.dataset.form).hidden = !active;
  }
  for (const [id,events] of Object.entries(score)) {
    const lane = $('#track-'+id+' .lane');
    lane.replaceChildren();
    for (const {start,duration,note} of events) {
      const block = document.createElement('i');
      if (id==='drums') block.className = note;
      block.style.left = (100*start/32)+'%';
      block.style.width = (100*duration/32)+'%';
      lane.append(block);
    }
  }
  if (restart && playing) start();
}
for (const button of $$('[data-form]')) button.onclick = () => setForm(button.dataset.form);
for (const button of $$('[data-mix]')) button.onclick = () => activate(preset(button.dataset.mix));

const mini = document.createElement('button');
mini.className = 'listen mini';
mini.textContent = '停止试听';
mini.dataset.playing = 'true';
mini.hidden = true;
get('mix').append(mini);
let observer;
function observeTransport(target) {
  observer?.disconnect();
  mini.hidden = true;
  if (!('IntersectionObserver' in window)) return;
  observer = new IntersectionObserver(([entry],self)=>{
    if (observer===self) mini.hidden = entry.isIntersecting || !(playing || preview);
  });
  observer.observe(target);
}
function tick() {
  const progress = player.position;
  line.style.left = (progress*100)+'%';
  frame = requestAnimationFrame(tick);
}
function stop() {
  session++;
  observer?.disconnect();
  observer = null;
  if (preview) {
    for (const button of preview.querySelectorAll('[data-take]')) pressed(button,false);
    preview = null;
  }
  playing = false;
  player.stop();
  cancelAnimationFrame(frame);
  line.hidden = mini.hidden = true;
  play.textContent='播放';
  play.dataset.playing='false';
}
async function start() {
  stop();
  const token = session;
  get('audio-error').textContent = '';
  try {
    const ready = player.start(score,form,enabled);
    playing = true;
    play.dataset.playing='true';
    play.textContent='停止';
    observeTransport(play);
    await ready;
    if (token!==session) return;
    line.hidden = false;
    tick();
  } catch {
    if (token!==session) return;
    stop();
    get('audio-error').textContent = '无法启动声音。请允许浏览器播放音频，再点播放。';
  }
}
play.onclick = () => playing ? stop() : start();
mini.onclick = stop;
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=> { if (document.hidden) stop(); });
window.addEventListener('hashchange',followHash);
selectRole('bass');
setForm('verse');
activate(ids);
consolePanel.hidden = false;
followHash();
