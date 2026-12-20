import { expect } from '@playwright/test';

// Collects uncaught JS errors and failed (5xx) API calls while a test runs
export function trackErrors(page) {
  const seen = { js: [], api: [] };
  page.on('pageerror', e => seen.js.push(e.message));
  page.on('response', r => { if (r.url().includes('/api/') && r.status() >= 500) seen.api.push(r.status() + ' ' + new URL(r.url()).pathname); });
  return seen;
}

// Opens /app/<slug> and waits for the app to finish booting.
// The festival greeting pops up a moment after load in every fresh browser and
// covers the screen, so by default the app is told no festival is running
// (festival.spec.js tests the real greeting).
export async function openApp(page, slug = '', { festival = false } = {}) {
  if (!festival) await page.route('**/api/festivals/current', r => r.fulfill({ json: { festival: null } }));
  await page.goto('/app' + (slug ? '/' + slug : ''));
  await page.waitForFunction(() => window._currentPage && document.querySelector('.page.active'));
  return page.evaluate(() => window._currentPage);
}

// Waits (max 10s) for the page's "Loading…" placeholders to go away
export async function settle(page, pageId) {
  await page.waitForFunction(id => !/Loading/.test(document.getElementById('page-' + id).innerText), pageId, { timeout: 10_000 })
    .catch(() => {});   // some pages keep a Loading hint when a feature is off locally; checks below still run
}

export function isPhone(page) {
  return page.viewportSize().width <= 768;
}

export async function expectNoSidewaysOverflow(locator) {
  const extra = await locator.evaluate(el => el.scrollWidth - el.clientWidth);
  expect(extra, 'content is wider than the screen').toBeLessThanOrEqual(1);
}
