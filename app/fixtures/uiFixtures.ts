import { test as base } from '@playwright/test';
import {
  CatalogPage,
  CatalogPageExpect,
  SignUpPage,
  SignInPage,
  SignInPageExpect,
  DashboardPage,
  DashboardPageExpect,
  CourseDetailsPage,
  CourseDetailsPageExpect,
  AdminPage,
  AdminCoursesPage,
  AdminCoursesPageExpect,
  AdminCourseDetailsPage,
  AdminCourseDetailsPageExpect,
} from '@ui/pages';

import { Network } from '../helpers/Network';
import { Cookies } from '../helpers/Cookies';
import { Header, HeaderExpect } from '@ui/components';
import { CookiesExpect } from '../helpers/CookiesExpect';

type UiFixtures = {
  catalogPage: CatalogPage;
  catalogPageExpect: CatalogPageExpect;
  signUpPage: SignUpPage;
  signInPage: SignInPage;
  signInPageExpect: SignInPageExpect;
  dashboardPage: DashboardPage;
  dashboardPageExpect: DashboardPageExpect;
  network: Network;
  cookies: Cookies;
  header: Header;
  headerExpect: HeaderExpect;
  cookiesExpect: CookiesExpect;
  courseDetailsPage: CourseDetailsPage;
  courseDetailsPageExpect: CourseDetailsPageExpect;
  adminPage: AdminPage;
  adminCoursesPage: AdminCoursesPage;
  adminCoursesPageExpect: AdminCoursesPageExpect;
  adminCourseDetailsPage: AdminCourseDetailsPage;
  adminCourseDetailsPageExpect: AdminCourseDetailsPageExpect;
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

  signInPage: async ({ page }, use) => {
    await use(new SignInPage(page));
  },

  signInPageExpect: async ({ signInPage }, use) => {
    await use(new SignInPageExpect(signInPage));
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

  header: async ({ page }, use) => {
    await use(new Header(page));
  },

  headerExpect: async ({ header }, use) => {
    await use(new HeaderExpect(header));
  },

  cookiesExpect: async ({ cookies }, use) => {
    await use(new CookiesExpect(cookies));
  },

  courseDetailsPage: async ({ page }, use) => {
    await use(new CourseDetailsPage(page));
  },

  courseDetailsPageExpect: async ({ courseDetailsPage }, use) => {
    await use(new CourseDetailsPageExpect(courseDetailsPage));
  },

  adminPage: async ({ page }, use) => {
    await use(new AdminPage(page));
  },

  adminCoursesPage: async ({ page }, use) => {
    await use(new AdminCoursesPage(page));
  },

  adminCoursesPageExpect: async ({ adminCoursesPage }, use) => {
    await use(new AdminCoursesPageExpect(adminCoursesPage));
  },

  adminCourseDetailsPage: async ({ page }, use) => {
    await use(new AdminCourseDetailsPage(page));
  },

  adminCourseDetailsPageExpect: async ({ adminCourseDetailsPage }, use) => {
    await use(new AdminCourseDetailsPageExpect(adminCourseDetailsPage));
  },
});

export { expect } from '@playwright/test';
