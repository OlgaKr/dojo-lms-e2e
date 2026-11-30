import { test as base } from '@playwright/test';
import { CatalogPage } from '@ui/pages';

type UiFixtures = {
  catalogPage: CatalogPage;
};

export const test = base.extend<UiFixtures>({
  catalogPage: async ({ page }, use) => {
    const catalog = new CatalogPage(page);
    await use(catalog);
    //await use(new CatalogPage(page));
  },
});

export { expect } from '@playwright/test';
