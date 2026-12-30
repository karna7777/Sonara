import { playingMovement } from '../art/performance/frame';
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
const dockMute = document.querySelector<HTMLButtonElement>('.dock-mute')!;
const cues = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-cue]'));
let currentCue: HTMLButtonElement | null = null;
const dock = document.querySelector<HTMLElement>('.dock')!;
const state = dock.querySelector<HTMLElement>('[data-state]')!;
const movement = dock.querySelector<HTMLElement>('[data-movement]')!;
let away = false;
let activated = false;
let pending: number | null = null;

function showDock() {
  const rootClasses = root.classList;
  const hiddenPlayer = rootClasses.contains('immersive')
    ? rootClasses.contains('watching') || rootClasses.contains('finale')
    : away;
  dock.hidden = !(hiddenPlayer && activated);
}
function refreshCues() {
  cues.forEach((cue) => {
    const engaged = cue === currentCue && !audio.ended && !audio.error;
    const playing = engaged && !audio.paused;
    const from = clock(Number(cue.dataset.cue));
    const action = playing ? 'Pause' : engaged ? 'Resume' : 'Play';
    const name = cue.dataset.name;
    const retry = cue === currentCue && !!audio.error;
    const text = retry ? 'Retry ' + name : engaged ? action + ' ' + name : action + ' from ' + from;
    const label = cue.querySelector('[data-cue-label]')!;
    if (label.textContent !== text) label.textContent = text;
    cue.classList.toggle('on', playing);
    cue.setAttribute(
      'aria-label',
      engaged || retry ? text : action + ' from ' + from + ' · ' + name,
    );
  });
}
function syncPlay() {
  const playing = !audio.paused && !audio.ended;
  root.classList.toggle('playing', playing);
  state.textContent = audio.error
    ? 'Retry'
    : audio.ended
      ? 'Replay'
      : playing
        ? 'Playing'
        : 'Paused';
  playButtons.forEach((button) => {
    const label = playing ? 'Pause' : audio.ended ? 'Replay' : 'Play';
    button.setAttribute('aria-label', label + ' Forma');
  });
  refreshCues();
  showDock();
}
function syncClock() {
  const time = pending ?? audio.currentTime;
  const heard = audio.ended ? release.title : playingMovement(time);
  if (movement.textContent !== heard) movement.textContent = heard;
  if (currentCue && !audio.error && audio.readyState > 0) {
    const end = Number(cues[cues.indexOf(currentCue) + 1]?.dataset.cue ?? seek.max);
    if (time >= end || time < Number(currentCue.dataset.cue) - 0.5) {
      currentCue = null;
      refreshCues();
    }
  }
  seek.value = String(time);
  seek.setAttribute('aria-valuetext', clock(time) + ' of ' + clock(Number(seek.max)));
  controls.style.setProperty('--progress', Math.min(100, (100 * time) / Number(seek.max)) + '%');
  clocks.forEach((el) => {
    el.textContent = clock(time);
  });
}
function syncVolume() {
  const silent = audio.muted || audio.volume === 0;
  for (const button of [mute, dockMute]) {
    button.setAttribute('aria-label', silent ? 'Unmute' : 'Mute');
    button.classList.toggle('silent', silent);
  }
  gain.value = String(silent ? 0 : audio.volume);
  gain.setAttribute('aria-valuetext', Math.round(100 * gain.valueAsNumber) + '%');
}
function failed() {
  // WebKit can report a failed source while still in the playing state.
  // Reset the transport so the next press retries immediately.
  audio.pause();
  // A failed load can emit a last timeupdate at zero. Keep the requested cue.
  pending ??= currentCue ? Number(currentCue.dataset.cue) : audio.currentTime;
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
// A chapter link moves the camera. Only its explicit Play action moves the playhead.
cues.forEach((cue) => {
  cue.onclick = () => {
    if (currentCue === cue && !audio.ended && !audio.error) return void toggle();
    seek.value = cue.dataset.cue!;
    seek.dispatchEvent(new Event('input'));
    currentCue = cue;
    refreshCues();
    if (audio.paused) void toggle();
  };
});
playButtons.forEach((button) => {
  button.onclick = toggle;
});
document.querySelector<HTMLButtonElement>('[data-restart]')!.onclick = () => {
  seek.valueAsNumber = 0;
  seek.dispatchEvent(new Event('input'));
  if (audio.paused) void toggle();
  // The closing print leads back to the opening cover and the full transport.
  const cover = document.getElementById('listen')!;
  history.replaceState(history.state, '', '#listen');
  cover.focus({ preventScroll: true });
  cover.scrollIntoView();
};
document.addEventListener('sonara:camera', showDock);
audio.addEventListener('play', syncPlay);
audio.addEventListener('pause', syncPlay);
audio.addEventListener('ended', () => {
  currentCue = null;
  syncClock();
  syncPlay();
});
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
audio.addEventListener('seeked', syncClock);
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
  activated = true;
  currentCue = null;
  refreshCues();
  if (audio.readyState === 0) {
    // A scrub before first play should load the track without starting it.
    const initial = pending === null || !!audio.error;
    pending = seek.valueAsNumber;
    if (initial) {
      audio.preload = 'auto';
      audio.load();
    }
  } else {
    audio.currentTime = seek.valueAsNumber;
  }
  syncClock();
  showDock();
};
seek.onkeydown = (event) => {
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  seek.valueAsNumber += event.key === 'ArrowRight' ? 5 : -5;
  seek.dispatchEvent(new Event('input'));
};
dockMute.onclick = mute.onclick = () => {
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
  if (event.code !== 'Space' || event.repeat || event.metaKey || event.altKey || event.ctrlKey)
    return;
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
