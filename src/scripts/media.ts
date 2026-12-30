export function clock(value: number) {
  const seconds = Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

// Material cue for the exposed string passage. The first kick returns at 78.56 s.
export function silver(time: number) {
  const fade = Math.min(1, Math.max(0, Math.min((time - 51.8) / 2.6, (78.88 - time) / 0.32)));
  return fade * fade * (3 - 2 * fade);
}

// Three interleaved envelopes, interpolated on the media clock, including after seeks.
export function bands(time: number, data: Uint8Array, fps: number): [number, number, number] {
  if (data.length < 3) return [0, 0, 0];
  const last = Math.floor(data.length / 3) - 1;
  const frame = Math.min(last, Math.max(0, time * fps));
  const a = Math.floor(frame);
  const b = Math.min(a + 1, last);
  const lerp = (i: number) =>
    (data[a * 3 + i] + (frame - a) * (data[b * 3 + i] - data[a * 3 + i])) / 255;
  return [lerp(0), lerp(1), lerp(2)];
}
