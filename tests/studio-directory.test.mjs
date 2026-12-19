import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {catalog} from '../js/studio-catalog.mjs';
const root=new URL('../',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');

test('All public pages have one directory entry, one active section and a way home',()=>{
  const publicPages=readdirSync(root).filter(file=>file.endsWith('.html') && file!=='index.html').sort();
  assert.deepEqual(catalog.map(p=>p.id+'.html').sort(),publicPages);
  const hubs=catalog.filter(p=>p.short);
  assert.equal(hubs.length,5);
  for (const {id,group} of [...catalog,{id:'index',group:'index'}]){
    const html=read(id+'.html');
    const bar=html.match(/<header class="hs-header"[\s\S]*?<\/header>/)?.[0];
    assert.ok(bar?.includes('href="./index.html"'),id);
    assert.ok(html.includes('assets/studio.css')&&html.includes('js/studio.mjs'),id);
    assert.ok(html.includes('id="main-content"'),id);
    assert.equal((bar.match(/aria-current=/g)||[]).length,id==='index'?0:1,id);
    if(id!=='index')assert.ok(bar.includes('data-area="'+group+'" aria-current='),id);
    for(const hub of hubs)assert.ok(bar.includes('href="./'+hub.id+'.html"'),id);
  }
});
