import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sections,styles,progression,tracks,compose,routes} from '../js/song-score.mjs';
import {rate,render,Player} from '../js/song-audio.mjs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('song entry points, DOM targets and hash modes match',()=>{
  const html=read('song.html'),ui=read('js/song.mjs');
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,id] of ui.matchAll(/\$\('([\w-]+)'\)/g))assert.ok(ids.includes(id),id);
  for(const path of ['band.html','music.html','sitemap.xml']) assert.match(read(path),/song\.html/);
  assert.match(read('js/studio-catalog.mjs'),/"id":"song"/);
  for(const [,hash] of read('band.html').matchAll(/song\.html#([a-z]+)/g)) assert.ok(ids.includes(hash));
});
test('structure choices preserve transitions and tempo',()=>{
  const player=new Player();
  for(const [key,route] of Object.entries(routes)){
    player.configure(route,108);
    for(const entry of player.list) {
      assert.equal(player.at(entry.left).index,entry.index);
      assert.equal(player.at(entry.left+entry.duration-.001).index,entry.index);
    }
    if(key==='full') assert.ok(Math.abs(player.total-40*240/108)<.001);
  }
  assert.deepEqual(routes.direct,routes.full.filter(k=>k!=='pre'));
  assert.deepEqual(routes.short,routes.full.filter(k=>k!=='bridge'));
  assert.equal(routes.first[1],'chorus');
});
test('only lead plays in cadenza until the return, unlike solo',()=>{
  const c=compose('cadenza'),s=compose('solo');
  for(const id in c) if(id!=='lead') assert.ok(c[id].every(e=>e.pos>=48));
  assert.ok(c.lead.some(e=>!Number.isInteger(e.pos)));
  assert.ok(s.drums.some(e=>e.pos<16) && s.bass.some(e=>e.pos<16));
});
test('all styles share lead pitches, harmonic rhythm and relative playhead position',()=>{
  const part=id=>compose(id).lead.map(({pos,note})=>[pos,note]);
  for(const [id,info] of Object.entries(styles)){
    assert.deepEqual(part(id),part('punk'));
    assert.deepEqual(progression(id),progression('punk'));
    assert.notDeepEqual(compose(id).rhythm,compose(id==='punk'?'metal':'punk').rhythm);
    for(const tempo of [112,info[2]]){
      const p=new Player();p.configure([id],tempo,0,.625);
      assert.equal(Math.round(p.position/p.total*8),5);
    }
  }
});
test('every passage renders bounded notes and aligned stems with silent edges',()=>{
  for(const id of Object.keys({...sections,...styles})){
    const parts=compose(id),bars=progression(id).length;
    assert.deepEqual(Object.keys(parts),Object.keys(tracks));
    for(const tempo of styles[id]?[112,styles[id][2]]:[108]){
      for(const [key,events] of Object.entries(parts)){
        for(const e of events)assert.ok(e.pos>=0 && e.dur>0 && e.pos+e.dur<=bars*16+.0001,id+' '+key);
        if(!events.length)continue;
        const pcm=render(key,events,bars,tempo);
        assert.equal(pcm.length,Math.round(rate*bars*240/tempo));
        assert.ok(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<=1),id+' '+key);
        assert.ok(pcm.some(x=>Math.abs(x)>.01));
        assert.ok(Math.abs(pcm[0])+Math.abs(pcm.at(-1))<.0001);
      }
    }
  }
});
test('next section is scheduled before the boundary and repeat stays on the same section',()=>{
  const p=new Player();p.configure(['intro','verse'],108);
  p.ctx={currentTime:0};p.playing=true;
  p.schedule=function(item,start){this.queue.push({item,start,offset:0,nodes:[],end:start+item.duration});};
  p.schedule(p.list[0],0);
  p.ctx.currentTime=p.list[0].duration-.5;p.sync();
  assert.equal(p.queue[1].start,p.queue[0].end);
  p.ctx.currentTime=p.queue[1].start+.05;p.sync();
  assert.equal(p.at().id,'verse');
  p.repeat=true;p.ctx.currentTime=p.queue[0].end-1;p.sync();
  assert.equal(p.queue[1].item.id,'verse');
  p.stop();assert.equal(p.queue.length,0);
});

