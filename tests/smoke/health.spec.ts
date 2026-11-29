import { test, expect } from '@playwright/test';

test.describe('Smoke', () => {
  test('Application is available', async ({ page }) => {
    await test.step('Open application', async () => {
      await page.goto('/courses');
    });

    await test.step('Verify application title', async () => {
      await expect(page).toHaveTitle(/Dojo LMS Lite/);
    });
  });
});
