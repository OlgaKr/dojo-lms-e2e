import { expect } from '@playwright/test';
import { CourseDetailsPage } from './CourseDetailsPage';

export class CourseDetailsPageExpect {
  constructor(private readonly courseDetailsPage: CourseDetailsPage) {}

  async expectCourseTitle(title: string): Promise<void> {
    await expect(this.courseDetailsPage.locators.heading).toHaveText(title);
  }

  async expectProgram(chapterTitles: string[]): Promise<void> {
    const expectedItems = chapterTitles.map(
      (title, index) => `${String(index + 1).padStart(2, '0')} / ${title}`,
    );

    await expect(this.courseDetailsPage.locators.programHeading).toBeVisible();

    await expect(this.courseDetailsPage.locators.programItems).toHaveText(
      expectedItems,
    );
  }

  async expectNotFound(): Promise<void> {
    await expect(this.courseDetailsPage.locators.notFoundHeading).toBeVisible();
  }
}
