import { test, expect } from '@fixtures/combinedFixtures';
import { UserFactory } from '../../app/factories/UserFactory';

test.describe('User authentication', () => {
  test('AT-03: Login persists across reload', async ({
    authController,
    signInPage,
    dashboardPage,
    dashboardPageExpect,
    headerExpect,
    cookiesExpect,
  }) => {
    const user = UserFactory.create();

    await test.step('Prepare a new user via API', async () => {
      const response = await authController.signUp(user);
      expect(response.status()).toBe(201);

      await cookiesExpect.expectSessionCookieAbsent();
    });

    await test.step('Log in with valid credentials', async () => {
      await signInPage.open();
      await signInPage.login(user);
    });

    const token = await test.step('Verify successful login', async () => {
      await dashboardPageExpect.expectDashboardDisplayed(user.name);
      await headerExpect.expectLogoutButtonVisible();

      return await cookiesExpect.expectSessionCookie();
    });

    await test.step('Reload page and verify session persists', async () => {
      await dashboardPage.reload();

      await dashboardPageExpect.expectDashboardDisplayed(user.name);
      await headerExpect.expectLogoutButtonVisible();

      const tokenAfterReload = await cookiesExpect.expectSessionCookie();
      expect(tokenAfterReload).toBe(token);
    });
  });
});
