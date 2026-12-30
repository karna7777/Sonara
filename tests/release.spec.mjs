import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const seekTo = (page, time) =>
  page.locator('.wave input').evaluate((input, value) => {
    input.valueAsNumber = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, time);

test('initial visit and deep links are silent, responsive and download no music', async ({
  page,
}) => {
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
    [568, 320],
    [844, 390],
    [768, 1024],
    [1024, 768],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(page.locator('.transport')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('.repeat-control')).toBeInViewport({ ratio: 1 });
    const gap = await page
      .locator('.clocks span')
      .evaluateAll(
        ([elapsed, duration]) =>
          duration.getBoundingClientRect().left - elapsed.getBoundingClientRect().right,
      );
    expect(gap, 'player clock clearance at width ' + width).toBeGreaterThan(10);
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
  const canvas = page.locator('canvas.sculpture');
  if (await canvas.isVisible()) {
    await canvas.press('ArrowRight');
    await canvas.press('Home');
    await seekTo(page, 65);
    await expect
      .poll(() => page.locator('audio').evaluate((a) => a.currentTime))
      .toBeCloseTo(65, 0);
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
  await expect(page.locator('dialog [role=status]')).toHaveText(
    /Link copied|Copy the selected link/,
  );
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
  await expect(page.locator('canvas.sculpture')).toBeHidden();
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

test('reduced motion keeps a compact set of playable prints and native scrolling', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/immersive/);
  await page.locator('[data-explore]').click();
  await expect(page.locator('.act')).toHaveCount(3);
  await page.locator('[data-cue="78"]').click();
  await expect
    .poll(() => page.locator('audio').evaluate((el) => el.currentTime))
    .toBeGreaterThan(78);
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

test('the camera holds Drift and the footer through phone rotation and toolbar changes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 666 });
  await page.goto('/#drift');
  const drift = page.locator('.act[aria-label="Drift"]');
  await expect(drift).toHaveCSS('opacity', '1');
  await seekTo(page, 65);
  const audio = page.locator('audio');
  await expect.poll(() => audio.evaluate((el) => el.currentTime)).toBeCloseTo(65, 1);
  for (const [width, height] of [
    [390, 778],
    [433, 938],
    [844, 390],
    [568, 320],
    [390, 666],
  ]) {
    await page.setViewportSize({ width, height });
    await expect
      .poll(() =>
        page.evaluate(() => {
          const canvas = document.querySelector('.sculpture').getBoundingClientRect();
          const drift = document.querySelector('#drift').getBoundingClientRect();
          return Math.max(
            Math.abs(canvas.left),
            Math.abs(canvas.top),
            Math.abs(canvas.right - innerWidth),
            Math.abs(canvas.bottom - innerHeight),
            Math.abs(drift.top),
          );
        }),
      )
      .toBeLessThan(4);
    await expect(drift).toHaveCSS('opacity', '1');
    await expect(page.locator('.index [aria-current]')).toHaveText('Drift');
  }
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('footer a')).toBeInViewport({ ratio: 1 });
  for (const height of [938, 666]) {
    await page.setViewportSize({ width: 390, height });
    await expect
      .poll(() =>
        page
          .locator('footer')
          .evaluate((el) => Math.abs(el.getBoundingClientRect().bottom - innerHeight)),
      )
      .toBeLessThan(2);
  }
  await expect(audio).toHaveJSProperty('paused', true);
  expect(await audio.evaluate((el) => el.currentTime)).toBeCloseTo(65, 1);
});

test('the listening label is independent of the scene and the ending restarts the single', async ({
  page,
}) => {
  await page.goto('/');
  await page.locator('[data-mute]').click();
  await page.locator('.transport').click();
  await page.locator('.transport').click();
  await seekTo(page, 94);
  await page.locator('[data-explore]').click();
  await expect
    .poll(() => page.locator('#pulse').evaluate((el) => Math.abs(el.getBoundingClientRect().top)))
    .toBeLessThan(1);
  await expect(page.locator('.act[aria-label="Pulse"]')).toHaveCSS('opacity', '1');
  await expect(page.locator('.index [aria-current]')).toHaveText('Pulse');
  await expect(page.locator('.dock [data-movement]')).toHaveText('Reprise');
  await expect(page.locator('.dock [data-time]')).toHaveText('1:34');
  await expect(page.locator('.dock [data-state]')).toHaveText('Paused');
  await page.locator('[data-cue="17"]').click();
  await expect(page.locator('.dock [data-movement]')).toHaveText('Pulse');
  await expect(page.locator('.dock [data-state]')).toHaveText('Playing');
  await page.locator('.mast nav [href="#credits"]').click();
  await expect(page.locator('#credits h2')).toBeInViewport({ ratio: 1 });
  const restart = page.getByRole('button', { name: 'Forma Play from start' });
  await restart.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('audio')).toHaveJSProperty('paused', false);
  await expect(page.locator('audio')).toHaveJSProperty('muted', true);
  await expect.poll(() => page.locator('audio').evaluate((a) => a.currentTime)).toBeLessThan(6);
});

test('the liner stays clear of the record throughout the landing and on reversal', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveClass(/immersive/);
  for (const [width, height] of [
    [1251, 848],
    [900, 900],
    [1366, 640],
    [390, 666],
  ]) {
    await page.setViewportSize({ width, height });
    const collisions = await page.evaluate(async () => {
      await document.fonts.ready;
      const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
      const box = document.querySelector('.below');
      const liner = document.querySelector('.liner');
      const vinyl = document.querySelector('.vinyl');
      const overlap = [];
      for (const at of [85, 88, 89, 90, 91, 92, 93, 95, 98, 100, 94, 91, 89]) {
        scrollTo({ top: Math.round((box.offsetTop * at) / 100), behavior: 'instant' });
        await frame();
        await frame();
        const text = liner.getBoundingClientRect();
        const cover = vinyl.getBoundingClientRect();
        const transform = new DOMMatrixReadOnly(getComputedStyle(vinyl).transform);
        const radius = (vinyl.offsetWidth * Math.hypot(transform.a, transform.b)) / 2;
        const x = cover.left + cover.width / 2;
        const y = cover.top + cover.height / 2;
        if (
          Number(getComputedStyle(liner).opacity) > 0 &&
          text.left < x + radius &&
          text.top < y + radius
        )
          overlap.push(at);
      }
      return overlap;
    });
    expect(collisions, 'record overlaps text at width ' + width).toEqual([]);
  }
});

