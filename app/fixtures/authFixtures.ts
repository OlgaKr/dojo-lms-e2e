import { test as base } from './combinedFixtures';
import { AuthResponse, User } from '@api/types/user.types';
import { expect, request } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { UserFactory } from '@factories/UserFactory';
import { users } from '@data/users';
import { CourseTestData } from '@data/CourseTestData';
import { CourseController } from '@api/controllers/CourseController';
import { AuthController } from '@api/controllers/AuthController';

type AuthFixtures = {
  authenticatedStudent: User;
  authenticatedAdmin: User;
  authenticatedApiAdmin: User;
  courseTestData: CourseTestData;
  studentCourseController: CourseController;
  useAdminSession: boolean;
};

type WorkerAuthFixtures = {
  adminSession: {
    user: User;
    storageState: Awaited<ReturnType<APIRequestContext['storageState']>>;
  };
};

export const test = base.extend<AuthFixtures, WorkerAuthFixtures>({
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

  authenticatedApiAdmin: async ({ adminSession, useAdminSession }, use) => {
    expect(useAdminSession).toBe(true);

    await use(adminSession.user);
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

  studentCourseController: async ({ baseURL }, use) => {
    if (!baseURL) {
      throw new Error('baseURL is not configured');
    }

    const studentApiContext = await request.newContext({
      baseURL,
      extraHTTPHeaders: {
        Origin: new URL(baseURL).origin,
      },
      failOnStatusCode: false,
    });

    try {
      const auth = new AuthController(studentApiContext);

      const response = await auth.signUp(UserFactory.create());

      expect(response.status()).toBe(201);

      const { user }: AuthResponse = await response.json();
      expect(user.role).toBe('STUDENT');

      await use(new CourseController(studentApiContext));
    } finally {
      await studentApiContext.dispose();
    }
  },

  adminSession: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use, workerInfo) => {
      const baseURL = workerInfo.project.use.baseURL;

      if (!baseURL) {
        throw new Error('baseURL is not configured');
      }

      const adminContext = await request.newContext({
        baseURL,
        extraHTTPHeaders: {
          Origin: new URL(baseURL).origin,
        },
        failOnStatusCode: false,
      });

      try {
        const auth = new AuthController(adminContext);
        const response = await auth.signIn(users.admin);

        expect(response.status()).toBe(200);

        const { user }: AuthResponse = await response.json();
        expect(user.role).toBe('ADMIN');

        const storageState = await adminContext.storageState();

        await use({ user, storageState });
      } finally {
        await adminContext.dispose();
      }
    },
    { scope: 'worker' },
  ],

  useAdminSession: [false, { option: true }],

  apiContext: async ({ baseURL, useAdminSession, adminSession }, use) => {
    if (!baseURL) {
      throw new Error('baseURL is not configured');
    }

    const apiContext = await request.newContext({
      baseURL,
      extraHTTPHeaders: {
        Origin: new URL(baseURL).origin,
      },
      failOnStatusCode: false,
      storageState: useAdminSession ? adminSession.storageState : undefined,
    });

    try {
      await use(apiContext);
    } finally {
      await apiContext.dispose();
    }
  },
});

export { expect } from '@playwright/test';
