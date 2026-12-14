import {tracks,compose,styles,progression,sections,routes} from './song-score.mjs';
import {Player} from './song-audio.mjs';
const $=id=>document.getElementById(id);
const all=s=>Array.from(document.querySelectorAll(s));
const mark=(el,on)=>el.setAttribute('aria-pressed',String(on));
const player=new Player(), ids=Object.keys(tracks), genres=Object.keys(styles);
const colors={intro:'#91aafc',verse:'#8bdbd1',verse2:'#8bdbd1',pre:'#f0c589',chorus:'#ec9aca',last:'#ec9aca',post:'#f4acc2',interlude:'#91aafc',bridge:'#b9a2ff',solo:'#89c9fc',outro:'#b5bece'};
const palette=['#ff9b80','#84d3e9','#d5ba83','#f1a4d6','#78dbb6','#b7abfb'];
const groups=[
  ['桥段与预副歌',['pre','bridge'],'一次次把主歌引向副歌的是预副歌。第二轮之后突然出现、一度改变方向的常是桥段。英文谱上的 Bridge 通常指后者，中文口语里的「桥」也有人用来指过渡段。'],
  ['间奏、独奏与华彩',['interlude','solo','cadenza'],'间奏看位置，独奏看谁领奏，华彩段看独奏者如何自由展开。这里的华彩是摇滚编制的类比，底下的和弦是和声参照，前三小节只有吉他。'],
  ['主歌、副歌与后副歌',['verse','chorus','post'],'先听人声有没有把故事往前带，再找反复回来的核心段落。只在每段末尾反复唱的一句也叫叠句（refrain），它不一定独立成一整段副歌。'],
  ['Riff、Hook 与加花',['riff','hook','fill'],'前两个词可以指同一句音乐。Riff 描述反复出现的音型，hook 描述让人记住的部分。Fill 是短暂填补空隙的变化，比如下一段之前的一拍鼓花。'],
  ['停顿与拆解段',['break','breakdown'],'短暂抽掉乐器，和另写一整段低音重奏，效果很不一样。这里的 breakdown 取重型摇滚中常见的一种写法。'],
  ['前奏与尾奏',['intro','outro'],'前奏可以先抛出一个动机，尾奏再用它收束。动机（motif）是一小块可以重复、移位或改写的音乐材料。']
];
const prompts={
  full:'点任一段开始连播。相同颜色代表同一类段落。先听两次副歌怎样回来，再听桥段把音乐带向哪里。',
  direct:'比较主歌最后一小节和副歌第一小节。去掉两次预副歌后，音区突然抬高，省去了逐步推向副歌的过程。',
  short:'间奏后直接进入独奏。少了一条新的人声旋律，最后一次副歌会更快回来。',
  first:'短前奏之后先交出记忆点，再退回主歌。这一版同时缩短了结构，适合听开场顺序怎样影响第一印象。'
};
const focus={
  intro:['lead keys','吉他与键盘'],verse:['bass vocal','贝斯与人声'],verse2:['lead vocal','吉他与人声'],
  pre:['drums bass','鼓与贝斯'],chorus:['vocal','副歌旋律'],post:['lead','吉他短句'],
  interlude:['bass lead','贝斯与主奏'],bridge:['drums vocal','鼓与人声'],solo:['lead','吉他独奏'],
  last:['vocal lead','高八度齐奏'],outro:['lead keys','吉他与键盘'],cadenza:['lead','华彩吉他'],
  riff:['lead bass','吉他与贝斯'],hook:['vocal','记忆点'],fill:['drums','鼓的过门'],
  break:['drums rhythm','鼓与吉他'],breakdown:['drums bass rhythm','低音齐奏']
};
let mode,route='full',family=0,term=0,style='punk',question=null,attempts=0,wins=0;
let active=-1,soloMemory,frame,token=0,seeking=false,wasPlaying=false;
const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
const same=(a,b)=>a.size===b.size&&Array.from(a).every(id=>b.has(id));
const blind=()=>question&&!question.answer;
const trackRows={};
const phones='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 16v-4a9 9 0 0 1 18 0v4M3 14h5v7H5a2 2 0 0 1-2-2Zm18 0h-5v7h3a2 2 0 0 0 2-2Z"/></svg>';
function makeButton(parent,label,fn) {
  const b=document.createElement('button');
  b.type='button'; b.textContent=label;b.onclick=fn;parent.append(b);return b;
}
for(const [id,[name,color]] of Object.entries(tracks)) {
  const row=document.createElement('div');
  row.className='track';row.style.setProperty('--ink',color);
  const mute=makeButton(row,name,()=>{
    const set=new Set(player.enabled);
    if(set.has(id))set.delete(id);else set.add(id);
    mix(set);
  });
  mute.setAttribute('aria-label','启用'+name);
  const single=makeButton(row,'',()=>{
    if(same(player.enabled,new Set([id]))) mix(soloMemory??ids);
    else {soloMemory??=new Set(player.enabled);mix([id],true);}
  });
  single.className='solo';single.innerHTML=phones;single.title='单听'+name;
  single.setAttribute('aria-label',single.title);
  const lane=document.createElement('div');lane.className='lane';lane.setAttribute('aria-hidden','true');
  row.append(lane);$('lanes').append(row);
  trackRows[id]={row,mute,single,lane};
}
const mixes={all:ids,pair:['drums','bass'],minus:ids.filter(i=>i!=='bass')};
function mix(list,solo=false) {
  if(!solo)soloMemory=null;
  player.mix(list);
  updateTracks();
}
function updateTracks() {
  let audible=false;
  for(const [id,{row,mute,single,lane}] of Object.entries(trackRows)) {
    const on=player.enabled.has(id);
    if(on&&lane.children.length)audible=true;
    row.classList.toggle('muted',!on);
    mark(mute,on);mark(single,on&&player.enabled.size===1);
  }
  $('silence').hidden=audible||!!blind();
  for(const b of all('[data-mix]'))mark(b,same(player.enabled,new Set(mixes[b.dataset.mix])));
  if(active>=0) {
    const [set,label]=focusOf(player.list[active].id);
    const on=same(player.enabled,new Set(set.split(' ')));
    $('try-parts').textContent=on?'恢复全队 ↗':'只听'+label+' ↗';
    mark($('try-parts'),on);
  }
}
function focusOf(id) {
  if(!styles[id])return focus[id];
  const set=styles[id][7];
  return [set,set.split(' ').map(key=>tracks[key][0]).join('、')];
}
$('try-parts').onclick=()=>{
  const keys=focusOf(player.list[active].id)[0].split(' ');
  mix(same(player.enabled,new Set(keys))?ids:keys);
  if(!player.playing)jump(active,true);
};
for(const b of all('[data-mix]'))b.onclick=()=>mix(mixes[b.dataset.mix]);

