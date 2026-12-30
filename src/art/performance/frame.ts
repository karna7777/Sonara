// Each shot has two clocks. Only the listener can change playback.
export const movements = [
  { name: 'Pulse', start: 17, at: 0.3, enter: 0.198, exit: 0.408 },
  { name: 'Drift', start: 52, at: 0.52, enter: 0.408, exit: 0.623 },
  { name: 'Reprise', start: 78, at: 0.745, enter: 0.623, exit: 0.835 },
] as const;

export function smooth(a: number, b: number, t: number) {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
}

// Scrub the analysis silently, arriving at each cue with its corresponding pose.
export function scoreTime(progress: number, duration: number) {
  let x = 0,
    y = 0;
  for (const movement of movements) {
    if (progress <= movement.at) return y + (movement.start - y) * smooth(x, movement.at, progress);
    x = movement.at;
    y = movement.start;
  }
  return y + (duration - y) * smooth(x, 1, progress);
}

export function framing(p: number, width: number, height: number) {
  const enter = smooth(0.14, 0.29, p);
  const cold = smooth(0.355, 0.49, p);
  const dawn = smooth(0.565, 0.71, p);
  const eclipse = cold - dawn;
  const aspect = width / height;
  const portrait = smooth(1.24, 1.14, aspect);
  const cx = 0.5 + (1 - portrait) * (0.185 * enter - 0.39 * cold + 0.38 * dawn);
  const level = 0.543 + 0.072 * enter + 0.041 * eclipse + 0.018 * dawn;
  const cy = level + (0.611 + 0.082 * enter - level) * portrait;
  const radius = Math.min(
    0.862 - cy,
    (0.057 + 0.089 * enter + 0.049 * eclipse + 0.068 * dawn) * Math.min(1, aspect * 1.4),
  );
  return { cx, cy, radius, eclipse, dawn, portrait };
}
