import { Locator, Page } from '@playwright/test';

export class SignUpPageLocators {
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signUpButton: Locator;

  constructor(page: Page) {
    this.nameInput = page.getByLabel('Ім’я', { exact: true });
    this.emailInput = page.getByLabel('Email', { exact: true });
    this.passwordInput = page.getByLabel('Пароль', { exact: true });
    this.signUpButton = page.getByRole('button', {
      name: 'Зареєструватися',
      exact: true,
    });
  }
}
