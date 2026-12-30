import { peaks, duration } from '../content/wave.json';

// A final print of the entire master. Wind the same measured peaks as the
// transport around an aperture, in order from twelve o'clock. Interpolate each
// pair with six strands to keep the plucks visible in the silhouette.
const coda = document.querySelector<HTMLElement>('.coda')!;
const canvas = coda.querySelector('canvas')!;
const audio = document.querySelector('audio')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const tau = 2 * Math.PI;
const { cos, sin } = Math;
let visible = false;
let lastWidth = 0;
let lastHeight = 0;
let pending = 0;

function level(i: number) {
  const count = peaks.length;
  const k = i * count;
  const a = Math.floor(k);
  const ease = 0.5 - 0.5 * cos(Math.PI * (k - a));
  return (peaks[a % count] * (1 - ease) + peaks[(a + 1) % count] * ease) / 100;
}

function print() {
  if (!visible) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const scale = Math.min(2, Math.max(1.6, devicePixelRatio));
  const w = Math.round(canvas.clientWidth * scale);
  const h = Math.round(canvas.clientHeight * scale);
  if (!w || !h || (lastWidth === w && lastHeight === h)) return;
  lastWidth = canvas.width = w;
  lastHeight = canvas.height = h;
  const unit = 0.86 * h;
  ctx.setTransform(unit, 0, 0, unit, w / 2, h / 2);
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineWidth = 0.0014;
  const steps = peaks.length * 6;
  for (let i = 0; i < steps; ++i) {
    const t = i / steps;
    const amp = level(t);
    const a = tau * (t - 0.25);
    const fold = cos(3 * a + 0.6);
    const light = 0.5 + 0.5 * sin(a * 4 - 1.2 + 0.75 * fold);
    const curl = 0.46 * sin(3 * a) + 0.2 * cos(2 * a);
    const inner = 0.23 + 0.022 * sin(2 * a + 1.3) - 0.018 * fold;
    const outer = 0.385 + 0.06 * fold + 0.094 * amp + 0.028 * sin(5 * a + 0.4);
    const str = 0.42 + 0.58 * amp;
    const copper = 51 + 54 * light;
    ctx.strokeStyle = `rgba(255,${copper},${copper * 0.52},${str * (0.33 + 0.56 * light)})`;
    ctx.beginPath();
    ctx.moveTo(inner * cos(a), inner * sin(a));
    ctx.bezierCurveTo(
      0.29 * cos(a + curl),
      0.29 * sin(a + curl),
      0.4 * cos(a + curl + 0.18),
      0.4 * sin(a + curl + 0.18),
      outer * cos(a + 0.16),
      outer * sin(a + 0.16),
    );
    ctx.stroke();
  }
}

// Rotate the paper only. The hundreds of engraved paths are rasterized once.
function turn() {
  pending = 0;
  if (!visible) return;
  const degrees = reduced.matches ? 0 : (-360 * audio.currentTime) / duration;
  canvas.style.setProperty('--angle', degrees + 'deg');
  if (!audio.paused && !reduced.matches && !document.hidden) schedule();
}
function schedule() {
  if (visible && !pending) pending = requestAnimationFrame(turn);
}
const observer = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  document.documentElement.classList.toggle('at-coda', visible);
  print();
  schedule();
});
observer.observe(coda);
const resize = new ResizeObserver(print);
resize.observe(canvas);
for (const name of ['play', 'pause', 'seeked', 'ended']) audio.addEventListener(name, schedule);
reduced.addEventListener('change', schedule);
document.addEventListener('visibilitychange', schedule);
coda.hidden = false;
