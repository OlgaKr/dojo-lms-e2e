import { expect } from '@playwright/test';
import { CatalogPage } from './CatalogPage';

export class CatalogPageExpect {
  constructor(private readonly catalogPage: CatalogPage) {}

  async expectTitle(): Promise<void> {
    await expect(this.catalogPage.page).toHaveTitle(/Dojo LMS Lite/);
  }

  async expectHeading(): Promise<void> {
    await expect(this.catalogPage.locators.heading).toBeVisible();
  }
}
