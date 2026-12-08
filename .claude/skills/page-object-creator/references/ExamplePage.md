# Page Object Examples

Real excerpts from the Dojo LMS E2E framework. Excerpts marked
**shortened** omit unrelated lines; everything shown is copied from the
source file named above it.

Always re-read the current source before relying on an excerpt.

## 1. BasePage

Source: `app/ui/pages/BasePage.ts` (complete file)

```ts
import { Page } from '@playwright/test';
import { Header } from '@ui/components';

export abstract class BasePage {
  abstract url: string;

  readonly header: Header;

  constructor(public readonly page: Page) {
    this.header = new Header(page);
  }

  async open(): Promise<void> {
    await this.page.goto(this.url);
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }
}
```

Demonstrates:

- `url` is abstract; each page declares a relative path.
- `page` is public and shared, so Expect classes can call
  `expect(somePage.page).toHaveURL(...)`.
- Every page composes the `Header` component.
- `open()` and `reload()` are the only shared navigation methods.

## 2. Minimal page

Source: `app/ui/pages/AdminPage/AdminPage.ts` (complete file)

```ts
import { BasePage } from '../BasePage';

export class AdminPage extends BasePage {
  url = '/admin';
}
```

Demonstrates: a page that needs no locators or actions. It inherits the
constructor, `open()`, and `header`. Tests use it only to navigate
(`adminPage.open()`) and check the resulting URL through
`AdminPageExpect`.

## 3. Inheritance, typed actions, and action composition

Source: `app/ui/pages/SignInPage/SignInPage.ts` (complete file)

```ts
import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { SignInPageLocators } from './SignInPageLocators';
import type { UserLoginData } from '@api/types/user.types';

export class SignInPage extends BasePage {
  url = '/sign-in';
  public readonly locators: SignInPageLocators;

  constructor(page: Page) {
    super(page);
    this.locators = new SignInPageLocators(page);
  }

  async fillLoginForm(user: UserLoginData): Promise<void> {
    await this.locators.emailInput.fill(user.email);
    await this.locators.passwordInput.fill(user.password);
  }

  async submitLoginForm(): Promise<void> {
    await this.locators.signInButton.click();
  }

  async login(user: UserLoginData): Promise<void> {
    await this.fillLoginForm(user);
    await this.submitLoginForm();
  }
}
```

Demonstrates:

- `super(page)` first, then the page creates its own locator class.
- A typed argument from `@api/types` instead of hardcoded credentials.
- `login` composes two focused steps. The steps remain public so a test
  can register a network listener between filling and submitting.
  `SignUpPage` follows the same shape with `fillRegistrationForm`,
  `submitRegistrationForm`, and `register`.
- No assertions in any action.

## 4. Entity-specific navigation with a dynamic path

Source: `app/ui/pages/AdminCourseDetailsPage/AdminCourseDetailsPage.ts`
(complete file)

```ts
import { Page } from '@playwright/test';
import { BasePage } from '../BasePage';
import { AdminCourseDetailsPageLocators } from './AdminCourseDetailsPageLocators';
import type { CourseData } from '@api/types/course.types';

export class AdminCourseDetailsPage extends BasePage {
  url = '/admin/courses';

  readonly locators: AdminCourseDetailsPageLocators;

  constructor(page: Page) {
    super(page);
    this.locators = new AdminCourseDetailsPageLocators(page);
  }

  async openCourse(courseId: string): Promise<void> {
    await this.page.goto(`${this.url}/${courseId}`);
  }

  async fillCourseForm(course: CourseData): Promise<void> {
    await this.locators.titleInput.fill(course.title);
    await this.locators.descriptionInput.fill(course.description);
    await this.locators.categoryInput.fill(course.category);
    await this.locators.publishedCheckbox.setChecked(course.published);
  }

  async setPublished(published: boolean): Promise<void> {
    await this.locators.publishedCheckbox.setChecked(published);
  }

  async saveCourse(): Promise<void> {
    await this.locators.saveButton.click();
  }

  async deleteCourse(): Promise<void> {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.locators.deleteButton.click();
  }
}
```

