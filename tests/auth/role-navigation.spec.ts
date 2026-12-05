import { test, expect } from '@fixtures/authFixtures';

test.describe('Role-based navigation', () => {
  test('AT-06: Guest navigation and admin access', async ({
    page,
    catalogPage,
    catalogPageExpect,
    headerExpect,
  }) => {
    await test.step('Open catalog page and verify it is accessible', async () => {
      await catalogPage.open();
      await catalogPageExpect.expectTitle();
      await catalogPageExpect.expectHeading();
    });

    await test.step('Verify guest header', async () => {
      await headerExpect.expectGuestHeader();
    });

    await test.step('Open admin page directly and verify redirect to sign-in', async () => {
      await page.goto('/admin');
      await expect(page).toHaveURL(/\/sign-in$/);
    });
  });

  test('AT-06: Student navigation and admin access', async ({
    authenticatedStudent,
    page,
    catalogPage,
    catalogPageExpect,
    headerExpect,
  }) => {
    await test.step('Open catalog page and verify it is accessible', async () => {
      await catalogPage.open();
      await catalogPageExpect.expectTitle();
      await catalogPageExpect.expectHeading();
    });

    await test.step('Verify student header', async () => {
      await headerExpect.expectStudentHeader(authenticatedStudent.name);
    });

    await test.step('Open admin page directly and verify redirect to dashboard', async () => {
      await page.goto('/admin');
      await expect(page).toHaveURL(/\/dashboard$/);
    });
  });

  test('AT-06: Admin navigation and admin access', async ({
    authenticatedAdmin,
    page,
    catalogPage,
    catalogPageExpect,
    headerExpect,
  }) => {
    await test.step('Open catalog page and verify it is accessible', async () => {
      await catalogPage.open();
      await catalogPageExpect.expectTitle();
      await catalogPageExpect.expectHeading();
    });

    await test.step('Verify admin header', async () => {
      await headerExpect.expectAdminHeader(authenticatedAdmin.name);
    });

    await test.step('Open admin page directly and verify redirect to admin courses', async () => {
      await page.goto('/admin');
      await expect(page).toHaveURL(/\/admin\/courses$/);
    });
  });
});
