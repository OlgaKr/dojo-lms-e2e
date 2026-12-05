import { expect } from '@playwright/test';
import { Header } from './Header';

export class HeaderExpect {
  constructor(private readonly header: Header) {}

  async expectLogoutButtonVisible(): Promise<void> {
    await expect(this.header.locators.logoutButton).toBeVisible();
  }

  async expectGuestHeader(): Promise<void> {
    await expect(this.header.locators.coursesLink).toBeVisible();
    await expect(this.header.locators.signInLink).toBeVisible();
    await expect(this.header.locators.signUpLink).toBeVisible();
    await expect(this.header.locators.myLearningLink).toBeHidden();
    await expect(this.header.locators.logoutButton).toBeHidden();
    await expect(this.header.locators.manageCoursesLink).toBeHidden();
    await expect(this.header.locators.userName).toBeHidden();
  }

  async expectStudentHeader(userName: string): Promise<void> {
    await this.expectAuthenticatedHeader(userName);
    await expect(this.header.locators.manageCoursesLink).toBeHidden();
  }

  async expectAdminHeader(userName: string): Promise<void> {
    await this.expectAuthenticatedHeader(userName);
    await expect(this.header.locators.manageCoursesLink).toBeVisible();
  }

  private async expectAuthenticatedHeader(userName: string): Promise<void> {
    await expect(this.header.locators.coursesLink).toBeVisible();
    await expect(this.header.locators.signInLink).toBeHidden();
    await expect(this.header.locators.signUpLink).toBeHidden();
    await expect(this.header.locators.myLearningLink).toBeVisible();
    await this.expectLogoutButtonVisible();
    await expect(this.header.locators.userName).toBeVisible();
    await expect(this.header.locators.userName).toHaveText(userName);
  }
}