function draw(item) {
  const names=progression(item.id),score=compose(item.id);
  $('staff').style.setProperty('--count',names.length);
  $('harmony').innerHTML=names.map(n=>'<b>'+n+'</b>').join('');
  for(const [id,{lane}] of Object.entries(trackRows)) {
    const blocks=document.createDocumentFragment();
    for(const {pos,dur,note,level} of score[id]) {
      for(const p of [note].flat()){
        const block=document.createElement('i');
        const y=id==='drums'?({kick:78,snare:49,tom:49,clap:40,hat:17,crash:10})[p]:
          88-Math.max(0,Math.min(1,(p-({bass:27,rhythm:39,keys:55,lead:55,vocal:55})[id])/(id==='bass'?24:36)))*78;
        block.style.cssText='left:'+pos/(item.bars*16)*100+'%;width:'+dur/(item.bars*16)*100+'%;top:'+y+'%;opacity:'+Math.min(1,.27+.73*level);
        blocks.append(block);
      }
    }
    lane.replaceChildren(blocks);
  }
}
// A compact rhythmic silhouette, derived from the same score as the six stems.
function skyline(id) {
  const n=progression(id).length*8,energy=Array(n).fill(0);
  for(const events of Object.values(compose(id)))for(const e of events) {
    for(let i=Math.floor(e.pos/2);i<Math.ceil((e.pos+e.dur)/2)&&i<n;i++)
      energy[i]+=e.level*(i===Math.floor(e.pos/2)?1:.28);
  }
  return '<svg viewBox="0 0 '+n*3+' 32" preserveAspectRatio="none" aria-hidden="true">'+energy.map((x,i)=>{
    const h=Math.min(31,2+x*4);
    return '<rect x="'+(3*i+.4)+'" y="'+(32-h)+'" width="2.1" height="'+h+'" rx=".7"/>';
  }).join('')+'</svg>';
}
function reveal(item) {
  active=item.index;
  const {id,bars}=item;
  const genre=styles[id];
  const info=genre||sections[id];
  const title=blind()?'猜猜是哪一版':info[0];
  const accent=blind()?'#cfbdff':genre?palette[genres.indexOf(id)]:(colors[id]||'#bbaaff');
  $('main-content').style.setProperty('--cue',accent);
  $('index').textContent=mode==='form'?'第 '+(active+1)+' / '+player.list.length+' 段':mode==='terms'?'术语对照':question?'盲听 · '+wins+' / '+attempts+' 答对':'摇滚风格';
  $('now').textContent=title;
  if(!blind()) {
    const sub=document.createElement('small');sub.textContent=info[1];$('now').append(sub);
  }
  $('focus-point').textContent=blind()?'先听鼓，再听吉他。':info[3];
  $('description').textContent=blind()?'第二轮是突然变响，还是慢慢变厚？扫弦连续不断，还是经常停下？听完点上方的风格作答。':info[4];
  $('culture').hidden=$('artists').hidden=!genre||!!blind();
  if(genre&&!blind()){
    $('culture').textContent=genre[5];
    $('artists').textContent='延伸聆听　'+genre[6];
  }
  $('try-parts').hidden=!!blind();
  $('staff').classList.toggle('masked',!!blind());
  if(!blind())draw(item);
  updateTracks();
  if(mode==='form') {
    for(const [i,b] of Array.from($('road').children).entries()){
      mark(b,i===active);
      if(i===active){
        const road=$('road');
        const x=b.offsetLeft-road.scrollLeft;
        if(x<0||x+b.offsetWidth>road.clientWidth)road.scrollLeft=b.offsetLeft-(road.clientWidth-b.offsetWidth)/2;
      }
    }
  }
  $('board-mask').hidden=!blind();
  $('tempo').textContent='4/4 · '+player.tempo+' BPM';
  $('length').textContent=time(player.total);
}

