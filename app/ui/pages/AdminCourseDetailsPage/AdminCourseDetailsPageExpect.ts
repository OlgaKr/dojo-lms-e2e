import { expect } from '@playwright/test';
import { AdminCourseDetailsPage } from './AdminCourseDetailsPage';
import type { CourseData } from '@api/types/course.types';

export class AdminCourseDetailsPageExpect {
  constructor(
    private readonly adminCourseDetailsPage: AdminCourseDetailsPage,
  ) {}

  async expectUrl(courseId: string): Promise<void> {
    await expect(this.adminCourseDetailsPage.page).toHaveURL(
      `/admin/courses/${courseId}`,
    );
  }

  async expectCourseTitle(title: string): Promise<void> {
    await expect(this.adminCourseDetailsPage.locators.heading).toHaveText(
      title,
    );
  }

  async expectCourseData(course: CourseData): Promise<void> {
    const locators = this.adminCourseDetailsPage.locators;

    await expect(locators.titleInput).toHaveValue(course.title);
    await expect(locators.descriptionInput).toHaveValue(course.description);
    await expect(locators.categoryInput).toHaveValue(course.category);

    await expect(locators.publishedCheckbox).toBeChecked({
      checked: course.published,
    });
  }
}
