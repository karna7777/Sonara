import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const seekTo = (page, time) =>
  page.locator('.wave input').evaluate((input, value) => {
    input.valueAsNumber = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, time);

test('initial visit and deep links are silent, responsive and download no music', async ({ page }) => {
  const media = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.mp3')) media.push(request.url());
  });
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Forma');
  await expect(page.locator('.artist')).toContainText('Sonara');
  await expect(page.getByRole('button', { name: 'Play Forma' })).toBeInViewport();
  await expect(page.locator('audio')).toHaveJSProperty('paused', true);
  for (const [width, height] of [
    [320, 568],
    [375, 667],
    [390, 844],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(page.locator('.transport')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.repeat-control')).toBeInViewport({ ratio: 1 });
  }
  await page.locator('nav a[href="#about"]').click();
  await expect(page.locator('.facts')).toBeInViewport();
  // Load a fresh document at the fragment, as when opening a shared link.
  await page.goto('about:blank');
  await page.goto('/#credits');
  await expect(page.locator('#credits h2')).toBeInViewport();
  await expect(page.locator('audio')).toHaveJSProperty('paused', true);
  await page.getByText('Back to top').click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  expect(media).toEqual([]);
});

test('seek before play, keyboard, mute, repeat, end and replay', async ({ page, browserName }) => {
  await page.goto('/');
  const music = page.locator('audio');
  const play = page.locator('.transport');
  const time = () => music.evaluate((a) => a.currentTime);
  await seekTo(page, 60);
  await expect.poll(time).toBeCloseTo(60, 0);
  await expect(music).toHaveJSProperty('paused', true);
  await page.locator('.wave input').press('ArrowRight');
  await expect.poll(time).toBeCloseTo(65, 0);
  await expect(page.locator('.wave input')).toHaveAttribute('aria-valuetext', '1:05 of 2:24');
  await page.getByRole('button', { name: 'Mute', exact: true }).click();
  await expect(music).toHaveJSProperty('muted', true);
  if (browserName === 'chromium') {
    await page.locator('[data-mute]').focus();
    await page.getByLabel('Volume').press('ArrowUp');
    await expect(music).toHaveJSProperty('volume', 0.05);
    await expect(music).toHaveJSProperty('muted', false);
    await page.locator('[data-mute]').click();
  }
  await play.click();
  await expect(play).toHaveAccessibleName('Pause Forma');
  await expect.poll(time).toBeGreaterThan(65.1);
  await play.click();
  await expect(music).toHaveJSProperty('paused', true);
  const repeat = page.getByRole('button', { name: 'Loop track' });
  await repeat.click();
  await expect(music).toHaveJSProperty('loop', true);
  await seekTo(page, 143.6);
  await play.click();
  await expect.poll(time).toBeLessThan(5);
  await repeat.click();
  await seekTo(page, 143.6);
  await expect(play).toHaveAccessibleName('Replay Forma');
  await play.press('Space');
  await expect(play).toHaveAccessibleName('Pause Forma');
  await expect.poll(time).toBeLessThan(5);
  await play.click();
});

test('the compact player controls the same performance from the credits', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-mute]').click();
  await page.locator('.transport').click();
  await page.locator('nav a[href="#credits"]').click();
  await expect(page.locator('#credits h2')).toBeInViewport();
  const dock = page.locator('.dock');
  await expect(dock).toBeInViewport();
  await dock.locator('[data-play]').click();
  await expect(page.locator('audio')).toHaveJSProperty('paused', true);
  await dock.locator('a').click();
  await expect(dock).toBeHidden();
  await expect(page.locator('.transport')).toBeInViewport();
});

test('art mode, rotation, timed frame export and keyboard exit', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-expand]').click();
  await expect(page.locator('[data-exit]')).toBeFocused();
  await expect(page.locator('.transport')).toBeInViewport();
  const canvas = page.locator('canvas');
  if (await canvas.isVisible()) {
    await canvas.press('ArrowRight');
    await canvas.press('Home');
    await seekTo(page, 65);
    await expect.poll(() => page.locator('audio').evaluate((a) => a.currentTime)).toBeCloseTo(65, 0);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('[data-save]').click(),
    ]);
    expect(download.suggestedFilename()).toBe('Sonara-Forma-1-05.png');
    const bytes = await readFile(await download.path());
    expect(bytes.readUInt32BE(16)).toBe(2000);
    expect(bytes.readUInt32BE(20)).toBe(2000);
    expect(bytes.length).toBeGreaterThan(200000);
  } else {
    await expect(page.locator('.studio-tools a')).toBeVisible();
  }
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-expand]')).toBeFocused();
  await expect(page.locator('.title-block')).toBeVisible();
});

