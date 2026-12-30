import { framing, landing, movements, scoreTime, smooth } from '../art/performance/frame';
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
const anchors = stage.querySelectorAll<HTMLElement>('.cue-anchor');
const titles = stage.querySelectorAll<HTMLElement>('.act h2');
const acts = stage.querySelectorAll<HTMLElement>('.act');
const art = stage.querySelector<HTMLElement>('.art')!;
const mount = art.querySelector<HTMLElement>('.mount')!;
const vinyl = document.querySelector<HTMLElement>('.vinyl')!;
const liner = document.querySelector<HTMLElement>('.liner')!;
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
let viewportHeight = 0;
let lastScroll = 0;
let lastEnd = 0;
let printIndex = 0;
let vinylX = 0,
  vinylY = 0,
  vinylSide = 0;
let column = 0;
let dirty = true;

function heroValue(key: string, value: string | number) {
  hero.style.setProperty('--' + key, String(value));
}
function show(element: HTMLElement, active: boolean) {
  if (element.inert === active) element.inert = !active;
}

// When the live scene becomes a print (motion preference, context loss or
// a short window), return to the same passage, even if there is no URL hash.
function restoreView() {
  if (enabled) {
    if (progress < 0.14) return hero;
    if (progress >= 0.85) return below;
    printIndex = movements.findLastIndex(({ enter }) => progress >= enter);
    printIndex = Math.max(0, printIndex);
    return acts[printIndex];
  }
  if (movementsEl.hidden || scrollY === 0) return;
  if (below.getBoundingClientRect().top <= 0) return below;
  const inView = (act: HTMLElement) => {
    const rect = act.getBoundingClientRect();
    return rect.top <= innerHeight / 2 && rect.bottom > innerHeight / 2;
  };
  const i = inView(acts[printIndex]) ? printIndex : Array.from(acts).findIndex(inView);
  return i < 0 ? undefined : anchors[i];
}

export function configureJourney(supported: boolean) {
  const studio = root.classList.contains('studio');
  const fits = innerHeight >= (innerWidth >= 540 && innerWidth > innerHeight ? 320 : 540);
  const next = supported && fits && !studio;
  const resizing = enabled && next;
  const oldDistance = distance;
  const oldScroll = lastScroll;
  const oldEnd = lastEnd;
  if (next !== enabled || (!next && movementsEl.hidden !== studio)) {
    const target = !studio && next !== enabled ? restoreView() : undefined;
    const notesOffset = target === below ? Math.min(0, below.getBoundingClientRect().top) : 0;
    enabled = next;
    root.classList.toggle('immersive', enabled);
    explore.href = enabled ? '#pulse' : '#movements';
    explore.querySelector('span')!.textContent = 'Explore the sound';
    // The same fragment must reach the right print in reduced motion.
    if (enabled) {
      hero.before(...anchors);
      hero.append(movementsEl);
    }
    if (!enabled) {
      update(0);
      vinyl.removeAttribute('style');
      stage.append(movementsEl);
      movementsEl.hidden = studio;
      acts.forEach((act, i) => {
        act.prepend(anchors[i]);
        show(act, !studio);
        act.removeAttribute('style');
        titles[i].removeAttribute('style');
      });
    }
    if (target === below) {
      window.scrollTo({ top: below.offsetTop - notesOffset, behavior: 'instant' });
    } else if (target) {
      target.scrollIntoView({
        block: enabled || target === hero ? 'start' : 'center',
        behavior: 'instant',
      });
    }
  }
  if (!enabled) return;
  viewportHeight = innerHeight;
  width = hero.clientWidth;
  height = hero.clientHeight;
  side = mount.clientWidth;
  left = mount.offsetLeft;
  top = mount.offsetTop;
  distance = stage.clientHeight - height;
  const box = edition.getBoundingClientRect();
  column = liner.getBoundingClientRect().left;
  vinylSide = vinyl.offsetWidth;
  vinylX = box.left + vinyl.offsetLeft + vinylSide * 0.5;
  vinylY = box.top + scrollY - distance + vinyl.offsetTop + vinylSide * 0.5;
  lastEnd = document.documentElement.scrollHeight - height;
  // Native scrolling is absolute in pixels. A new svh after rotation must not
  // send the camera into another movement, or lift the page off the footer.
  if (resizing && oldDistance && distance !== oldDistance && oldScroll > 0) {
    // After the liner comes into view, respect a jump to the new end even
    // if WebKit delivers the resize after that scroll.
    const atFoot = oldScroll >= oldEnd - 2 || (oldScroll > oldDistance && scrollY >= lastEnd - 2);
    const nextY = atFoot
      ? lastEnd
      : oldScroll <= oldDistance
        ? distance * progress
        : distance +
          ((oldScroll - oldDistance) * (lastEnd - distance)) / Math.max(1, oldEnd - oldDistance);
    window.scrollTo({ top: nextY, behavior: 'instant' });
  }
  dirty = true;
  syncCamera();
}

