import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { CourseDetailsPageLocators } from './CourseDetailsPageLocators';

export class CourseDetailsPage extends BasePage {
  url = '/courses';

  readonly locators: CourseDetailsPageLocators;

  constructor(page: Page) {
    super(page);
    this.locators = new CourseDetailsPageLocators(page);
  }

  async openCourse(courseId: string): Promise<void> {
    await this.page.goto(`${this.url}/${courseId}`);
  }
}
