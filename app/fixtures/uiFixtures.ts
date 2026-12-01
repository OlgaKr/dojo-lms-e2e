import { test as base } from '@playwright/test';
import {
  CatalogPage,
  CatalogPageExpect,
  SignUpPage,
  DashboardPage,
  DashboardPageExpect,
} from '@ui/pages';

import { Network } from '../helpers/Network';
import { Cookies } from '../helpers/Cookies';

type UiFixtures = {
  catalogPage: CatalogPage;
  catalogPageExpect: CatalogPageExpect;
  signUpPage: SignUpPage;
  dashboardPage: DashboardPage;
  dashboardPageExpect: DashboardPageExpect;
  network: Network;
  cookies: Cookies;
};

export const test = base.extend<UiFixtures>({
  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },

  catalogPageExpect: async ({ catalogPage }, use) => {
    await use(new CatalogPageExpect(catalogPage));
  },

  signUpPage: async ({ page }, use) => {
    await use(new SignUpPage(page));
  },

  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  dashboardPageExpect: async ({ dashboardPage }, use) => {
    await use(new DashboardPageExpect(dashboardPage));
  },

  network: async ({ page }, use) => {
    await use(new Network(page));
  },

  cookies: async ({ context }, use) => {
    await use(new Cookies(context));
  },
});

export { expect } from '@playwright/test';
