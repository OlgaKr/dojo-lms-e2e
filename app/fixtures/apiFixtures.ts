import { test as base, request } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { AuthController } from '../api/controllers/AuthController';
import { CourseController } from '@api/controllers/CourseController';
import { ChapterController } from '@api/controllers/ChapterController';

type ApiFixtures = {
  apiContext: APIRequestContext;
  authController: AuthController;
  courseController: CourseController;
  chapterController: ChapterController;
  guestCourseController: CourseController;
};

export const test = base.extend<ApiFixtures>({
  apiContext: async ({ baseURL }, use) => {
    if (!baseURL) {
      throw new Error('baseURL is not configured');
    }

    const apiContext = await request.newContext({
      baseURL,
      extraHTTPHeaders: {
        Origin: new URL(baseURL).origin,
      },
      failOnStatusCode: false,
    });

    try {
      await use(apiContext);
    } finally {
      await apiContext.dispose();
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

  guestCourseController: async ({ context }, use) => {
    await use(new CourseController(context.request));
  },
});

export { expect } from '@playwright/test';
