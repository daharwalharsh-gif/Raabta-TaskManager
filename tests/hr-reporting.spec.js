// @ts-check
// HR Reporting (Employee Onboarding FMS): every tab renders, and on phones the
// employee list is cards that fit the screen. Read-only.
import { test, expect } from '@playwright/test';
import { trackErrors, openApp, isPhone, expectNoSidewaysOverflow } from './helpers.js';

test.beforeEach(async ({ page }) => {
  const current = await openApp(page, 'hr-reporting');
  test.skip(current !== 'hrreport', 'HR Reporting is not open to this admin here');
  await expect(page.locator('#obBody')).not.toHaveText(/Loading/);
});

for (const tab of ['Pipeline', 'My Steps', 'Tracking', 'Workflow']) {
  test(`${tab} tab renders`, async ({ page }) => {
    const errors = trackErrors(page);
    await page.locator('#obTabs .tab', { hasText: tab }).click();
    await expect(page.locator('#obTabs .tab.active')).toContainText(tab);
    await expect(page.locator('#obBody')).not.toContainText('Could not load');
    await expectNoSidewaysOverflow(page.locator('#page-hrreport'));
    expect(errors.js, 'uncaught JS errors').toEqual([]);
  });
}

test('employee list: cards on phone, table on desktop', async ({ page }) => {
  await page.locator('#obTabs .tab', { hasText: 'Pipeline' }).click();
  const rows = page.locator('#obAllRows tr.click');
  test.skip(await rows.count() === 0, 'no onboarding entries in the local DB yet');
  const head = page.locator('#obList .ob-list thead');
  if (!isPhone(page)) { await expect(head).toBeVisible(); return; }

  await expect(head).toBeHidden();
  const width = page.viewportSize().width;
  for (const row of await rows.all()) {
    const box = await row.boundingBox();
    expect(box && box.x + box.width, 'card fits the screen').toBeLessThanOrEqual(width);
    // Status / buttons used to sit off-screen to the right
    for (const cell of await row.locator('td[data-lbl="Status"]:not(:empty), .ob-rowacts:not(:empty)').all()) {
      const c = await cell.boundingBox();
      expect(c && c.x + c.width, 'status / action fits the screen').toBeLessThanOrEqual(width);
    }
  }
});

test('phone bottom bar has an HR button that opens HR Reporting', async ({ page }) => {
  test.skip(!isPhone(page), 'phone layout only');
  await page.locator('#mob-dashboard').click();
  await expect(page.locator('#page-dashboard')).toHaveClass(/active/);
  const hr = page.locator('#mob-hrreport');
  await hr.click();
  await expect(page.locator('#page-hrreport')).toHaveClass(/active/);
  await expect(hr).toHaveClass(/active/);
});

test('tracking keeps the employee name in view on phone', async ({ page }) => {
  test.skip(!isPhone(page), 'phone layout only');
  await page.locator('#obTabs .tab', { hasText: 'Tracking' }).click();
  const name = page.locator('.ob-track td.ob-tname').first();
  test.skip(await name.count() === 0, 'no onboarding entries in the local DB yet');
  expect(await name.evaluate(el => getComputedStyle(el).position)).toBe('sticky');
});
