import { test, expect } from '@fixtures/authFixtures';
import { CourseFactory } from '../../app/factories/CourseFactory';
import { ChapterFactory } from '../../app/factories/ChapterFactory';
import type {
  CatalogCourse,
  CourseDetailsResponse,
} from '@api/types/course.types';
import { randomUUID } from 'node:crypto';

test.describe('Public catalog', () => {
  test('Public catalog hides draft content', async ({
    courseTestData,
    guestCourseController,
    catalogPage,
    catalogPageExpect,
    courseDetailsPage,
    courseDetailsPageExpect,
    cookiesExpect,
  }) => {
    const prefix = `AT07-${randomUUID().slice(0, 8)}`;

    const courseA = CourseFactory.create({
      title: `${prefix} Course A`,
      published: true,
    });

    const courseB = CourseFactory.create({
      title: `${prefix} Course B`,
      published: false,
    });

    const { courseAId, courseBId, chapterA1Id, chapterA3Id } =
      await test.step('Prepare courses and chapters via API', async () => {
        const courseAId = await courseTestData.createCourse(courseA);

        const courseBId = await courseTestData.createCourse(courseB);

        const chapterA1Id = await courseTestData.createChapter(
          courseAId,
          ChapterFactory.create({
            title: 'Chapter A1',
            published: true,
          }),
        );

        await courseTestData.createChapter(
          courseAId,
          ChapterFactory.create({
            title: 'Chapter A2',
            published: false,
          }),
        );

        const chapterA3Id = await courseTestData.createChapter(
          courseAId,
          ChapterFactory.create({
            title: 'Chapter A3',
            published: true,
          }),
        );

        return {
          courseAId,
          courseBId,
          chapterA1Id,
          chapterA3Id,
        };
      });

    await test.step('Verify public catalog visibility', async () => {
      await cookiesExpect.expectSessionCookieAbsent();

      await catalogPage.open();

      await catalogPageExpect.expectCourseVisible(courseA.title);
      await catalogPageExpect.expectCourseAbsent(courseB.title);
      await catalogPageExpect.expectChapterCount(courseA.title, 2);
    });

    await test.step('Verify published course program', async () => {
      await catalogPage.openCourse(courseA.title);

      await courseDetailsPageExpect.expectCourseTitle(courseA.title);
      await courseDetailsPageExpect.expectProgram(['Chapter A1', 'Chapter A3']);
    });

    await test.step('Verify draft course is inaccessible', async () => {
      await courseDetailsPage.openCourse(courseBId);
      await courseDetailsPageExpect.expectNotFound();
    });

    await test.step('Verify public catalog API', async () => {
      const response = await guestCourseController.getCourses(prefix);

      expect(response.status()).toBe(200);

      const courses: CatalogCourse[] = await response.json();

      expect(courses).toEqual([
        {
          ...courseA,
          id: courseAId,
          published: 1,
          created_at: expect.any(Number),
          chapter_count: 2,
        },
      ]);
    });

    await test.step('Verify public course details API', async () => {
      const response = await guestCourseController.getCourse(courseAId);

      expect(response.status()).toBe(200);

      const details: CourseDetailsResponse = await response.json();

      expect(details).toEqual({
        course: {
          ...courseA,
          id: courseAId,
          published: 1,
          created_at: expect.any(Number),
        },
        enrolled: false,
        chapters: [
          {
            id: chapterA1Id,
            title: 'Chapter A1',
          },
          {
            id: chapterA3Id,
            title: 'Chapter A3',
          },
        ],
      });
    });

    await test.step('Verify draft course API returns 404', async () => {
      const response = await guestCourseController.getCourse(courseBId);

      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual({
        error: 'Курс не знайдено',
      });
    });
  });
});