import {families,studies,links} from '../js/song-atlas.mjs';
import {grid} from '../js/song-score.mjs';
test('each listening route and related comparison resolves to a scored style',()=>{
  const keys=Object.keys(styles);
  assert.equal(keys.length,30);
  assert.deepEqual(families.flatMap(([,a,b])=>[a,b]),keys);
  for(const key of keys){
    const peers=links[key].split(' ').filter((x,i)=>i%2===0);
    assert.equal(new Set([key,...peers]).size,5);
    for(const peer of peers)assert.ok(keys.includes(peer),peer);
    assert.ok(studies[key][2].length>20);
    assert.match(styles[key][6],/ · /);
  }
});
test('all studies are playable, in bounds and differ from the controlled eight bars',()=>{
  for(const [key,style] of Object.entries(styles)){
    const id='study-'+key, map=grid(id),parts=compose(id);
    assert.notDeepEqual(parts.lead,compose(key).lead);
    const p=new Player();p.configure([id],style[2]);
    assert.ok(Math.abs(p.total-map.total*15/style[2])<1/rate);
    for(const focus of style[7].split(' '))assert.ok(parts[focus].length,key+' '+focus);
    for(const [track,events] of Object.entries(parts)){
      if(!events.length)continue;
      for(const {pos,note,dur} of events){
        assert.ok(pos>=0&&dur>0&&pos+dur<=map.total+.001,key+' '+track);
        if(track!=='drums')for(const pitch of [note].flat())assert.ok(Number.isFinite(pitch),key+' '+track);
      }
      const pcm=render(track,events,map.total/16,style[2]);
      assert.equal(pcm.length,Math.round(p.total*rate));
      assert.ok(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<=1)&&pcm.some(x=>Math.abs(x)>.01));
    }
  }
});
test('odd meter accents, mixed meter and the long arc have real timing differences',()=>{
  assert.equal(grid('study-math').total,112);
  assert.deepEqual(grid('study-prog').bars.map(b=>b.start),[0,16,32,52,72,88,104,124]);
  assert.equal(grid('study-art').total,96);
  assert.equal(progression('study-blues').length,12);
  const post=compose('study-postrock');
  assert.equal(post.bass[0].pos,128);assert.equal(post.drums[0].pos,256);
  assert.equal(grid('study-postrock').bars.length,48);
});

import {lessons,contrasts,getLesson,excerpt} from '../js/song-guide.mjs';
test('every style has two cues, two curated neighbors and matching A/B bars and instruments',()=>{
  assert.deepEqual(Object.keys(lessons).sort(),Object.keys(styles).sort());
  assert.equal(Object.keys(contrasts).length,33);
  for(const [id,lesson] of Object.entries(lessons)){
    assert.equal(new Set(lesson.peers).size,2);
    assert.ok(lesson.caution.length>=26);
    for(const peer of lesson.peers){
      assert.ok(contrasts[[id,peer].sort().join(' ')]);
      const {clips:[a,b]}=getLesson(id,peer);
      assert.equal(a.style,id);assert.equal(b.style,peer);
      assert.equal(a.bar,b.bar);assert.deepEqual(a.parts,b.parts);
    }
    for(const peer of Object.keys(lessons).filter(k=>k!==id)){
      const answer=getLesson(id,peer);
      assert.equal(answer.clips[0].style,id);assert.equal(answer.clips[1].style,peer);
    }
  }
});
test('all guide clips expose audible two-bar excerpts at 112 BPM',()=>{
  const specs=new Set();
  for(const [id,lesson] of Object.entries(lessons)){
    for(const peer of ['',...lesson.peers]){
      for(const clip of getLesson(id,peer).clips){
        assert.ok(clip.text.length>15);
        assert.ok(clip.bar>=1&&clip.bar<=7);
        const key=[clip.style,clip.bar,...clip.parts].join(' ');
        if(specs.has(key))continue;
        specs.add(key);
        const stems=excerpt(compose(clip.style),clip);
        assert.ok(stems.some(([,events])=>events.length>0),key);
        for(const [part,events] of stems){
          if(!events.length){
            // Deliberate A/B differences: the counterpart adds a keyboard.
            assert.equal(part,'keys');assert.ok(peer&&['poppunk','metal','grunge','funk'].includes(clip.style));
            const other=getLesson(id,peer).clips.find(c=>c.style!==clip.style);
            assert.ok(excerpt(compose(other.style),other).some(([p,e])=>p===part&&e.length));
            continue;
          }
          assert.ok(events.every(e=>e.pos>=0&&e.pos+e.dur<=32.001));
          const samples=render(part,events,2,112);
          assert.equal(samples.length,Math.round(rate*480/112));
          assert.ok(samples.some(x=>Math.abs(x)>.01));
        }
      }
    }
  }
});
