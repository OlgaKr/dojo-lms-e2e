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

  async expectExactCourses(titles: string[]): Promise<void> {
    await expect
      .poll(async () => {
        const actualTitles =
          await this.catalogPage.locators.courseTitles.allTextContents();

        return actualTitles.sort();
      })
      .toEqual([...titles].sort());
  }

  async expectOwnCourses(prefix: string, titles: string[]): Promise<void> {
    await expect
      .poll(async () => {
        const actualTitles =
          await this.catalogPage.locators.courseTitles.allTextContents();

        return actualTitles.filter((title) => title.startsWith(prefix)).sort();
      })
      .toEqual([...titles].sort());
  }

  async expectFilteredCourses(
    titles: string[],
    ownPrefix?: string,
  ): Promise<void> {
    if (ownPrefix !== undefined) {
      await this.expectOwnCourses(ownPrefix, titles);
    } else {
      await this.expectExactCourses(titles);
    }

    if (titles.length === 0) {
      await this.expectEmptyCatalog();
    }
  }

  async expectFiltersInUrl(query: string, category: string): Promise<void> {
    await expect
      .poll(() => {
        const url = new URL(this.catalogPage.page.url());

        return {
          query: url.searchParams.get('q') ?? '',
          category: url.searchParams.get('category') ?? '',
        };
      })
      .toEqual({ query, category });
  }

  // async expectResetFilters(prefix: string, titles: string[]): Promise<void> {
  //   await expect(this.catalogPage.locators.searchInput).toHaveValue('');
  //   await expect(this.catalogPage.locators.categorySelect).toHaveValue('');
  //   await this.expectFiltersInUrl('', '');
  //   await this.expectOwnCourses(prefix, titles);
  // }

  async expectResetFilters(prefix: string, titles: string[]): Promise<void> {
    await this.expectFiltersInUrl('', '');
    await this.expectOwnCourses(prefix, titles);

    await expect.soft(this.catalogPage.locators.searchInput).toHaveValue('');
    await expect.soft(this.catalogPage.locators.categorySelect).toHaveValue('');
  }
}
