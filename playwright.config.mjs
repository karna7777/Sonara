import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4339';

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.mjs',
  use: {baseURL},
  workers: 1,
  timeout: 60_000,
  webServer: {
    command: 'npm run preview -- --port 4339 --host 127.0.0.1 --ignore-lock',
    url: baseURL,
  },
  projects: [
    {name: 'chromium', use: {browserName: 'chromium', viewport: {width: 1440, height: 900}}},
    {name: 'webkit-phone', use: {browserName: 'webkit', viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true}},
  ],
});
