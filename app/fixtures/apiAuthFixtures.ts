import { test as base } from './apiFixtures';
import { expect } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { AuthResponse, User } from '@api/types/user.types';
import { AuthController } from '@api/controllers/AuthController';
import { CourseController } from '@api/controllers/CourseController';
import { ChapterController } from '@api/controllers/ChapterController';
import { UserFactory } from '@factories/UserFactory';
import { users } from '@data/users';
import { CourseTestData } from '@data/CourseTestData';
import { createApiContext } from '@helpers/createApiContext';
import * as data from '@data/catalogVisibilityTestData';

type ApiAuthFixtures = {
  adminApiContext: APIRequestContext;
  studentApiContext: APIRequestContext;
  authenticatedApiAdmin: User;
  authenticatedApiStudent: User;
  adminCourseController: CourseController;
  adminChapterController: ChapterController;
  studentCourseController: CourseController;
  courseTestData: CourseTestData;
  catalogVisibilityData: CatalogVisibilityData;
};

type WorkerAuthFixtures = {
  adminSession: {
    user: User;
    storageState: Awaited<ReturnType<APIRequestContext['storageState']>>;
  };
};

type CatalogVisibilityData = {
  courseAId: string;
  courseBId: string;
  chapterA1Id: string;
  chapterA3Id: string;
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

  courseTestData: async (
    { adminCourseController, adminChapterController },
    use,
  ) => {
    const courseTestData = new CourseTestData(
      adminCourseController,
      adminChapterController,
    );

    try {
      await use(courseTestData);
    } finally {
      await courseTestData.cleanup();
    }
  },

  catalogVisibilityData: async ({ courseTestData }, use) => {
    const courseAId = await courseTestData.createCourse(data.courseA);
    const courseBId = await courseTestData.createCourse(data.courseB);

    const chapterA1Id = await courseTestData.createChapter(
      courseAId,
      data.chapterA1,
    );

    await courseTestData.createChapter(courseAId, data.chapterA2);

    const chapterA3Id = await courseTestData.createChapter(
      courseAId,
      data.chapterA3,
    );

    await use({
      courseAId,
      courseBId,
      chapterA1Id,
      chapterA3Id,
    });
  },
});

export { expect } from '@playwright/test';
