import { expect } from '@playwright/test';
import { BasePage } from '../BasePage';

export class AdminPage extends BasePage {
  url = '/admin';

  async expectCoursesUrl(): Promise<void> {
    await expect(this.page).toHaveURL(/\/admin\/courses$/);
  }
}
