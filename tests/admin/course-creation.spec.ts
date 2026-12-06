import { test, expect } from '@fixtures/authFixtures';
import { CourseFactory } from '@factories/CourseFactory';
import type { CreatedResourceResponse } from '@api/types/course.types';

test.use({ useAdminSession: true });

test.describe('Admin course creation', () => {
  test('AT-09: Admin creates a new draft course', async ({
    authenticatedAdmin: _authenticatedAdmin,
    adminCoursesPage,
    adminCoursesPageExpect,
    adminCourseDetailsPage,
    adminCourseDetailsPageExpect,
    courseTestData,
    network,
  }) => {
    const course = CourseFactory.create();

    await test.step('Open course creation form', async () => {
      await adminCoursesPage.open();
      await adminCoursesPageExpect.expectHeading();
      await adminCoursesPageExpect.expectPublishedUnchecked();
    });

    const courseId =
      await test.step('Create course and verify API response', async () => {
        await adminCoursesPage.fillCourseForm(course);

        const [response] = await Promise.all([
          network.waitForResponse('/api/courses', 'POST'),
          adminCoursesPage.submitCourseForm(),
        ]);

        expect(response.status()).toBe(201);

        const { id }: CreatedResourceResponse = await response.json();
        expect(id).toBeTruthy();

        courseTestData.trackCourse(id);

        expect(response.request().postDataJSON()).toEqual(course);

        return id;
      });

    await test.step('Verify created course details', async () => {
      await adminCourseDetailsPageExpect.expectUrl(courseId);
      await adminCourseDetailsPage.reload();
      await adminCourseDetailsPageExpect.expectCourseTitle(course.title);
      await adminCourseDetailsPageExpect.expectCourseData(course);
    });

    await test.step('Verify course appears in the admin list as draft', async () => {
      await adminCoursesPage.open();
      await adminCoursesPageExpect.expectCourseStatus(course.title, 'Чернетка');
    });
  });
});
