// @ts-check
import { test, expect } from '@playwright/test';
import { E2E_EMAIL, E2E_PASSWORD } from './global-setup.js';

// These start logged out
test.use({ storageState: { cookies: [], origins: [] } });

test('logged-out visit to the app goes to the login page', async ({ page }) => {
  await page.goto('/app/dashboard');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('#loginForm')).toBeVisible();
});

test('wrong password shows an error and stays on login', async ({ page }) => {
  await page.goto('/');
  // a made-up email, so the failed try never counts toward a real account's lockout
  await page.fill('#email', 'nobody@e2e.local');
  await page.fill('#password', 'wrong-password');
  await page.click('#loginBtn');
  await expect(page.getByText('Invalid email or password')).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test('admin can log in and lands on the dashboard', async ({ page }) => {
  await page.goto('/');
  await page.fill('#email', E2E_EMAIL);
  await page.fill('#password', E2E_PASSWORD);
  await page.click('#loginBtn');
  await expect(page).toHaveURL(/\/app/);
  await expect(page.locator('#page-dashboard')).toHaveClass(/active/);
  await expect(page.locator('#topbarTitle')).toHaveText('Dashboard');
});
