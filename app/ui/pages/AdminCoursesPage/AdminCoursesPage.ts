import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { AdminCoursesPageLocators } from './AdminCoursesPageLocators';
import type { CourseData } from '@api/types/course.types';

export class AdminCoursesPage extends BasePage {
  url = '/admin/courses';

  readonly locators: AdminCoursesPageLocators;

  constructor(page: Page) {
    super(page);
    this.locators = new AdminCoursesPageLocators(page);
  }

  async fillCourseForm(course: CourseData): Promise<void> {
    await this.locators.titleInput.fill(course.title);
    await this.locators.descriptionInput.fill(course.description);
    await this.locators.categoryInput.fill(course.category);
    await this.locators.publishedCheckbox.setChecked(course.published);
  }

  async submitCourseForm(): Promise<void> {
    await this.locators.createButton.click();
  }
}
