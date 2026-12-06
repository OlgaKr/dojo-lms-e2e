import { Locator, Page } from '@playwright/test';

export class AdminCoursesPageLocators {
  readonly heading: Locator;
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly categoryInput: Locator;
  readonly publishedCheckbox: Locator;
  readonly createButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', {
      name: 'Керування курсами',
      level: 1,
    });

    this.titleInput = page.getByLabel('Назва курсу');
    this.descriptionInput = page.getByLabel('Опис курсу (Markdown)');
    this.categoryInput = page.getByLabel('Категорія');

    this.publishedCheckbox = page.getByRole('checkbox', {
      name: 'Опубліковано',
    });

    this.createButton = page.getByRole('button', {
      name: 'Створити курс',
      exact: true,
    });
  }

  courseRow(title: string): Locator {
    return this.page.getByRole('listitem').filter({
      has: this.page.getByRole('link', {
        name: title,
        exact: true,
      }),
    });
  }
}
