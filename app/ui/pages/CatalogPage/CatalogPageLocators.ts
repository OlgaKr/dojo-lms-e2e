import { Locator, Page } from '@playwright/test';

export class CatalogPageLocators {
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly categorySelect: Locator;
  readonly searchButton: Locator;
  readonly resetLink: Locator;
  readonly courseCards: Locator;
  readonly emptyMessage: Locator;
  readonly courseTitles: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', {
      name: 'Курси',
      level: 1,
    });

    this.searchInput = page.getByRole('searchbox', {
      name: 'Пошук',
    });

    this.categorySelect = page.getByLabel('Категорія');

    this.searchButton = page.getByRole('button', {
      name: 'Знайти',
      exact: true,
    });

    this.resetLink = page.getByRole('link', {
      name: 'Скинути',
    });

    this.courseCards = page.getByRole('article');

    this.emptyMessage = page.getByText(
      'Курсів не знайдено. Спробуйте інший запит.',
      { exact: true },
    );

    this.courseTitles = this.courseCards.getByRole('heading', {
      level: 2,
    });
  }

  courseCard(title: string): Locator {
    return this.courseCards.filter({
      has: this.page.getByRole('heading', {
        name: title,
        exact: true,
        level: 2,
      }),
    });
  }

  courseLink(title: string): Locator {
    return this.courseCard(title).getByRole('link', {
      name: title,
      exact: true,
    });
  }

  chapterCount(title: string): Locator {
    return this.courseCard(title).getByText(/^Розділів:/);
  }
}
