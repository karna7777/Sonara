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

// Keep the strongest attack in each tenth of a second. A kick can arrive over a
// sustained bass note, so measure the leading edge of both low and high bands.
// Red is bass, green is the string envelope, blue is percussion.
export function scoreTexture(data: Uint8Array, fps: number) {
  const stride = Math.max(1, Math.round(fps / 10));
  const result = new Uint8Array(Math.ceil(data.length / (3 * stride)) * 3);
  for (let i = 0; i < data.length; i += 3) {
    const texel = Math.floor(i / (3 * stride)) * 3;
    const kick = Math.max(0, data[i] - (data[i - 9] ?? 0));
    const pluck = Math.max(0, data[i + 2] - Math.max(data[i - 1] ?? 0, data[i - 4] ?? 0));
    const attack = Math.min(255, Math.max(0, kick * 1.12 + pluck * 0.85 - 38) * 2);
    result[texel] = Math.max(result[texel], data[i]);
    result[texel + 1] = Math.max(result[texel + 1], data[i + 1]);
    result[texel + 2] = Math.max(result[texel + 2], attack);
  }
  return result;
}
