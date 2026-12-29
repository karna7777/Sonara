import {test} from 'node:test';
import assert from 'node:assert/strict';
import {shot} from '../src/scripts/progress.ts';

test('the direct links settle on readable frames', () => {
  assert.equal(shot(0).intro, 1);
  assert.equal(shot(1).signal, 1);
  assert.equal(shot(1).trace, 1);
  assert.equal(shot(2).glass, 1);
  assert.equal(shot(2).seconds, 0);
});

test('the light goes out with the ninth second, including on reverse scroll', () => {
  for (const position of [0, 2.18, 2.81999, 2.82, 3, 2.82, 2.81999, 0]) {
    const s = shot(position);
    assert.equal(s.contact, position >= 2.82);
    assert.equal(s.seconds === 9, s.contact);
  }
});

test('all ten clock states are reachable and bounded', () => {
  const states = Array.from({length: 501}, (_,i) => shot(i/100 - 1).seconds);
  assert.deepEqual([...new Set(states)], [0,1,2,3,4,5,6,7,8,9]);
});
