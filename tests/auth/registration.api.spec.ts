import { test, expect } from '@fixtures/dataFixtures';
import { UserFactory } from '@factories/UserFactory';
import * as data from '@data/authTestData';

test.describe('User registration API', () => {
  for (const testCase of data.registrationTestCases) {
    test(`AT-02: Registration fails with an existing email (${testCase.name})`, async ({
      authController,
      userTestData,
    }) => {
      const user = UserFactory.create();

      await test.step('Register a new user', async () => {
        await userTestData.createUser(authController, user);
      });

      await test.step('Verify duplicate registration fails', async () => {
        const duplicateUser = {
          ...UserFactory.create(),
          email: testCase.transformEmail(user.email),
        };

        const response = await authController.signUp(duplicateUser);

        await userTestData.trackCreatedUser(response, duplicateUser.email);

        expect(response.status()).toBe(409);
        expect(await response.json()).toEqual({
          error: 'Цей email уже зареєстровано',
        });
      });
    });
  }

  for (const testCase of data.invalidRegistrationTestCases) {
    test(`AT-01-N: Registration fails with ${testCase.name}`, async ({
      authController,
      userTestData,
    }) => {
      const user = {
        ...UserFactory.create(),
        ...testCase.credentials,
      };

      await test.step('Register with invalid data and verify rejection', async () => {
        const response = await authController.signUp(user);

        await userTestData.trackCreatedUser(response, user.email);

        expect(response.status()).toBe(400);
        expect(await response.json()).toEqual({
          error: testCase.expectedError,
        });
      });
    });
  }
});