function paint() {
  const pos=player.position;
  const item=player.at(pos);
  if(active!==item.index)reveal(item);
  const fraction=Math.min(1,Math.max(0,(pos-item.left)/item.duration));
  if(!seeking)$('time').value=Math.round(1000*pos/player.total);
  $('elapsed').textContent=time(pos);
  $('time').style.setProperty('--pos',100*pos/player.total+'%');
  $('time').setAttribute('aria-valuetext',time(pos)+' / '+time(player.total));
  $('needle').style.left=(100*fraction)+'%';
  const measure=Math.min(item.bars-1,Math.floor(fraction*item.bars));
  $('bars').textContent=(measure+1)+' / '+item.bars+' 小节';
  Array.from($('harmony').children).forEach((el,i)=>el.classList.toggle('on',i===measure));
  if(mode==='form')$('road').children[active].style.setProperty('--fill',fraction*100+'%');
  const label=player.playing?'暂停':'播放';
  if($('play').title!==label){
    $('play').title=label;
    $('play').setAttribute('aria-label',label);
    $('play').querySelector('path').setAttribute('d',player.playing?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 4v16l14-8Z');
  }
  $('floating').hidden=!player.playing||playerVisible;
}
let playerVisible=true;
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
  playerVisible=entry.isIntersecting;
  $('floating').hidden=playerVisible||!player.playing;
}).observe($('play'));
function tick(){
  player.sync();
  paint();
  if(player.playing)frame=requestAnimationFrame(tick);
}
function pause(){
  token++;
  cancelAnimationFrame(frame);
  player.sync();player.stop();paint();
}
async function run(){
  const rev=++token;
  $('error').hidden=true;
  cancelAnimationFrame(frame);
  try{
    await player.play();
    if(rev===token)tick();
  } catch {
    if(rev!==token)return;
    pause();$('error').hidden=false;
    $('error').textContent='无法播放，请检查浏览器的声音权限。';
  }
}
function seek(seconds,play){
  pause();
  player.position=Math.max(0,Math.min(player.total,seconds));
  paint();
  if(play)run();
}
function jump(i,play=player.playing){seek(player.list[i].left,play);}
function configure(list,tempo,index,play,offset=0){
  token++;cancelAnimationFrame(frame);
  player.configure(list,tempo,index,offset);
  active=-1;
  $('loop').hidden=mode!=='form';
  $('prev').disabled=$('next').disabled=!!question;
  paint();
  if(play)run();
}
$('play').onclick=()=>player.playing?pause():run();
$('floating').onclick=pause;
$('loop').onclick=()=>{
  player.repeat=!player.repeat;
  mark($('loop'),player.repeat);
  if(player.playing)seek(player.position,true);
};
$('time').oninput=()=>{
  if(!seeking){
    wasPlaying=player.playing;
    seeking=true;
    pause();
  }
  player.position=player.total*Number($('time').value)/1000;
  paint();
};
$('time').onchange=()=>{
  if(!seeking)return;
  seeking=false;
  if(wasPlaying)run();
};
function step(dir) {
  const rotate=(index,n)=>(index+dir+n)%n;
  if(mode==='form')jump(rotate(active,player.list.length));
  else if(mode==='terms')chooseTerm(rotate(term,groups[family][1].length),player.playing);
  else chooseStyle(genres[rotate(genres.indexOf(style),genres.length)],player.playing,false);
}
$('prev').onclick=()=>step(-1);
$('next').onclick=()=>step(1);
function road(key,index,play) {
  route=key;
  const list=routes[key];
  $('road').replaceChildren();
  for(const [i,id] of list.entries()){
    const n=progression(id).length;
    const b=makeButton($('road'),'',()=>jump(i,true));
    const label=id==='chorus'&&list.indexOf(id)!==i?'副歌 2':sections[id][0];
    b.style.setProperty('--color',colors[id]);
    b.setAttribute('aria-label','第 '+(i+1)+' 段 '+label+'，'+n+' 小节');
    b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small><b>'+label+'</b>'+skyline(id);
  }
  $('route-guide').textContent=prompts[key];
  $('bar-count').textContent=list.reduce((s,id)=>s+progression(id).length,0)+' 小节';
  for(const b of all('[data-route]'))mark(b,b.dataset.route===key);
  configure(list,108,index,play);
}
for (const b of all('[data-route]'))b.onclick=()=>{
  const key=b.dataset.route;
  const cue={full:'intro',first:'intro',direct:'verse',short:'interlude'}[key];
  mix(ids);road(key,routes[key].indexOf(cue),true);
};
function chooseTerm(i,play) {
  term=i;
  const list=groups[family][1];
  Array.from($('samples').children).forEach((b,j)=>mark(b,i===j));
  mix(ids);configure([list[i]],108,0,play);
}
function group(i,play) {
  family=i;
  Array.from($('families').children).forEach((b,j)=>mark(b,i===j));
  $('distinction').textContent=groups[i][2];
  $('samples').replaceChildren();
  groups[i][1].forEach((id,j)=>{
    const b=makeButton($('samples'),'',()=>chooseTerm(j,true));
    b.innerHTML='<b>'+sections[id][0]+'</b><small>'+sections[id][1]+'</small>'+skyline(id);
    b.style.setProperty('--color',colors[id]||['#89c9fc','#ec9aca','#b9a2ff'][j]);
  });
  chooseTerm(0,play);
}
groups.forEach(([label],i)=>makeButton($('families'),label,()=>group(i,true)));
function stylePanel() {
  for(const b of all('[data-style]')){
    mark(b,!blind()&&b.dataset.style===style);
    b.classList.toggle('wrong',!!question?.answer&&question.answer!==style&&question.answer===b.dataset.style);
  }
  $('quiz').textContent=question?'退出盲听':'盲听挑战';
  $('another').hidden=!question?.answer;
  $('fixed').disabled=!!question;
  $('fixed').checked=!!question||locked;
  $('style-guide').textContent=!question?'八小节，Am – F – C – G 两轮。主音吉他的音高和落点不变。播放中切换风格会留在相同位置，便于对比。':
    blind()?'第 '+(attempts+1)+' 题 · 点一种风格作答。六个版本统一速度，猜的是这里的编配示例。':
    (question.answer===style?'答对了！':'你选了'+styles[question.answer][0]+'，这一版是'+styles[style][0]+'。')+' '+styles[style][3]+' 可以切换其他版本复听。';
}
let locked=false;
function chooseStyle(id,play,keep) {
  const ratio=keep&&player.position<player.total?player.position/player.total:0;
  style=id;stylePanel();
  const used=compose(style);
  if(!ids.some(key=>player.enabled.has(key)&&used[key].length))mix(ids);
  configure([id],locked||question?112:styles[id][2],0,play,ratio);
}
function ask(){
  const options=genres.filter(id=>!question||style!==id);
  question={answer:null};
  mix(ids);
  chooseStyle(options[Math.floor(Math.random()*options.length)],true,false);
}
genres.forEach((id,i)=>{
  const b=makeButton($('genres'),'',()=>{
    if(blind()){
      question.answer=id;attempts++;if(style===id)wins++;
      stylePanel();reveal(player.list[0]);paint();return;
    }
    if(question){
      // Auditioning another version after a guess keeps the score for this round.
      const saved=$('style-guide').textContent;
      chooseStyle(id,true,true);
      $('style-guide').textContent=saved;
      all('[data-style]').forEach(x=>x.classList.remove('wrong'));
      return;
    }
    chooseStyle(id,true,true);
  });
  b.dataset.style=id;b.style.setProperty('--color',palette[i]);
  b.innerHTML='<b>'+styles[id][0]+'</b><small>'+styles[id][1]+'</small>'+skyline(id);
});
$('fixed').onchange=()=>{locked=$('fixed').checked;chooseStyle(style,player.playing,true);};
$('quiz').onclick=()=>{
  if(!question){attempts=wins=0;ask();}
  else {question=null;mix(ids);chooseStyle(style,false,false);}
};
$('another').onclick=ask;
function switchMode(key) {
  const next=['form','terms','styles'].includes(key)?key:'form';
  if(mode===next)return;
  if(mode)pause();
  mode=next;question=null;
  for(const m of all('.mode'))m.hidden=m.id!==mode;
  for(const link of all('.song-top nav a')){
    if(link.hash==='#'+mode)link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  }
  $('writing').hidden=mode!=='form';
  player.repeat=mode!=='form';mark($('loop'),player.repeat);
  player.mix(ids);soloMemory=null;
  if(mode==='form')road(route,0,false);
  else if(mode==='terms')group(family,false);
  else chooseStyle(style,false,false);
}
for (const a of all('.song-top nav a'))a.onclick=e=>{
  if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
  e.preventDefault();
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  switchMode(a.hash.slice(1));
};
for(const b of all('[data-jump]'))b.onclick=()=>{
  player.repeat=false;mark($('loop'),false);
  mix(ids);road('full',routes.full.indexOf(b.dataset.jump),true);
  document.querySelector('.studio').scrollIntoView({block:'start'});
};
window.addEventListener('hashchange',()=>switchMode(location.hash.slice(1)));
window.addEventListener('pagehide',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
switchMode(location.hash.slice(1));
