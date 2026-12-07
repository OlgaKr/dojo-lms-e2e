import { test, expect } from '@fixtures/uiAuthFixtures';

test.use({ trace: 'off' });

test.describe('User logout', () => {
  test('AT-05: Logout invalidates server session', async ({
    authenticatedStudent,
    session,
    dashboardPage,
    dashboardPageExpect,
    headerExpect,
    network,
    signInPageExpect,
    cookiesExpect,
  }) => {
    await test.step('Verify authenticated state', async () => {
      await dashboardPage.open();
      await dashboardPageExpect.expectDashboardDisplayed(
        authenticatedStudent.name,
      );
      await headerExpect.expectStudentHeader(authenticatedStudent.name);
    });

    const storageState = await session.save();
    const originalToken = await cookiesExpect.expectSessionCookie();

    await test.step('Log out and verify API response', async () => {
      const [response] = await Promise.all([
        network.waitForResponse('/api/auth/sign-out', 'POST'),
        dashboardPage.header.logout(),
      ]);

      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({ ok: true });
    });

    await test.step('Verify logged-out state', async () => {
      await signInPageExpect.expectUrl();
      await headerExpect.expectGuestHeader();
      await cookiesExpect.expectSessionCookieAbsent();
    });

    await test.step('Verify dashboard is inaccessible after logout', async () => {
      await dashboardPage.open();
      await signInPageExpect.expectUrl();
    });

    await test.step('Verify old session is invalidated', async () => {
      await session.restore(storageState);

      const restoredToken = await cookiesExpect.expectSessionCookie();

      expect(
        restoredToken === originalToken,
        'Restored session token should match the original token',
      ).toBe(true);

      await dashboardPage.open();
      await signInPageExpect.expectUrl();
    });
  });
});
