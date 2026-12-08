# Component Example: Header

`Header` is the only reusable UI component currently implemented in the
Dojo LMS E2E framework. All excerpts are copied from the source file
named above them. Excerpts marked **shortened** omit unrelated lines.

Always re-read the current source before relying on an excerpt.

## 1. Actions

Source: `app/ui/components/Header/Header.ts` (complete file)

```ts
import { Page } from '@playwright/test';
import { HeaderLocators } from './HeaderLocators';

export class Header {
  public readonly locators: HeaderLocators;

  constructor(public readonly page: Page) {
    this.locators = new HeaderLocators(page);
  }

  async logout(): Promise<void> {
    await this.locators.logoutButton.click();
  }
}
```

Demonstrates: the component mirrors a Page Object without extending
`BasePage`. It receives `Page`, owns its locator class, and exposes only
user actions. It has no `url` and no navigation methods.

## 2. Locators

Source: `app/ui/components/Header/HeaderLocators.ts` (complete file)

```ts
import { Locator, Page } from '@playwright/test';

export class HeaderLocators {
  readonly root: Locator;
  readonly coursesLink: Locator;
  readonly signInLink: Locator;
  readonly signUpLink: Locator;
  readonly logoutButton: Locator;
  readonly myLearningLink: Locator;
  readonly manageCoursesLink: Locator;
  readonly userName: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('navigation', {
      name: 'Головна навігація',
      exact: true,
    });

    this.logoutButton = this.root.getByRole('button', {
      name: 'Вийти',
      exact: true,
    });

    this.coursesLink = this.root.getByRole('link', {
      name: 'Курси',
      exact: true,
    });
    this.signInLink = this.root.getByRole('link', {
      name: 'Увійти',
      exact: true,
    });
    this.signUpLink = this.root.getByRole('link', {
      name: 'Зареєструватися',
      exact: true,
    });

    this.myLearningLink = this.root.getByRole('link', {
      name: 'Моє навчання',
      exact: true,
    });

    this.manageCoursesLink = this.root.getByRole('link', {
      name: 'Керування курсами',
      exact: true,
    });

    this.userName = this.root.locator('span.username');
  }
}
```

Demonstrates:

- The component root is resolved from `page` inside the locator class.
  The `Header` constructor does not accept a root `Locator`.
- Every other locator is scoped to `root`, so only elements inside the
  main navigation landmark can match, even if the page contains other
  elements with the same accessible name.
- `userName` uses the CSS selector `span.username` inside the root.

## 3. Assertions

Source: `app/ui/components/Header/HeaderExpect.ts` (complete file)

```ts
import { expect } from '@playwright/test';
import { Header } from './Header';

export class HeaderExpect {
  constructor(private readonly header: Header) {}

  async expectLogoutButtonVisible(): Promise<void> {
    await expect(this.header.locators.logoutButton).toBeVisible();
  }

  async expectGuestHeader(): Promise<void> {
    await expect(this.header.locators.coursesLink).toBeVisible();
    await expect(this.header.locators.signInLink).toBeVisible();
    await expect(this.header.locators.signUpLink).toBeVisible();
    await expect(this.header.locators.myLearningLink).toBeHidden();
    await expect(this.header.locators.logoutButton).toBeHidden();
    await expect(this.header.locators.manageCoursesLink).toBeHidden();
    await expect(this.header.locators.userName).toBeHidden();
  }

  async expectStudentHeader(userName: string): Promise<void> {
    await this.expectAuthenticatedHeader(userName);
    await expect(this.header.locators.manageCoursesLink).toBeHidden();
  }

  async expectAdminHeader(userName: string): Promise<void> {
    await this.expectAuthenticatedHeader(userName);
    await expect(this.header.locators.manageCoursesLink).toBeVisible();
  }

  private async expectAuthenticatedHeader(userName: string): Promise<void> {
    await expect(this.header.locators.coursesLink).toBeVisible();
    await expect(this.header.locators.signInLink).toBeHidden();
    await expect(this.header.locators.signUpLink).toBeHidden();
    await expect(this.header.locators.myLearningLink).toBeVisible();
    await this.expectLogoutButtonVisible();
    await expect(this.header.locators.userName).toBeVisible();
    await expect(this.header.locators.userName).toHaveText(userName);
  }
}
```

Demonstrates:

- The constructor receives the `Header` component.
- Each role state (guest, student, admin) is asserted completely,
  including elements that must be hidden, not only visible ones.
- A `private` helper holds the shared authenticated checks; the public
  methods add the role-specific difference.
- The user name is a parameter from the test, asserted with
  `toHaveText`.

## 4. Exports

Source: `app/ui/components/Header/index.ts` (complete file)

```ts
export * from './Header';
export * from './HeaderExpect';
```

Source: `app/ui/components/index.ts` (complete file)

```ts
export * from './Header';
```

`HeaderLocators` is not exported; consumers reach the locators through
`header.locators`. The local barrel uses `export *`. For a new
component module, prefer explicit named exports (see
`playwright-project-structure`); do not migrate this file as part of
unrelated work.

## 5. Composition in BasePage

Source: `app/ui/pages/BasePage.ts` (shortened)

```ts
import { Header } from '@ui/components';

export abstract class BasePage {
  abstract url: string;

  readonly header: Header;

  constructor(public readonly page: Page) {
    this.header = new Header(page);
  }
```

Dependency direction: `pages -> components`. `Header` does not import
any page. Keep this direction for any future component.

## 6. Fixture registration

Source: `app/fixtures/uiFixtures.ts` (shortened)

```ts
import { Header, HeaderExpect } from '@ui/components';

// ...

  header: async ({ page }, use) => {
    await use(new Header(page));
  },

  headerExpect: async ({ header }, use) => {
    await use(new HeaderExpect(header));
  },
```

`headerExpect` is built from the `header` fixture, which is a separate
`Header` instance from the `header` property of any Page Object. Both
wrap the same `Page`, so they locate the same elements.

## 7. Usage in a test

Source: `tests/auth/logout.spec.ts` (shortened)

<!-- prettier-ignore -->
```ts
    await test.step('Verify authenticated state', async () => {
      await dashboardPage.open();
      await dashboardPageExpect.expectDashboardDisplayed(
        authenticatedStudent.name,
      );
      await headerExpect.expectStudentHeader(authenticatedStudent.name);
    });

    // ...

    await test.step('Log out and verify API response', async () => {
      const [response] = await Promise.all([
        network.waitForResponse('/api/auth/sign-out', 'POST'),
        dashboardPage.header.logout(),
      ]);

      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual({ ok: true });
    });

    await test.step('Verify logged-out state', async () => {
      await signInPageExpect.expectUrl();
      await headerExpect.expectGuestHeader();
      await cookiesExpect.expectSessionCookieAbsent();
    });
```

Demonstrates:

- The action is reached through the page: `dashboardPage.header.logout()`.
- The assertions are reached through the fixture: `headerExpect`.
- The network response check stays in the test.

`tests/auth/role-navigation.spec.ts` uses `expectGuestHeader`,
`expectStudentHeader`, and `expectAdminHeader` for the three roles.

## Separation summary

| Concern    | Location            | Accessed by tests through           |
| ---------- | ------------------- | ----------------------------------- |
| Actions    | `Header.ts`         | `<page>.header.<action>()`          |
| Locators   | `HeaderLocators.ts` | Not directly; used by Header/Expect |
| Assertions | `HeaderExpect.ts`   | `headerExpect` fixture              |

Not implemented: `BaseComponent`, `Footer`, or any other component
class. Do not reference them as existing code.
