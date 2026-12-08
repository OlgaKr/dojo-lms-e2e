# Fixture Examples

Real excerpts from the Dojo LMS E2E framework. Each code block names its
source file. **Complete** means the whole file; **shortened** means
unrelated lines were removed, and each removal is marked with a
`// ...` line. Every other line is copied from the named file.

Always re-read the current source before relying on an excerpt.

## 1. Page Object and Expect fixtures

Source: `app/fixtures/uiFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
import { test as base, expect } from '@playwright/test';
import {
  CatalogPage,
  CatalogPageExpect,
// ...
} from '@ui/pages';
// ...
import { Header, HeaderExpect } from '@ui/components';
// ...
type UiFixtures = {
  catalogPage: CatalogPage;
  catalogPageExpect: CatalogPageExpect;
  signUpPage: SignUpPage;
// ...
  header: Header;
  headerExpect: HeaderExpect;
// ...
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
// ...
  header: async ({ page }, use) => {
    await use(new Header(page));
  },

  headerExpect: async ({ header }, use) => {
    await use(new HeaderExpect(header));
  },
// ...
});
```

Source: `app/ui/pages/BasePage.ts` (shortened)

<!-- prettier-ignore -->
```ts
export abstract class BasePage {
  abstract url: string;

  readonly header: Header;

  constructor(public readonly page: Page) {
    this.header = new Header(page);
  }
// ...
}
```

Demonstrates: typed fixture members, a Page Object built from the
built-in `page` fixture, an Expect class built from its Page Object
fixture, and a page without an Expect class (`signUpPage`). The
`header` fixture is a separate `Header` instance from the one each page
creates in `BasePage`; both wrap the same `Page`.

## 2. Independent API context

Source: `app/fixtures/apiFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
  apiContext: async ({ baseURL }, use) => {
    const apiContext = await createApiContext(baseURL);

    try {
      await use(apiContext);
    } finally {
      await apiContext.dispose();
    }
  },
```

Source: `app/helpers/createApiContext.ts` (complete)

<!-- prettier-ignore -->
```ts
import { request } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

type StorageState = Awaited<ReturnType<APIRequestContext['storageState']>>;

export async function createApiContext(
  baseURL: string | undefined,
  storageState?: StorageState,
): Promise<APIRequestContext> {
  if (!baseURL) {
    throw new Error('baseURL is not configured');
  }

  return request.newContext({
    baseURL,
    extraHTTPHeaders: {
      Origin: new URL(baseURL).origin,
    },
    failOnStatusCode: false,
    storageState,
  });
}
```

Demonstrates: a fixture that owns an independent `APIRequestContext`.
The context is created before `try`, used during `use`, and disposed in
`finally` even when the test fails. Every API context in the framework
is created this way (`guestApiContext`, `adminApiContext`,
`studentApiContext`, and the `adminSession` sign-in context).

## 3. Controller dependency injection

Source: `app/fixtures/apiFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
  guestCourseController: async ({ guestApiContext }, use) => {
    await use(new CourseController(guestApiContext));
  },
```

Source: `app/fixtures/apiAuthFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
  adminCourseController: async ({ adminApiContext }, use) => {
    await use(new CourseController(adminApiContext));
  },
```

Source: `app/fixtures/dataFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
  studentCourseController: async (
    { studentApiContext, authenticatedApiStudent: _authenticatedApiStudent },
    use,
  ) => {
    await use(new CourseController(studentApiContext));
  },
```

Demonstrates: the same `CourseController` class exposed for three
roles through three contexts. Controller fixtures borrow a context and
have no teardown; the context fixture disposes it.

## 4. Worker-scoped fixture

