import { Locator, Page } from '@playwright/test';

export class AdminCourseDetailsPageLocators {
  readonly heading: Locator;
  readonly courseSettings: Locator;
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly categoryInput: Locator;
  readonly publishedCheckbox: Locator;
  readonly saveButton: Locator;
  readonly deleteButton: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });

    this.courseSettings = page.locator('section.panel').filter({
      has: page.getByRole('heading', {
        name: 'Налаштування курсу',
        exact: true,
      }),
    });

    this.titleInput = this.courseSettings.getByLabel('Назва курсу');
    this.descriptionInput = this.courseSettings.getByLabel(
      'Опис курсу (Markdown)',
    );
    this.categoryInput = this.courseSettings.getByLabel('Категорія');

    this.publishedCheckbox = this.courseSettings.getByRole('checkbox', {
      name: 'Опубліковано',
    });

    this.saveButton = this.courseSettings.getByRole('button', {
      name: 'Зберегти курс',
      exact: true,
    });

    this.deleteButton = page.getByRole('button', {
      name: 'Видалити курс',
      exact: true,
    });
  }
}
