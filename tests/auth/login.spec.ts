import { test, expect } from '@fixtures/combinedFixtures';
import { UserFactory } from '../../app/factories/UserFactory';

test.describe('User authentication', () => {
  test('AT-03: Login persists across reload', async ({
    authController,
    signInPage,
    dashboardPage,
    dashboardPageExpect,
    headerExpect,
    cookies,
    cookiesExpect,
  }) => {
    const user = UserFactory.create();

    await test.step('Register a new user via API', async () => {
      const response = await authController.signUp(user);
      expect(response.status()).toBe(201);
    });

    await test.step('Verify browser has no session cookie', async () => {
      expect(await cookies.getByName('dojo_session')).toBeUndefined();
    });

    await test.step('Open login page', async () => {
      await signInPage.open();
    });

    await test.step('Log in with valid credentials', async () => {
      await signInPage.login(user);
    });

    await test.step('Verify successful login', async () => {
      await dashboardPageExpect.expectDashboardDisplayed(user.name);
      await headerExpect.expectLogoutButtonVisible();
    });

    const token = await test.step('Verify session cookie', async () => {
      return await cookiesExpect.expectSessionCookie();
    });

    await test.step('Reload dashboard page', async () => {
      await dashboardPage.reload();
    });

    await test.step('Verify session persists after reload', async () => {
      await dashboardPageExpect.expectDashboardDisplayed(user.name);
      await headerExpect.expectLogoutButtonVisible();

      const tokenAfterReload = await cookiesExpect.expectSessionCookie();
      expect(tokenAfterReload).toBe(token);
    });
  });
});
