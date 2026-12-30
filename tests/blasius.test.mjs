import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {blasiusProfile, heightMM} from '../js/blasius.mjs';

const near = (x, y, tolerance) => assert.ok(Math.abs(x-y) < tolerance, x+' vs '+y);
test('Blasius wall, outer flow, similarity scaling and 99% location', () => {
  const points = blasiusProfile();
  assert.equal(points[0].r, 0);
  near(points.at(-1).r, 1, 1e-8);
  for (let i=1; i<points.length; i++) assert.ok(points[i].r >= points[i-1].r);
  near(points[1].r/points[1].eta, 0.4696, 1e-6);
  const index = points.findIndex(p => p.r >= 0.99);
  const a = points[index-1], b = points[index];
  const eta99 = a.eta + (b.eta-a.eta)*(.99-a.r)/(b.r-a.r);
  near(eta99*Math.SQRT2, 4.91, .0001);
  near(heightMM(1,10), 1, 1e-10);
  near(heightMM(1,40), 2, 1e-10);
});

test('Integrated deficits, shape factor and drag match the wall slope', () => {
  const points = blasiusProfile(.002);
  const integrate = fn => points.slice(1).reduce((sum, p, i) =>
    sum + (p.eta-points[i].eta)*(fn(p.r)+fn(points[i].r))/2, 0)*Math.SQRT2;
  const displacement = integrate(r=>1-r);
  const theta = integrate(r=>r*(1-r));
  const energy = integrate(r=>r*(1-r*r));
  near(displacement, 1.7208, .00005);
  near(theta, .664, .0005);
  near(energy, 1.044, .0005);
  near(displacement/theta, 2.59, .005);
  near(theta, Math.SQRT2*points[1].r/points[1].eta, .000001);
  const reynolds = 3*.4/1.5e-5;
  const drag = 1.2*3**2*theta*.4/Math.sqrt(reynolds);
  near(drag, .0101, .00005);
  near(drag, 5.4*.4*1.328/Math.sqrt(reynolds), .000005);
});

test('Chapter routes, note anchors and readable formula fallbacks', () => {
  const page = name => readFileSync(new URL('../'+name+'.html', import.meta.url),'utf8');
  for (const id of ['study-notes','reading-paths','aerodynamics-overview','flow-similarity','boundary-layer','boundary-profiles']) {
    assert.ok(page(id).includes('href="./blasius.html"'),id);
  }
  const html = page('blasius');
  for (const [,id,anchor] of html.matchAll(/href="(?:\.\/([\w-]+)\.html)?#([\w-]+)"/g)) {
    const target = page(id || 'blasius');
    // The lab uses hash-selected views rather than section IDs.
    const attr = id === 'boundary-lab' ? 'data-view' : 'id';
    assert.ok(target.includes(attr+'="'+anchor+'"'),anchor);
  }
  for (const [,tex,fallback] of html.matchAll(/data-tex="([^"]*)"\s*>(.*?)<\/span>/g)) {
    assert.ok(fallback.trim() && tex.trim());
    assert.equal(tex.split('{').length, tex.split('}').length);
  }
});
