import { Page } from '@playwright/test';
import { HeaderLocators } from './HeaderLocators';

export class Header {
  public readonly locators: HeaderLocators;

  constructor(public readonly page: Page) {
    this.locators = new HeaderLocators(page);
  }
}
