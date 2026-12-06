import { test, expect } from '@fixtures/apiFixtures';
import { UserFactory } from '../../app/factories/UserFactory';
import * as data from '@data/authTestData';

test.describe('User authentication API', () => {
  for (const testCase of data.loginTestCases) {
    test(`AT-04: Login fails with ${testCase.name}`, async ({
      authController,
    }) => {
      const user = UserFactory.create();

      await test.step('Register a new user', async () => {
        const response = await authController.signUp(user);
        expect(response.status()).toBe(201);
      });

      await test.step('Verify authentication fails', async () => {
        const credentials = {
          email: user.email,
          password: user.password,
          ...testCase.credentials,
        };

        const response = await authController.signIn(credentials);

        expect(response.status()).toBe(401);
        expect(await response.json()).toEqual({
          error: 'Неправильний email або пароль',
        });
      });
    });
  }
});
