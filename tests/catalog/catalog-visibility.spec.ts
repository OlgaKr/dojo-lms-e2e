import { test } from '@fixtures/uiAuthFixtures';
import * as data from '@data/catalogVisibilityTestData';

test.describe('Public catalog visibility', () => {
  test.describe.configure({ mode: 'default' });

  test.beforeEach(
    async ({
      catalogVisibilityData: _catalogVisibilityData,
      cookiesExpect,
    }) => {
      await cookiesExpect.expectSessionCookieAbsent();
    },
  );

  test('AT-07.1: Public catalog shows only published courses', async ({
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

  test('AT-07.2: Course program shows only published chapters', async ({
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

    test('AT-07.3: Draft course page is inaccessible', async ({
      catalogVisibilityData,
      courseDetailsPage,
      courseDetailsPageExpect,
    }) => {
      const { courseBId } = catalogVisibilityData;

      await test.step('Open draft course directly', async () => {
        await courseDetailsPage.openCourse(courseBId);
      });

      await test.step('Verify course is inaccessible', async () => {
        await courseDetailsPageExpect.expectNotFound();
      });
    });
  });
});
