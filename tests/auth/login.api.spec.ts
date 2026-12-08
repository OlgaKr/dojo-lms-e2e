import { test, expect } from '@fixtures/dataFixtures';
import { UserFactory } from '@factories/UserFactory';
import * as data from '@data/authTestData';

test.describe('User authentication API', () => {
  for (const testCase of data.loginTestCases) {
    test(`AT-04: Login fails with ${testCase.name}`, async ({
      authController,
      userTestData,
    }) => {
      const user = UserFactory.create();

      await test.step('Register a new user', async () => {
        await userTestData.createUser(authController, user);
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
