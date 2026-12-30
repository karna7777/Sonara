// Run after replacing the master MP3. FFmpeg is used only for this production step.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const rate = 24000;
const fps = 30;
const path = 'public/media/forma.mp3';
function sample(filter) {
  const data = execFileSync(
    process.env.FFMPEG || 'ffmpeg',
    ['-v', 'error', '-i', path, '-ac', '1', '-ar', String(rate), '-af', filter, '-f', 'f32le', '-'],
    { maxBuffer: 64 * 1024 * 1024 },
  );
  return new Float32Array(data.buffer, data.byteOffset, data.length / 4);
}

function energy(source, bins, exponent) {
  const size = source.length / bins;
  const levels = Array.from({ length: bins }, (_, index) => {
    let squares = 0;
    for (let i = Math.floor(index * size); i < Math.floor((index + 1) * size); i++) {
      squares += source[i] * source[i];
    }
    return Math.sqrt(squares / size);
  });
  // A single transient should not flatten the rest of the performance.
  const reference = [...levels].sort((a, b) => a - b)[Math.floor(bins * 0.99)];
  return levels.map((x) => Math.pow(Math.min(1, x / reference), exponent));
}

const mix = sample('anull');
const frames = Math.round((mix.length / rate) * fps);
const bands = [
  energy(sample('lowpass=f=125:p=2'), frames, 0.68),
  energy(sample('highpass=f=220:p=2,lowpass=f=1800:p=2'), frames, 0.68),
  energy(sample('highpass=f=4500:p=2'), frames, 0.85),
];
const output = new Uint8Array(frames * 3);
bands.forEach((band, index) => {
  let envelope = 0;
  band.forEach((level, frame) => {
    const attack = [0.85, 0.34, 0.88][index];
    const release = [0.29, 0.14, 0.43][index];
    envelope += (level - envelope) * (level > envelope ? attack : release);
    output[frame * 3 + index] = Math.round(envelope * 255);
  });
});
writeFileSync('public/media/forma.bin', output);
// Show the attack of the plucks even when the bass sustains continuously.
const transients = energy(sample('highpass=f=460:p=2'), frames, 1);
const peaks = energy(mix, 116, 0.85).map((power, i) => {
  const onset = transients[Math.floor(((i + 0.5) * frames) / 116)];
  return Math.round(4 + 32 * power + 64 * onset);
});
writeFileSync(
  'src/content/wave.json',
  JSON.stringify({
    duration: Math.round(mix.length / rate),
    fps,
    peaks,
  }) + '\n',
);
