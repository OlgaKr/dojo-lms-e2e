import { Locator, Page } from '@playwright/test';

export class CatalogPageLocators {
  readonly heading: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', {
      name: 'Курси',
      level: 1,
    });
  }
}
