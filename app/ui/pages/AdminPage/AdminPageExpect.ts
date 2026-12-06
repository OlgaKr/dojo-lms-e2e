import { expect } from '@playwright/test';
import { AdminPage } from './AdminPage';

export class AdminPageExpect {
  constructor(private readonly adminPage: AdminPage) {}

  async expectCoursesUrl(): Promise<void> {
    await expect(this.adminPage.page).toHaveURL(/\/admin\/courses$/);
  }
}
