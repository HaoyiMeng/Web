import {styles,measures,keyOf,isStudy,barUnits} from './song-atlas.mjs';
import {arrange} from './song-arrange.mjs';
export {styles};
// All examples are original. One unit = a sixteenth, 16 units per bar.
export const tracks = {
  drums:['鼓组','#bda8ff'], bass:['贝斯','#77dfcc'], rhythm:['节奏吉他','#ffbd88'],
  keys:['键盘','#f2d578'], vocal:['人声旋律','#ffa7c9'], lead:['主音吉他','#87caff']
};
export const sections = {
  intro:['前奏','Intro','Am G','先记住吉他的开头四个音。','前奏把速度、音色或一个标志性的短句交给听众。这里吉他先弹 A–C–E–D，第二小节鼓才加入。听到间奏时，试试还能不能认出它。'],
  verse:['主歌','Verse','Am F C G','把注意力从吉他移到人声。','主歌常用相近的旋律唱不同的歌词，推进故事。这里用合成音代唱，音区偏低，句子之间有空拍。先听主唱，再加贝斯，留意它怎样把停顿连起来。'],
  pre:['预副歌','Pre-chorus','Dm G','副歌还没到，期待感从哪儿来？','预副歌也叫导歌，常在每轮主歌之后把你引向副歌。旋律逐级抬高，低音越弹越密，鼓在末尾填了一小串音。试试去掉预副歌，听主歌直接撞进副歌。'],
  chorus:['副歌','Chorus','C G Am F','这一句回来时，你能跟着哼吗？','副歌常让核心歌词和旋律一起回来。开头的 G–G–E–D–C 是这首歌的记忆点。人声拉高，吉他扫弦变密，鼓和贝斯把每一拍托住。副歌也可以很轻，辨认它要听重复和位置。'],
  post:['后副歌','Post-chorus','G C','副歌唱完了，为什么还想跟唱？','后副歌紧跟副歌，用一句重复的哼唱或器乐短句给这一轮收尾。这里把副歌里的短句交给吉他，再落回 C。下一段才重新开始讲故事。'],
  verse2:['主歌 2','Verse 2','Am F C G','熟悉的旋律，换了伴奏。','第一段的主唱旋律再次出现。听每小节最后一拍，主音吉他这次多了两声回答。第二段可以换词、加声部或改节奏，听众仍能认出同一段主歌。'],
  interlude:['间奏','Interlude','Am G','谁在两段歌声之间接过旋律？','间奏指段落之间的器乐部分，可以由全队合奏。这里前奏的吉他短句重新出现，鼓和贝斯继续向前。间奏说的是位置，独奏说的是谁站在前景，两者可以重合。'],
  bridge:['桥段','Bridge','Dm Am F E7','前两轮都没出现过的旋律到了。','桥段打断熟悉的主歌与副歌循环，常只出现一次。这里从 Dm 起步，军鼓移到第 3 拍，最后停在 E7。它可以有人唱，也可以纯器乐。英文 AABA 曲式里，对比性的 B 段也叫桥段。'],
  solo:['独奏','Solo','Am F C G','人声退下，吉他唱起新的一句。','独奏突出一位演奏者，其他人仍可以伴奏。这段借用主歌的和弦，吉他的长音逐渐变成快速短句。单听吉他再放回鼓和贝斯，听乐句怎样落回每个小节。'],
  last:['末副歌','Final chorus','C G Am F','这次回来，第一句有什么不同？','旋律和和弦照旧，主音吉他这次在高八度跟着主唱走。先关掉主音吉他，再把它加回来。最后一次副歌可以加和声、转调或留白，这里只用音区增加厚度。'],
  outro:['尾奏','Outro','G C','旋律停了，整首歌怎样结束？','尾奏负责收束。吉他再说半句，最后全队落在 C 和弦，听声音慢慢消失。其他写法还有反复一句后渐弱，或全队在同一个重音上突然收住。'],
  cadenza:['华彩段','Cadenza','Am Am E7 Am','听伴奏退出后，独奏怎样自己安排时间。','协奏曲里的华彩段常让独奏者自由展开，可能写定，也可能即兴。这里借用这种写法，乐队停下，吉他从疏到密，再拖住一个音等全队回来。摇滚里有人把精彩的吉他独奏也叫「华彩」，两者含义有重叠。'],
  fill:['加花','Fill','Dm G','最后一拍，小鼓怎样把你送到下一段？','加花是在空隙或段尾短暂改变原来的伴奏型。这里先保持稳定的八分音符，最后一拍换成军鼓和通鼓。鼓的这次短过门只占一拍，不必另算一个段落。'],
  riff:['反复音型','Riff','Am Am','同一个短型连弹两次。','Riff 是有辨识度、常反复出现的音型，吉他、贝斯都能弹。听吉他每次从低 A 起步，贝斯贴着它的重音走。它可以支撑整段主歌，也可以成为整首歌的招牌。'],
  hook:['记忆点','Hook','C C','只取副歌最容易留下印象的那一句。','Hook 指抓住耳朵的材料，可以是一小句旋律、歌词、节奏，甚至一种声音。这里把副歌第一小节重复两遍。一个 riff 如果让你一听就认出歌，也能同时是 hook。'],
  break:['停顿','Break','Am Am','听全队突然抽走，又一起落回来。','第一小节后半，其他乐器停下，只剩鼓回应。第二小节全队重新进入。这种短暂的空隙可以突出某件乐器，也可以让下一次齐奏更有冲击。'],
  breakdown:['拆解段','Breakdown','Am Am F G','乐器变少，重音反而更重。','这里用重型音乐里的一种写法，乐队抽掉旋律，低音吉他、贝斯和底鼓一起弹断续的短句，军鼓拉成半拍感。在舞曲里，这个词也常指节拍或低音暂时撤去的一段。']
};
export const routes = {
  full:['intro','verse','pre','chorus','post','verse2','pre','chorus','interlude','bridge','solo','last','outro'],
  direct:['intro','verse','chorus','post','verse2','chorus','interlude','bridge','solo','last','outro'],
  short:['intro','verse','pre','chorus','post','verse2','pre','chorus','interlude','solo','last','outro'],
  first:['intro','chorus','verse','pre','chorus','bridge','last','outro']
};
export const chords = {
  Am:[33,60,64,69],F:[29,60,65,69],C:[36,60,64,67],G:[31,59,62,67],
  Dm:[38,62,65,69],E7:[28,59,62,68],A7:[33,61,64,67],D7:[38,62,66,69,72],G7:[31,59,62,65],
  Em:[28,59,64,67],D:[38,62,66,69],A:[33,61,64,69],E:[28,59,64,68],Bb:[34,62,65,70],
  A5:[33,57,64,69],E5:[28,59,64,71],D5:[38,62,69,74],G5:[31,55,62,67],C5:[36,60,67,72],F5:[29,60,65,72],
  Cmaj7:[36,60,64,67,71],Am7:[33,60,64,67,69],Dm7:[38,60,62,65,69],Em7:[28,59,62,64,67]
};
export const styleChords = 'Am F C G Am F C G'.split(' ');
export const progression = id => isStudy(id)?measures(id):styles[id] ? styleChords : sections[id][2].split(' ');
export function grid(id) {
  let total=0;
  const bars=progression(id).map((name,i)=>{
    const start=total,units=barUnits(id,i);
    total+=units;
    return {name,start,units};
  });
  return {bars,total};
}
const eighths=[0,2,4,6,8,10,12,14], beats=[0,4,8,12];
const verseTune=[[64,64,67,69],[65,64,60,60],[64,67,64,62],[62,59,62,67]];
const chorusTune=[[79,79,76,74,72],[74,74,71,69,67],[76,76,72,71,69],[72,69,67,65,67]];
const bridgeTune=[[65,69,72],[64,60,57],[60,65,69],[68,71,76]];
const motif=[[69,72,76,74],[69,72,77,76],[67,72,76,74],[67,71,74,72]];

