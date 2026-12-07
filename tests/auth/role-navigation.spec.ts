import { test } from '@fixtures/uiAuthFixtures';

test.describe('Role-based navigation', () => {
  test('AT-06.1: Guest navigation and admin access', async ({
    catalogPage,
    catalogPageExpect,
    headerExpect,
    adminPage,
    signInPageExpect,
  }) => {
    await test.step('Verify public catalog is accessible', async () => {
      await catalogPage.open();
      await catalogPageExpect.expectTitle();
      await catalogPageExpect.expectHeading();
      await headerExpect.expectGuestHeader();
    });

    await test.step('Verify guest cannot access admin page', async () => {
      await adminPage.open();
      await signInPageExpect.expectUrl();
    });
  });

  test('AT-06.2: Student navigation and admin access', async ({
    authenticatedStudent,
    catalogPage,
    catalogPageExpect,
    headerExpect,
    adminPage,
    dashboardPageExpect,
  }) => {
    await test.step('Verify student navigation', async () => {
      await catalogPage.open();
      await catalogPageExpect.expectTitle();
      await catalogPageExpect.expectHeading();
      await headerExpect.expectStudentHeader(authenticatedStudent.name);
    });

    await test.step('Verify student cannot access admin page', async () => {
      await adminPage.open();
      await dashboardPageExpect.expectUrl();
    });
  });

  test.describe('Admin access', () => {
    test('AT-06.3: Admin navigation and admin access', async ({
      authenticatedAdmin,
      catalogPage,
      catalogPageExpect,
      headerExpect,
      adminPage,
      adminPageExpect,
    }) => {
      await test.step('Verify admin navigation', async () => {
        await catalogPage.open();
        await catalogPageExpect.expectTitle();
        await catalogPageExpect.expectHeading();
        await headerExpect.expectAdminHeader(authenticatedAdmin.name);
      });

      await test.step('Verify admin can access admin page', async () => {
        await adminPage.open();
        await adminPageExpect.expectCoursesUrl();
      });
    });
  });
});
