import { expect } from '@playwright/test';
import { DashboardPage } from './DashboardPage';

export class DashboardPageExpect {
  constructor(private readonly dashboardPage: DashboardPage) {}

  async expectUrl(): Promise<void> {
    await expect(this.dashboardPage.page).toHaveURL(/\/dashboard$/);
  }

  async expectHeading(): Promise<void> {
    await expect(this.dashboardPage.locators.heading).toBeVisible();
  }

  async expectWelcomeMessage(userName: string): Promise<void> {
    await expect(this.dashboardPage.locators.welcomeMessage).toHaveText(
      `Вітаємо, ${userName}. Продовжуйте з того місця, де зупинилися.`,
    );
  }

  async expectDashboardDisplayed(userName: string): Promise<void> {
    await this.expectUrl();
    await this.expectHeading();
    await this.expectWelcomeMessage(userName);
  }
}
