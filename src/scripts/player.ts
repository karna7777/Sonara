export {};

const shell = document.querySelector<HTMLElement>('.player')!;
const video = shell.querySelector('video')! as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
const sound = document.querySelector<HTMLButtonElement>('.sound')!;
const atmosphere = document.querySelector<HTMLAudioElement>('#atmosphere')!;
const setting = sound.querySelector('[data-setting]')!;
const section = document.getElementById('trailer')!;
const action = shell.querySelector<HTMLButtonElement>('.action')!;
const toolbar = shell.querySelector<HTMLElement>('.toolbar')!;
const toggle = toolbar.querySelector<HTMLButtonElement>('[data-toggle]')!;
const mute = toolbar.querySelector<HTMLButtonElement>('[data-mute]')!;
const cc = toolbar.querySelector<HTMLButtonElement>('[data-cc]')!;
const expand = toolbar.querySelector<HTMLButtonElement>('[data-expand]')!;
const seek = toolbar.querySelector<HTMLInputElement>('.seek')!;
const gain = toolbar.querySelector<HTMLInputElement>('.gain')!;
const elapsed = toolbar.querySelector('.elapsed')!;
const notice = shell.querySelector<HTMLElement>('.notice')!;
const captions = video.textTracks[0];
let leaveControls = 0;

// Sounds are fetched only after opt-in. Ignore skipped scenes and rapid recrossings.
const cues = new Map<string, HTMLAudioElement>();
let lastCue = -Infinity;
window.addEventListener('sonara:cue', event => {
  const sample = cues.get((event as CustomEvent<string>).detail);
  if (!sample || atmosphere.paused || performance.now() - lastCue < 1200) return;
  lastCue = performance.now();
  sample.currentTime = 0;
  void sample.play().catch(() => { /* The ambient bed remains usable on its own. */ });
});

function updateSound() {
  const enabled = !atmosphere.paused;
  if (enabled && !cues.size) {
    for (const name of ['glass', 'relay']) {
      cues.set(name, new Audio('/media/' + name + '.m4a'));
    }
  }
  if (!enabled) cues.forEach(clip => clip.pause());
  sound.setAttribute('aria-pressed', String(enabled));
  sound.setAttribute('aria-label', enabled ? 'Sound on' : 'Sound off');
  setting.textContent = enabled ? 'on' : 'off';
}
sound.hidden = false;
atmosphere.volume = .55;
atmosphere.addEventListener('play', updateSound);
atmosphere.addEventListener('pause', updateSound);
sound.onclick = async () => {
  if (!atmosphere.paused) return atmosphere.pause();
  video.pause();
  try {
    await atmosphere.play();
  } catch {
    updateSound();
    setting.textContent = 'unavailable';
  }
};

function reportError() {
  action.hidden = false;
  action.setAttribute('aria-label', 'Retry trailer');
  notice.textContent = 'Playback unavailable. Retry or download the MP4 below.';
}
async function play() {
  atmosphere.pause();
  notice.textContent = '';
  if (video.error) video.load();
  // A seek to the last frame can precede the browser’s ended event.
  if (video.ended || video.currentTime >= video.duration - .05) video.currentTime = 0;
  try {
    await video.play();
  } catch (error) {
    if (video.error) reportError();
    else if (!(error instanceof Error && error.name === 'AbortError')) {
      notice.textContent = 'Press play to start the trailer.';
      action.hidden = false;
      action.focus({preventScroll: true});
    }
  }
}
function showControls() {
  window.clearTimeout(leaveControls);
  shell.classList.remove('clean');
  if (!video.paused && !matchMedia('(pointer: coarse)').matches) {
    leaveControls = window.setTimeout(() => shell.classList.add('clean'), 2600);
  }
}
function updatePlay() {
  const playing = !video.paused;
  if (playing) atmosphere.pause();
  if (playing && action === document.activeElement) toggle.focus({preventScroll:true});
  shell.classList.toggle('playing', playing);
  action.hidden = playing;
  action.setAttribute('aria-label', video.ended ? 'Replay trailer' : 'Play trailer');
  toggle.setAttribute('aria-label', playing ? 'Pause' : video.ended ? 'Replay' : 'Play');
  showControls();
}
function paintRange(range: HTMLInputElement) {
  range.style.setProperty('--fill', (range.valueAsNumber * 100 / Number(range.max)) + '%');
}
function time() {
  if (Number.isFinite(video.duration)) seek.max = String(video.duration);
  seek.value = String(video.currentTime);
  const whole = Math.floor(video.currentTime);
  elapsed.textContent = '00:' + String(whole).padStart(2, '0');
  seek.setAttribute('aria-valuetext', whole + ' seconds');
  paintRange(seek);
}
function volume() {
  const silent = video.muted || !video.volume;
  mute.setAttribute('aria-label', silent ? 'Unmute' : 'Mute');
  gain.value = String(silent ? 0 : video.volume);
  shell.classList.toggle('silent', silent);
  gain.setAttribute('aria-valuetext', Math.round(gain.valueAsNumber * 100) + '%');
  paintRange(gain);
}
function fullscreen() {
  const full = document.fullscreenElement === shell;
  shell.classList.toggle('expanded', full);
  expand.setAttribute('aria-label', full ? 'Exit fullscreen' : 'Enter fullscreen');
}
function togglePlay() {
  if (video.paused) void play();
  else video.pause();
}

