import { createRenderer, type Pose } from '../art/renderer';
import { bands, clock, silver } from './media';
import { configureJourney, shotAt, syncCamera } from './performance';
import { duration, fps } from '../content/wave.json';

const audio = document.querySelector('audio')!;
const art = document.querySelector<HTMLElement>('.art')!;
const mount = art.querySelector<HTMLElement>('.mount')!;
const canvas = document.querySelector<HTMLCanvasElement>('.sculpture')!;
const still = document.querySelector<HTMLImageElement>('.still')!;
const open = document.querySelector<HTMLButtonElement>('[data-expand]')!;
const tools = document.querySelector<HTMLElement>('.studio-tools')!;
const caption = document.querySelector<HTMLElement>('.studio-caption')!;
const exit = document.querySelector<HTMLButtonElement>('[data-exit]')!;
const save = document.querySelector<HTMLButtonElement>('[data-save]')!;
const reset = document.querySelector<HTMLButtonElement>('[data-reset]')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const seek = document.querySelector<HTMLInputElement>('.wave input')!;
const scenery = document.querySelectorAll<HTMLElement>(
  '.mast,.hero-foot,.below,.title-block,.dock',
);
const model: Pose = { phase: 2.43, silver: 0, rotation: [0, 0], energy: [0, 0, 0] };
let renderer: ReturnType<typeof createRenderer> = null;
let analysis = new Uint8Array(0);
let request = 0;
let visible = true;
let expanded = false;
let size = 880;
let previous = 0;
let scrollBefore = 0;
let drag: { id: number; x: number; y: number } | null = null;
let targetX = 0;
let targetY = 0;
let baseX = 0;
let baseY = 0;
let quality = 1;
let slowFrames = 0;
let quickFrames = 0;
let entranceStart: number | null = null;
let firstVisit = !location.hash && !reduced.matches && !document.hidden;
let scrolling = false;
let settle = 0;
let preview: number | null = null;

function schedule() {
  if (!request && visible && !document.hidden && renderer) request = requestAnimationFrame(draw);
}
function measure() {
  configureJourney(!!renderer?.immersive && !reduced.matches);
  size = Math.max(
    1,
    Math.round(Math.min(1600, mount.clientWidth * Math.min(2, Math.max(1.7, devicePixelRatio)))),
  );
  schedule();
}
function scoreCover(time: number) {
  model.energy = time > 0 ? bands(time, analysis, fps) : [0, 0, 0];
  // Five complete revolutions so repeat playback returns to the same print.
  model.phase = 2.43 + time * ((10 * Math.PI) / duration);
  model.silver = silver(time);
}

// Leave the sleeve fully visible from the first paint. Never introduce the
// light late on a slow connection or restart it on return from Art mode.
function entrance(now: number) {
  if (!firstVisit) return 0;
  if (entranceStart === null && now < 1500) entranceStart = now;
  if (
    entranceStart === null ||
    reduced.matches ||
    expanded ||
    !audio.paused ||
    audio.currentTime ||
    preview !== null ||
    scrollY > 0 ||
    drag ||
    baseX ||
    baseY
  ) {
    firstVisit = false;
    return 0;
  }
  if (now - entranceStart >= 1050) {
    firstVisit = false;
    art.classList.add('invite');
    window.setTimeout(() => art.classList.remove('invite'), 2700);
    return 0;
  }
  return (now - entranceStart) / 1050;
}

function motionScale(dt: number, pixels: number, aspect: number) {
  // Resist isolated frame spikes. Recover gradually after a demanding shot.
  slowFrames = dt > 42 && dt < 260 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
  quickFrames = dt < 23 ? quickFrames + 1 : 0;
  if (slowFrames >= 3) {
    quality = Math.max(0.48, quality * 0.8);
    slowFrames = 0;
  } else if (quickFrames >= 90) {
    quality = Math.min(1, quality * 1.12);
    quickFrames = 0;
  }
  const limit = Math.sqrt(1250000 / aspect) / pixels;
  return Math.min(1, Math.max(Math.min(quality, limit), 570 / pixels));
}

