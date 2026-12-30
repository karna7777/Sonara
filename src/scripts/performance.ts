import { framing, movements, scoreTime, smooth } from '../art/performance/frame';
import type { Shot } from '../art/performance/world';
import { bands } from './media';
import { fps, duration } from '../content/wave.json';

const root = document.documentElement;
const stage = document.querySelector<HTMLElement>('.performance')!;
const hero = stage.querySelector<HTMLElement>('.hero')!;
const player = stage.querySelector<HTMLElement>('.player')!;
const footer = stage.querySelector<HTMLElement>('.hero-foot')!;
const header = stage.querySelector<HTMLElement>('.mast')!;
const explore = stage.querySelector<HTMLAnchorElement>('[data-explore]')!;
const movementsEl = stage.querySelector<HTMLElement>('.movements')!;
const index = stage.querySelector<HTMLElement>('.index')!;
const links = Array.from(index.querySelectorAll('a'));
const titles = stage.querySelectorAll<HTMLElement>('.act h2');
const acts = stage.querySelectorAll<HTMLElement>('.act');
const art = stage.querySelector<HTMLElement>('.art')!;
const vinyl = document.querySelector<HTMLElement>('.vinyl')!;
const edition = document.querySelector<HTMLElement>('.edition')!;
const below = document.querySelector<HTMLElement>('.below')!;
let enabled = false;
let progress = 0;
let width = 0,
  height = 0,
  side = 0,
  left = 0,
  top = 0;
let distance = 0;
let vinylX = 0,
  vinylY = 0,
  vinylSide = 0;
let dirty = true;

function heroValue(key: string, value: string | number) {
  hero.style.setProperty('--' + key, String(value));
}
function show(element: HTMLElement, active: boolean) {
  if (element.inert === active) element.inert = !active;
}

export function configureJourney(supported: boolean) {
  const studio = root.classList.contains('studio');
  const next = supported && innerHeight >= 370 && !studio;
  if (next !== enabled || (!next && movementsEl.hidden !== studio)) {
    enabled = next;
    root.classList.toggle('immersive', enabled);
    explore.href = enabled ? '#pulse' : '#movements';
    explore.querySelector('span')!.textContent = 'Explore the sound';
    if (enabled) hero.append(movementsEl);
    if (!enabled) {
      update(0);
      vinyl.removeAttribute('style');
      stage.append(movementsEl);
      movementsEl.hidden = studio;
      acts.forEach((act, i) => {
        show(act, !studio);
        act.removeAttribute('style');
        titles[i].removeAttribute('style');
      });
    }
  }
  if (!enabled) return;
  width = hero.clientWidth;
  height = hero.clientHeight;
  side = art.clientWidth;
  left = art.offsetLeft;
  top = art.offsetTop;
  distance = stage.clientHeight - height;
  const box = edition.getBoundingClientRect();
  vinylSide = vinyl.offsetWidth;
  vinylX = box.left + vinyl.offsetLeft + vinylSide * 0.5;
  vinylY = box.top + scrollY - distance + vinyl.offsetTop + vinylSide * 0.5;
  heroValue('top', side * 0.5 - top + 'px');
  heroValue('left', side * 0.5 - left + 'px');
  heroValue('width', width + 'px');
  heroValue('height', height + 'px');
  dirty = true;
}

function record(p: number) {
  if (p < 0.64 || p >= 1) {
    vinyl.style.opacity = p >= 1 ? '1' : '0';
    vinyl.style.transform = 'none';
    return;
  }
  const { cx, cy, radius } = framing(p, width, height);
  const arrive = smooth(0.655, 0.745, p);
  const land = smooth(0.794, 1, p);
  const span = height * radius * 2;
  // The one real record lives behind the printed sleeve. Track its center relative
  // to the camera as the notes enter from below, then release it into normal flow.
  const x = (cx * width - vinylX) * (1 - land);
  const arc = height * 0.062 * Math.sin(land * Math.PI);
  const y = ((1 - cy) * height - vinylY) * (1 - land) + arc - (1 - p) * distance;
  const size = (span / Math.max(1, vinylSide)) * (0.1 + 0.9 * arrive) * (1 - land) + land;
  const turn = -44 * (1 - arrive) - 18 * Math.sin(land * Math.PI);
  vinyl.style.opacity = String(smooth(0.655, 0.69, p));
  vinyl.style.transform = `translate3d(${x}px,${y}px,0) scale(${size}) rotate(${turn}deg)`;
}
function update(p: number) {
  dirty = false;
  progress = p;
  const portrait = width <= height;
  const leave = smooth(0, 0.064, p);
  const score = smooth(0.193, 0.245, p) * (1 - smooth(0.797, 0.85, p));
  const mast = 1 - smooth(0.002, 0.044, p) + score;
  const watching = leave > 0.84 && p < 0.854;
  const finale = p > 0.81;
  const changed =
    watching !== root.classList.contains('watching') || finale !== root.classList.contains('finale');
  if (p > 0 && !stage.classList.contains('has-travelled')) stage.classList.add('has-travelled');
  root.classList.toggle('travelling', p > 0);
  root.classList.toggle('watching', watching);
  root.classList.toggle('finale', finale);
  movementsEl.hidden = score === 0;
  heroValue('mast', mast);
  heroValue('lift', -40 * (1 - mast) + 'px');
  heroValue('cover', 1 - leave);
  heroValue('leave', leave * 30 + 'px');
  heroValue('weight', 1 - leave * 0.12);
  heroValue('away', (portrait ? 0 : -width * 0.16 * leave) + 'px');
  heroValue('down', (portrait ? height * 0.16 * leave : 0) + 'px');
  heroValue('score', score);
  heroValue('night', smooth(0.5, 0.72, p));
  heroValue('scene', 1 - smooth(0.795, 0.951, p));
  show(player, leave <= 0.84);
  show(art, leave < 1);
  show(footer, leave < 1);
  show(header, mast > 0.12);
  show(index, score > 0.12);
  const active = p < movements[1].enter ? 0 : p < movements[2].enter ? 1 : 2;
  acts.forEach((act, i) => {
    const { enter: start, exit: end } = movements[i];
    const enter = smooth(start, start + 0.052, p);
    const exit = smooth(end - 0.052, end, p);
    const opacity = enter - exit;
    show(act, opacity > 0.3);
    act.style.opacity = String(opacity);
    act.style.transform = `translateY(${35 * (1 - enter) - 32 * exit}px)`;
    titles[i].style.clipPath = `inset(${exit * 115 - 12}% -10% ${(1 - enter) * 115 - 12}% -10%)`;
    if (active === i) links[i].setAttribute('aria-current', 'step');
    else links[i].removeAttribute('aria-current');
    links[i].style.setProperty('--read', String(smooth(start - 0.03, end, p)));
  });
  record(p);
  below.style.setProperty('--sleeve', String(smooth(0.807, 0.89, p)));
  if (changed) document.dispatchEvent(new Event('sonara:camera'));
}

export function syncCamera() {
  if (!enabled) return;
  const p = Math.min(1, Math.max(0, scrollY / distance));
  if (dirty || p !== progress) update(p);
}

export function shotAt(time: number, analysis: Uint8Array): Shot | undefined {
  if (!enabled) return;
  syncCamera();
  const p = progress;
  if (!p) return;
  // With no music started, read through the same score using scroll position.
  const at = time > 0 ? time : scoreTime(p, duration);
  return {
    progress: p,
    width,
    height,
    left,
    top,
    side,
    time,
    motion: bands(at, analysis, fps),
    analysis,
  };
}
