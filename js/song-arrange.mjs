// All times in sixteenths. The shared lead is written separately from each study.
const beat=[0,4,8,12],off=[2,6,10,14],eight=[0,2,4,6,8,10,12,14],sixteen=Array.from({length:16},(_,i)=>i);
const swing=beat.flatMap(t=>[t,t+8/3]);
const walk=[0,3,7,10,14];
export function arrange(ctx) {
  const {id,study,bar,root:r,voicing:v,next,put,line,kit,drum,pad,bass,guitar,roll,units,end}=ctx;
  const i=bar%4,late=bar>=4,odd=bar%2,active=late&&bar<8;
  const [a,b,c]=v, fifth=r+7,up=r+12;
  const keys=(times,notes=[v],level=.95,gate=.68,tone='piano')=>line('keys',notes,times,level,tone,gate);
  const pick=(times,notes=v,tone='clean',gate=.78,level=.88)=>line('rhythm',notes,times,level,tone,gate);
  const chop=(times,gate=.32,tone='clean')=>pick(times,[v],tone,gate,.98);
  const sing=(times,notes,tone='sing',gain=1)=>line('lead',notes,times,gain,tone);
  const voice=(times,notes)=>line('vocal',notes,times,.96,'vocal',.84);
  const response=()=>sing([8,10,13],[c+12,b+12,a+12]);
  const step=next>r?next-1:next+1;
  switch(id) {
    case 'roll':
    case 'blues': {
      const blue=id==='blues';
      kit(blue?[0,8,10.67]:[0,8],[4,12],swing);
      bass(beat,[r,r+(study?4:3),fifth,r+9]);
      pick(swing,[[up,r+19],[up,r+19],[up,r+21],[up,r+21]],blue?'drive':'clean',.79);
      if(odd)keys([8,10.67,12,14.67],[v,[a+2,b+2,c+2]]);
      if(study&&!odd)sing(blue?[0,4,6.67,8,12]:[0,2.67,4,8,10.67,12],[r+36,r+39,r+40,r+43,r+42,r+40]);
      if(study&&end)roll();
      break;
    }
    case 'pop':case 'poppunk':case 'power': {
      const pop=id==='pop',pp=id==='poppunk';
      kit(pp?[0,2,8,10,14]:[0,6,8],[4,12],eight);
      bass(pp?[...eight,15]:pop?[0,6,8,14]:eight,pp?[r,r,r,r,fifth,fifth,up,r,step]:pop?[r,fifth,up,step]:[r,up,r,fifth,r,up,r,step]);
      if(pp)guitar(eight,.88,late?'drive':'chug',late?.95:.48);
      else if(pop){chop([0,4,6,10,12,14],.82);pad(.72);}
      else {chop([0,3,6,8,11],.6,'drive');put('rhythm',0,4,up,.93,'drive');keys([12,14],[b+12,c+12]);}
      if(study){
        const lift=late?12:0;
        if(pop)voice([0,3,4,8,11],[b+lift,a+lift,b+lift,c+lift,(i===3?a:b)+lift]);
        else if(pp)voice([0,2,4,6,10],[a+lift,a+lift,b+lift,c+lift,b+lift]);
        else sing([0,3,6,9],[c+12,b+12,c+12,a+12]);
        if(i===3)roll();
      }
      break;
    }
    case 'hard':{
      const hits=study&&odd?[0,3,6]:[0,3,6,8,14];
      kit(hits,[4,12]);bass(hits,[r,r,fifth,r,r],1,.64);guitar(hits,1.05,'drive',.56);
      if(study&&odd)response();
      break;
    }
    case 'arena':case 'glam':case 'glampunk': {
      const big=id==='arena',fast=id==='glampunk';
      kit(big?[0,8]:fast?[0,2,6,8,10]:beat,[4,12],big?beat:eight);
      drum('clap',[4,12],1.2);bass(fast?eight:beat,fast?[r,r,r,r,r,fifth,r,up]:[r,up,r,fifth]);
      if(big){pad(1.2);if(!study||late)guitar([0,6,8],.86,'drive',.98);}
      else if(fast){guitar(eight,.86,'fuzz',.68);if(i===3)roll();}
      else {guitar([0,3,8,11],.88,'drive',.72);keys([4,6,12,14],[v],1.12);
        if(late)keys([0,4,7,10],[a+12,c+12,b+12,c+12],.8);}
      if(study){
        if(fast)sing([0,2,4,7,10],[up+24,up+27,up+29,up+27,up+24],'drive');
        else voice(big?[0,6,8]:[0,3,6,8,12],big?[c+12,b+12,a+12]:[c,b,a,c,late?c+12:b]);
      }
      break;
    }
    case 'metal':case 'symph':{
      const sym=id==='symph',gallop=study&&end?beat:study?[0,2,3,4,6,7,8,10,11,12,14,15]:[0,1,2,4,5,6,8,9,10,12,14];
      if(sym){pad(1.1);keys(eight,[a,b,c,b,a,b,c,c+12],1.12,.96,'strings');}
      if(!sym||!study||bar>=2){
        kit(gallop,[4,12],eight,.9);bass(gallop,[r],1,.76);
        guitar(gallop,1.02,study&&end?'drive':'chug',.83);if(!i)drum('crash',[0]);
      }
      if(study&&sym&&bar>=2)sing([0,6,8,12],[c+12,b+12,a+12,c+12]);
      if(study&&!sym)sing(odd?[0,3,6,9,11,12,14]:[0,8],[r+36,r+43,r+41,r+39,r+36,r+35,r+36]);
      break;
    }
    case 'punk':{
      const cut=study&&bar===3,t=cut?eight.slice(0,4):eight;
      kit(cut?[0,2,6]:[0,2,6,8,10],cut?[4]:[4,12],t);if(cut)roll();
      bass(t,[r],1,cut?.22:.86);guitar(t,1,'drive',cut?.23:.91);
      if(!i)drum('crash',[0]);
      if(study)line('vocal',[r+36,r+36,r+39,r+41,r+36],cut?[0,2,4]:[0,2,4,8,10],1,'vocal',.55);
      break;
    }
    case 'grunge':
      kit([0,7,10],[4,12],active?eight:beat,active?1.14:.58);bass([0,7,10],[r],active?1.05:.65);
      if(active){guitar([0,6,8,10],1.12,'fuzz',.98);drum('crash',[0]);}
      else pick([0,4,7,12],v,'clean',.87);
      if(study)voice([0,6,7,10],[b,a,a,c].map(n=>n+(active?12:0)));
      break;
    case 'indie':
      kit([0,6,10],[4,12]);bass([0,4,7,10,14],[r,fifth,up,fifth,step]);
      pick([0,3,6,10,14],[c,b,c,a,b],'clean',.56,1.12);
      if(study)sing([2,5,8,12,15],[a+12,b+12,c+12,b+12,a+12],'clean');
      break;
    case 'prog':{
      const hits=units===20?[0,6,12,16]:[0,6,12];
      kit(hits,[4,12],units===20?[...eight,16,18]:eight);bass(hits,[r,fifth,up,fifth]);guitar(hits,.83,'drive',.74);
      keys(units===20?[...eight,16,18]:eight,[a,b,c,c+12,b+12,a+12]);
      if(study)sing(hits,late?[a+12,b+12,c+12,b+12]:[c+12,b+12,a+12,b+12]);
      break;
    }
    case 'art':
      kit([0,7],study?[8]:[4,12],study?[0,2,4,6,8,10]:beat,.83);
      bass(study?[0,8]:[0,6,10],[r,fifth]);keys(late?(study?[0,2,4,6,8,10]:eight):[0,6],late?[c+12,b+12,a+12]:[v]);
      chop(study?[2,6,10]:off,.48);
      if(study)voice([0,3,6,8],[b,c,b,a]);
      break;
    case 'psych':case 'space':{
      const space=id==='space';
      kit(space?beat:[0,7],[4,12],space?eight:beat,.74);
      bass(space?eight:[0,8],[study&&!space?28:r]);pad(.91);
      pick(space?[0,6,11]:[0,5,10],[a,c,b],'echo',.75);
      if(space&&(!study||late&&bar<12))keys(bar>=8?sixteen:eight,[a,b,c,b],.92,.52,'pulse');
      if(study)sing(space?[2,10]:[0,7,9,12],[c+12,a+12,b+12,c+12],'echo',.88);
      break;
    }
    case 'postrock':{
      const phase=study?Math.floor(bar/8):0;
      const swell=study?[.28,.45,.6,.81,1,.36][phase]:.30+bar*.09;
      const dense=study?phase===3||phase===4:late;
      pad(swell*1.25);
      pick(dense?sixteen:eight,[a,b,c,b],'echo',.92,swell*1.43);
      if(study?phase>=1&&phase<=4:bar>=2)bass(dense?beat:[0],[r],swell);
      if(study?phase>=2&&phase<=4:bar>=3)kit(dense?[0,6,8]:[0],swell>.8?[4,12]:[8],dense?eight:beat,swell);
      if(swell>.82)drum('crash',[0,8],swell);
      if(study){
        if(phase===4)guitar([0,8],.65,'drive',.96);
        if(phase!==5||bar<44)sing(phase===4?eight:[0,6,10],[a+12,b+12,c+12,b+12],'echo',swell);
      }
      break;
    }
    case 'math':{
      const hits=study?(late?[0,4,8]:[0,6,10]):[0,6,12];
      kit(hits,study?[hits[1]]:[4,12],study?eight.slice(0,7):eight,.9);bass(hits,[r,up,fifth],1,.6);
      pick(study?eight.slice(0,7):sixteen.filter(x=>(bar*16+x)%3===0),[a,c,b,c],'clean',.63,1.15);
      if(study)sing(hits.flatMap(n=>[n,n+1]),[a+12,c+12,b+12,a+12,c+12,b+12],'clean');
      break;
    }
    case 'funk':case 'groove':case 'fusion':{
      const pure=id==='groove',jazzy=id==='fusion';
      const hits=pure?[0,3,6,9,10,14]:jazzy?[0,3,7,9,12,15]:walk;
      kit(pure?[0,6,10]:jazzy?[0,5,7,12]:walk,[4,12],pure?sixteen:eight);
      bass(hits,pure?[r,up,r,fifth,r,r+10]:jazzy?[r,fifth,up,r+10,fifth,step]:[r,up,fifth,r,r+10],1.13,pure?.41:.58);
      chop(pure?[2,5,7,11,13,15]:[2,5,6,9,12,15],pure?.27:.38,id==='funk'&&late?'drive':'clean');
      if(jazzy)keys([2,6,11,14],[v],1.2,.43);
      if(study){
        if(pure)keys([4,12],[v],1,.32);
        else if(jazzy)sing(odd?[0,2,3,6,8,11,12,14]:[0,5,8,13],[a+12,b+12,c+12,v.at(-1)+12,c+12,b+12],'clean');
        else sing(odd?[1,4,8,12]:[0,7,11],[a+12,b+12,c+12,b+12],'drive',.82);
      }
      break;
    }
    case 'wave':case 'electro':{
      const wave=id==='wave';kit(wave?[0,6,8]:beat,[4,12],wave?eight:off);
      bass(wave?eight:beat,wave?[r,up,r,r,up,r,up,r]:[r],1,.65);
      keys(wave?eight:sixteen,[a,c,b,c],.85,.56,'pulse');
      if(wave)chop(off);
      else if(!study||late)guitar([0,8],.86,'fuzz',.98);
      if(study&&wave&&late)voice([0,3,6,10],[c,b,a,c]);
      if(study&&!wave)sing([0,6,8,14],[c+12,b+12,c+12,a+12],'pulse');
      break;
    }
    case 'jazz':
      kit([0,8],[4,12],[0,4,6.67,8,12,14.67],.78);
      bass(beat,[r,b-24,fifth,step],1,.93);keys(odd?[2.67,8,14.67]:[0,6.67,10.67],[v],1.12,.54);
      if(study)sing(odd?[0,4,6.67,8,12]:[0,2.67,4,8,10.67,12,14.67],[a+12,b+12,c+12,v.at(-1)+12,c+12,b+12,a+12],'clean');
      break;
    case 'soul':
      kit([0,6,8],[4,12],eight,.82);bass([0,6,8,10,12,14],[r,fifth,r,r+2,fifth,step]);
      keys([0,8],[v],1.3,.96,'organ');pick([10,12,14],[c,b,a]);
      if(study){voice([0,3,4,7],[a,b,c,b]);if(late)keys([10,12,14],[c+12,b+12,a+12]);}
      break;
    case 'rnb':
      kit([0,7,10],[4.12,12.12],[0,2,4,6,7,8,10,12,14,15],.79);
      bass([0,7,10],[r,fifth,up],1,.91);keys([.18,7.18,10.18],[v],1.25,.78,'organ');
      if(study)voice(odd?[1,3,4,7,11]:[0,5,6,8,13],[b,c,b,a,b]);
      break;
    case 'reggae':
      kit([8],[8],eight);chop(off,.25);keys([2,6,10,14],[v],.75,.31,'organ');
      bass(late?[2,6,8,11,14]:[0,6,9,12],[r,fifth,up,fifth,r],1.1,.82);
      if(study)sing([0,5,8,11],[a+12,c+12,b+12,a+12],'echo',.82);
      break;
    case 'disco':
      kit(beat,[4,12],off,1.04);bass(eight,[r,up,r,up,fifth,up,r,up],1,.64);
      chop(off,.43);pad(.64);if(late)keys(eight,[a,b,c,c+12],1.05,.72,'strings');
      if(study)sing([0,3,6,10,14],[c+12,b+12,a+12,b+12,c+12],'clean');
      break;
    default:throw new Error('Missing arrangement: '+id);
  }
}
