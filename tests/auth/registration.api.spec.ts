import { test, expect } from '../../app/fixtures/apiFixtures';
import { UserFactory } from '../../app/factories/UserFactory';

const testCases = [
  {
    name: 'exact email match',
    transformEmail: (email: string) => email,
  },
  {
    name: 'uppercase email',
    transformEmail: (email: string) => email.toUpperCase(),
  },
];

test.describe('User registration API', () => {
  for (const testCase of testCases) {
    test(`AT-02: Registration fails with an existing email (${testCase.name})`, async ({
      authController,
    }) => {
      const user = UserFactory.create();

      await test.step('Register a new user via API', async () => {
        const response = await authController.signUp(user);

        expect(response.status()).toBe(201);
      });

      await test.step('Attempt registration with an existing email', async () => {
        const duplicateUser = {
          ...UserFactory.create(),
          email: testCase.transformEmail(user.email),
        };

        const response = await authController.signUp(duplicateUser);

        expect(response.status()).toBe(409);
        expect(await response.json()).toEqual({
          error: 'Цей email уже зареєстровано',
        });
      });
    });
  }
});
