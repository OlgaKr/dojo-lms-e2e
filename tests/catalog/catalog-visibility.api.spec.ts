import { test, expect } from '@fixtures/apiAuthFixtures';
import type {
  CatalogCourse,
  CourseDetailsResponse,
} from '@api/types/course.types';
import * as data from '@data/catalogVisibilityTestData';

test.describe('Public catalog API visibility', () => {
  test.describe.configure({ mode: 'default' });

  test('AT-07.4 Public catalog API returns only published courses', async ({
    catalogVisibilityData,
    guestCourseController,
  }) => {
    const { courseAId } = catalogVisibilityData;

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
    catalogVisibilityData,
    guestCourseController,
  }) => {
    const { courseAId, courseBId, chapterA1Id, chapterA3Id } =
      catalogVisibilityData;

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
