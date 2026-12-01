import { Locator, Page } from '@playwright/test';

export class DashboardPageLocators {
  readonly heading: Locator;
  readonly welcomeMessage: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', {
      name: 'Моє навчання',
      level: 1,
    });

    this.welcomeMessage = page.getByText(/^Вітаємо,/);
  }
}
