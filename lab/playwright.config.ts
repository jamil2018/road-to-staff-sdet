import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  // The lab server keeps one shared in-memory database, so tests must not overlap.
  // Exercise: what would you change in the app so this could be fully parallel?
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    // Uses the Edge that ships with Windows, so no browser download is needed.
    channel: 'msedge',
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'node server.mjs',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: !process.env.CI,
  },
});
