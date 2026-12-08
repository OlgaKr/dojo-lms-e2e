import { test as base } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { AuthController } from '@api/controllers/AuthController';
import { CourseController } from '@api/controllers/CourseController';
import { ChapterController } from '@api/controllers/ChapterController';
import { UserController } from '@api/controllers/UserController';
import { createApiContext } from '@helpers/createApiContext';

type ApiFixtures = {
  apiContext: APIRequestContext;
  guestApiContext: APIRequestContext;
  authController: AuthController;
  courseController: CourseController;
  chapterController: ChapterController;
  guestCourseController: CourseController;
  guestUserController: UserController;
};

export const test = base.extend<ApiFixtures>({
  apiContext: async ({ baseURL }, use) => {
    const apiContext = await createApiContext(baseURL);

    try {
      await use(apiContext);
    } finally {
      await apiContext.dispose();
    }
  },

  guestApiContext: async ({ baseURL }, use) => {
    const guestApiContext = await createApiContext(baseURL);

    try {
      await use(guestApiContext);
    } finally {
      await guestApiContext.dispose();
    }
  },

  authController: async ({ apiContext }, use) => {
    await use(new AuthController(apiContext));
  },

  courseController: async ({ apiContext }, use) => {
    await use(new CourseController(apiContext));
  },

  chapterController: async ({ apiContext }, use) => {
    await use(new ChapterController(apiContext));
  },

  guestCourseController: async ({ guestApiContext }, use) => {
    await use(new CourseController(guestApiContext));
  },

  guestUserController: async ({ guestApiContext }, use) => {
    await use(new UserController(guestApiContext));
  },
});

export { expect } from '@playwright/test';
