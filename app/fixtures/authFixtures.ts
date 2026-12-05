import { test as base } from './combinedFixtures';
import { AuthResponse, User } from '@api/types/user.types';
import { expect } from '@playwright/test';
import { UserFactory } from '../factories/UserFactory';
import { users } from '../data/users';
import { CourseTestData } from '../data/CourseTestData';

type AuthFixtures = {
  authenticatedStudent: User;
  authenticatedAdmin: User;
  authenticatedApiAdmin: User;
  courseTestData: CourseTestData;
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

  authenticatedApiAdmin: async ({ authController }, use) => {
    const admin = users.admin;
    const loginResponse = await authController.signIn(admin);

    expect(loginResponse.status()).toBe(200);

    const { user }: AuthResponse = await loginResponse.json();
    expect(user.role).toBe('ADMIN');

    await use(user);
  },

  authenticatedAdmin: async (
    { authenticatedApiAdmin, apiContext, context },
    use,
  ) => {
    const state = await apiContext.storageState();
    await context.setStorageState(state);

    await use(authenticatedApiAdmin);
  },

  courseTestData: async (
    {
      authenticatedApiAdmin: _authenticatedApiAdmin,
      courseController,
      chapterController,
    },
    use,
  ) => {
    const courseTestData = new CourseTestData(
      courseController,
      chapterController,
    );

    try {
      await use(courseTestData);
    } finally {
      await courseTestData.cleanup();
    }
  },
});

export { expect } from '@playwright/test';
