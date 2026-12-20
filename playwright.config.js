// @ts-check
import { defineConfig, devices } from '@playwright/test';

// Raabta end-to-end tests. Runs against the LOCAL server + local MySQL only
// (tests/global-setup.js refuses any non-local DB). Read-only: tests open
// pages and check them, they never save records.
//   npm run test:e2e              all browsers + phones
//   npx playwright test --project=mobile-chrome
const PORT = process.env.PORT || 3001;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  // list in the terminal; html report saved but not auto-opened (it blocks the terminal)
  reporter: [['list'], ['html', { open: 'never' }]],
  globalSetup: './tests/global-setup.js',
  use: {
    baseURL,
    storageState: 'playwright/.auth/admin.json',   // logged in as the e2e admin (made by global-setup)
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    // Phones: the app has its own phone layout below 768px (bottom nav, cards)
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
    { name: 'mobile-safari', use: { ...devices['iPhone 13'] } },
  ],

  // Reuses an already-running local server, otherwise starts one
  webServer: {
    command: 'node server.js',
    url: baseURL,
    env: { PORT: String(PORT) },
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
