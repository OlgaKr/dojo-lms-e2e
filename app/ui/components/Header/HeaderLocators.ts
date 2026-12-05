import { Locator, Page } from '@playwright/test';

export class HeaderLocators {
  readonly root: Locator;
  readonly coursesLink: Locator;
  readonly signInLink: Locator;
  readonly signUpLink: Locator;
  readonly logoutButton: Locator;
  readonly myLearningLink: Locator;
  readonly manageCoursesLink: Locator;
  readonly userName: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('navigation', {
      name: 'Головна навігація',
      exact: true,
    });

    this.logoutButton = this.root.getByRole('button', {
      name: 'Вийти',
      exact: true,
    });

    this.coursesLink = this.root.getByRole('link', {
      name: 'Курси',
      exact: true,
    });
    this.signInLink = this.root.getByRole('link', {
      name: 'Увійти',
      exact: true,
    });
    this.signUpLink = this.root.getByRole('link', {
      name: 'Зареєструватися',
      exact: true,
    });

    this.myLearningLink = this.root.getByRole('link', {
      name: 'Моє навчання',
      exact: true,
    });

    this.manageCoursesLink = this.root.getByRole('link', {
      name: 'Керування курсами',
      exact: true,
    });

    this.userName = this.root.locator('span.username');
  }
}
