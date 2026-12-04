import { Page } from '@playwright/test';

export abstract class BasePage {
  abstract url: string;

  constructor(public readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto(this.url);
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }
}
