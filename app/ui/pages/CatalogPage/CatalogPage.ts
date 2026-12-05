import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { CatalogPageLocators } from './CatalogPageLocators';

export class CatalogPage extends BasePage {
  url = '/courses';
  public readonly locators: CatalogPageLocators;

  constructor(page: Page) {
    super(page);
    this.locators = new CatalogPageLocators(page);
  }

  async search(query: string): Promise<void> {
    await this.locators.searchInput.fill(query);
    await this.locators.searchButton.click();
  }

  async selectCategory(category: string): Promise<void> {
    await this.locators.categorySelect.selectOption(category);
  }

  async applyFilters(query: string, category = ''): Promise<void> {
    await this.locators.searchInput.fill(query);
    await this.selectCategory(category);
    await this.locators.searchButton.click();
  }

  async resetFilters(): Promise<void> {
    await this.locators.resetLink.click();
  }

  async openCourse(title: string): Promise<void> {
    await this.locators.courseLink(title).click();
  }
}
