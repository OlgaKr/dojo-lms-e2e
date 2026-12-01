import { test, expect } from '@fixtures/uiFixtures';
import { UserFactory } from '../../app/factories/UserFactory';
import { AuthResponse } from '../../app/api/types/user.types';

test.describe('User registration', () => {
  test('AT-01: Registration succeeds with valid data', async ({
    signUpPage,
    dashboardPageExpect,
    network,
    cookies,
  }) => {
    const user = UserFactory.create();

    await test.step('Open registration page', async () => {
      await signUpPage.open();
    });

    const response = await test.step('Register a new user', async () => {
      await signUpPage.fillRegistrationForm(user);

      const [response] = await Promise.all([
        network.waitForResponse('/api/auth/sign-up', 'POST'),
        signUpPage.submitRegistrationForm(),
      ]);

      return response;
    });

    await test.step('Verify registration response status', async () => {
      expect(response.status()).toBe(201);
    });

    await test.step('Verify registration request body', async () => {
      const requestBody = response.request().postDataJSON();

      expect(requestBody).toEqual(user);
    });

    await test.step('Verify registration response body', async () => {
      const responseBody: AuthResponse = await response.json();

      expect(responseBody).toStrictEqual({
        user: {
          id: expect.stringMatching(
            /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/,
          ),
          name: user.name,
          email: user.email,
          role: 'STUDENT',
        },
      });
    });

    await test.step('Verify successful registration', async () => {
      await dashboardPageExpect.expectUrl();
      await dashboardPageExpect.expectHeading();
      await dashboardPageExpect.expectWelcomeMessage(user.name);
    });

    await test.step('Verify session cookie', async () => {
      const sessionCookie = await cookies.getByName('dojo_session');

      expect(sessionCookie).toBeDefined();
      expect(sessionCookie).toMatchObject({
        name: 'dojo_session',
        value: expect.stringMatching(/^[a-f0-9]{64}$/),
        httpOnly: true,
        sameSite: 'Lax',
        secure: false,
        path: '/',
      });
    });
  });
});
