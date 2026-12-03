import { test, expect } from '../../app/fixtures/apiFixtures';
import { UserFactory } from '../../app/factories/UserFactory';
import type {
  UserLoginData,
  UserRegistrationData,
} from '@api/types/user.types';

const testCases = [
  {
    name: 'invalid password',
    getCredentials: (user: UserRegistrationData): UserLoginData => ({
      email: user.email,
      password: '12345678',
    }),
  },
  {
    name: 'non-existent email',
    getCredentials: (user: UserRegistrationData): UserLoginData => ({
      email: UserFactory.create().email,
      password: user.password,
    }),
  },
];

test.describe('User authentication API', () => {
  for (const testCase of testCases) {
    test(`AT-04: Login fails with ${testCase.name}`, async ({
      authController,
    }) => {
      const user = UserFactory.create();

      await test.step('Register a new user via API', async () => {
        const response = await authController.signUp(user);
        expect(response.status()).toBe(201);
      });

      await test.step(`Attempt authentication with ${testCase.name}`, async () => {
        const invalidCredentials = testCase.getCredentials(user);

        const response = await authController.signIn(invalidCredentials);

        expect(response.status()).toBe(401);
        expect(await response.json()).toEqual({
          error: 'Неправильний email або пароль',
        });
      });
    });
  }
});
