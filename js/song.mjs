import {tracks,compose,styles,progression,sections,routes} from './song-score.mjs?v=atlas';
import {families,links,studies,isStudy,keyOf} from './song-atlas.mjs';
import {lessons,getLesson,excerpt} from './song-guide.mjs';
import {Player,render,rate} from './song-audio.mjs?v=atlas';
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
const tint=id=>palette[genres.indexOf(id)%palette.length];
let independent=false,pin=null,other=null,windowOfScore=null;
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
  stopEar();
  if(!solo)soloMemory=null;
  player.mix(list);
  updateTracks();
}
function updateTracks() {
  let audible=false;
  for(const [id,{row,mute,single,lane}] of Object.entries(trackRows)) {
    const on=player.enabled.has(id);
    if(on&&lane.dataset.sound==="true")audible=true;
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
function focusOf(raw) {
  const id=keyOf(raw);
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

function draw(item,measure=0) {
  const size=isStudy(item.id)?4:8,first=Math.floor(measure/size)*size;
  if(windowOfScore?.item===item&&windowOfScore.first===first)return;
  const bars=item.map.bars.slice(first,first+size);
  const from=bars[0].start,span=bars.reduce((sum,b)=>sum+b.units,0);
  windowOfScore={item,first,from,span};
  const names=bars.map(b=>b.name),score=compose(item.id);
  $('harmony').style.gridTemplateColumns=bars.map(b=>b.units+'fr').join(' ');
  $('staff').style.setProperty('--count',names.length);
  $('harmony').innerHTML=names.map(n=>'<b>'+n+'</b>').join('');
  for(const [id,{lane}] of Object.entries(trackRows)) {
    lane.style.backgroundImage='none';
    lane.style.backgroundColor='#101521';
    const blocks=document.createDocumentFragment();
    for(const bar of bars){
      for(let t=0;t<bar.units;t+=bar.units===14?2:4){
        const grid=document.createElement('span');
        grid.style.cssText='position:absolute;inset-block:0;left:'+100*(bar.start-from+t)/span+'%;border-left:1px solid '+(t?'#272e40':'#464f66');
        blocks.append(grid);
      }
    }
    for(const {pos,dur,note,level} of score[id]) {
      if(pos<from||pos>=from+span)continue;
      for(const p of [note].flat()){
        const block=document.createElement('i');
        const y=id==='drums'?({kick:78,snare:49,tom:49,clap:40,hat:17,crash:10})[p]:
          88-Math.max(0,Math.min(1,(p-({bass:27,rhythm:39,keys:55,lead:55,vocal:55})[id])/(id==='bass'?24:36)))*78;
        block.style.cssText='left:'+(pos-from)/span*100+'%;width:'+dur/span*100+'%;top:'+y+'%;opacity:'+Math.min(1,.27+.73*level);
        blocks.append(block);
      }
    }
    lane.replaceChildren(blocks);
    lane.dataset.sound=String(score[id].length>0);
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
// Guided excerpts use their own gain node on the existing audio context.
// The main transport keeps its position, tempo and selected tracks.
let audition=null,clips=[],lessonKey='',peerKey='';
const beatDots=Array.from($('ear-beats').children);
const clipBeat=60/112,clipDuration=8*clipBeat;
function earControls(){
  const both=audition?.indices.length===2;
  $('ear-play').textContent=both?'■ 停止连播':peerKey?'▶ A、B 连听':'▶ 两步连听';
  for(const [i,button] of Array.from($('ear-cards').children).entries()){
    const playing=audition?.current===i;
    button.classList.toggle('audible',playing);
    button.querySelector('em').textContent=playing?'■ 停止':'▶ 试听';
  }
}
function stopEar(){
  if(!audition)return;
  const {bus,sources,frame}=audition;
  audition=null;
  cancelAnimationFrame(frame);
  const now=player.ctx.currentTime;
  bus.gain.setTargetAtTime(0,now,.004);
  for(const src of sources)src.stop(now+.025);
  for(const b of beatDots)b.classList.remove('lit');
  earControls();
}
function earFrame(){
  if(!audition)return;
  const elapsed=Math.max(0,player.ctx.currentTime-audition.start);
  const part=Math.floor(elapsed/clipDuration);
  if(part>=audition.indices.length){stopEar();return;}
  if(audition.current!==audition.indices[part]){
    audition.current=audition.indices[part];earControls();
  }
  const beat=Math.floor(elapsed/clipBeat)%8;
  if(beat!==audition.beat){
    audition.beat=beat;
    beatDots.forEach((b,i)=>b.classList.toggle('lit',i===beat));
  }
  audition.frame=requestAnimationFrame(earFrame);
}
async function hear(indices){
  if(audition&&(indices.length===2?audition.indices.length===2:audition.current===indices[0])){
    stopEar();return;
  }
  pause();
  $('error').hidden=true;
  let session;
  try{
    player.init();
    const ctx=player.ctx,ready=ctx.resume();
    const bus=ctx.createGain(),click=ctx.createGain();
    bus.connect(player.master);click.connect(bus);
    click.gain.value=Number($('ear-click').checked);
    session=audition={bus,click,indices,sources:[],current:indices[0]};
    earControls();
    await ready;
    if(audition!==session)return;
    const buffers=indices.map(index=>{
      const clip=clips[index];
      const buffer=ctx.createBuffer(1,Math.round(clipDuration*rate),rate);
      const samples=buffer.getChannelData(0);
      for(const [track,events] of excerpt(compose(clip.style),clip)){
        const pcm=render(track,events,2,112);
        for(let i=0;i<samples.length;i++)samples[i]+=pcm[i];
      }
      return buffer;
    });
    session.start=ctx.currentTime+.03;
    buffers.forEach((buffer,n)=>{
      const start=session.start+n*clipDuration;
      const src=ctx.createBufferSource();
      src.buffer=buffer;src.connect(bus);src.start(start);session.sources.push(src);
      for(let t=0;t<8;t++){
        const at=start+t*clipBeat,osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.frequency.value=t%4?860:1320;
        gain.gain.setValueAtTime(0,at);
        gain.gain.linearRampToValueAtTime(t%4?.10:.15,at+.001);
        gain.gain.exponentialRampToValueAtTime(.0001,at+.045);
        osc.connect(gain).connect(click);
        osc.start(at);osc.stop(at+.05);session.sources.push(osc);
      }
    });
    earFrame();
  }catch{
    if(audition!==session&&session)return;
    stopEar();$('error').hidden=false;
    $('error').textContent='片段播放失败，请检查浏览器的声音权限。';
  }
}
$('ear-click').onchange=()=>{
  if(audition)audition.click.gain.setTargetAtTime(Number($('ear-click').checked),player.ctx.currentTime,.005);
};
$('ear-play').onclick=()=>hear([0,1]);
$('to-ear').onclick=()=>{
  $('ear').scrollIntoView({block:'start'});
  $('ear-menu').firstElementChild?.focus({preventScroll:true});
};
function showClips(peer){
  stopEar();
  peerKey=peer;
  const lesson=getLesson(lessonKey,peer);
  clips=lesson.clips;
  $('ear-question').textContent=lesson.title;
  for(const b of $('ear-menu').children)mark(b,b.dataset.peer===peer);
  $('ear-cards').replaceChildren();
  clips.forEach(({style:id,bar,parts,text},i)=>{
    const b=makeButton($('ear-cards'),'',()=>hear([i]));
    const title=peer?('AB'[i]+'  '+shortTitle(id)):(i?'02  再听':'01  先听');
    const instruments=excerpt(compose(id),clips[i]).map(([p,events])=>tracks[p][0]+(events.length?'':'休止')).join('、');
    b.setAttribute('aria-label','试听'+title+' · '+instruments+' · 第'+bar+'至'+(bar+1)+'小节');
    b.style.setProperty('--ink',peer?tint(id):i?'#86dcc9':'#c6adff');
    b.innerHTML='<span class="ear-row"><b>'+title+'</b><em></em></span><small>'+instruments+' · 第 '+bar+'–'+(bar+1)+' 小节</small><span>'+text+'</span>';
  });
  earControls();
}
function guideFor(key){
  $('ear').hidden=mode!=='styles'||!!blind();
  if($('ear').hidden)return;
  lessonKey=key;
  const {caution,peers}=lessons[key];
  const wrong=question&&question.correct===key&&question.answer!==key?question.answer:'';
  $('ear-heading').textContent='怎么听出'+shortTitle(key)+'？';
  $('ear-note').innerHTML='<b>换一首歌听</b>'+caution;
  $('ear-menu').replaceChildren();
  for(const peer of new Set(['',...peers,wrong])){
    const label=peer?'对比'+shortTitle(peer):'听特色';
    const b=makeButton($('ear-menu'),label,()=>showClips(peer));
    b.dataset.peer=peer;
  }
  showClips(wrong);
}

function reveal(item) {
  active=item.index;
  const {id,bars}=item;
  const key=keyOf(id),study=isStudy(id),genre=styles[key];
  const info=genre||sections[id];
  guideFor(key);
  const title=blind()?'猜猜是哪一版':info[0];
  const accent=blind()?'#cfbdff':genre?tint(key):(colors[id]||'#bbaaff');
  $('main-content').style.setProperty('--cue',accent);
  $('index').textContent=mode==='form'?'第 '+(active+1)+' / '+player.list.length+' 段':mode==='terms'?'术语对照':question?'盲听 · '+wins+' / '+attempts+' 答对':families.find(row=>row.includes(key))[0];
  $('now').textContent=title;
  if(!blind()) {
    const sub=document.createElement('small');sub.textContent=info[1];$('now').append(sub);
  }
  $('focus-point').textContent=blind()?'先听鼓，再听吉他。':study?'《'+studies[key][0]+'》':info[3];
  $('description').textContent=blind()?'第二轮是突然变响，还是慢慢变厚？扫弦连续不断，还是经常停下？听完点上方的风格作答。':study?studies[key][2]:info[4];
  $('culture').hidden=$('artists').hidden=!genre||!!blind();
  if(genre&&!blind()){
    $('culture').textContent=genre[5];
    $('artists').textContent='延伸聆听　'+genre[6];
  }
  $('try-parts').hidden=!!blind();
  $('staff').classList.toggle('masked',!!blind());
  document.querySelector('.presets').hidden=!!blind();
  document.querySelector('.hint').hidden=!!blind();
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
  const units=fraction*item.map.total;
  const measure=item.map.bars.findLastIndex(b=>b.start<=units);
  const meter=({12:'3/4',14:'7/8',16:'4/4',20:'5/4'})[item.map.bars[measure].units];
  $('tempo').textContent=meter+' · '+player.tempo+' BPM';
  if(!blind()){
    const last=windowOfScore;
    draw(item,measure);
    if(last!==windowOfScore)updateTracks();
    $('needle').style.left=100*(units-windowOfScore.from)/windowOfScore.span+'%';
    Array.from($('harmony').children).forEach((el,i)=>el.classList.toggle('on',i+windowOfScore.first===measure));
    if(isStudy(item.id))for(const b of $('chapters').children)
      mark(b,measure>=Number(b.dataset.from)&&measure<Number(b.dataset.until));
  }
  $('bars').textContent=(measure+1)+' / '+item.bars+' 小节';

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
  stopEar();
  token++;
  cancelAnimationFrame(frame);
  player.sync();player.stop();paint();
}
async function run(){
  stopEar();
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
  stopEar();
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
  else if(!question)chooseStyle(genres[rotate(genres.indexOf(style),genres.length)],player.playing,false);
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
let locked=false;
const shortTitle=id=>styles[id][0];
const directory=$('directory');
for(const [i,[label,...list]] of families.entries()){
  const row=document.createElement('section');
  const labelEl=document.createElement('strong');
  labelEl.textContent=(i<12?String(i+1).padStart(2,'0'):'＋')+'  '+label;
  row.append(labelEl);
  for(const id of list){
    const button=makeButton(row,'',()=>{
      $('library').close();
      chooseStyle(id,true,true);
    });
    button.style.setProperty('--color',tint(id));
    button.dataset.id=id;
    button.innerHTML='<b>'+shortTitle(id)+'</b><small>'+styles[id][1]+'</small>';
  }
  directory.append(row);
}
function filter(){
  const norm=t=>t.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]/g,'');
  const q=norm($('find-style').value);
  let count=0;
  for(const row of directory.children){
    let matched=false;
    for(const b of row.querySelectorAll('button')){
      const id=b.dataset.id;
      const aliases={grunge:'油渍摇滚',math:'数摇',symph:'交响重金属',rnb:'节奏布鲁斯',groove:'funk',fusion:'融合爵士 jazz fusion',prog:'prog rock',roll:'rock and roll',reggae:'雷盖'};
      b.hidden=!norm([row.firstChild.textContent,b.textContent,styles[id][6],aliases[id]||''].join(' ')).includes(q);
      mark(b,id===style);
      if(!b.hidden)matched=true;
    }
    row.hidden=!matched;
    if(matched)count++;
  }
  $('no-match').hidden=count>0;
}
$('find-style').oninput=filter;
$('browse').onclick=()=>{
  $('find-style').value='';filter();$('library').showModal();$('library').scrollTop=0;
  $('find-style').focus({preventScroll:true});
};
$('close-library').onclick=()=>$('library').close();
$('library').onclick=e=>{if(e.target===$('library')&&e.clientX<$('library').getBoundingClientRect().left)$('library').close();};
function drawNetwork(){
  $('hub').innerHTML='<small>'+families.find(row=>row.includes(style))[0]+'</small><b>'+shortTitle(style)+'</b><span>'+styles[style][1]+'</span>'+skyline(style);
  $('hub').style.setProperty('--color',tint(style));
  $('hub').title='从头播放'+shortTitle(style);
  $('satellites').replaceChildren();
  const neighbors=links[style].split(' ');
  for(let i=0;i<neighbors.length;i+=2){
    const id=neighbors[i];
    const b=makeButton($('satellites'),'',()=>chooseStyle(id,true,true));
    b.style.setProperty('--color',tint(id));
    b.innerHTML='<b>'+shortTitle(id)+'</b><small>'+neighbors[i+1]+'</small>';
  }
}
$('hub').onclick=()=>seek(0,true);
function pinLabel(){
  mark($('pin'),!!pin);
  $('pin').textContent=pin?'取消固定 · '+shortTitle(pin):'固定当前风格';
  const target=pin===style?other:pin;
  $('swap').hidden=!target;
  if(target)$('swap').textContent='切到'+shortTitle(target)+' ⇄';
}
$('pin').onclick=()=>{pin=pin?null:style;other=null;pinLabel();};
$('swap').onclick=()=>chooseStyle(pin===style?other:pin,true,true);
const postLabels=['引子','低音','鼓组','加密','峰顶','退潮'];
function chapters(){
  const box=$('chapters');
  box.replaceChildren();
  box.hidden=!independent||!!question;
  if(box.hidden)return;
  const item=player.list[0],step=style==='postrock'?8:style==='prog'?2:4;
  for(let n=0;n<item.bars;n+=step){
    const label=style==='postrock'?postLabels[n/step]:style==='prog'?(n%4?'五拍':'四拍'):n+1+'–'+Math.min(n+step,item.bars)+' 小节';
    const b=makeButton(box,label,()=>seek(item.map.bars[n].start/item.map.total*item.duration,true));
    b.dataset.from=n;b.dataset.until=n+step;
    b.setAttribute('aria-label','第 '+(n+1)+' 小节 · '+label);
  }
}
function stylePanel(){
  const quiz=!!question;
  $('network').hidden=$('edition').hidden=$('browse').hidden=quiz;
  $('genres').hidden=!quiz;
  $('quiz').textContent=quiz?'退出盲听':'盲听挑战';
  $('another').hidden=!question?.answer;
  $('speed-lock').hidden=independent&&!quiz;
  $('fixed').disabled=quiz;
  $('fixed').checked=quiz||locked;
  mark($('shared'),!independent);mark($('original'),independent);
  pinLabel();
  if(!quiz){
    drawNetwork();
    $('style-guide').textContent=independent?'每种风格都有自己的旋律和结构。点下方段落跳听，分轨图每四小节翻页。':
      '点周围的风格切换，连线旁是听辨线索。八小节共用 Am – F – C – G 和主旋律，切换时保留进度。';
    return;
  }
  for(const b of $('genres').children){
    mark(b,!blind()&&b.dataset.style===question.correct);
    b.classList.toggle('wrong',!blind()&&question.answer!==question.correct&&question.answer===b.dataset.style);
  }
  $('style-guide').textContent=blind()?'第 '+(attempts+1)+' 题 · 四个选项里有容易混淆的一对。同曲同速，点风格作答。':
    (question.answer===question.correct?'答对了！':'你选了'+shortTitle(question.answer)+'。')+' 答案是'+shortTitle(question.correct)+'。'+styles[question.correct][3]+' 下方可分轨对照。';
}
function chooseStyle(id,play,keep) {
  const solo=independent&&!question;
  const ratio=keep&&!solo&&player.position<player.total?player.position/player.total:0;
  if(!question&&pin&&id!==pin)other=id;
  style=id;
  const raw=solo?'study-'+id:id;
  const used=compose(raw);
  if(!ids.some(key=>player.enabled.has(key)&&used[key].length))mix(ids);
  configure([raw],question||(!solo&&locked)?112:styles[id][2],0,false,ratio);
  stylePanel();chapters();paint();
  if(!question&&location.hash.startsWith('#styles')&&location.hash!==styleHash())
    history.replaceState(null,'',styleHash());
  if(play)run();
}
function styleHash(){return '#styles/'+style+(independent?'/study':'');}
function edition(value){
  if(independent===value)return;
  independent=value;
  mix(ids);chooseStyle(style,true,false);
}
$('original').onclick=()=>edition(true);
$('shared').onclick=()=>edition(false);
function ask(){
  const previous=question?.correct;
  const pool=genres.filter(id=>id!==previous);
  const correct=pool[Math.floor(Math.random()*pool.length)];
  const similar=lessons[correct].peers[Math.floor(Math.random()*2)];
  const options=Math.random()<.5?[correct,similar]:[similar,correct];
  while(options.length<4){
    const id=genres[Math.floor(Math.random()*genres.length)];
    if(!options.includes(id))options.splice(Math.floor(Math.random()*(options.length+1)),0,id);
  }
  question={answer:null,correct};
  $('genres').replaceChildren();
  options.forEach(id=>{
    const b=makeButton($('genres'),'',()=>{
      if(blind()){
        question.answer=id;attempts++;if(question.correct===id)wins++;
        stylePanel();reveal(player.list[0]);paint();
      }else chooseStyle(id,true,true);
    });
    b.dataset.style=id;b.style.setProperty('--color',tint(id));
    b.innerHTML='<b>'+shortTitle(id)+'</b><small>'+styles[id][1]+'</small>';
  });
  mix(ids);
  chooseStyle(correct,true,false);
}
$('fixed').onchange=()=>{locked=$('fixed').checked;chooseStyle(style,player.playing,true);};
let beforeQuiz;
$('quiz').onclick=()=>{
  if(!question){beforeQuiz=style;attempts=wins=0;ask();}
  else {question=null;mix(ids);chooseStyle(beforeQuiz,false,false);}
};
$('another').onclick=ask;
function switchMode(key) {
  const [base,destination,edition]=key.split('/');
  key=base;
  const next=['form','terms','styles'].includes(key)?key:'form';
  const deep=next==='styles'&&genres.includes(destination);
  if(mode===next&&!deep)return;
  if(deep){style=destination;independent=edition==='study';}
  else if(question)style=beforeQuiz;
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
