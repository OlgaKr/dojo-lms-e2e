import { test, expect } from '@fixtures/authFixtures';
import type {
  CatalogCourse,
  CourseDetailsResponse,
} from '@api/types/course.types';
import * as data from '@data/catalogVisibilityTestData';

test.use({ useAdminSession: true });

test.describe('Public catalog visibility', () => {
  let courseAId: string;
  let courseBId: string;
  let chapterA1Id: string;
  let chapterA3Id: string;

  test.describe.configure({ mode: 'default' });

  test.beforeEach(async ({ courseTestData, cookiesExpect }) => {
    courseAId = await courseTestData.createCourse(data.courseA);
    courseBId = await courseTestData.createCourse(data.courseB);

    chapterA1Id = await courseTestData.createChapter(courseAId, data.chapterA1);
    await courseTestData.createChapter(courseAId, data.chapterA2);
    chapterA3Id = await courseTestData.createChapter(courseAId, data.chapterA3);

    await cookiesExpect.expectSessionCookieAbsent();
  });

  test('AT-07.1 Public catalog shows only published courses', async ({
    catalogPage,
    catalogPageExpect,
  }) => {
    await test.step('Open public catalog', async () => {
      await catalogPage.open();
    });

    await test.step('Verify course visibility', async () => {
      await catalogPageExpect.expectCourseVisible(data.courseA.title);
      await catalogPageExpect.expectCourseAbsent(data.courseB.title);
      await catalogPageExpect.expectChapterCount(data.courseA.title, 2);
    });
  });

  test('AT-07.2 Course program shows only published chapters', async ({
    catalogPage,
    courseDetailsPageExpect,
  }) => {
    await test.step('Open published course', async () => {
      await catalogPage.open();
      await catalogPage.openCourse(data.courseA.title);
    });

    await test.step('Verify course program', async () => {
      await courseDetailsPageExpect.expectCourseTitle(data.courseA.title);

      await courseDetailsPageExpect.expectProgram([
        data.chapterA1.title,
        data.chapterA3.title,
      ]);
    });
  });

  test.describe('Draft course access', () => {
    test.use({
      expectedConsoleErrors: [
        'Failed to load resource: the server responded with a status of 404 (Not Found)',
      ],
    });

    test('AT-07.3 Draft course page is inaccessible', async ({
      courseDetailsPage,
      courseDetailsPageExpect,
    }) => {
      await test.step('Open draft course directly', async () => {
        await courseDetailsPage.openCourse(courseBId);
      });

      await test.step('Verify course is inaccessible', async () => {
        await courseDetailsPageExpect.expectNotFound();
      });
    });
  });

  test('AT-07.4 Public catalog API returns only published courses', async ({
    guestCourseController,
  }) => {
    await test.step('Verify public catalog response', async () => {
      const response = await guestCourseController.getCourses(data.prefix);
      expect(response.status()).toBe(200);

      const courses: CatalogCourse[] = await response.json();

      expect(courses).toEqual([
        {
          ...data.courseA,
          id: courseAId,
          published: 1,
          created_at: expect.any(Number),
          chapter_count: 2,
        },
      ]);
    });
  });

  test('AT-07.5 Public course details API hides draft content', async ({
    guestCourseController,
  }) => {
    await test.step('Verify published course details', async () => {
      const response = await guestCourseController.getCourse(courseAId);
      expect(response.status()).toBe(200);

      const details: CourseDetailsResponse = await response.json();

      expect(details).toEqual({
        course: {
          ...data.courseA,
          id: courseAId,
          published: 1,
          created_at: expect.any(Number),
        },
        enrolled: false,
        chapters: [
          { id: chapterA1Id, title: data.chapterA1.title },
          { id: chapterA3Id, title: data.chapterA3.title },
        ],
      });
    });

    await test.step('Verify draft course is inaccessible via API', async () => {
      const response = await guestCourseController.getCourse(courseBId);

      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual({
        error: 'Курс не знайдено',
      });
    });
  });
});
