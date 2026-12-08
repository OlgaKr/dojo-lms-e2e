---
name: playwright-fixtures
description: Create, extend, and use Playwright Test fixtures in the Dojo LMS E2E framework. Use when adding or changing fixtures, choosing which fixture module a test imports, wiring dependency injection for Page Objects, Expect classes, controllers, and helpers, composing fixture modules with extend and mergeTests, handling API and browser authentication, managing setup, teardown, and test data lifecycle, or using fixture options such as expectedConsoleErrors.
---

# Playwright Fixtures

## Purpose

Create, extend, and use fixtures within the existing Dojo LMS E2E
framework. Fixtures provide:

- **Dependency injection**: tests declare what they need by name.
- **Test isolation**: test-scoped fixtures are created per test.
- **Reusable setup and teardown** around `await use(value)`.
- **Construction** of Page Objects, Expect classes, and controllers.
- **Authentication** of API request contexts and browser contexts.
- **Test data lifecycle**: managers that create, track, and clean up.
- **Automatic technical checks**: browser console error monitoring.

Follow AGENTS.md and the `playwright-project-structure` skill. Use
`page-object-creator` for UI classes and `api-controller-creator` for
controllers; this skill covers only how they are wired into fixtures.

Reuse existing fixtures before creating new ones. Do not introduce new
fixture modules, a merged index, or other fixture abstractions.

Official documentation: https://playwright.dev/docs/test-fixtures.
Consult it whenever fixture semantics (scope, ordering, options,
`mergeTests`, automatic fixtures, timeouts) are uncertain. Do not guess.

Detailed source excerpts are in
[references/fixtures-example.md](references/fixtures-example.md).

In this skill, **verified** means read in the current source;
**inference** marks behavior derived from source plus Playwright
semantics but not observed at runtime; **recommendation** marks
guidance that is not an existing implementation.

## Fixture Module Architecture

All modules are in `app/fixtures/`.

| Module                | Responsibility (verified)                                                                                                                                                          |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apiFixtures.ts`      | Two unauthenticated API contexts (`apiContext`, `guestApiContext`) and controllers built on them                                                                                   |
| `apiAuthFixtures.ts`  | Worker-scoped `adminSession`; per-test `adminApiContext`, `authenticatedApiAdmin`, admin controllers; the unauthenticated `studentApiContext`                                      |
| `dataFixtures.ts`     | Test data managers (`courseTestData`, `userTestData`) with cleanup, student registration (`authenticatedApiStudent`), student controllers, scenario data (`catalogVisibilityData`) |
| `uiFixtures.ts`       | Page Objects, Expect classes, `header`/`headerExpect`, technical helpers, automatic `consoleErrors`, and the `expectedConsoleErrors` option                                        |
| `combinedFixtures.ts` | `mergeTests(uiFixtures, dataFixtures)`; no fixtures of its own                                                                                                                     |
| `uiAuthFixtures.ts`   | Extends `combinedFixtures` with `authenticatedStudent` and `authenticatedAdmin` (browser authentication)                                                                           |

Every module re-exports `expect` from `@playwright/test`.

```text
apiFixtures ──extend──> apiAuthFixtures ──extend──> dataFixtures ──┐
                                                                   ├─mergeTests─> combinedFixtures ──extend──> uiAuthFixtures
                                                  uiFixtures ──────┘
