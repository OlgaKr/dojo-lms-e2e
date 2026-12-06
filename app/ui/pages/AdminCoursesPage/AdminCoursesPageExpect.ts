import { expect } from '@playwright/test';
import { AdminCoursesPage } from './AdminCoursesPage';

export class AdminCoursesPageExpect {
  constructor(private readonly adminCoursesPage: AdminCoursesPage) {}

  async expectUrl(): Promise<void> {
    await expect(this.adminCoursesPage.page).toHaveURL('/admin/courses');
  }

  async expectHeading(): Promise<void> {
    await expect(this.adminCoursesPage.locators.heading).toBeVisible();
  }

  async expectPublishedUnchecked(): Promise<void> {
    await expect(
      this.adminCoursesPage.locators.publishedCheckbox,
    ).not.toBeChecked();
  }

  async expectCourseStatus(title: string, status: string): Promise<void> {
    const row = this.adminCoursesPage.locators.courseRow(title);

    await expect(row).toBeVisible();
    await expect(row.getByText(status, { exact: true })).toBeVisible();
  }

  async expectCourseAbsent(title: string): Promise<void> {
    await expect(this.adminCoursesPage.locators.courseRow(title)).toHaveCount(
      0,
    );
  }
}
