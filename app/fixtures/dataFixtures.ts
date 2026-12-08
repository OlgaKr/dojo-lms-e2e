import { test as base } from './apiAuthFixtures';
import type { User } from '@api/types/user.types';
import { AuthController } from '@api/controllers/AuthController';
import { CourseController } from '@api/controllers/CourseController';
import { UserController } from '@api/controllers/UserController';
import { CourseTestData } from '@data/CourseTestData';
import { UserTestData } from '@data/UserTestData';
import { UserFactory } from '@factories/UserFactory';
import * as data from '@data/catalogVisibilityTestData';

type CatalogVisibilityData = {
  courseAId: string;
  courseBId: string;
  chapterA1Id: string;
  chapterA3Id: string;
};

type DataFixtures = {
  courseTestData: CourseTestData;
  userTestData: UserTestData;
  authenticatedApiStudent: User;
  studentCourseController: CourseController;
  studentUserController: UserController;
  catalogVisibilityData: CatalogVisibilityData;
};

export const test = base.extend<DataFixtures>({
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

  userTestData: async ({ adminUserController }, use) => {
    const userTestData = new UserTestData(adminUserController);

    try {
      await use(userTestData);
    } finally {
      await userTestData.cleanup();
    }
  },

  authenticatedApiStudent: async ({ studentApiContext, userTestData }, use) => {
    const auth = new AuthController(studentApiContext);
    const user = await userTestData.createUser(auth, UserFactory.create());

    await use(user);
  },

  studentCourseController: async (
    { studentApiContext, authenticatedApiStudent: _authenticatedApiStudent },
    use,
  ) => {
    await use(new CourseController(studentApiContext));
  },

  studentUserController: async (
    { studentApiContext, authenticatedApiStudent: _authenticatedApiStudent },
    use,
  ) => {
    await use(new UserController(studentApiContext));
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
