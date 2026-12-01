import { Page, Response } from '@playwright/test';

export class Network {
  constructor(private readonly page: Page) {}

  waitForResponse(endpoint: string, method: string): Promise<Response> {
    return this.page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === endpoint &&
        response.request().method() === method,
    );
  }
}