function record(p: number) {
  if (p <= 0.65 || p >= 1) {
    vinyl.style.opacity = p >= 1 ? '1' : '0';
    vinyl.style.transform = 'none';
    vinyl.style.removeProperty('--label');
    below.style.setProperty('--notes', p >= 1 ? '1' : '0');
    return;
  }
  const { center, elevation, diameter, turn } = landing(
    p,
    width,
    height,
    vinylX,
    vinylY,
    vinylSide,
  );
  // The occulting moon and the record share a center and radius. Only their
  // materials crossfade. The vinyl's parent already scrolls up with the notes.
  const x = center - vinylX;
  const y = elevation - vinylY - (1 - p) * distance;
  const size = diameter / Math.max(1, vinylSide);
  vinyl.style.opacity = String(smooth(0.65, 0.714, p));
  vinyl.style.transform = `translate3d(${x}px,${y}px,0) scale(${size}) rotate(${turn}deg)`;
  vinyl.style.setProperty('--label', String(smooth(0.679, 0.735, p)));
  const clearance = width > 860 ? column - center - diameter / 2 : width;
  const notes = smooth(0.878, 0.954, p) * smooth(8, width * 0.055, clearance);
  below.style.setProperty('--notes', String(notes));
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
    watching !== root.classList.contains('watching') ||
    finale !== root.classList.contains('finale');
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
  heroValue('eclipse', framing(p, width, height).eclipse);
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
    // Keep the full word intact if the listener stops between frames.
    const drift = i === 1 ? 1 : -1;
    titles[i].style.transform = `translateX(${portrait ? 0 : drift * (1 - opacity) * 5}vw)`;
    if (active === i) links[i].setAttribute('aria-current', 'step');
    else links[i].removeAttribute('aria-current');
    links[i].style.setProperty('--read', String(smooth(start - 0.03, end, p)));
  });
  record(p);
  below.style.setProperty('--sleeve', String(smooth(0.835, 0.911, p)));
  if (changed) document.dispatchEvent(new Event('sonara:camera'));
}

export function syncCamera() {
  if (!enabled) return;
  // On rotation the browser can clamp scrollY and emit scroll *before*
  // resize. Do not interpret that pixel offset using the previous height.
  if (lastScroll !== scrollY && innerHeight !== viewportHeight) return;
  lastScroll = scrollY;
  const p = Math.min(1, Math.max(0, lastScroll / distance));
  if (dirty || p !== progress) update(p);
}

export function shotAt(time: number | null, analysis: Uint8Array): Shot | undefined {
  if (!enabled) return;
  syncCamera();
  const p = progress;
  if (!p) return;
  if (p > 0.65 && p < 0.96) {
    // Eighteen turns per master, with the label upright at the Reprise cue.
    const turn = time === null ? 0 : (time - movements[2].start) % 8;
    vinyl.style.setProperty('--spin', turn * 45 + 'deg');
  }
  // With no music started, read through the same score using scroll position.
  const at = time ?? scoreTime(p, duration);
  return {
    progress: p,
    width,
    height,
    left,
    top,
    side,
    at,
    motion: at > 0 ? bands(at, analysis, fps) : [0, 0, 0],
    analysis,
  };
}