for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-watch]')) {
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== '#trailer') history.pushState(null, '', '#trailer');
    section.scrollIntoView({behavior:'instant'});
    toggle.focus({preventScroll: true});
    void play();
  });
}
video.addEventListener('ended', () => {
  updatePlay();
  document.querySelectorAll('[data-watch-label]').forEach(label => label.textContent = 'Replay trailer');
});
video.addEventListener('error', reportError);
video.addEventListener('play', updatePlay);
video.addEventListener('pause', updatePlay);
video.addEventListener('volumechange', volume);
video.addEventListener('timeupdate', time);
video.addEventListener('loadedmetadata', time);
video.addEventListener('waiting', () => { notice.textContent = 'Buffering…'; });
video.addEventListener('playing', () => { notice.textContent = ''; });
shell.addEventListener('pointermove', showControls);
shell.addEventListener('focusin', showControls);
video.onclick = togglePlay;
action.onclick = toggle.onclick = togglePlay;
mute.onclick = () => {
  if (video.muted || !video.volume) {
    video.muted = false;
    if (!video.volume) video.volume = .75;
  } else video.muted = true;
  // Sync before the next keypress, even when volumechange is still queued.
  volume();
};
gain.oninput = () => {
  video.volume = gain.valueAsNumber;
  video.muted = video.volume === 0;
  volume();
};
seek.oninput = () => {
  const to = seek.valueAsNumber;
  if (!video.readyState) video.preload = 'auto';
  video.currentTime = to;
  paintRange(seek);
};
if (captions) {
  cc.onclick = () => {
    captions.mode = captions.mode === 'showing' ? 'hidden' : 'showing';
    cc.setAttribute('aria-pressed', String(captions.mode === 'showing'));
  };
} else cc.hidden = true;
document.addEventListener('fullscreenchange', fullscreen);
expand.onclick = async () => {
  try {
    if (document.fullscreenElement === shell) await document.exitFullscreen();
    else if (shell.requestFullscreen && document.fullscreenEnabled) await shell.requestFullscreen();
    else video.webkitEnterFullscreen?.();
  } catch {
    notice.textContent = 'Fullscreen unavailable in this browser.';
  }
};
if (!document.fullscreenEnabled && !video.webkitEnterFullscreen) expand.hidden = true;
if ('IntersectionObserver' in window) {
  const watcher = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting || document.fullscreenElement === shell || video.paused) return;
    const rect = shell.getBoundingClientRect();
    if (rect.bottom <= 0 || rect.top >= innerHeight) video.pause();
  });
  watcher.observe(shell);
}
function silence() {
  video.pause();
  atmosphere.pause();
  clearTimeout(leaveControls);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) silence(); });
window.addEventListener('pagehide', silence);
volume();
time();
updatePlay();
video.controls = false;
toolbar.hidden = false;
