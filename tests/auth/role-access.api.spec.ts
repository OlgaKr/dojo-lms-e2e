import { test, expect } from '@fixtures/apiAuthFixtures';
import { CourseFactory } from '@factories/CourseFactory';

test.describe('Role-based API access', () => {
  test('AT-06.4: Student cannot create a course via API', async ({
    authenticatedApiStudent,
    studentCourseController,
  }) => {
    const course = CourseFactory.create();

    await test.step('Verify authenticated user is a student', async () => {
      expect(authenticatedApiStudent.role).toBe('STUDENT');
    });

    await test.step('Attempt to create a course and verify access is denied', async () => {
      const response = await studentCourseController.createCourse(course);

      expect(response.status()).toBe(403);
      expect(await response.json()).toEqual({
        error: 'Потрібні права адміністратора',
      });
    });
  });

  test.describe('Course modification access', () => {
    test('AT-06.5: Student cannot update a course via API', async ({
      courseTestData,
      adminCourseController,
      studentCourseController,
    }) => {
      const course = CourseFactory.create();
      const updatedCourse = CourseFactory.create();
      const courseId = await courseTestData.createCourse(course);

      await test.step('Attempt to update course as student', async () => {
        const response = await studentCourseController.updateCourse(
          courseId,
          updatedCourse,
        );

        expect(response.status()).toBe(403);
        expect(await response.json()).toEqual({
          error: 'Потрібні права адміністратора',
        });
      });

      await test.step('Verify original course data remains unchanged', async () => {
        const response = await adminCourseController.getAdminCourse(courseId);
        expect(response.status()).toBe(200);

        const body = await response.json();

        expect(body.course).toEqual({
          ...course,
          id: courseId,
          published: 0,
          created_at: expect.any(Number),
        });
      });
    });

    test('AT-06.6: Student cannot delete a course via API', async ({
      courseTestData,
      adminCourseController,
      studentCourseController,
    }) => {
      const course = CourseFactory.create();
      const courseId = await courseTestData.createCourse(course);

      await test.step('Attempt to delete course as student', async () => {
        const response = await studentCourseController.deleteCourse(courseId);

        expect(response.status()).toBe(403);
        expect(await response.json()).toEqual({
          error: 'Потрібні права адміністратора',
        });
      });

      await test.step('Verify course still exists', async () => {
        const response = await adminCourseController.getAdminCourse(courseId);
        expect(response.status()).toBe(200);

        const body = await response.json();

        expect(body.course).toEqual({
          ...course,
          id: courseId,
          published: 0,
          created_at: expect.any(Number),
        });
      });
    });
  });
});
