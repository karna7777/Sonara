import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { bands, clock, silver } from '../src/scripts/media.ts';

test('time labels use minutes and seconds, including before metadata loads', () => {
  assert.equal(clock(NaN), '0:00');
  assert.equal(clock(-1), '0:00');
  assert.equal(clock(59.99), '0:59');
  assert.equal(clock(60), '1:00');
  assert.equal(clock(144), '2:24');
});

test('envelopes interpolate each band, clamp seeks, and tolerate a missing analysis', () => {
  const data = Uint8Array.of(0, 255, 0, 255, 0, 255);
  assert.deepEqual(bands(0.25, data, 2), [0.5, 0.5, 0.5]);
  assert.deepEqual(bands(-1, data, 2), [0, 1, 0]);
  assert.deepEqual(bands(144, data, 2), [1, 0, 1]);
  assert.deepEqual(bands(0, new Uint8Array(), 30), [0, 0, 0]);
});

test('the committed envelopes match the master duration and the break at 1:18', () => {
  const data = readFileSync('public/media/forma.bin');
  const { fps, duration, peaks } = JSON.parse(readFileSync('src/content/wave.json'));
  assert.equal(data.length, fps * duration * 3);
  assert.ok(peaks.length && peaks.every((x) => x > 0 && x <= 100));
  assert.ok(bands(78.3, data, fps)[0] < 0.02);
  assert.ok(bands(78.8, data, fps)[0] > 0.9);
  assert.equal(silver(45), 0);
  assert.equal(silver(63), 1);
  assert.equal(silver(78.4), 1);
  assert.equal(silver(79), 0);
});
