import { test as base } from './apiAuthFixtures';
import { CourseTestData } from '@data/CourseTestData';
import * as data from '@data/catalogVisibilityTestData';

type CatalogVisibilityData = {
  courseAId: string;
  courseBId: string;
  chapterA1Id: string;
  chapterA3Id: string;
};

type DataFixtures = {
  courseTestData: CourseTestData;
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
