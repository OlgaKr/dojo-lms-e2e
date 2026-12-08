# Expect Class Examples

Real excerpts from the Dojo LMS E2E framework. Excerpts marked
**shortened** omit unrelated lines; everything shown is copied from the
source file named above it.

Always re-read the current source before relying on an excerpt.

Expect classes hold reusable web-first UI assertions. They keep action
methods free of assertions, give tests readable business-level checks,
and keep each expected state defined in one place.

## 1. Constructor dependencies and simple assertions

Source: `app/ui/pages/SignInPage/SignInPageExpect.ts` (complete file)

```ts
import { expect } from '@playwright/test';
import { SignInPage } from './SignInPage';

export class SignInPageExpect {
  constructor(private readonly signInPage: SignInPage) {}

  async expectUrl(): Promise<void> {
    await expect(this.signInPage.page).toHaveURL(/\/sign-in$/);
  }
}
```

Demonstrates:

- The constructor receives the Page Object, not a raw `Page`, as a
  `private readonly` parameter named after the page.
- `expect` is imported from `@playwright/test`.
- The public `page` from `BasePage` is used for URL assertions.
- Method names start with `expect` and return `Promise<void>`.

Locator-based simple assertions access locators through the page.

Source: `app/ui/pages/CatalogPage/CatalogPageExpect.ts` (shortened)

```ts
  async expectHeading(): Promise<void> {
    await expect(this.catalogPage.locators.heading).toBeVisible();
  }
```

## 2. Parameterized assertions

Source: `app/ui/pages/CatalogPage/CatalogPageExpect.ts` (shortened)

```ts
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
```

Source: `app/ui/pages/AdminCourseDetailsPage/AdminCourseDetailsPageExpect.ts`
(shortened)

```ts
  async expectUrl(courseId: string): Promise<void> {
    await expect(this.adminCourseDetailsPage.page).toHaveURL(
      `/admin/courses/${courseId}`,
    );
  }
```

Demonstrates:

- Expected values come from the test as arguments.
- Absence is asserted with `toHaveCount(0)`.
- Text with a variable part is asserted with the full expected string,
  not a partial match.

## 3. Multiple meaningful conditions

Source: `app/ui/pages/AdminCourseDetailsPage/AdminCourseDetailsPageExpect.ts`
(shortened)

```ts
  async expectCourseData(course: CourseData): Promise<void> {
    const locators = this.adminCourseDetailsPage.locators;

    await expect(locators.titleInput).toHaveValue(course.title);
    await expect(locators.descriptionInput).toHaveValue(course.description);
    await expect(locators.categoryInput).toHaveValue(course.category);

    await expect(locators.publishedCheckbox).toBeChecked({
      checked: course.published,
    });
  }
```

Source: `app/ui/pages/AdminCoursesPage/AdminCoursesPageExpect.ts`
(shortened)

```ts
  async expectCourseStatus(title: string, status: string): Promise<void> {
    const row = this.adminCoursesPage.locators.courseRow(title);

    await expect(row).toBeVisible();
    await expect(row.getByText(status, { exact: true })).toBeVisible();
  }
```

Source: `app/ui/pages/DashboardPage/DashboardPageExpect.ts` (shortened)

```ts
  async expectWelcomeMessage(userName: string): Promise<void> {
    await expect(this.dashboardPage.locators.welcomeMessage).toHaveText(
      `Вітаємо, ${userName}. Продовжуйте з того місця, де зупинилися.`,
    );
  }

  async expectDashboardDisplayed(userName: string): Promise<void> {
    await this.expectUrl();
    await this.expectHeading();
    await this.expectWelcomeMessage(userName);
  }
```

Demonstrates:

- `expectCourseData` takes a typed `CourseData` object and checks every
  field precisely, including `toBeChecked({ checked })` for both
  states.
- `expectCourseStatus` scopes a check inside a parameterized row.
  Note: `getByText(status, { exact: true })` is created inside the
  Expect class, not in the locator class. This is the existing
  implementation.
- `expectDashboardDisplayed` composes smaller Expect methods into one
  page-state assertion.

Header uses a private helper for the shared part of the authenticated
state; see [ExampleComponent.md](ExampleComponent.md).

