import { expect } from '@playwright/test';
import { Header } from './Header';

export class HeaderExpect {
  constructor(private readonly header: Header) {}

  async expectLogoutButtonVisible(): Promise<void> {
    await expect(this.header.locators.logoutButton).toBeVisible();
  }
}
