import { expect, Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { CatalogPageLocators } from './CatalogPageLocators';

export class CatalogPage extends BasePage {
  url = '/courses';

  private readonly locators: CatalogPageLocators;

  constructor(page: Page) {
    super(page);
    this.locators = new CatalogPageLocators(page);
  }

  async expectTitle(): Promise<void> {
    await expect(this.page).toHaveTitle(/Dojo LMS Lite/);
  }

  async expectHeading(): Promise<void> {
    await expect(this.locators.heading).toBeVisible();
  }
}
