import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { SignUpPageLocators } from './SignUpPageLocators';
import { UserRegistrationData } from '../../../api/types/user.types';

export class SignUpPage extends BasePage {
  url = '/sign-up';
  public readonly locators: SignUpPageLocators;

  constructor(page: Page) {
    super(page);
    this.locators = new SignUpPageLocators(page);
  }

  async fillRegistrationForm(user: UserRegistrationData): Promise<void> {
    await this.locators.nameInput.fill(user.name);
    await this.locators.emailInput.fill(user.email);
    await this.locators.passwordInput.fill(user.password);
  }

  async submitRegistrationForm(): Promise<void> {
    await this.locators.signUpButton.click();
  }

  async register(user: UserRegistrationData): Promise<void> {
    await this.fillRegistrationForm(user);
    await this.submitRegistrationForm();
  }
}
