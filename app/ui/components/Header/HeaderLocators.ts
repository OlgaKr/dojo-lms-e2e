import { Locator, Page } from '@playwright/test';

export class HeaderLocators {
  readonly root: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('navigation', {
      name: 'Головна навігація',
      exact: true,
    });

    this.logoutButton = this.root.getByRole('button', {
      name: 'Вийти',
      exact: true,
    });
  }
}
