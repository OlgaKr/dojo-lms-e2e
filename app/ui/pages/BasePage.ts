import { Page } from '@playwright/test';
import { Header } from '@ui/components';

export abstract class BasePage {
  abstract url: string;

  readonly header: Header;

  constructor(public readonly page: Page) {
    this.header = new Header(page);
  }

  async open(): Promise<void> {
    await this.page.goto(this.url);
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }
}