test('small touch screens retain the release links, the current cue and the full footer', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('/');
  const mast = page.locator('.mast nav');
  await expect(mast.locator('a[href="#about"]')).toBeInViewport({ ratio: 1 });
  await page.locator('[data-mute]').click();
  await page.locator('[data-explore]').click();
  await expect
    .poll(() => page.locator('#pulse').evaluate((el) => Math.abs(el.getBoundingClientRect().top)))
    .toBeLessThan(1);
  await expect(page.locator('.act[aria-label="Pulse"]')).toHaveCSS('opacity', '1');
  await page.locator('[data-cue="17"]').click();
  await expect(page.locator('.dock')).toBeVisible();
  const sizes = await page.locator('.index a, .dock :is(button, a)').evaluateAll((elements) =>
    elements.map((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return { x, y, width, height };
    }),
  );
  for (const { x, width, height } of sizes) {
    expect(width).toBeGreaterThanOrEqual(44);
    expect(height).toBeGreaterThanOrEqual(44);
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x + width).toBeLessThanOrEqual(320);
  }
  expect(sizes[2].x + sizes[2].width).toBeLessThan(sizes[3].x);
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('footer a')).toBeInViewport({ ratio: 1 });
  const bottom = await page.locator('footer a').evaluate((el) => el.getBoundingClientRect().bottom);
  const top = await page.locator('.dock').evaluate((el) => el.getBoundingClientRect().top);
  expect(bottom).toBeLessThan(top);
});

test('a movement link still reaches a playable print in reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 666 });
  await page.goto('/#drift');
  await expect(page.locator('.act[aria-label="Drift"]')).toBeInViewport({ ratio: 0.95 });
  await expect(page.locator('audio')).toHaveJSProperty('paused', true);
});

test('changing motion preference in place keeps the same cue and playhead', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 666 });
  await page.goto('/#drift');
  const scene = page.locator('.act[aria-label="Drift"]');
  await expect(scene).toHaveCSS('opacity', '1');
  await seekTo(page, 57);
  const time = () => page.locator('audio').evaluate((el) => el.currentTime);
  await expect.poll(time).toBeCloseTo(57, 1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).not.toHaveClass(/immersive/);
  await expect(scene).toBeInViewport({ ratio: 0.95 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.locator('html')).toHaveClass(/immersive/);
  await expect(page.locator('.index [aria-current]')).toHaveText('Drift');
  await expect(scene).toHaveCSS('opacity', '1');
  await expect(page.locator('audio')).toHaveJSProperty('paused', true);
  expect(await time()).toBeCloseTo(57, 1);
});

test('a failed movement load retries from its own cue', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/forma.mp3', (route) => route.abort());
  await page.goto('/');
  const cue = page.locator('[data-cue="52"]');
  await cue.click();
  await expect(cue).toHaveAccessibleName('Retry Drift');
  await page.unroute('**/forma.mp3');
  await cue.click();
  await expect(cue).toHaveAccessibleName('Pause Drift');
  await expect.poll(() => page.locator('audio').evaluate((a) => a.currentTime)).toBeGreaterThan(52);
});

test('the compact player never covers replay when the closing print enters', async ({ page }) => {
  await page.setViewportSize({ width: 1251, height: 848 });
  await page.goto('/');
  await seekTo(page, 94);
  await page.locator('.mast nav [href="#credits"]').click();
  const restart = page.locator('[data-restart]');
  await expect(restart).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.dock')).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const { right } = document.querySelector('.dock').getBoundingClientRect();
        const { left } = document.querySelector('[data-restart]').getBoundingClientRect();
        return left - right;
      }),
    )
    .toBeGreaterThan(12);
  await page.setViewportSize({ width: 844, height: 390 });
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(restart).toBeInViewport({ ratio: 1 });
  await expect(page.locator('footer a')).toBeInViewport({ ratio: 1 });
});
