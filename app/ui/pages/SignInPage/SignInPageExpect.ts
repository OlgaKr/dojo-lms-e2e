import { expect } from '@playwright/test';
import { SignInPage } from './SignInPage';

export class SignInPageExpect {
  constructor(private readonly signInPage: SignInPage) {}

  async expectUrl(): Promise<void> {
    await expect(this.signInPage.page).toHaveURL(/\/sign-in$/);
  }
}
