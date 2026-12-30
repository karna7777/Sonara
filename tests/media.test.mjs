import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  framing,
  landing,
  movements,
  playingMovement,
  scoreTime,
} from '../src/art/performance/frame.ts';
import { bands, clock, scoreTexture, silver } from '../src/scripts/media.ts';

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

test('the silent camera arrives at the corresponding playback cues in either direction', () => {
  for (const { at, start } of [...movements, ...movements.toReversed()]) {
    assert.equal(scoreTime(at, 144), start);
  }
  assert.equal(scoreTime(0, 144), 0);
  assert.equal(scoreTime(1, 144), 144);
});

test('the disc fits both axes clear of the masthead throughout the flight', () => {
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [1280, 800],
    [844, 390],
    [2560, 1080],
  ]) {
    for (let i = 0; i <= 100; i++) {
      const { cx, cy, radius, eclipse } = framing(i / 100, w, h);
      assert.ok(cy + radius <= 0.863);
      assert.ok(cx * w - radius * h > 0 && cx * w + radius * h < w);
      assert.ok(eclipse >= 0 && eclipse <= 1);
    }
  }
});

test('the listening label follows the playhead through all cue boundaries', () => {
  assert.equal(playingMovement(0), 'Intro');
  assert.equal(playingMovement(16.999), 'Intro');
  for (const { start, name } of movements) assert.equal(playingMovement(start), name);
  assert.equal(playingMovement(61), 'Drift');
  assert.equal(playingMovement(94), 'Reprise');
  assert.equal(playingMovement(144), 'Reprise');
});

test('the terrain carries attacks from the master, with silence before the returning kick', () => {
  const map = scoreTexture(readFileSync('public/media/forma.bin'), 30);
  assert.equal(map.length, 1440 * 3);
  assert.equal(map[782 * 3 + 2], 0);
  assert.ok(Math.max(map[785 * 3 + 2], map[786 * 3 + 2]) >= 200);
  assert.deepEqual(scoreTexture(new Uint8Array(), 30), new Uint8Array());
});

test('the moon and record coincide before descent and land at the exact sleeve center', () => {
  for (const [w, h] of [
    [1251, 848],
    [390, 666],
    [320, 568],
    [844, 390],
    [1024, 768],
    [433, 938],
  ]) {
    const target = [w * 0.35, h * 0.4, w * 0.32];
    for (const p of [0.65, 0.675, 0.71, 0.745, 0.78]) {
      const { cx, cy, radius } = framing(p, w, h);
      const { center, elevation, diameter } = landing(p, w, h, ...target);
      assert.equal(cx * w, center);
      assert.equal((1 - cy) * h, elevation);
      assert.equal(radius * 2 * h, diameter);
    }
    const { center, elevation, diameter } = landing(1, w, h, ...target);
    assert.deepEqual([center, elevation, diameter], target);
  }
});
