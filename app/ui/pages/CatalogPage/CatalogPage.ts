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
}
