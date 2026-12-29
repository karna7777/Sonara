import { shot } from './progress';

const reel = document.querySelector<HTMLElement>('.sequence')!;
const stage = reel.querySelector<HTMLElement>('.stage')!;
const mast = document.querySelector('header')!;
const prefersStill = matchMedia('(prefers-reduced-motion: reduce), (max-height: 599px), (max-width: 319px)');
const constrained = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData;
const seconds = document.querySelector('#seconds')!;
const observation = document.querySelector('.observation')!;
const ticks = document.querySelectorAll('.ticks i');
const copy = document.querySelectorAll<HTMLElement>('.cover, .cover-foot');
const navigation = document.querySelectorAll<HTMLAnchorElement>('#mast nav a');
const photos = Array.from(reel.querySelectorAll('figure img')) as HTMLImageElement[];
const targets = Array.from(reel.querySelectorAll<HTMLElement>('.scene[id]'));
const marks = targets.map(el => {
  const pin = document.createElement('div');
  pin.setAttribute('aria-hidden', 'true');
  pin.style.position = 'absolute';
  reel.prepend(pin);
  return {pin, el, name: el.id};
});
let frame = 0;
let travel = 1;
let previous = NaN;
let directed = false;
let offset = 0;
let gallery: {link: HTMLAnchorElement; top: number}[] = [];

function render() {
  frame = 0;
  const y = scrollY;
  mast.classList.toggle('scrolled', y > 84);
  const current = gallery.find(item => item.top <= y + innerHeight * .36);
  navigation.forEach(link => {
    if (link === current?.link) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  if (!directed) return;
  const pos = Math.min(3, Math.max(0, (y - offset) * 3 / travel));
  if (pos === previous) return;
  if (pos > previous && pos - previous < .45) {
    const cue = previous < .78 && pos >= .78 ? 'relay' :
      previous < 2.82 && pos >= 2.82 ? 'glass' : null;
    if (cue) window.dispatchEvent(new CustomEvent('sonara:cue', {detail: cue}));
  }
  previous = pos;
  if (pos > .04 && photos[0].loading !== 'eager') {
    reel.classList.add('approach');
    photos.forEach(photo => { photo.loading = 'eager'; });
  }
  const s = shot(pos);
  const set = (key: string, value: number, unit = '') =>
    reel.style.setProperty('--' + key, value.toFixed(4) + unit);
  set('intro', s.intro);
  set('drift', -Math.min(1, pos * 2) * 8, 'vh');
  set('push', s.push);
  set('reveal', 100 * (1 - s.trace), '%');
  set('signal', s.signal);
  set('trace', (1 - s.trace) * 100, '%');
  set('shadow', s.shadow * .8);
  const visible = photos[0].naturalWidth > 0 ? s.glass : 0;
  set('glass', visible);
  set('exposure', visible === 1 ? 0 : 1);
  set('clock', s.clock);
  set('focus', 1 + .03 * s.advance);
  copy.forEach(item => { item.inert = s.intro < .1; });
  seconds.textContent = String(s.seconds).padStart(2, '0');
  ticks.forEach((tick, i) => tick.classList.toggle('active', i === Math.round(s.advance * 45)));
  reel.classList.toggle('strike', s.contact && photos[1].naturalWidth > 0);
  observation.textContent = s.contact ? 'Her hand reaches it.' : 'A print forms on the glass.';
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(render);
}

function measure() {
  previous = NaN;
  offset = reel.getBoundingClientRect().top + scrollY;
  travel = Math.max(1, reel.offsetHeight - stage.clientHeight);
  marks.forEach(({pin}, index) => { pin.style.top = (index + 1) * travel / 3 + 'px'; });
  gallery = Array.from(navigation, link => ({ link, top: document.querySelector<HTMLElement>(link.hash)!.getBoundingClientRect().top + scrollY })).reverse();
  schedule();
}

function configure() {
  directed = !prefersStill.matches && !constrained && CSS.supports('position', 'sticky') &&
    !photos.some(img => img.complete && !img.naturalWidth);
  reel.classList.toggle('directed', directed);
  marks.forEach(({pin, el, name}) => {
    (directed ? el : pin).removeAttribute('id');
    (directed ? pin : el).id = name;
    pin.hidden = !directed;
  });
  copy.forEach(item => { item.inert = false; });
  measure();
}

const resize = new ResizeObserver(measure);
function start() {
  resize.observe(document.body);
  resize.observe(reel);
  photos.forEach(photo => {
    photo.addEventListener('load', measure);
    photo.addEventListener('error', configure);
  });
  prefersStill.addEventListener('change', configure);
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', measure);
  configure();
}
window.addEventListener('pagehide', () => {
  resize.disconnect();
  prefersStill.removeEventListener('change', configure);
  window.removeEventListener('scroll', schedule);
  window.removeEventListener('resize', measure);
  photos.forEach(photo => {
    photo.removeEventListener('load', measure);
    photo.removeEventListener('error', configure);
  });
  cancelAnimationFrame(frame);
  frame = 0;
});
window.addEventListener('pageshow', e => { if (e.persisted) start(); });
start();