Demonstrates:

- `url` holds the collection path; `openCourse(courseId)` appends the
  entity ID. The ID comes from the test (for example, from
  `courseTestData.createCourse`), never from the page.
- `setChecked(value)` makes the action idempotent for both states.
- `deleteCourse` handles a native confirmation dialog by registering a
  one-time handler before the click.
- `CourseDetailsPage` uses the same `openCourse(courseId)` pattern with
  `url = '/courses'`.

## 5. Navigation by business identifier

Source: `app/ui/pages/CatalogPage/CatalogPage.ts` (shortened)

```ts
  async applyFilters(query: string, category = ''): Promise<void> {
    await this.locators.searchInput.fill(query);
    await this.locators.categorySelect.selectOption(category);
    await this.locators.searchButton.click();
  }

  async resetFilters(): Promise<void> {
    await this.locators.resetLink.click();
  }

  async openCourse(title: string): Promise<void> {
    await this.locators.courseLink(title).click();
  }
```

Demonstrates: `openCourse` here navigates by clicking the link of a
course identified by its title, through a parameterized locator. The
same method name has a different meaning than in `CourseDetailsPage`,
so always read the page you are extending. `applyFilters` composes one
meaningful user operation from three interactions.

## 6. Exports

Source: `app/ui/pages/CatalogPage/index.ts` (complete file)

```ts
export { CatalogPage } from './CatalogPage';
export { CatalogPageExpect } from './CatalogPageExpect';
```

Source: `app/ui/pages/index.ts` (complete file)

```ts
export * from './CatalogPage';
export * from './SignUpPage';
export * from './DashboardPage';
export * from './SignInPage';
export * from './CourseDetailsPage';
export * from './AdminPage';
export * from './AdminCoursesPage';
export * from './AdminCourseDetailsPage';
```

`CatalogPage/index.ts` shows the preferred style for new modules:
explicit named exports of the page and its Expect class, with the
locator class kept internal.

Existing modules are mixed and are not to be migrated as part of
unrelated work: `AdminCoursesPage`, `AdminCourseDetailsPage`, and
`CourseDetailsPage` use `export *` and also export their locator
classes.

## 7. Fixture-based usage in a test

Source: `tests/auth/login.spec.ts` (shortened)

```ts
import { test, expect } from '@fixtures/combinedFixtures';
import { UserFactory } from '@factories/UserFactory';

test.describe('User authentication', () => {
  test('AT-03: Login persists across reload', async ({
    authController,
    userTestData,
    signInPage,
    dashboardPage,
    dashboardPageExpect,
    headerExpect,
    cookiesExpect,
  }) => {
    const user = UserFactory.create();

    // ...

    await test.step('Log in with valid credentials', async () => {
      await signInPage.open();
      await signInPage.login(user);
    });
```

Source: `tests/admin/course-management.spec.ts` (shortened)

```ts
    const courseId = await courseTestData.createCourse(course);

    await test.step('Open existing course', async () => {
      await adminCourseDetailsPage.openCourse(courseId);
      await adminCourseDetailsPageExpect.expectCourseData(course);
    });

    await test.step('Edit course and save changes', async () => {
      await adminCourseDetailsPage.fillCourseForm(updatedCourse);

      const [response] = await Promise.all([
        network.waitForResponse(`/api/courses/${courseId}`, 'PATCH'),
        adminCourseDetailsPage.saveCourse(),
      ]);

      expect(response.status()).toBe(200);
```

Demonstrates:

- Pages arrive as fixtures; the test never calls `new SignInPage(...)`.
- Test data comes from factories and is passed into page actions.
- The network listener and response assertions stay in the test; the
  page only provides `saveCourse()`.
