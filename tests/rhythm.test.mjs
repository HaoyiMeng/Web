import test from 'node:test';
import assert from 'node:assert/strict';
import {preset, randomPattern, sequence} from '../js/rhythm-pattern.mjs';

test('random bars preserve exact rest and mute counts, including uniform bars', () => {
  for (const sub of [2, 4]) {
    const n = 4 * sub;
    for (let rests = 0; rests <= n; rests++) {
      for (let mutes = 0; mutes <= n - rests; mutes++) {
        const config = {sub, bars: 2, rests, mutes};
        const first = randomPattern(config, [], () => 0.1);
        const second = randomPattern(config, first, () => 0.1);
        if (new Set(first[0]).size > 1) assert.notDeepEqual(first, second);
        for (const bars of [first, second]) {
          assert.equal(bars.length, 2);
          for (const bar of bars) {
            assert.equal(bar.length, n);
            assert.equal([...bar].sort().join(''), '0'.repeat(rests) + '1'.repeat(n-rests-mutes) + 'x'.repeat(mutes));
          }
        }
      }
    }
  }
});

test('fixed loops keep edits and repeat full two-bar exercises', () => {
  const pattern = preset('offbeat', 2);
  assert.deepEqual(pattern, ['10101010', '01010101']);
  assert.deepEqual(preset('groove', 4), ['10x010x010x010x0']);
  assert.deepEqual(preset('switch', 2), ['10001000', '11111111']);
  pattern[1] = 'x0x0x0x0';
  const loop = sequence(pattern, Infinity, () => assert.fail('unexpected generation'));
  assert.equal(loop.preview(0), null);
  assert.deepEqual(loop.at(16 * 102 + 1), {index: 0, round: 102, pattern, slot: 1});
});

test('look-ahead audio, preview and visible score agree at every boundary', () => {
  for (const repeats of [1, 2, 4, 8]) {
    let calls = 0;
    const loop = sequence(preset('offbeat', 4), repeats, () => {
      calls++;
      return preset(calls % 2 ? 'switch' : 'offbeat', 4);
    });
    let current = loop.at(0).pattern;
    for (let index = 0; index < 32; index++) {
      const expected = loop.preview(index);
      const boundary = 32 * repeats * (index + 1);
      assert.equal(loop.at(boundary).pattern, expected);
      assert.equal(loop.at(boundary - 1).pattern, current);
      assert.equal(loop.at(boundary).slot, 0);
      assert.equal(loop.at(boundary).index, index + 1);
      assert.equal(calls, index + 1);
      current = expected;
    }
  }
});