export function compose(id) {
  const song=Object.fromEntries(Object.keys(tracks).map(k=>[k,[]]));
  const names=progression(id),{bars}=grid(id);
  for (const [bar,name] of names.entries()) {
    const [root,...voicing]=chords[name], power=[root+12,root+19,root+24];
    const {start,units}=bars[bar], i=bar%4, end=bar===names.length-1;
    const put=(track,pos,dur,note,level=1,tone='')=>{
      song[track].push({pos:start+pos,dur:Math.min(dur,units-pos),note,level,tone});
    };
    function line(track,pitches,times,level=1,tone='',gate=.94) {
      times.forEach((v,j)=>put(track,v,((times[j+1]??units)-v)*gate,pitches[j%pitches.length],level,tone));
    }
    const bass=(times,notes=[root],strength=1,gate=.86)=>line('bass',notes,times,strength,'',gate);
    const guitar=(times,level=.8,tone='drive',gate=.78)=>line('rhythm',[power],times,level,tone,gate);
    const pad=(level=1)=>put('keys',0,16,voicing,level,'pad');
    function drum(type,times,level=1) {
      times.forEach((p,j)=>put('drums',p,type==='crash'?7:type==='hat'?1:2,type,level*(type==='hat'&&j%2?.56:1)));
    }
    function kit(kick=[0,6,8],snare=[4,12],hat=eighths,level=1) {
      drum('kick',kick,level);drum('snare',snare,level);drum('hat',hat,level);
    }
    function roll() {
      drum('snare',[12,13],.9);drum('tom',[14,15]);
    }
    const hook=()=>line('vocal',chorusTune[i],[0,3,6,8,10]);
    const key=keyOf(id),study=isStudy(id);
    if (styles[key]) {
      if(!study)line('lead',motif[i],[0,4,7,10],key==='postrock'?.8:1,key==='postrock'?'echo':'sing');
      arrange({id:key,study,bar,root,voicing,next:chords[names[(bar+1)%names.length]][0],put,line,kit,drum,pad,bass,guitar,roll,units,end});
      continue;
    }
    switch(id) {
      case 'intro': case 'interlude':
        line('lead',motif[i===0?0:3],[0,4,7,10],1.14,'echo');
        pad(.75);
        if (bar||id==='interlude') {kit();bass([0,6,8,14]);guitar([2,6,10,14],.55,'clean');}
        break;
      case 'verse': case 'verse2':
        kit([0,6,8],[4,12],eighths,.84);
        bass([0,6,8,14],[root,root+7,root,root+12]);
        line('rhythm',[voicing],[2,6,10,14],.75,'clean',.44);
        line('vocal',verseTune[i],[0,3,6,9],1,'',.70);
        pad(.6);
        if(id==='verse2') line('lead',[voicing[2]+12,voicing[1]+12],[12,14],.9);
        break;
      case 'pre': case 'fill':
        kit([0,6,8],end?[4]:[4,12]);
        if(end) roll();
        bass(end?eighths:beats); guitar(end?eighths:beats,.72,'drive',.58);pad(.75);
        if(id==='pre') line('vocal',end?[71,72,74,77]:[62,65,67,69],beats);
        break;
      case 'chorus': case 'last':
        kit([0,3,6,8,10]); if(!bar) drum('crash',[0]);
        bass(eighths,[root,root,root+7,root+12,root,root,root+7,root+12]);
        guitar([0,3,6,8,10,12,14],.85,'drive',.91);pad(.9);hook();
        if(id==='last') line('lead',chorusTune[i].map(n=>n+12),[0,3,6,8,10],.66,'sing');
        break;
      case 'post':
        kit(); bass(beats); guitar([0,8],.75);pad(.6);
        line('lead',chorusTune[0],[0,3,6,8,10],1.12,'sing');
        break;
      case 'bridge':
        kit([0,10],[8],beats); bass([0,10]); pad(1.05);
        line('rhythm',voicing,[0,4,8,12],.98,'echo');
        line('vocal',bridgeTune[i],[0,6,10]);
        break;
      case 'solo':
        kit([0,6,8,10]);bass(eighths);guitar([0,6,8,12],.71);pad(.6);
        line('lead',[[69,72,76,79],[81,79,77,76,72],[72,74,76,79,83,84,83,79],[79,76,74,71,69,67,71,74,79]][bar],
          [[0,6,10,12],[0,5,7,9,12],eighths,[0,2,3,4,5,6,7,8,10]][bar],1.2,'sing');
        break;
      case 'outro':
        if(!end) {kit();bass(beats);line('lead',motif[3],[0,4,7,10],1,'echo');}
        else {drum('crash',[0]);drum('kick',[0]);bass([0]);guitar([0],1,'drive',1);pad(.94);put('lead',0,14,72,1,'sing');}
        break;
      case 'cadenza':
        if(bar===0) line('lead',[69,72,76,81],[0,6.6,10.8,13.7],1.25,'sing');
        if(bar===1) line('lead',[84,83,81,79,76,74,72,71,69,72,76,81],[0,2.4,4.4,6,7.3,8.5,9.5,10.4,11.3,12.1,13,14.2],1.25,'sing');
        if(bar===2) line('lead',[80,81,80,81,80,76],[0,.8,1.6,2.4,3.2,5.1],1.24,'sing');
        if(bar===3) {drum('kick',[0]);drum('crash',[0]);bass([0]);guitar([0],.9);pad();put('lead',0,15,81,1.2,'sing');}
        break;
      case 'riff':
        line('lead',[57,57,60,62,64,62,60],[0,3,4,6,8,11,14],1.22,'drive');
        bass([0,3,6,8,14]);kit([0,3,6,8,14]);break;
      case 'hook':
        line('vocal',chorusTune[0],[0,3,6,8,10]);pad(.78);bass(beats);break;
      case 'break':
        if(!bar) {kit([0,6],[4], [0,2,4,6]);roll();guitar([0,4],.9,'drive',.32);put('bass',0,8,root);}
        else {kit();bass(eighths);guitar(eighths);drum('crash',[0]);}
        break;
      case 'breakdown':
        kit([0,3,6,12],[8],beats);
        guitar([0,3,6,12],1.1,'chug',.46);bass([0,3,6,12],[root],1.1,.46);
        break;
      default: throw new Error('Unknown passage '+id);
    }
  }
  return song;
}
