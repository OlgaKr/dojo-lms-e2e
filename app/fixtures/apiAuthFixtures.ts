import { test as base } from './apiFixtures';
import { expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { AuthResponse, User } from '@api/types/user.types';
import { AuthController } from '@api/controllers/AuthController';
import { CourseController } from '@api/controllers/CourseController';
import { ChapterController } from '@api/controllers/ChapterController';
import { UserFactory } from '@factories/UserFactory';
import { users } from '@data/users';
import { createApiContext } from '@helpers/createApiContext';

type ApiAuthFixtures = {
  adminApiContext: APIRequestContext;
  studentApiContext: APIRequestContext;
  authenticatedApiAdmin: User;
  authenticatedApiStudent: User;
  adminCourseController: CourseController;
  adminChapterController: ChapterController;
  studentCourseController: CourseController;
};

type WorkerAuthFixtures = {
  adminSession: {
    user: User;
    storageState: Awaited<ReturnType<APIRequestContext['storageState']>>;
  };
};

export const test = base.extend<ApiAuthFixtures, WorkerAuthFixtures>({
  adminSession: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use, workerInfo) => {
      const baseURL = workerInfo.project.use.baseURL;
      const adminContext = await createApiContext(baseURL);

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

  adminApiContext: async ({ baseURL, adminSession }, use) => {
    const adminApiContext = await createApiContext(
      baseURL,
      adminSession.storageState,
    );

    try {
      await use(adminApiContext);
    } finally {
      await adminApiContext.dispose();
    }
  },

  authenticatedApiAdmin: async ({ adminSession }, use) => {
    await use(adminSession.user);
  },

  studentApiContext: async ({ baseURL }, use) => {
    const studentApiContext = await createApiContext(baseURL);

    try {
      await use(studentApiContext);
    } finally {
      await studentApiContext.dispose();
    }
  },

  authenticatedApiStudent: async ({ studentApiContext }, use) => {
    const auth = new AuthController(studentApiContext);
    const response = await auth.signUp(UserFactory.create());

    expect(response.status()).toBe(201);

    const { user }: AuthResponse = await response.json();
    expect(user.role).toBe('STUDENT');

    await use(user);
  },

  adminCourseController: async ({ adminApiContext }, use) => {
    await use(new CourseController(adminApiContext));
  },

  adminChapterController: async ({ adminApiContext }, use) => {
    await use(new ChapterController(adminApiContext));
  },

  studentCourseController: async (
    { studentApiContext, authenticatedApiStudent: _authenticatedApiStudent },
    use,
  ) => {
    await use(new CourseController(studentApiContext));
  },
});

export { expect } from '@playwright/test';
