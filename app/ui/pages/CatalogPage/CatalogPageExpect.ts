import { expect } from '@playwright/test';
import { CatalogPage } from './CatalogPage';

export class CatalogPageExpect {
  constructor(private readonly catalogPage: CatalogPage) {}

  async expectTitle(): Promise<void> {
    await expect(this.catalogPage.page).toHaveTitle(/Dojo LMS Lite/);
  }

  async expectHeading(): Promise<void> {
    await expect(this.catalogPage.locators.heading).toBeVisible();
  }

  async expectCourseVisible(title: string): Promise<void> {
    await expect(this.catalogPage.locators.courseCard(title)).toBeVisible();
  }

  async expectCourseAbsent(title: string): Promise<void> {
    await expect(this.catalogPage.locators.courseCard(title)).toHaveCount(0);
  }

  async expectChapterCount(title: string, count: number): Promise<void> {
    await expect(this.catalogPage.locators.chapterCount(title)).toHaveText(
      `Розділів: ${count}`,
    );
  }

  async expectEmptyCatalog(): Promise<void> {
    await expect(this.catalogPage.locators.emptyMessage).toBeVisible();
  }

  async expectCourses(titles: string[]): Promise<void> {
    await expect
      .poll(async () => {
        const actual =
          await this.catalogPage.locators.courseTitles.allTextContents();

        return actual.sort();
      })
      .toEqual([...titles].sort());
  }

  async expectFiltersInUrl(query: string, category: string): Promise<void> {
    await expect(this.catalogPage.page).toHaveURL(
      (url) =>
        (url.searchParams.get('q') ?? '') === query &&
        (url.searchParams.get('category') ?? '') === category,
    );
  }

  async expectSearchInputEmpty(): Promise<void> {
    await expect(this.catalogPage.locators.searchInput).toHaveValue('');
  }

  async expectCategoryReset(): Promise<void> {
    await expect(this.catalogPage.locators.categorySelect).toHaveValue('');
  }

  async expectOwnCourses(prefix: string, titles: string[]): Promise<void> {
    await expect
      .poll(async () => {
        const actual =
          await this.catalogPage.locators.courseTitles.allTextContents();

        return actual.filter((title) => title.startsWith(prefix)).sort();
      })
      .toEqual([...titles].sort());
  }
}