```

`A ──extend──> B` means module B calls `A.extend(...)`: B contains all
of A's fixtures and adds its own, and B's fixtures may depend on A's.
`──mergeTests──>` means `combinedFixtures` merges the two fixture sets
without adding fixtures. `@playwright/test` is the base of
`apiFixtures` and `uiFixtures`.

- Use `extend` for a **dependent layer**: the new fixtures need
  fixtures from the layer below (for example, `dataFixtures` needs
  `adminCourseController` from `apiAuthFixtures`).
- Use `mergeTests` to combine **independent** sets: `uiFixtures` and
  the API chain do not depend on each other.
- `uiAuthFixtures` extends the merged module because its fixtures need
  both sides (`context` from the browser, API contexts from the chain).

Preserve this composition order and the inherited dependencies. Do not
restructure modules or add a merged index.

## Selecting the Fixture Module

Import `test` and `expect` from the module that provides the fixtures
the test needs. A fixture is **defined** in one module and **inherited**
by every module downstream of it.

| Scenario                                                    | Import from                    | Existing examples                                                                           |
| ----------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------- |
| API only (controllers, `authenticatedApiStudent`, managers) | `@fixtures/dataFixtures`       | all `tests/**/*.api.spec.ts`                                                                |
| UI only, no API or data                                     | `@fixtures/uiFixtures`         | `tests/smoke/health.spec.ts`                                                                |
| UI plus API or data, browser not pre-authenticated          | `@fixtures/combinedFixtures`   | `tests/auth/login.spec.ts`, `tests/auth/registration.spec.ts`                               |
| Authenticated browser (`authenticatedStudent`/`Admin`)      | `@fixtures/uiAuthFixtures`     | `tests/admin/*.spec.ts`, `tests/auth/logout.spec.ts`, `tests/auth/role-navigation.spec.ts`  |
| Admin or student API context                                | `dataFixtures` (or downstream) | `adminApiContext`/`studentApiContext` are defined in `apiAuthFixtures` and inherited        |
| Test data managers                                          | `dataFixtures` (or downstream) | `courseTestData` in `tests/catalog/catalog-filters.spec.ts` (imported via `uiAuthFixtures`) |

Observations (verified):

- No test imports `apiFixtures` or `apiAuthFixtures` directly.
- `tests/catalog/*.spec.ts` (UI) import `uiAuthFixtures` but request no
  authenticated fixture; `uiAuthFixtures` is a superset of
  `combinedFixtures`, so this works. Do not change existing imports as
  part of unrelated work.
- Tests do not all import from the same module. Choose by actual
  dependencies; a downstream module is acceptable when it is the
  established import for that test area.

## Fixture Inventory

All fixtures are test-scoped and lazy unless stated otherwise. Only one
fixture is automatic and only one is an option.

### `apiFixtures.ts`

| Fixture                                                   | Dependencies      | Ownership / teardown                                  |
| --------------------------------------------------------- | ----------------- | ----------------------------------------------------- |
| `apiContext`                                              | `baseURL`         | Creates via `createApiContext`; disposes in `finally` |
| `guestApiContext`                                         | `baseURL`         | Same as above; separate instance for guest requests   |
| `authController`, `courseController`, `chapterController` | `apiContext`      | Wraps the context; no teardown                        |
| `guestCourseController`, `guestUserController`            | `guestApiContext` | Wraps the context; no teardown                        |

`courseController` and `chapterController` currently have no consumer
in `tests/` (verified by search).

### `apiAuthFixtures.ts`

| Fixture                                                                  | Scope  | Dependencies                     | Ownership / teardown                                                  |
| ------------------------------------------------------------------------ | ------ | -------------------------------- | --------------------------------------------------------------------- |
| `adminSession` `{ user, storageState }`                                  | worker | `workerInfo.project.use.baseURL` | Owns a sign-in context; disposes it in `finally` when the worker ends |
| `adminApiContext`                                                        | test   | `baseURL`, `adminSession`        | New context from the stored state; disposes in `finally`              |
| `authenticatedApiAdmin` (`User`)                                         | test   | `adminSession`                   | Exposes `adminSession.user`; owns nothing                             |
| `studentApiContext`                                                      | test   | `baseURL`                        | Unauthenticated context; disposes in `finally`                        |
| `adminCourseController`, `adminChapterController`, `adminUserController` | test   | `adminApiContext`                | Wraps the context; no teardown                                        |

### `dataFixtures.ts`

| Fixture                                            | Dependencies                                      | Ownership / teardown                                                           |
| -------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------ |
| `courseTestData` (`CourseTestData`)                | `adminCourseController`, `adminChapterController` | Owns the manager; calls `cleanup()` in `finally`                               |
| `userTestData` (`UserTestData`)                    | `adminUserController`                             | Owns the manager; calls `cleanup()` in `finally`                               |
| `authenticatedApiStudent` (`User`)                 | `studentApiContext`, `userTestData`               | Registers a student; no own teardown, the user is cleaned up by `userTestData` |
| `studentCourseController`, `studentUserController` | `studentApiContext`, `authenticatedApiStudent`    | Wraps the authenticated context; no teardown                                   |
| `catalogVisibilityData`                            | `courseTestData`                                  | Creates courses and chapters; cleanup via `courseTestData`                     |

### `uiFixtures.ts`

| Fixture                                  | Dependencies                    | Notes                                              |
| ---------------------------------------- | ------------------------------- | -------------------------------------------------- |
| `<pageName>` for each Page Object        | `page`                          | `catalogPage`, `signUpPage`, `adminCoursesPage`, … |
| `<pageName>Expect` for each Expect class | its Page Object fixture         | `SignUpPage` has no Expect fixture                 |
| `header`, `headerExpect`                 | `page`; `header`                | Standalone Header instance                         |
| `network`                                | `page`                          | `Network` helper                                   |
| `cookies`, `cookiesExpect`               | `context`; `cookies`            | `Cookies`, `CookiesExpect`                         |
| `session`                                | `context`                       | `Session` helper                                   |
| `expectedConsoleErrors` (`string[]`)     | none                            | **Option**, default `[]`                           |
| `consoleErrors` (`void`)                 | `page`, `expectedConsoleErrors` | **Automatic**; asserts in teardown                 |

### `uiAuthFixtures.ts`

| Fixture                         | Dependencies                                              | Behavior                                              |
| ------------------------------- | --------------------------------------------------------- | ----------------------------------------------------- |
| `authenticatedStudent` (`User`) | `authenticatedApiStudent`, `studentApiContext`, `context` | Copies the student API storage state into the browser |
| `authenticatedAdmin` (`User`)   | `authenticatedApiAdmin`, `adminApiContext`, `context`     | Copies the admin API storage state into the browser   |

There is **no** `useAdminSession` option and **no** override of a
built-in fixture (`storageState`, `context`, `page`) in any module.
Built-in options are overridden only in tests, for example
`test.use({ trace: 'off' })` in `tests/auth/logout.spec.ts`.

## Creating and Extending Fixtures

Existing pattern (verified): each module declares a fixture type and
calls `base.extend<TestFixtures, WorkerFixtures>({ ... })`.

- **Type declarations**: one `type <Module>Fixtures = { name: Type }`
  for test fixtures; worker fixtures in a separate type passed as the
  second generic (`WorkerAuthFixtures` in `apiAuthFixtures.ts`).
- **Lifecycle**: code before `await use(value)` is setup; the test runs
  during `use`; code after it is teardown. Resource-owning fixtures
  wrap `use` in `try { await use(x) } finally { dispose }`.
- **Dependencies**: declare them by destructuring the first argument,
  `async ({ adminApiContext }, use) => ...`. A dependency needed only
  for ordering is destructured with an `_` alias, as in
  `authenticatedApiStudent: _authenticatedApiStudent`.
- **Lazy initialization**: a fixture is set up only when a test, hook,
  or another fixture requests it. Registering a fixture costs nothing
  for tests that do not use it.
- **Test scope** (default): new instance per test, torn down after it.
- **Worker scope**: tuple form `[fn, { scope: 'worker' }]`; one instance
  per worker process. The only one is `adminSession`. Worker fixtures
  cannot depend on test-scoped fixtures, so `adminSession` reads the
  base URL from `workerInfo.project.use.baseURL` instead of `baseURL`.
- **Automatic fixtures**: `[fn, { auto: true }]` run for every test
  even when not requested, an exception to lazy initialization. The
  only one is `consoleErrors`; because it depends on `page`, every test
  importing `uiFixtures`, `combinedFixtures`, or `uiAuthFixtures`
  creates a browser page (inference from Playwright semantics).
- **Options**: `[defaultValue, { option: true }]`, overridden with
  `test.use(...)`. The only one is `expectedConsoleErrors`.

Rules:

- Put `try/finally` around `use` so that a resource created by this
  fixture is released even if the test fails. Create the resource
  before `try`; nothing needs releasing if creation itself throws.
- If setup throws after creating a resource and before `use`, only a
  `try/finally` that already encloses that resource releases it. Do not
  claim teardown recovers anything else. In the current code,
  `adminSession` puts sign-in and its checks inside `try`, so its
  context is disposed on failure; entities created by managers are
  tracked immediately, so partial setup (for example, in
  `catalogVisibilityData`) is still cleaned up by the manager fixture.
- A fixture disposes only what it creates. Controllers never dispose
  contexts; `authenticatedApiStudent` does not delete its user.
- Never call fixture functions manually or construct fixture objects in
  tests.
- Do not add waits, polling, or hidden retries in fixtures.
- Do not make mutable, test-specific data worker-scoped to save time.

## Page Object and Expect Fixture Registration

Workflow in `app/fixtures/uiFixtures.ts` (verified):

1. Import the classes through the barrels: Page Objects and Expects
   from `@ui/pages`, `Header`/`HeaderExpect` from `@ui/components`.
2. Add typed members to `UiFixtures`:
   `catalogPage: CatalogPage; catalogPageExpect: CatalogPageExpect;`.
3. Register the Page Object from the built-in `page`:
   `catalogPage: async ({ page }, use) => { await use(new CatalogPage(page)); }`.
4. Register the Expect class from its Page Object fixture:
   `catalogPageExpect: async ({ catalogPage }, use) => { ... }`.
5. Name fixtures as camelCase class names; keep the Expect fixture next
   to its page fixture.

Not every page needs an Expect class (`SignUpPage` has none). Register
only fixtures that tests need.

`header` is a separate `new Header(page)` and `headerExpect` wraps it.
`BasePage` also creates its own `this.header`. These are distinct
objects wrapping the same Playwright `Page`, so their locators resolve
to the same elements: tests use `headerExpect` for assertions and
`dashboardPage.header.logout()` for actions in page context.

See `page-object-creator` for the classes themselves.

## API Context and Controller Fixtures

`createApiContext(baseURL, storageState?)`
(`app/helpers/createApiContext.ts`, verified):

- Throws `baseURL is not configured` when `baseURL` is missing.
- Calls `request.newContext` with `baseURL`, an `Origin` header equal
  to `new URL(baseURL).origin`, `failOnStatusCode: false`, and the
  optional `storageState`.

General Playwright behavior: `request.newContext()` creates an
**independent** `APIRequestContext` with its own cookie storage; it
must be disposed by its creator. The built-in `request` fixture and
`context.request` are different: `context.request` shares cookies with
the browser context. Project implementation: every API context here is
independent and created by `createApiContext`; browser and API sessions
are bridged only by copying storage state (see Browser authentication).
No fixture uses `page.request` or `context.request`.

| Context             | Defined in        | Authentication                                                          |
| ------------------- | ----------------- | ----------------------------------------------------------------------- |
| `apiContext`        | `apiFixtures`     | None; authenticated if the test signs in or up through `authController` |
| `guestApiContext`   | `apiFixtures`     | None; guest requests                                                    |
| `adminApiContext`   | `apiAuthFixtures` | Created from `adminSession.storageState`                                |
| `studentApiContext` | `apiAuthFixtures` | None until `authenticatedApiStudent` registers through it               |

Controller fixtures (`new XController(context)`) borrow a context; the
context fixture owns and disposes it. The same class is exposed per
role: `CourseController` as `courseController`, `guestCourseController`,
`adminCourseController`, and `studentCourseController`;
`UserController` as `guestUserController`, `adminUserController`, and
`studentUserController`.

When adding a controller fixture, register it in the module that
defines its context **and** any extra authentication dependency:
student controllers live in `dataFixtures` because they depend on
`authenticatedApiStudent`, not in `apiAuthFixtures` where
`studentApiContext` is defined. Follow the `<role><Domain>Controller`
naming. Do not add another authentication architecture.

## Authentication Fixtures

Authentication is cookie-based: a successful sign-in or sign-up stores
a session cookie in the context that sent the request.

### Administrator API authentication

- Credentials: `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables
  (see `.env.example`), read lazily by the `users.admin` getter in
  `app/data/users.ts` through `getRequiredEnv`, which throws when a
  value is missing. `playwright.config.ts` loads `.env` if present.
- `adminSession` (worker scope) creates a context, signs in through
  `AuthController.signIn(users.admin)`, validates status `200` and role
  `ADMIN`, captures `adminContext.storageState()`, and yields
  `{ user, storageState }`. The state is kept in memory only.
- Its own context is disposed in `finally` at worker teardown.
- Each test that needs it gets a fresh `adminApiContext` created from
  that state and disposed after the test; `authenticatedApiAdmin`
  exposes the admin `User`.
- Never print, log, or persist credentials, cookies, or storage state.

### Student API authentication

- `studentApiContext` is created anonymous in `apiAuthFixtures`.
- `authenticatedApiStudent` (`dataFixtures`) creates
  `new AuthController(studentApiContext)` and calls
  `userTestData.createUser(auth, UserFactory.create())`, which signs up
  a unique student, tracks it, and validates `201` and role `STUDENT`.
- Inference from the cookie-based design and AT-31.2: the sign-up
  response sets the session cookie in `studentApiContext`, so that
  context is authenticated afterwards.
- `studentCourseController` and `studentUserController` depend on
  `authenticatedApiStudent`, which guarantees registration happens
  before either controller exists.
- The student is deleted by `userTestData.cleanup()` through the admin
  `UserController`.

### Browser authentication

`uiAuthFixtures.ts` (verified):

- `authenticatedStudent` reads `studentApiContext.storageState()` and
  applies it with `context.setStorageState(state)`, then yields the
  student `User`.
- `authenticatedAdmin` does the same with `adminApiContext` and yields
  `authenticatedApiAdmin`.
- There is no `storageState` fixture override, no `useAdminSession`
  option, and no storage state file on disk. Do not add disk caching.
- Page Object fixtures depend only on `page`; they are unaware of
  authentication. Tests that need a signed-in browser request the
  authenticated fixture, often as `authenticatedAdmin: _authenticatedAdmin`
  when only the side effect is needed.
- Guest scenarios simply do not request an authenticated fixture; the
  browser context stays empty. `catalog-visibility.spec.ts` verifies
  this with `cookiesExpect.expectSessionCookieAbsent()`.
- Inference: the browser shares the server session of the API context
  it was copied from. For the admin, that is the worker's
  `adminSession` session; logging out the admin in the browser could
  invalidate it for later tests in the worker. Avoid that without a
  design change.

No `test.use(...)` in existing tests configures authentication. The
existing uses are `test.use({ trace: 'off' })` and
`test.use({ expectedConsoleErrors: [...] })`.

## Test Data Fixtures and Lifecycle

| Layer             | Responsibility                       | Examples                                                                         |
| ----------------- | ------------------------------------ | -------------------------------------------------------------------------------- |
| Factories         | Generate unique data, no requests    | `UserFactory`, `CourseFactory`, `ChapterFactory`                                 |
| Datasets          | Describe scenario variations         | `app/data/catalogVisibilityTestData.ts`, `catalogTestData.ts`, `authTestData.ts` |
| Controllers       | Send requests, return `APIResponse`  | `CourseController`, `UserController`                                             |
| Managers          | Create, validate, track, clean up    | `CourseTestData`, `UserTestData`                                                 |
| Data fixtures     | Own the manager lifecycle            | `courseTestData`, `userTestData`                                                 |
| Scenario fixtures | Prepare a scenario through a manager | `catalogVisibilityData`                                                          |

Two approaches (verified):

1. **Create through a manager**: `courseTestData.createCourse(data)`,
   `createCourses(list)`, `userTestData.createUser(authController, data)`.
   Managers validate `201` and returned IDs, and track the entity.
2. **Track entities created by the operation under test**:
   - `courseTestData.trackCourse(id)` after a UI creation
     (`tests/admin/course-creation.spec.ts`).
   - `userTestData.trackCreatedUser(response, email)` accepts an
     `APIResponse` or browser `Response`; it tracks only status `201`,
     validates the returned ID and email, and returns the `User` or
     `undefined`. Tests call it **before** asserting the status, so an
     unexpected success is still cleaned up.
   - `userTestData.trackUser(id)` tracks a known ID and ignores
     duplicates. It has no direct test consumer; `trackCreatedUser`
     calls it.

Limitations (verified): `trackCourse` does not deduplicate.
`createChapter` does not track chapters; they are expected to be
removed with their course (inference about the application).

Cleanup (verified): `cleanup()` deletes each tracked ID through the
admin controller, accepts `200` or `404` with `expect.soft`, records a
thrown request as a soft failure, continues, and clears the list in
`finally`. A soft failure marks the test as failed; teardown having run
does not mean cleanup succeeded. Preserve this behavior.

`catalogVisibilityData` creates courses A and B and chapters A1–A3 from
`catalogVisibilityTestData`; the module-level `prefix` is generated
once per module load, and the fixture runs per test.

Teardown order follows dependencies: `courseTestData` and
`userTestData` clean up before `adminApiContext` is disposed, because
they depend on admin controllers. Do not reorder teardown or move
disposal without tracing this graph. Never delete seed data, the
default administrator, or entities not created by the current test.

## Automatic Console Error Monitoring

`consoleErrors` in `uiFixtures.ts` (verified):

- Type `void`, `{ auto: true }`, test-scoped, depends on `page` and
  `expectedConsoleErrors`.
- Registers `page.on('console')` and `page.on('pageerror')` before
  `use()`.
- Collects console messages of type `error` whose text is **not
  exactly equal** to an entry in `expectedConsoleErrors`
  (`Array.includes`, no patterns).
- Collects every `pageerror` message; `expectedConsoleErrors` does not
  apply to them.
- After the test, asserts
  `expect(errors, 'Unexpected browser console errors').toEqual([])`, a
  hard assertion in teardown that fails the test.
- Listeners are not removed explicitly; they live as long as the
  test-scoped page.

`expectedConsoleErrors` defaults to `[]`. Its only consumer is the
`Draft course access` describe in
`tests/catalog/catalog-visibility.spec.ts`, which allows the exact
browser message for a 404 resource. Add an entry only for a specific
error that is expected behavior of the scenario, scoped to the smallest
describe block. Do not add blanket exclusions, pattern matching, or
suppression of unexpected errors.

## Technical Helper Fixtures

| Fixture         | Class (`app/helpers`) | Constructor dependency | Used in                                                                  |
| --------------- | --------------------- | ---------------------- | ------------------------------------------------------------------------ |
| `network`       | `Network`             | `page`                 | `waitForResponse(endpoint, method)` in admin, registration, logout tests |
| `cookies`       | `Cookies`             | `context`              | Through `cookiesExpect`                                                  |
| `cookiesExpect` | `CookiesExpect`       | `cookies` fixture      | Session cookie checks in login, logout, registration, catalog            |
| `session`       | `Session`             | `context`              | `save()`/`restore()` storage state in `logout.spec.ts`                   |

Register the listener before the triggering action, as existing tests
do with `Promise.all`. Keep network interception and response-validation
guidance in the `playwright-network` skill when it is available. Do not
duplicate helper logic in fixtures.

## Assertions in Fixtures

| Kind                           | Where                                  | Existing examples                                                                      |
| ------------------------------ | -------------------------------------- | -------------------------------------------------------------------------------------- |
| Business assertions            | Tests, Expect classes, `CookiesExpect` | Status and body checks in specs                                                        |
| Setup validations              | Fixtures and managers                  | `adminSession` (200, `ADMIN`), `createUser` (201, `STUDENT`), `createCourse` (201, id) |
| Cleanup validations            | Manager `cleanup()` with `expect.soft` | 200 or 404 on delete                                                                   |
| Automatic technical assertions | Automatic fixtures                     | `consoleErrors`                                                                        |

Setup validations are allowed and necessary: they ensure prerequisites
exist. Do not put business assertions in fixtures unrelated to them,
and do not hide the scenario's verification in setup.

## Fixture Design Rules

- Prefer reuse over new fixtures; check inherited fixtures first.
- Keep each fixture's responsibility clear and single.
- Keep test-specific resources test-scoped; use worker scope only when
  justified (as for the shared admin sign-in).
- Never let a worker-scoped fixture depend on a test-scoped one.
- Declare dependencies explicitly, including ordering-only ones.
- Rely on Playwright's dependency-driven setup and reverse teardown.
- Use automatic fixtures sparingly.
- Use an option instead of near-duplicate fixtures when only a value
  differs (recommendation).
- Keep scenarios readable; avoid hidden business actions in fixtures.
- Do not change fixture scope, authentication behavior, or cleanup
  semantics without approval.

## Implementation Workflow

For an approved fixture change:

1. Inspect the relevant fixture modules and their consumers in
   `tests/`.
2. Trace the dependency chain from the test to the resource.
3. Identify reusable fixtures and the defining module (the lowest
   module that has all dependencies).
4. Decide scope, dependencies, resource ownership, and teardown.
5. Add the typed member and the implementation.
6. Update consumers only within the approved scope.
7. Verify fixture relationships and test discovery.
8. Run the checks:

```bash
npm run typecheck
npm run lint
npm run format:check
npx --no-install playwright test --list
```

9. Report actual results and any unverified behavior.

Run automated tests only when authorized and the environment is
available. Before running them, ensure that no manually started E2E
server occupies port 3106 (`reuseExistingServer` is disabled). Do not
terminate user-managed processes without approval.

## Reference Examples

[references/fixtures-example.md](references/fixtures-example.md)
contains real excerpts for each concept above. Always re-read the
current source before relying on a copied example.
