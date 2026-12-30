import { clock } from './media';
import { release } from '../content/release';

const audio = document.querySelector('audio')!;
const root = document.documentElement;
const controls = document.querySelector<HTMLElement>('.controls')!;
const playButtons = document.querySelectorAll<HTMLButtonElement>('[data-play]');
const seek = controls.querySelector<HTMLInputElement>('.wave input')!;
const gain = controls.querySelector<HTMLInputElement>('.volume-pop input')!;
const mute = controls.querySelector<HTMLButtonElement>('[data-mute]')!;
const repeat = controls.querySelector<HTMLButtonElement>('.repeat-control')!;
const status = document.querySelector<HTMLElement>('.player-status')!;
const clocks = document.querySelectorAll<HTMLElement>('[data-time]');
const dock = document.querySelector<HTMLElement>('.dock')!;
let away = false;
let activated = false;
let pending: number | null = null;

function showDock() {
  dock.hidden = !(away && activated && !audio.ended);
}
function syncPlay() {
  const playing = !audio.paused && !audio.ended;
  root.classList.toggle('playing', playing);
  playButtons.forEach((button) => {
    const label = playing ? 'Pause' : audio.ended ? 'Replay' : 'Play';
    button.setAttribute('aria-label', label + ' Forma');
  });
  showDock();
}
function syncClock() {
  const time = pending ?? audio.currentTime;
  seek.value = String(time);
  seek.setAttribute('aria-valuetext', clock(time) + ' of ' + clock(Number(seek.max)));
  controls.style.setProperty('--progress', Math.min(100, (100 * time) / Number(seek.max)) + '%');
  clocks.forEach((el) => {
    el.textContent = clock(time);
  });
}
function syncVolume() {
  const silent = audio.muted || audio.volume === 0;
  mute.setAttribute('aria-label', silent ? 'Unmute' : 'Mute');
  mute.classList.toggle('silent', silent);
  gain.value = String(silent ? 0 : audio.volume);
  gain.setAttribute('aria-valuetext', Math.round(100 * gain.valueAsNumber) + '%');
}
function failed() {
  // WebKit can report a failed source while still in the playing state.
  // Reset the transport so the next press retries immediately.
  audio.pause();
  pending = null;
  status.textContent = 'Unable to play. Try again or use the MP3 download.';
  syncPlay();
}
async function toggle() {
  if (!audio.paused) return audio.pause();
  activated = true;
  status.textContent = '';
  if (audio.error) audio.load();
  if (pending === Number(seek.max)) pending = 0;
  if (audio.ended || audio.currentTime >= Number(seek.max) - 0.05) audio.currentTime = 0;
  try {
    await audio.play();
  } catch (error) {
    if (!(error instanceof Error && error.name === 'AbortError')) failed();
  }
}
playButtons.forEach((button) => {
  button.onclick = toggle;
});
audio.addEventListener('play', syncPlay);
audio.addEventListener('pause', syncPlay);
audio.addEventListener('ended', syncPlay);
audio.addEventListener('waiting', () => {
  if (!audio.paused) status.textContent = 'Loading…';
});
audio.addEventListener('playing', () => {
  status.textContent = '';
});
audio.addEventListener(
  'playing',
  () => {
    if ('mediaSession' in navigator && 'MediaMetadata' in window) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: release.title,
        artist: release.artist,
        artwork: [{ src: '/images/sleeve.webp', sizes: '960x960', type: 'image/webp' }],
      });
    }
  },
  { once: true },
);
audio.addEventListener('timeupdate', syncClock);
audio.addEventListener('volumechange', syncVolume);
audio.addEventListener('error', failed);
audio.addEventListener('loadedmetadata', () => {
  if (pending !== null) {
    audio.currentTime = pending;
    pending = null;
  }
  syncClock();
});
seek.oninput = () => {
  if (audio.readyState === 0) {
    // A scrub before first play should load the track without starting it.
    const initial = pending === null;
    pending = seek.valueAsNumber;
    if (initial) {
      audio.preload = 'auto';
      audio.load();
    }
  } else {
    audio.currentTime = seek.valueAsNumber;
  }
  syncClock();
};
seek.onkeydown = (event) => {
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  seek.valueAsNumber += event.key === 'ArrowRight' ? 5 : -5;
  seek.dispatchEvent(new Event('input'));
};
mute.onclick = () => {
  const silent = audio.muted || audio.volume === 0;
  if (silent && audio.volume === 0) audio.volume = 0.7;
  audio.muted = !silent;
  syncVolume();
};
gain.oninput = () => {
  audio.volume = gain.valueAsNumber;
  audio.muted = audio.volume === 0;
  syncVolume();
};
repeat.onclick = () => {
  audio.loop = !audio.loop;
  repeat.setAttribute('aria-pressed', String(audio.loop));
};
document.addEventListener('keydown', (event) => {
  if (event.code !== 'Space' || event.repeat || event.metaKey || event.altKey || event.ctrlKey) return;
  if (event.target instanceof Element && event.target.closest('button, input, a, dialog')) return;
  event.preventDefault();
  void toggle();
});
if ('IntersectionObserver' in window) {
  const monitor = new IntersectionObserver(([entry]) => {
    away = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    showDock();
  });
  monitor.observe(controls);
}
// Some phones reserve gain for the hardware buttons. Mute still works there.
const originalVolume = audio.volume;
try {
  audio.volume = 0.5;
  gain.hidden = audio.volume !== 0.5;
  audio.volume = originalVolume;
} catch {
  gain.hidden = true;
}
syncPlay();
syncVolume();
syncClock();
controls.hidden = false;
audio.controls = false;
