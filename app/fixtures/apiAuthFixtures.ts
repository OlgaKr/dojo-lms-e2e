import { test as base } from './apiFixtures';
import { expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import type { AuthResponse, User } from '@api/types/user.types';
import { AuthController } from '@api/controllers/AuthController';
import { CourseController } from '@api/controllers/CourseController';
import { ChapterController } from '@api/controllers/ChapterController';
import { UserController } from '@api/controllers/UserController';
import { users } from '@data/users';
import { createApiContext } from '@helpers/createApiContext';

type ApiAuthFixtures = {
  adminApiContext: APIRequestContext;
  studentApiContext: APIRequestContext;
  authenticatedApiAdmin: User;
  adminCourseController: CourseController;
  adminChapterController: ChapterController;
  adminUserController: UserController;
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

  adminCourseController: async ({ adminApiContext }, use) => {
    await use(new CourseController(adminApiContext));
  },

  adminChapterController: async ({ adminApiContext }, use) => {
    await use(new ChapterController(adminApiContext));
  },

  adminUserController: async ({ adminApiContext }, use) => {
    await use(new UserController(adminApiContext));
  },
});

export { expect } from '@playwright/test';