Source: `app/fixtures/apiAuthFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
type WorkerAuthFixtures = {
  adminSession: {
    user: User;
    storageState: Awaited<ReturnType<APIRequestContext['storageState']>>;
  };
};

export const test = base.extend<ApiAuthFixtures, WorkerAuthFixtures>({
  adminSession: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use, workerInfo) => {
      const baseURL = workerInfo.project.use.baseURL;
      const adminContext = await createApiContext(baseURL);

      try {
        const auth = new AuthController(adminContext);
        const response = await auth.signIn(users.admin);

        expect(response.status()).toBe(200);

        const { user }: AuthResponse = await response.json();
        expect(user.role).toBe('ADMIN');

        const storageState = await adminContext.storageState();

        await use({ user, storageState });
      } finally {
        await adminContext.dispose();
      }
    },
    { scope: 'worker' },
  ],

  adminApiContext: async ({ baseURL, adminSession }, use) => {
    const adminApiContext = await createApiContext(
      baseURL,
      adminSession.storageState,
    );

    try {
      await use(adminApiContext);
    } finally {
      await adminApiContext.dispose();
    }
  },

  authenticatedApiAdmin: async ({ adminSession }, use) => {
    await use(adminSession.user);
  },
// ...
});
```

Demonstrates:

- **Scope**: `{ scope: 'worker' }`, declared in the second generic type.
  The administrator signs in once per worker. It cannot use the
  test-scoped `baseURL` fixture, so it reads
  `workerInfo.project.use.baseURL`.
- **Authentication**: `users.admin` is a getter in `app/data/users.ts`
  that reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` through
  `getRequiredEnv`. Values are never shown or logged.
- **Setup validations**: status `200` and role `ADMIN`.
- **Storage state**: captured in memory and shared with tests as data;
  nothing is written to disk.
- **Ownership**: `adminSession` disposes only its own sign-in context,
  inside `finally`, so it is released even if sign-in validation fails.
  Each test gets its own `adminApiContext` from the stored state and
  disposes it after the test.

## 5. Dependent student fixtures

Source: `app/fixtures/apiAuthFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
  studentApiContext: async ({ baseURL }, use) => {
    const studentApiContext = await createApiContext(baseURL);

    try {
      await use(studentApiContext);
    } finally {
      await studentApiContext.dispose();
    }
  },
```

Source: `app/fixtures/dataFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
  authenticatedApiStudent: async ({ studentApiContext, userTestData }, use) => {
    const auth = new AuthController(studentApiContext);
    const user = await userTestData.createUser(auth, UserFactory.create());

    await use(user);
  },

  studentCourseController: async (
    { studentApiContext, authenticatedApiStudent: _authenticatedApiStudent },
    use,
  ) => {
    await use(new CourseController(studentApiContext));
  },
```

Source: `app/data/UserTestData.ts` (shortened)

<!-- prettier-ignore -->
```ts
  async createUser(
    authController: AuthController,
    data: UserRegistrationData,
  ): Promise<User> {
    const response = await authController.signUp(data);
    const user = await this.trackCreatedUser(response, data.email);

    expect(response.status()).toBe(201);

    if (!user) {
      throw new Error('User registration did not return a created user');
    }

    expect(user.role).toBe('STUDENT');

    return user;
  }
```

Demonstrates: `studentApiContext` starts anonymous. Signing up through
it registers a unique student; the session cookie set by the sign-up
response authenticates the context (inference from the cookie-based
design, consistent with AT-31.2). `studentCourseController` destructures
`authenticatedApiStudent` only for ordering, which guarantees that the
student exists and the context is authenticated before the controller
is created. The user is tracked inside `createUser` and deleted by
`userTestData` cleanup; `authenticatedApiStudent` has no teardown.

## 6. Browser authentication

Source: `app/fixtures/uiAuthFixtures.ts` (complete)

<!-- prettier-ignore -->
```ts
import { test as base } from './combinedFixtures';
import type { User } from '@api/types/user.types';

type UiAuthFixtures = {
  authenticatedStudent: User;
  authenticatedAdmin: User;
};

export const test = base.extend<UiAuthFixtures>({
  authenticatedStudent: async (
    { authenticatedApiStudent, studentApiContext, context },
    use,
  ) => {
    const state = await studentApiContext.storageState();

    await context.setStorageState(state);

    await use(authenticatedApiStudent);
  },

  authenticatedAdmin: async (
    { authenticatedApiAdmin, adminApiContext, context },
    use,
  ) => {
    const state = await adminApiContext.storageState();

    await context.setStorageState(state);

    await use(authenticatedApiAdmin);
  },
});

