function ramp(value: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (value - start) / (end - start)));
}

export function shot(position: number) {
  const advance = ramp(position, 2.18, 2.82);
  const contact = position >= 2.82;
  return {
    intro: 1 - ramp(position, .12, .56),
    signal: ramp(position, .43, .87) * (1 - ramp(position, 1.26, 1.68)),
    trace: ramp(position, .47, 1),
    shadow: ramp(position, .2, .92),
    glass: ramp(position, 1.37, 1.91),
    clock: ramp(position, 1.69, 1.94),
    push: 1 + ramp(position, .07, 1.86) ** 1.75 * .32,
    advance,
    seconds: contact ? 9 : Math.floor(9 * advance),
    contact,
  };
}
