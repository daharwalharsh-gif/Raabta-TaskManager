// @ts-check
// Every page an admin can open: it loads, shows the right title, throws no
// JS errors, and nothing spills past the right edge (on phones that makes the
// whole page slide sideways). Read-only.
import { test, expect } from '@playwright/test';
import { trackErrors, openApp, settle, expectNoSidewaysOverflow } from './helpers.js';

// [url slug, #page-<id>, topbar title] -- from ROUTES / pageTitles in public/app.html
const PAGES = [
  ['dashboard', 'dashboard', 'Dashboard'],
  ['tasks', 'alltasks', 'All Tasks'],
  ['approvals', 'approvals', 'Approvals'],
  ['users', 'users', 'Users'],
  ['mis', 'mis', 'MIS Report'],
  ['records', 'records', 'Employee Records'],
  ['fms-admin', 'fms', 'FMS Admin'],
  ['fms-tasks', 'fms-tasks', 'FMS Tasks'],
  ['fms-tracking', 'fms-tracking', 'FMS Tracking'],
  ['leave', 'leave', 'Leave'],
  ['festivals', 'festivals', 'Festival Themes'],
  ['pc', 'crm', 'PC'],
  ['hr-reporting', 'hrreport', 'HR Reporting'],
  ['maintenance', 'maintenance', 'Maintenance'],
  ['gold', 'gold', 'Gold System'],
  ['casting', 'casting', 'Casting / Stone Entry'],
  ['profile', 'profile', 'Profile'],
];

for (const [slug, id, title] of PAGES) {
  test(`${title} page`, async ({ page }, info) => {
    const errors = trackErrors(page);
    const current = await openApp(page, slug);
    test.skip(current !== id, `${title} is not open to this admin here (access.config.js)`);

    await expect(page.locator('#page-' + id)).toHaveClass(/active/);
    await expect(page.locator('#topbarTitle')).toHaveText(title);
    await settle(page, id);
    await expectNoSidewaysOverflow(page.locator('#page-' + id));
    expect(errors.js, 'uncaught JS errors').toEqual([]);
    // 5xx from a feature that is off locally (e.g. Google Sheets FMS) is noted, not failed
    if (errors.api.length) info.annotations.push({ type: 'api 5xx', description: errors.api.join(', ') });
  });
}