function draw(now: number) {
  request = 0;
  if (!renderer || !visible || document.hidden) return;
  const dt = now - previous;
  const moving = !audio.paused && !reduced.matches && !audio.seeking && audio.readyState >= 3;
  const easing = reduced.matches ? 1 : 1 - Math.exp(-dt / 85);
  previous = now;
  const time = reduced.matches ? 0 : (preview ?? audio.currentTime);
  // Zero is a real seek/loop position. Only an untouched player follows the
  // silent score, so a cue can pick up the same terrain without a phase jump.
  const silent = preview === null && audio.readyState === 0 && audio.paused;
  const shot = shotAt(silent ? null : time, analysis);
  const light = entrance(now);
  if (shot && shot.progress >= 0.96) return;
  if (!shot || shot.progress < 0.25) scoreCover(time);
  model.rotation[0] += (targetX - model.rotation[0]) * easing;
  model.rotation[1] += (targetY - model.rotation[1]) * easing;
  const changing =
    Math.abs(targetX - model.rotation[0]) + Math.abs(targetY - model.rotation[1]) > 0.001;
  const longest = shot ? Math.max(shot.width, shot.height) : size;
  const frameSize = shot ? Math.min(longest * Math.min(1.6, devicePixelRatio), 1800) : size;
  const aspect = shot ? Math.min(shot.width, shot.height) / longest : 1;
  const active = moving || changing || firstVisit;
  const scale = active || scrolling ? motionScale(dt, frameSize, aspect) : 1;
  renderer.draw(model, Math.round(frameSize * scale), false, shot, light);
  still.hidden = true;
  if (active) schedule();
}

function mode(enabled: boolean) {
  if (enabled === expanded) return;
  if (enabled) scrollBefore = scrollY;
  expanded = enabled;
  document.documentElement.classList.toggle('studio', enabled);
  tools.hidden = caption.hidden = !enabled;
  scenery.forEach((el) => {
    el.inert = enabled;
  });
  if (enabled) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    exit.focus({ preventScroll: true });
  } else {
    window.scrollTo({ top: scrollBefore, behavior: 'instant' });
    open.focus({ preventScroll: true });
  }
  measure();
}
function center() {
  targetX = baseX = targetY = baseY = 0;
  schedule();
}
function move(dx: number, dy: number) {
  targetX = baseX += dx;
  targetY = baseY = Math.max(-1.4, Math.min(1.4, baseY + dy));
  schedule();
}
canvas.onpointerdown = (event) => {
  if (event.button || drag) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId);
  art.classList.add('turned');
};
canvas.onpointermove = (event) => {
  if (drag && drag.id === event.pointerId) {
    move((event.clientX - drag.x) * 0.008, (event.clientY - drag.y) * 0.006);
    drag.x = event.clientX;
    drag.y = event.clientY;
  } else if (!drag && event.pointerType === 'mouse' && !reduced.matches) {
    targetX = baseX + (event.offsetX / canvas.clientWidth - 0.5) * 0.23;
    targetY = baseY + (event.offsetY / canvas.clientHeight - 0.5) * 0.18;
    schedule();
  }
};
canvas.onlostpointercapture = () => {
  drag = null;
};
canvas.onpointerleave = () => {
  targetX = baseX;
  targetY = baseY;
  schedule();
};
canvas.ondblclick = center;
canvas.onkeydown = (event) => {
  if (event.key === 'Home') center();
  else if (event.key === 'ArrowLeft') move(-0.18, 0);
  else if (event.key === 'ArrowRight') move(0.18, 0);
  else if (event.key === 'ArrowUp') move(0, -0.18);
  else if (event.key === 'ArrowDown') move(0, 0.18);
  else return;
  event.preventDefault();
};
open.onclick = () => mode(true);
exit.onclick = () => mode(false);
reset.onclick = center;
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') mode(false);
});

