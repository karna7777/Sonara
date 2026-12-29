import { expect, test } from '@playwright/test';

test('cover and deep links are silent and fit the viewport', async ({page}) => {
  const media = [];
  page.on('request', request => {
    if (/\.(mp4|m4a)$/.test(request.url())) media.push(request.url());
  });
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText('Sonara');
  await expect(page.locator('.arrival [data-watch]')).toBeInViewport();
  await expect(page.locator('.sound')).toBeInViewport();
  await expect(page.locator('video')).toHaveJSProperty('paused', true);
  expect(media).toEqual([]);
  await page.getByRole('link', {name: 'The film'}).click();
  await expect(page.locator('#story h2')).toBeInViewport();
  await page.getByRole('link', {name: 'Credits'}).click();
  await expect(page.locator('#credit-title')).toBeInViewport();
  await page.goto('/#trailer');
  await expect(page.locator('video')).toBeInViewport();
  await expect(page.locator('video')).toHaveJSProperty('paused', true);
  for (const [width, height] of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1366,768]]) {
    await page.setViewportSize({width,height});
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test('scroll reaches contact and reverses to the empty print', async ({page}) => {
  await page.goto('/');
  await page.locator('.explore').click();
  await expect(page.locator('.transmission')).toHaveCSS('opacity', '1');
  const scrub = position => page.evaluate(pos => {
    const length = document.querySelector('.sequence').clientHeight - document.querySelector('.stage').clientHeight;
    scrollTo(0, length * pos / 3);
  }, position);
  await scrub(2.95);
  await expect(page.locator('#seconds')).toHaveText('09');
  await expect(page.locator('.contact img')).toBeVisible();
  await scrub(2);
  await expect(page.locator('#seconds')).toHaveText('00');
  await expect(page.locator('.contact img')).toBeHidden();
  await expect(page.locator('.memory img')).toBeVisible();
});

test('sound, trailer, captions, transport, fullscreen and replay', async ({page, browserName}) => {
  await page.goto('/');
  const video = page.locator('video');
  const audio = page.locator('audio');
  await page.locator('.sound').click();
  await expect(audio).toHaveJSProperty('paused', false);
  await page.locator('.arrival [data-watch]').click();
  await expect(audio).toHaveJSProperty('paused', true);
  await expect(video).toBeInViewport();
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeGreaterThan(0);
  await page.locator('[data-toggle]').click();
  await expect(video).toHaveJSProperty('paused', true);
  await page.locator('[data-cc]').click();
  await expect.poll(() => video.evaluate(el => el.textTracks[0].cues?.length)).toBe(6);
  await page.locator('[data-mute]').click();
  await expect(video).toHaveJSProperty('muted', true);
  await page.locator('[data-mute]').click();
  await expect(video).toHaveJSProperty('muted', false);
  if (browserName === 'chromium') {
    await expect(page.locator('.gain')).toHaveValue('1');
    await page.locator('.gain').press('ArrowLeft');
    await expect(video).toHaveJSProperty('volume', .95);
    await page.locator('[data-expand]').click();
    await expect(page.locator('.player')).toHaveClass(/expanded/);
    await page.locator('[data-expand]').click();
    await expect(page.locator('.player')).not.toHaveClass(/expanded/);
  }
  await page.locator('.seek').press('End');
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeGreaterThan(26);
  await page.locator('.final [data-watch]').click();
  await expect(video).toHaveJSProperty('paused', false);
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeLessThan(10);
  await page.getByRole('link', {name:'Credits'}).click();
  await expect(video).toHaveJSProperty('paused', true);
});

test('reduced motion keeps the evidence and keyboard controls', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await expect(page.locator('.sequence')).not.toHaveClass(/directed/);
  await expect(page.locator('figcaption')).toHaveCount(2);
  await page.locator('.arrival [data-watch]').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('video')).toHaveJSProperty('paused',false);
  await page.keyboard.press('Space');
  await expect(page.locator('video')).toHaveJSProperty('paused',true);
});

test('native release page works without scripts', async ({browser, baseURL}) => {
  const page = await browser.newPage({javaScriptEnabled:false});
  await page.goto(baseURL);
  await page.locator('.arrival [data-watch]').click();
  await expect(page.locator('video[controls]')).toBeInViewport();
  await expect(page.locator('.contact figcaption')).toBeVisible();
  for (const link of await page.locator('[download]').all()) {
    const response = await page.request.get(new URL(await link.getAttribute('href'), baseURL).href);
    expect(response.ok()).toBeTruthy();
    expect((await response.body()).length).toBeGreaterThan(100000);
  }
  await page.close();
});

test('share fallback exposes a usable deep link and the poster downloads', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {value: undefined});
    Object.defineProperty(navigator, 'clipboard', {value: undefined});
  });
  await page.goto('/#final');
  await page.locator('[data-share]').click();
  await expect(page.getByRole('textbox', {name:'Copy trailer link'})).toHaveValue(new URL('#trailer', page.url()).href);
  const download = page.waitForEvent('download');
  await page.locator('.key-art').click();
  expect((await download).suggestedFilename()).toBe('sonara-poster.jpg');
});
