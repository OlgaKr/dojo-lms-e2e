import { test, expect } from '@fixtures/authFixtures';

test.use({ trace: 'off' });

test.describe('User logout', () => {
  test('AT-05: Logout invalidates server session', async ({
    authenticatedStudent,
    context,
    dashboardPage,
    dashboardPageExpect,
    header,
    headerExpect,
    network,
    signInPageExpect,
    cookiesExpect,
  }) => {
    await test.step('Open dashboard and verify authenticated state', async () => {
      await dashboardPage.open();
      await dashboardPageExpect.expectDashboardDisplayed(
        authenticatedStudent.name,
      );
      await headerExpect.expectStudentHeader(authenticatedStudent.name);
    });

    const { storageState, originalToken } =
      await test.step('Save original session state', async () => {
        const storageState = await context.storageState();
        const originalToken = await cookiesExpect.expectSessionCookie();

        return { storageState, originalToken };
      });

    await test.step('Log out and verify API response', async () => {
      const [response] = await Promise.all([
        network.waitForResponse('/api/auth/sign-out', 'POST'),
        header.logout(),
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

    await test.step('Restore invalidated session cookie', async () => {
      await context.setStorageState(storageState);
      const restoredToken = await cookiesExpect.expectSessionCookie();
      const tokensMatch = restoredToken === originalToken;

      expect(tokensMatch).toBe(true);
    });

    await test.step('Verify invalidated session cannot access dashboard', async () => {
      await dashboardPage.open();
      await signInPageExpect.expectUrl();
    });
  });
});