## 4. Iteration and collection logic inside Expect methods

Source: `app/ui/pages/CourseDetailsPage/CourseDetailsPageExpect.ts`
(shortened)

```ts
  async expectProgram(chapterTitles: string[]): Promise<void> {
    const expectedItems = chapterTitles.map(
      (title, index) => `${String(index + 1).padStart(2, '0')} / ${title}`,
    );

    await expect(this.courseDetailsPage.locators.programHeading).toBeVisible();

    await expect(this.courseDetailsPage.locators.programItems).toHaveText(
      expectedItems,
    );
  }
```

Source: `app/ui/pages/CatalogPage/CatalogPageExpect.ts` (shortened)

```ts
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

  // ...

  async expectOwnCourses(prefix: string, titles: string[]): Promise<void> {
    await expect
      .poll(async () => {
        const actual =
          await this.catalogPage.locators.courseTitles.allTextContents();

        return actual.filter((title) => title.startsWith(prefix)).sort();
      })
      .toEqual([...titles].sort());
  }
```

Demonstrates:

- Data transformation (`map`, `sort`, `filter`) lives in the Expect
  class, keeping loops out of test bodies.
- `toHaveText(array)` asserts an ordered list exactly.
- `expect.poll` retries a computed, order-independent comparison
  until the list settles.
- `toHaveURL` with a predicate checks query parameters, treating a
  missing parameter as an empty string.
- `expectOwnCourses` limits the comparison to courses created by the
  current test (identified by a unique prefix), so shared seed data
  does not affect the result.

There is no conditional branching on application state inside existing
Expect methods. Do not add branches that pass in more than one state.

## 5. Fixture registration

Source: `app/fixtures/uiFixtures.ts` (shortened)

```ts
type UiFixtures = {
  catalogPage: CatalogPage;
  catalogPageExpect: CatalogPageExpect;
  // ...
};

export const test = base.extend<UiFixtures>({
  catalogPage: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },

  catalogPageExpect: async ({ catalogPage }, use) => {
    await use(new CatalogPageExpect(catalogPage));
  },
```

Demonstrates: the Expect fixture depends on the page fixture, so in a
single test `catalogPage` and `catalogPageExpect` share the same Page
Object instance. Every existing page Expect class follows this pattern;
`SignUpPage` has no Expect class and therefore no Expect fixture.

## 6. A test consuming Expect fixtures

Source: `tests/catalog/catalog-filters.spec.ts` (shortened)

<!-- prettier-ignore -->
```ts
  for (const testCase of data.testCases) {
    test(`AT-08.2: ${testCase.name}`, async ({
      catalogPage,
      catalogPageExpect,
    }) => {
      await test.step('Apply filters', async () => {
        await catalogPage.applyFilters(testCase.query, testCase.category);
      });

      await test.step('Verify search results', async () => {
        await catalogPageExpect.expectFiltersInUrl(
          testCase.query,
          testCase.category,
        );

        await catalogPageExpect.expectCourses(testCase.expected);
      });
    });
  }
```

Demonstrates: actions through the page fixture, assertions through the
Expect fixture, and expected values from a dataset in `app/data`.

## 7. One-time assertions that stay in the test

Source: `tests/admin/course-creation.spec.ts` (shortened)

<!-- prettier-ignore -->
```ts
        const [response] = await Promise.all([
          network.waitForResponse('/api/courses', 'POST'),
          adminCoursesPage.submitCourseForm(),
        ]);

        expect(response.status()).toBe(201);

        const { id }: CreatedResourceResponse = await response.json();
        expect(id).toBeTruthy();

        courseTestData.trackCourse(id);

        expect(response.request().postDataJSON()).toEqual(course);
```

Demonstrates: assertions on a specific network response belong to the
scenario and stay in the test. They are not UI state and are not
reused, so they do not belong in an Expect class or a Page Object.

## Why assertions do not belong in action methods

- An action such as `saveCourse()` is reused in positive and negative
  scenarios; an assertion inside it would fix one expected outcome.
- Tests remain explicit about what is verified at each step.
- Failures point to an `expect...` call, which separates "the action
  failed" from "the result was wrong".