test('sharing and real local release downloads', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-share]').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByLabel('Release link')).toHaveValue(page.url());
  await page.locator('[data-copy]').click();
  await expect(page.locator('dialog [role=status]')).toHaveText(/Link copied|Copy the selected link/);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  for (const name of ['forma.mp3', 'forma-cover.jpg']) {
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('.downloads a[href$="' + name + '"]').click(),
    ]);
    expect(download.suggestedFilename()).toBe(name);
    expect(await download.failure()).toBeNull();
  }
});

test('WebGL fallback and reduced motion preserve the cover and controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : original.call(this, type, ...args);
    };
  });
  await page.goto('/');
  await expect(page.locator('.still')).toBeVisible();
  await expect(page.locator('canvas')).toBeHidden();
  await page.locator('[data-expand]').click();
  await expect(page.locator('.studio-tools a')).toBeVisible();
  await seekTo(page, 65);
  await expect(page.locator('.still')).toHaveCSS('filter', 'none');
  await page.locator('[data-exit]').click();
  await expect(page.locator('.transport')).toBeInViewport();
});

test('no JavaScript exposes native playback and the release links', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/');
  await expect(page.locator('audio[controls]')).toBeVisible();
  await expect(page.locator('.controls')).toBeHidden();
  await expect(page.locator('.still')).toBeVisible();
  await expect(page.locator('.downloads a')).toHaveCount(2);
  await page.close();
});

test('a failed request can be retried without reloading the page', async ({ page }) => {
  await page.route('**/forma.mp3', (route) => route.abort());
  await page.goto('/');
  await page.locator('[data-mute]').click();
  await page.locator('.transport').click();
  await expect(page.locator('.player-status')).toContainText('Try again');
  await expect(page.locator('.transport')).toHaveAccessibleName('Play Forma');
  await page.unroute('**/forma.mp3');
  await page.locator('.transport').click();
  await expect
    .poll(() => page.locator('audio').evaluate((el) => el.currentTime), { timeout: 15000 })
    .toBeGreaterThan(0.1);
  await expect(page.locator('.player-status')).toBeEmpty();
});

test('the camera is reversible, scene links stay silent and only play buttons seek', async ({
  page,
}) => {
  await page.goto('/');
  const audio = page.locator('audio');
  const explore = page.locator('[data-explore]');
  await expect(explore).toHaveAttribute('href', '#pulse');
  await explore.click();
  const pulse = page.locator('[data-cue="17"]');
  const drift = page.locator('[data-cue="52"]');
  const to = async (name) => {
    await page.locator('.index a[href="#' + name + '"]').click();
    await expect(page.locator('.index [aria-current]')).toHaveText(name, { ignoreCase: true });
  };
  await expect(pulse).toBeInViewport();
  await to('drift');
  await expect(drift).toBeEnabled();
  await expect(audio).toHaveJSProperty('paused', true);
  await expect(audio).toHaveJSProperty('currentTime', 0);
  await drift.click();
  await expect(drift).toHaveAccessibleName('Pause Drift');
  await page.locator('.dock-mute').click();
  await expect(audio).toHaveJSProperty('muted', true);
  await expect.poll(() => audio.evaluate((el) => el.currentTime)).toBeGreaterThan(52);
  await drift.click();
  await expect(audio).toHaveJSProperty('paused', true);
  const at = await audio.evaluate((el) => el.currentTime);
  await to('reprise');
  await expect(page.locator('.vinyl')).toBeInViewport();
  await to('pulse');
  await expect.poll(() => audio.evaluate((el) => el.currentTime)).toBeCloseTo(at, 0);
  await pulse.click();
  await expect.poll(() => audio.evaluate((el) => el.currentTime)).toBeLessThan(25);
  await page.locator('.dock [data-play]').click();
  await page.locator('.brand').click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('.transport')).toBeVisible();
});

test('reduced motion keeps a compact set of playable prints and native scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/immersive/);
  await page.locator('[data-explore]').click();
  await expect(page.locator('.act')).toHaveCount(3);
  await page.locator('[data-cue="78"]').click();
  await expect.poll(() => page.locator('audio').evaluate((el) => el.currentTime)).toBeGreaterThan(78);
  await page.locator('[data-cue="78"]').click();
  await expect(page.locator('audio')).toHaveJSProperty('paused', true);
});

test('a narrow phone can visit each movement from a silent deep link', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/#drift');
  const links = page.getByRole('navigation', { name: 'Explore the music' });
  await expect(links.locator('[aria-current="step"]')).toHaveText('Drift');
  for (const name of ['Pulse', 'Drift', 'Reprise']) {
    await expect(links.getByRole('link', { name })).toBeInViewport({ ratio: 1 });
  }
  await expect(page.locator('audio')).toHaveJSProperty('paused', true);
});
