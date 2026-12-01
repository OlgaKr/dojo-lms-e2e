import { BrowserContext } from '@playwright/test';

export class Cookies {
  constructor(private readonly context: BrowserContext) {}

  async getByName(name: string) {
    const cookies = await this.context.cookies();

    return cookies.find((cookie) => cookie.name === name);
  }
}
