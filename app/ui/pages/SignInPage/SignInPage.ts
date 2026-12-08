import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { SignInPageLocators } from './SignInPageLocators';
import type { UserLoginData } from '@api/types/user.types';

export class SignInPage extends BasePage {
  url = '/sign-in';
  public readonly locators: SignInPageLocators;

  constructor(page: Page) {
    super(page);
    this.locators = new SignInPageLocators(page);
  }

  async fillLoginForm(user: UserLoginData): Promise<void> {
    await this.locators.emailInput.fill(user.email);
    await this.locators.passwordInput.fill(user.password);
  }

  async submitLoginForm(): Promise<void> {
    await this.locators.signInButton.click();
  }

  async login(user: UserLoginData): Promise<void> {
    await this.fillLoginForm(user);
    await this.submitLoginForm();
  }
}