export { expect } from '@playwright/test';
```

Source: `tests/admin/course-creation.spec.ts` (shortened)

<!-- prettier-ignore -->
```ts
  test('AT-09: Admin creates a new draft course', async ({
    authenticatedAdmin: _authenticatedAdmin,
    adminCoursesPage,
    adminCoursesPageExpect,
```

Source: `tests/catalog/catalog-visibility.spec.ts` (shortened)

<!-- prettier-ignore -->
```ts
  test.beforeEach(
    async ({
      catalogVisibilityData: _catalogVisibilityData,
      cookiesExpect,
    }) => {
      await cookiesExpect.expectSessionCookieAbsent();
    },
  );
```

Demonstrates: authentication is transferred by copying API storage
state into the test's browser context with `context.setStorageState`.
There is no `storageState` fixture override and no `useAdminSession`
option. A test requests `authenticatedAdmin` only for its side effect
(aliased to `_authenticatedAdmin`); Page Object fixtures are unchanged.
A guest test requests no authenticated fixture, and the browser has no
session cookie.

## 7. Test data manager fixture

Source: `app/fixtures/dataFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
  courseTestData: async (
    { adminCourseController, adminChapterController },
    use,
  ) => {
    const courseTestData = new CourseTestData(
      adminCourseController,
      adminChapterController,
    );

    try {
      await use(courseTestData);
    } finally {
      await courseTestData.cleanup();
    }
  },
```

Source: `app/data/CourseTestData.ts` (shortened)

<!-- prettier-ignore -->
```ts
  trackCourse(courseId: string): void {
    this.courseIds.push(courseId);
  }
// ...
  async cleanup(): Promise<void> {
    try {
      for (const courseId of this.courseIds) {
        try {
          const response = await this.courseController.deleteCourse(courseId);

          expect
            .soft(
              [200, 404],
              `Cleanup: unexpected response status for course ${courseId}`,
            )
            .toContain(response.status());
        } catch {
          expect
            .soft(false, `Cleanup: request failed for course ${courseId}`)
            .toBe(true);
        }
      }
    } finally {
      this.courseIds = [];
    }
  }
```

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
```

Source: `tests/auth/registration.api.spec.ts` (shortened)

<!-- prettier-ignore -->
```ts
        const response = await authController.signUp(duplicateUser);

        await userTestData.trackCreatedUser(response, duplicateUser.email);

        expect(response.status()).toBe(409);
```

Demonstrates: the fixture owns the manager, injects admin controllers,
and runs cleanup in `finally`. Cleanup is soft: it accepts `200` or
`404`, records request failures, continues, and clears the list. A
course created through the UI is tracked with `trackCourse` once its ID
is known. `trackCreatedUser` is called before the status assertion, so
an unexpected `201` would still be tracked and deleted.

## 8. Automatic console monitoring

Source: `app/fixtures/uiFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
  consoleErrors: void;
  expectedConsoleErrors: string[];
// ...
  expectedConsoleErrors: [[], { option: true }],

  consoleErrors: [
    async ({ page, expectedConsoleErrors }, use) => {
      const errors: string[] = [];

      page.on('console', (message) => {
        if (
          message.type() === 'error' &&
          !expectedConsoleErrors.includes(message.text())
        ) {
          errors.push(message.text());
        }
      });

      page.on('pageerror', (error) => {
        errors.push(error.message);
      });

      await use();

      expect(errors, 'Unexpected browser console errors').toEqual([]);
    },
    { auto: true },
  ],
```

Demonstrates: an automatic (`{ auto: true }`) `void` fixture that runs
for every test in modules containing `uiFixtures`. Listeners are
registered before the test. Console `error` messages are ignored only
when their text exactly equals an entry of `expectedConsoleErrors`;
`pageerror` messages are always collected. The hard assertion runs in
teardown, after `use()`, and fails the test. Listeners are not removed
explicitly.

## 9. Fixture options

Source: `app/fixtures/uiFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
  expectedConsoleErrors: [[], { option: true }],
```

Source: `tests/catalog/catalog-visibility.spec.ts` (shortened)

<!-- prettier-ignore -->
```ts
  test.describe('Draft course access', () => {
    test.use({
      expectedConsoleErrors: [
        'Failed to load resource: the server responded with a status of 404 (Not Found)',
      ],
    });
```

Demonstrates: an option with a default value, overridden for one
describe block whose scenario intentionally opens a missing course.

`expectedConsoleErrors` is the only custom option. `useAdminSession`
does not exist in the framework. The only other `test.use` in the tests
overrides a built-in option:

Source: `tests/auth/logout.spec.ts` (shortened)

<!-- prettier-ignore -->
```ts
test.use({ trace: 'off' });
```

## 10. Fixture composition

Source: `app/fixtures/combinedFixtures.ts` (complete)

<!-- prettier-ignore -->
```ts
import { mergeTests } from '@playwright/test';

import { test as uiTest } from './uiFixtures';
import { test as apiTest } from './dataFixtures';

export const test = mergeTests(uiTest, apiTest);

export { expect } from '@playwright/test';
```

Source: `app/fixtures/apiAuthFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
import { test as base } from './apiFixtures';
// ...
export const test = base.extend<ApiAuthFixtures, WorkerAuthFixtures>({
```

Source: `app/fixtures/dataFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
import { test as base } from './apiAuthFixtures';
// ...
export const test = base.extend<DataFixtures>({
```

Source: `app/fixtures/uiAuthFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
import { test as base } from './combinedFixtures';
// ...
export const test = base.extend<UiAuthFixtures>({
```

Demonstrates: `extend` builds a dependent layer whose fixtures use the
layer below (`dataFixtures` uses admin controllers from
`apiAuthFixtures`). `mergeTests` combines the independent UI set and
API chain without adding fixtures. `uiAuthFixtures` extends the merged
set because its fixtures need both the browser `context` and API
contexts.

## 11. Test consumption

API-only scenario.

Source: `tests/auth/role-access.api.spec.ts` (shortened)

<!-- prettier-ignore -->
```ts
import { test, expect } from '@fixtures/dataFixtures';
// ...
  test('AT-06.4: Student cannot create a course via API', async ({
    authenticatedApiStudent,
    studentCourseController,
  }) => {
    const course = CourseFactory.create();
// ...
      const response = await studentCourseController.createCourse(course);

      expect(response.status()).toBe(403);
```

Combined UI and API scenario, browser not pre-authenticated.

Source: `tests/auth/login.spec.ts` (shortened)

<!-- prettier-ignore -->
```ts
import { test, expect } from '@fixtures/combinedFixtures';
// ...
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

    await test.step('Prepare a new user via API', async () => {
      await userTestData.createUser(authController, user);

      await cookiesExpect.expectSessionCookieAbsent();
    });
```

Authenticated UI scenario.

Source: `tests/auth/logout.spec.ts` (shortened)

<!-- prettier-ignore -->
```ts
import { test, expect } from '@fixtures/uiAuthFixtures';
// ...
  test('AT-05: Logout invalidates server session', async ({
    authenticatedStudent,
    session,
    dashboardPage,
    dashboardPageExpect,
    headerExpect,
    network,
    signInPageExpect,
    cookiesExpect,
  }) => {
    await test.step('Verify authenticated state', async () => {
      await dashboardPage.open();
      await dashboardPageExpect.expectDashboardDisplayed(
        authenticatedStudent.name,
      );
```

Demonstrates: tests only name what they need. Users, contexts,
authentication, and cleanup come from fixtures, so test bodies contain
only business steps and assertions.

## 12. Technical helper fixtures

Source: `app/fixtures/uiFixtures.ts` (shortened)

<!-- prettier-ignore -->
```ts
  network: async ({ page }, use) => {
    await use(new Network(page));
  },

  cookies: async ({ context }, use) => {
    await use(new Cookies(context));
  },
// ...
  cookiesExpect: async ({ cookies }, use) => {
    await use(new CookiesExpect(cookies));
  },
// ...
  session: async ({ context }, use) => {
    await use(new Session(context));
  },
```

Constructor dependencies (verified in `app/helpers/`):

- `Network(page: Page)` — `waitForResponse(endpoint, method)` matches
  the URL pathname and HTTP method.
- `Cookies(context: BrowserContext)` — `getByName(name)`.
- `CookiesExpect(cookies: Cookies)` — `expectSessionCookie()` and
  `expectSessionCookieAbsent()`.
- `Session(context: BrowserContext)` — `save()` and `restore(state)`
  using the browser context's storage state.

Demonstrates: helpers are built from the built-in `page` or `context`
fixtures, or from another helper fixture (`cookiesExpect` from
`cookies`). They own no resources and have no teardown.
