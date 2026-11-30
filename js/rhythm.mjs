function randomBar(size,hits,random=Math.random){
  const indices=Array.from({length:size},(_,i)=>i);
  for(let i=size-1;i>0;i--){const j=Math.floor(random()*(i+1));[indices[i],indices[j]]=[indices[j],indices[i]];}
  return Array.from({length:size},(_,i)=>indices.slice(0,hits).includes(i));
}
function makePattern(sub,bars,hits,mode="random",random=Math.random){
  const size=4*sub;
  if(mode==="switch")return [Array.from({length:size},(_,i)=>i===0||i===2*sub),Array(size).fill(true)];
  if(mode==="offbeat")return [Array.from({length:size},(_,i)=>i%sub===0),Array.from({length:size},(_,i)=>i%sub===sub/2)];
  return Array.from({length:bars},()=>randomBar(size,hits,random));
}

const $=id=>document.getElementById('rh-'+id);
const sub=$('sub'),bars=$('bars'),density=$('density'),bpm=$('bpm'),patternEl=$('pattern'),play=$('play'),state=$('state'),count=$('count'),reference=$('reference'),cursor=$('cursor');
let pattern=[],ctx=null,bus=null,timer=null,frame=null,running=false,starting=false,token=0,nextTime=0,nextStep=0,startTime=0,stepTime=0,lastVisual=-999,voices=new Set();
function updateLabels(){ $('density-value').value=density.value; $('bpm-value').value=bpm.value; }
function makeEl(tag,cls,text){const el=document.createElement(tag);el.className=cls;if(text!==undefined)el.textContent=text;return el;}
function render(){
  patternEl.replaceChildren();
  const division=Number(sub.value);
  const names=division===2?['','&']:['','e','&','a'];
  pattern.forEach((bar,b)=>{
    const panel=makeEl('div','rh-bar');
    const heading=makeEl('div','rh-bar-title');
    heading.append(makeEl('strong','', 'BAR '+(b+1)),makeEl('span','',bar.filter(Boolean).length+' HITS'));
    panel.append(heading);
    const grid=makeEl('div','rh-grid');grid.style.setProperty('--sub',division);
    ['拍点','脚','手'].forEach((label,row)=>{
      grid.append(makeEl('span','rh-row-label',label));
      for(let beat=0;beat<4;beat++){
        const group=makeEl('div','rh-beat');
        for(let part=0;part<division;part++){
          const i=beat*division+part;
          let cell;
          if(row===2){
            cell=makeEl('button','rh-cell');cell.type='button';
            cell.setAttribute('aria-pressed',String(bar[i]));
            cell.setAttribute('aria-label','第'+(b+1)+'小节 第'+(beat+1)+'拍 '+(part===0?'正拍':names[part]));
            cell.addEventListener('click',()=>{stop();bar[i]=!bar[i];cell.setAttribute('aria-pressed',String(bar[i]));heading.lastChild.textContent=bar.filter(Boolean).length+' HITS';});
          }else{
            cell=makeEl('span','rh-slot'+(part===0?' rh-down':''));
            if(row===0)cell.textContent=part===0?String(beat+1):names[part];
            else cell.append(makeEl('i','rh-foot'));
          }
          cell.dataset.step=b*bar.length+i;group.append(cell);
        }
        grid.append(group);
      }
    });
    panel.append(grid);patternEl.append(panel);
  });
}
function clearHighlight(){patternEl.querySelectorAll('.rh-now').forEach(el=>el.classList.remove('rh-now'));}
function stop(){
  token++;starting=false;running=false;clearInterval(timer);cancelAnimationFrame(frame);timer=null;frame=null;
  if(bus&&ctx){bus.gain.cancelScheduledValues(ctx.currentTime);bus.gain.setValueAtTime(0,ctx.currentTime);}
  voices.forEach(o=>{try{o.stop();}catch{}});voices.clear();
  if(bus){try{bus.disconnect();}catch{}bus=null;}
  clearHighlight();play.textContent='▶ Start';state.textContent='READY';
}
function generate(mode='random'){
  stop();
  if(mode!=='random')bars.value='2';
  pattern=makePattern(Number(sub.value),Number(bars.value),Number(density.value),mode);
  count.textContent='循环 0';render();updateLabels();
}
function tone(time,frequency,volume,duration,type='sine'){
  const o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.value=frequency;
  g.gain.setValueAtTime(0.0001,time);
  g.gain.exponentialRampToValueAtTime(volume,time+0.004);
  g.gain.exponentialRampToValueAtTime(0.0001,time+duration);
  o.connect(g);g.connect(bus);voices.add(o);
  o.onended=()=>{voices.delete(o);o.disconnect();g.disconnect();};
  o.start(time);o.stop(time+duration+0.01);
}
function schedule(){
  if(!running)return;
  // Skip overdue notes rather than firing a burst if the main thread stalls.
  if(nextTime<ctx.currentTime-0.02){const skip=Math.ceil((ctx.currentTime-nextTime)/stepTime);nextStep+=skip;nextTime+=skip*stepTime;}
  const div=Number(sub.value),len=4*div,total=len*pattern.length;
  while(nextTime<ctx.currentTime+0.12){
    const i=((nextStep%total)+total)%total;
    if(nextStep%div===0)tone(nextTime,nextStep%len===0?1320:920,0.12,0.045);
    if(nextStep>=0&&reference.checked&&pattern[Math.floor(i/len)][i%len])tone(nextTime,164.81,0.19,Math.min(0.09,stepTime*0.8),'triangle');
    nextStep++;nextTime+=stepTime;
  }
}
function animate(){
  if(!running)return;
  const div=Number(sub.value),len=4*div,total=len*pattern.length;
  const step=Math.floor((ctx.currentTime-startTime)/stepTime);
  if(step!==lastVisual){
    lastVisual=step;clearHighlight();
    if(step<0){state.textContent='COUNT IN · '+Math.max(1,Math.min(4,Math.floor((step+len)/div)+1));}
    else{
      state.textContent='PLAYING';count.textContent='循环 '+Math.floor(step/total);
      if(cursor.checked)patternEl.querySelectorAll('[data-step="'+(step%total)+'"]').forEach(el=>el.classList.add('rh-now'));
    }
  }
  frame=requestAnimationFrame(animate);
}
async function start(){
  if(running||starting){stop();return;}
  starting=true;const request=++token;
  try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)throw Error('Web Audio unavailable');
    ctx=ctx||new Audio();await ctx.resume();
    if(request!==token)return;
    if(ctx.state!=='running')throw Error('Audio unavailable');
    bus=ctx.createGain();bus.gain.value=0.8;bus.connect(ctx.destination);
    stepTime=60/Number(bpm.value)/Number(sub.value);
    const len=4*Number(sub.value);
    nextStep=-len;nextTime=ctx.currentTime+0.08;startTime=nextTime+len*stepTime;
    lastVisual=-999;running=true;starting=false;count.textContent='循环 0';play.textContent='■ Stop';state.textContent='COUNT IN';
    schedule();timer=setInterval(schedule,25);frame=requestAnimationFrame(animate);
  }catch(e){if(request===token){stop();state.textContent='声音无法启动，请重试';}}
}
sub.addEventListener('change',()=>{density.max=String(4*Number(sub.value));density.value=sub.value==='2'?'5':'8';generate();});
bars.addEventListener('change',()=>generate());
density.addEventListener('input',()=>{updateLabels();});
density.addEventListener('change',()=>generate());
bpm.addEventListener('input',()=>{stop();updateLabels();});
$('random').addEventListener('click',()=>generate());
$('switch').addEventListener('click',()=>generate('switch'));
$('offbeat').addEventListener('click',()=>generate('offbeat'));
play.addEventListener('click',start);
cursor.addEventListener('change',()=>{clearHighlight();lastVisual=-999;});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
window.addEventListener('pagehide',stop);
generate();