save.onclick = () => {
  const print = document.createElement('canvas');
  print.width = print.height = 2000;
  const ctx = print.getContext('2d');
  if (!ctx || !renderer) return;
  const capturedAt = preview ?? audio.currentTime;
  scoreCover(reduced.matches ? 0 : capturedAt);
  renderer.draw(model, 2000, true);
  ctx.fillStyle = '#151412';
  ctx.fillRect(0, 0, 2000, 2000);
  ctx.drawImage(canvas, 0, 0);
  const mark = clock(capturedAt);
  ctx.fillStyle = '#f5f4ef';
  ctx.font = '500 58px Instrument, sans-serif';
  ctx.fillText('SONARA    /    Forma', 80, 133);
  ctx.textAlign = 'right';
  ctx.font = '44px monospace';
  ctx.fillText(mark, 1920, 1910);
  renderer.draw(model, size);
  print.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Sonara-Forma-' + mark.replace(':', '-') + '.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
};
function colorStill() {
  if (!renderer) {
    const amount = reduced.matches ? 0 : silver(preview ?? audio.currentTime);
    still.style.filter = amount ? `grayscale(${amount}) brightness(${1 + amount * 0.35})` : '';
  }
}

function setRenderer(next: ReturnType<typeof createRenderer>) {
  renderer = next;
  canvas.hidden = save.hidden = reset.hidden = !next;
  tools.querySelector('a')!.hidden = !!next;
  caption.querySelector<HTMLElement>('.small')!.hidden = !next;
  canvas.tabIndex = next ? 0 : -1;
  if (!next) {
    firstVisit = false;
    still.hidden = false;
    colorStill();
  }
  measure();
}

canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  setRenderer(null);
});
canvas.addEventListener('webglcontextrestored', () => setRenderer(createRenderer(canvas)));
setRenderer(createRenderer(canvas));
open.hidden = false;

if (renderer) {
  fetch('/media/forma.bin')
    .then((r) => (r.ok ? r.arrayBuffer() : new ArrayBuffer(0)))
    .then((buffer) => {
      analysis = new Uint8Array(buffer);
      schedule();
    })
    .catch(() => {
      /* Keep the slower, time-based rotation if analysis is unavailable. */
    });
}
const observer = new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  schedule();
});
observer.observe(art);
const resize = new ResizeObserver(measure);
resize.observe(mount);
resize.observe(document.querySelector('.hero')!);
void document.fonts.ready.then(measure);
resize.observe(document.querySelector('.edition')!);
window.addEventListener('resize', measure);
window.addEventListener(
  'scroll',
  () => {
    if (!visible) return syncCamera();
    if (!renderer || reduced.matches) return;
    scrolling = true;
    clearTimeout(settle);
    settle = window.setTimeout(() => {
      scrolling = false;
      if (audio.paused) schedule();
    }, 140);
    schedule();
  },
  { passive: true },
);
seek.addEventListener('input', () => {
  preview = seek.valueAsNumber;
  colorStill();
  schedule();
});
for (const name of ['play', 'playing', 'canplay', 'pause', 'seeked', 'ended', 'loadedmetadata']) {
  audio.addEventListener(name, () => {
    preview = null;
    colorStill();
    schedule();
  });
}
audio.addEventListener('timeupdate', colorStill);
reduced.addEventListener('change', () => {
  measure();
  colorStill();
  schedule();
});
document.addEventListener('visibilitychange', schedule);
window.addEventListener('pagehide', (event) => {
  clearTimeout(settle);
  scrolling = false;
  cancelAnimationFrame(request);
  request = 0;
  if (event.persisted) return;
  renderer?.dispose();
  observer.disconnect();
  resize.disconnect();
});
window.addEventListener('pageshow', schedule);
