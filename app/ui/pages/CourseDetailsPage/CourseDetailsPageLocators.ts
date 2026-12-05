import { Locator, Page } from '@playwright/test';

export class CourseDetailsPageLocators {
  readonly heading: Locator;
  readonly programHeading: Locator;
  readonly programList: Locator;
  readonly programItems: Locator;
  readonly notFoundHeading: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });

    this.programHeading = page.getByRole('heading', {
      name: 'Програма курсу',
      exact: true,
    });

    this.programList = page.locator('ol.list');

    this.programItems = this.programList.getByRole('listitem');

    this.notFoundHeading = page.getByRole('heading', {
      name: 'Сторінку не знайдено',
      exact: true,
    });
  }
}
