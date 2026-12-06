import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { AdminCourseDetailsPageLocators } from './AdminCourseDetailsPageLocators';
import type { CourseData } from '@api/types/course.types';

export class AdminCourseDetailsPage extends BasePage {
  url = '/admin/courses';

  readonly locators: AdminCourseDetailsPageLocators;

  constructor(page: Page) {
    super(page);
    this.locators = new AdminCourseDetailsPageLocators(page);
  }

  async openCourse(courseId: string): Promise<void> {
    await this.page.goto(`${this.url}/${courseId}`);
  }

  async fillCourseForm(course: CourseData): Promise<void> {
    await this.locators.titleInput.fill(course.title);
    await this.locators.descriptionInput.fill(course.description);
    await this.locators.categoryInput.fill(course.category);
    await this.locators.publishedCheckbox.setChecked(course.published);
  }

  async setPublished(published: boolean): Promise<void> {
    await this.locators.publishedCheckbox.setChecked(published);
  }

  async saveCourse(): Promise<void> {
    await this.locators.saveButton.click();
  }

  async deleteCourse(): Promise<void> {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.locators.deleteButton.click();
  }
}
