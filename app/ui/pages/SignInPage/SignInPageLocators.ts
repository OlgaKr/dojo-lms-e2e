import { Locator, Page } from '@playwright/test';

export class SignInPageLocators {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;

  constructor(page: Page) {
    this.emailInput = page.getByLabel('Email', { exact: true });
    this.passwordInput = page.getByLabel('Пароль', { exact: true });
    this.signInButton = page.getByRole('button', {
      name: 'Увійти',
      exact: true,
    });
  }
}
