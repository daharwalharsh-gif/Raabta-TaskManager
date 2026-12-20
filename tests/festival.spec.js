// @ts-check
// The real festival greeting (only when a festival is running in the local DB)
import { test, expect } from '@playwright/test';
import { openApp } from './helpers.js';

test('festival greeting shows once and closes with the X', async ({ page }) => {
  const current = page.waitForResponse('**/api/festivals/current');
  await openApp(page, 'dashboard', { festival: true });
  const { festival } = await (await current).json();
  test.skip(!festival, 'no festival running right now');

  const pop = page.locator('#ftPop');
  await expect(pop).toBeVisible();
  await pop.locator('.ft-x').click();
  await expect(pop).toHaveCount(0);
  await expect(page.locator('body')).toHaveClass(/ft-run/);   // decorations start after closing

  // Seen = not shown again after a reload (decorations come back instead)
  const again = page.waitForResponse('**/api/festivals/current');
  await page.reload();
  await again;
  await expect(page.locator('body')).toHaveClass(/ft-run/);
  await expect(page.locator('#ftPop')).toHaveCount(0);
});
