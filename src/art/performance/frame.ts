// Listening and browsing are independent. A cue links a camera mark to the master.
export const movements = [
  { name: 'Pulse', start: 17, at: 0.3, enter: 0.198, exit: 0.4 },
  { name: 'Drift', start: 52, at: 0.52, enter: 0.419, exit: 0.614 },
  { name: 'Reprise', start: 78, at: 0.745, enter: 0.644, exit: 0.835 },
] as const;

export function playingMovement(time: number) {
  return movements.findLast(({ start }) => time >= start)?.name ?? 'Intro';
}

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
  const portrait = aspect <= 1.15 ? 1 : 0;
  const cx = 0.5 + (1 - portrait) * (0.185 * enter - 0.39 * cold + 0.398 * dawn);
  const level = 0.543 + 0.072 * enter + 0.041 * eclipse + 0.018 * dawn;
  const cy = level + (0.604 + 0.076 * enter - level) * portrait;
  // Reserve space above the corona for navigation, including short landscape phones.
  const clearance = Math.max(0.145, Math.min(0.23, 77 / height));
  const radius = Math.min(
    1 - clearance - cy,
    (0.057 + 0.089 * enter + 0.049 * eclipse + 0.068 * dawn) * Math.min(1, aspect * 1.4),
  );
  return { cx, cy, radius, eclipse, dawn, portrait, cold };
}

export function landing(
  p: number,
  width: number,
  height: number,
  x: number,
  y: number,
  side: number,
) {
  const { cx, cy, radius } = framing(p, width, height);
  // Complete the lateral move first. This leaves room to drop into the jacket.
  const across = smooth(0.788, 0.949, p);
  const down = smooth(0.798, 1, p);
  const arc = Math.sin(down * Math.PI);
  const diameter = height * radius * 2 * (1 - down) + side * down;
  return {
    center: cx * width * (1 - across) + x * across,
    elevation: height * ((1 - cy) * (1 - down) + 0.044 * arc) + y * down,
    diameter,
    turn: -18 * arc,
  };
}
