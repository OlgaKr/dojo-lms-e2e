import { test, expect } from '@fixtures/uiFixtures';
import { UserFactory } from '../../app/factories/UserFactory';
import type { AuthResponse } from '@api/types/user.types';

test.describe('User registration', () => {
  test('AT-01: Registration succeeds with valid data', async ({
    signUpPage,
    dashboardPageExpect,
    network,
    cookiesExpect,
  }) => {
    const user = UserFactory.create();

    await test.step('Open registration page', async () => {
      await signUpPage.open();
    });

    await test.step('Register user and verify API response', async () => {
      await signUpPage.fillRegistrationForm(user);

      const [response] = await Promise.all([
        network.waitForResponse('/api/auth/sign-up', 'POST'),
        signUpPage.submitRegistrationForm(),
      ]);

      expect(response.status()).toBe(201);
      expect(response.request().postDataJSON()).toEqual(user);

      const body: AuthResponse = await response.json();

      expect(body).toStrictEqual({
        user: {
          id: expect.any(String),
          name: user.name,
          email: user.email,
          role: 'STUDENT',
        },
      });

      expect(body.user.id).toBeTruthy();
    });

    await test.step('Verify successful registration', async () => {
      await dashboardPageExpect.expectDashboardDisplayed(user.name);
      await cookiesExpect.expectSessionCookie();
    });
  });
});
