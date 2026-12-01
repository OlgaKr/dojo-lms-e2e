import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { DashboardPageLocators } from './DashboardPageLocators';

export class DashboardPage extends BasePage {
  url = '/dashboard';
  public readonly locators: DashboardPageLocators;

  constructor(page: Page) {
    super(page);
    this.locators = new DashboardPageLocators(page);
  }
}
