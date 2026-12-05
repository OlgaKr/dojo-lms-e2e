import { test as base } from './combinedFixtures';
import { AuthResponse, User } from '@api/types/user.types';
import { expect } from '@playwright/test';
import { UserFactory } from '../factories/UserFactory';
import { users } from '../data/users';

type AuthFixtures = {
  authenticatedStudent: User;
  authenticatedAdmin: User;
};

export const test = base.extend<AuthFixtures>({
  authenticatedStudent: async (
    { authController, apiContext, context },
    use,
  ) => {
    const registrationData = UserFactory.create();
    const registrationResponse = await authController.signUp(registrationData);
    expect(registrationResponse.status()).toBe(201);

    const { user }: AuthResponse = await registrationResponse.json();
    expect(user.role).toBe('STUDENT');

    const state = await apiContext.storageState();
    await context.setStorageState(state);

    await use(user);
  },

  authenticatedAdmin: async ({ authController, apiContext, context }, use) => {
    const admin = users.admin;
    const loginResponse = await authController.signIn(admin);
    expect(loginResponse.status()).toBe(200);

    const { user }: AuthResponse = await loginResponse.json();
    expect(user.role).toBe('ADMIN');

    const state = await apiContext.storageState();
    await context.setStorageState(state);

    await use(user);
  },
});

export { expect } from '@playwright/test';
