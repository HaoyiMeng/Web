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
