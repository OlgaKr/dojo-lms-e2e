import { test, expect } from '@fixtures/uiAuthFixtures';
import { CourseFactory } from '@factories/CourseFactory';

test.describe('Admin course management', () => {
  test('AT-10.1: Admin edits course details', async ({
    authenticatedAdmin: _authenticatedAdmin,
    courseTestData,
    adminCourseController,
    adminCourseDetailsPage,
    adminCourseDetailsPageExpect,
    adminCoursesPage,
    adminCoursesPageExpect,
    network,
  }) => {
    const course = CourseFactory.create();
    const updatedCourse = CourseFactory.create({
      description: 'Updated course description',
      category: 'TypeScript',
    });

    const courseId = await courseTestData.createCourse(course);

    await test.step('Open existing course', async () => {
      await adminCourseDetailsPage.openCourse(courseId);
      await adminCourseDetailsPageExpect.expectCourseData(course);
    });

    await test.step('Edit course and save changes', async () => {
      await adminCourseDetailsPage.fillCourseForm(updatedCourse);

      const [response] = await Promise.all([
        network.waitForResponse(`/api/courses/${courseId}`, 'PATCH'),
        adminCourseDetailsPage.saveCourse(),
      ]);

      expect(response.status()).toBe(200);
      expect(response.request().postDataJSON()).toEqual(updatedCourse);
      expect(await response.json()).toEqual({ id: courseId });
    });

    await test.step('Verify updated course via API', async () => {
      const response = await adminCourseController.getAdminCourse(courseId);
      expect(response.status()).toBe(200);

      const body = await response.json();

      expect(body.course).toEqual({
        ...updatedCourse,
        id: courseId,
        published: 0,
        created_at: expect.any(Number),
      });
    });

    await test.step('Verify changes persist in UI', async () => {
      await adminCourseDetailsPage.reload();
      await adminCourseDetailsPageExpect.expectCourseTitle(updatedCourse.title);
      await adminCourseDetailsPageExpect.expectCourseData(updatedCourse);

      await adminCoursesPage.open();
      await adminCoursesPageExpect.expectCourseStatus(
        updatedCourse.title,
        'Чернетка',
      );
      await adminCoursesPageExpect.expectCourseAbsent(course.title);
    });
  });

  test('AT-10.2: Admin publishes a draft course', async ({
    authenticatedAdmin: _authenticatedAdmin,
    courseTestData,
    guestCourseController,
    adminCourseDetailsPage,
    adminCoursesPage,
    adminCoursesPageExpect,
    network,
  }) => {
    const course = CourseFactory.create();
    const courseId = await courseTestData.createCourse(course);

    await test.step('Verify draft course is not publicly accessible', async () => {
      const response = await guestCourseController.getCourse(courseId);
      expect(response.status()).toBe(404);
    });

    await test.step('Publish course', async () => {
      await adminCourseDetailsPage.openCourse(courseId);
      await adminCourseDetailsPage.setPublished(true);

      const [response] = await Promise.all([
        network.waitForResponse(`/api/courses/${courseId}`, 'PATCH'),
        adminCourseDetailsPage.saveCourse(),
      ]);

      expect(response.status()).toBe(200);
    });

    await test.step('Verify course is publicly accessible', async () => {
      const response = await guestCourseController.getCourse(courseId);
      expect(response.status()).toBe(200);

      const body = await response.json();

      expect(body.course).toEqual({
        ...course,
        id: courseId,
        published: 1,
        created_at: expect.any(Number),
      });
    });

    await test.step('Verify published status in admin list', async () => {
      await adminCoursesPage.open();
      await adminCoursesPageExpect.expectCourseStatus(
        course.title,
        'Опубліковано',
      );
    });
  });

  test('AT-10.3: Admin unpublishes a course', async ({
    authenticatedAdmin: _authenticatedAdmin,
    courseTestData,
    adminCourseController,
    guestCourseController,
    adminCourseDetailsPage,
    adminCoursesPage,
    adminCoursesPageExpect,
    network,
  }) => {
    const course = CourseFactory.create({ published: true });
    const courseId = await courseTestData.createCourse(course);

    await test.step('Verify course is publicly accessible', async () => {
      const response = await guestCourseController.getCourse(courseId);
      expect(response.status()).toBe(200);
    });

    await test.step('Unpublish course', async () => {
      await adminCourseDetailsPage.openCourse(courseId);
      await adminCourseDetailsPage.setPublished(false);

      const [response] = await Promise.all([
        network.waitForResponse(`/api/courses/${courseId}`, 'PATCH'),
        adminCourseDetailsPage.saveCourse(),
      ]);

      expect(response.status()).toBe(200);
    });

    await test.step('Verify course is no longer publicly accessible', async () => {
      const response = await guestCourseController.getCourse(courseId);
      expect(response.status()).toBe(404);

      const adminResponse =
        await adminCourseController.getAdminCourse(courseId);
      expect(adminResponse.status()).toBe(200);

      const body = await adminResponse.json();
      expect(body.course.published).toBe(0);
    });

    await test.step('Verify draft status in admin list', async () => {
      await adminCoursesPage.open();
      await adminCoursesPageExpect.expectCourseStatus(course.title, 'Чернетка');
    });
  });

  test('AT-10.4: Admin deletes a course', async ({
    authenticatedAdmin: _authenticatedAdmin,
    courseTestData,
    adminCourseController,
    guestCourseController,
    adminCourseDetailsPage,
    adminCoursesPageExpect,
    network,
  }) => {
    const course = CourseFactory.create({ published: true });
    const courseId = await courseTestData.createCourse(course);

    await test.step('Open existing course', async () => {
      await adminCourseDetailsPage.openCourse(courseId);
    });

    await test.step('Delete course and confirm deletion', async () => {
      const [response] = await Promise.all([
        network.waitForResponse(`/api/courses/${courseId}`, 'DELETE'),
        adminCourseDetailsPage.deleteCourse(),
      ]);

      expect(response.status()).toBe(200);
    });

    await test.step('Verify course is absent from admin list', async () => {
      await adminCoursesPageExpect.expectUrl();
      await adminCoursesPageExpect.expectCourseAbsent(course.title);
    });

    await test.step('Verify course is deleted on server', async () => {
      const adminResponse =
        await adminCourseController.getAdminCourse(courseId);
      expect(adminResponse.status()).toBe(404);

      const publicResponse = await guestCourseController.getCourse(courseId);
      expect(publicResponse.status()).toBe(404);
    });
  });
});
