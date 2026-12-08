---
name: playwright-project-structure
description: Inspect, maintain, and extend the existing Dojo LMS Playwright Test and TypeScript framework. Use when adding framework modules, choosing file locations, reviewing architecture, or planning structural changes.
---

# Playwright Project Structure

## Purpose

Maintain and extend the existing Dojo LMS E2E test automation framework
without introducing unnecessary architectural changes.

Follow the project instructions in AGENTS.md.

This is an established framework, not a new project.
Do not recreate or reorganize its structure without explicit approval.

## Target Structure

All paths are relative to the automation repository root.

```text
app/
  api/
    controllers/
      AuthController.ts
      ChapterController.ts
      CourseController.ts
      UserController.ts
    types/
  data/
  factories/
  fixtures/
    apiAuthFixtures.ts
    apiFixtures.ts
    combinedFixtures.ts
    dataFixtures.ts
    uiAuthFixtures.ts
    uiFixtures.ts
  helpers/
  ui/
    components/
      <ComponentName>/
        <ComponentName>.ts
        <ComponentName>Locators.ts
        <ComponentName>Expect.ts
        index.ts
      index.ts
    pages/
      BasePage.ts
      <PageName>/
        <PageName>.ts
        <PageName>Locators.ts
        <PageName>Expect.ts
        index.ts
      index.ts
tests/
  admin/
  auth/
  catalog/
  smoke/
.claude/
  agents/
  skills/
.github/
  workflows/
.vscode/
AGENTS.md
CLAUDE.md
BUG_REPORTS.md
playwright.config.ts
tsconfig.json
package.json
package-lock.json
eslint.config.mjs
.prettierrc
.gitattributes
README.md
.env.example
.gitignore
```

This structure includes the intended AI integration layout.
Some AI agents or skills may still be under development.

Page and component modules do not require every optional file.
Follow existing implementations and actual responsibilities.

Additional test areas may be introduced when required by approved
test scenarios.

## Layer Responsibilities

| Layer                 | Responsibility                                            |
| --------------------- | --------------------------------------------------------- |
| `app/api/controllers` | HTTP request operations                                   |
| `app/api/types`       | API request and response types                            |
| `app/data`            | Test datasets and test data lifecycle management          |
| `app/factories`       | Generation of test entities                               |
| `app/fixtures`        | Dependency injection, authentication, setup, and teardown |
| `app/helpers`         | Reusable technical operations and assertions              |
| `app/ui/pages`        | Page Objects, locators, and reusable UI expectations      |
| `app/ui/components`   | Reusable UI components                                    |
| `tests`               | Business scenarios and assertions                         |

Keep business scenarios in test specifications.
Keep technical implementation details in the appropriate framework layer.

## Dependency Flow

In dependency flow diagrams, `A -> B` means that A uses B.

### UI Tests

```text
Test specification
  -> Appropriate project fixtures
    -> Page Object or component
      -> Locators
        -> Playwright Page
```

Reusable UI assertions are implemented in dedicated expectation classes.

One-time assertions may remain directly in tests.

Page action methods must not contain assertions.

BasePage provides shared page behavior and access to the Header component.

### API Tests

```text
Test specification
  -> Appropriate API-related fixtures
    -> API controller
      -> APIRequestContext
```

API controllers return Playwright APIResponse objects.

Choose the fixture module according to the scenario's dependencies.

Existing API test specifications use dataFixtures, which also exposes
the inherited API and authentication fixtures.

### Test Data

Data generation and data lifecycle management are separate responsibilities.

Data generation:

```text
Test, fixture, or dataset
  -> Factory
    -> Generated test data
```

Data lifecycle management supports two approaches.

Creating entities through a test data manager:

```text
Test or fixture
  -> Prepared test data
    -> Test data manager (creates and tracks)
      -> API controller
```

Tracking entities created externally, when the UI or API creation
itself is under test:

```text
Test
  -> UI or API operation under test
    -> Created entity ID or response
      -> Test data manager (tracks only)
```

| Manager          | Create and track                               | Track external entities                                  |
| ---------------- | ---------------------------------------------- | -------------------------------------------------------- |
| `CourseTestData` | `createCourse(data)`, `createCourses(courses)` | `trackCourse(courseId)`                                  |
| `UserTestData`   | `createUser(authController, data)`             | `trackCreatedUser(response, email)`, `trackUser(userId)` |

- `CourseTestData.createChapter(courseId, data)` creates a chapter but
  does not track it separately.
- `UserTestData.createUser` receives an `AuthController` from the caller
  and registers the user through the caller's API context. The
  `UserController` injected by `dataFixtures` is used only for cleanup.
- `trackCreatedUser` accepts an API or browser response, tracks the user
  only when the status is 201, and returns the created user or
  `undefined`.
- `trackUser` tracks a known user ID and ignores duplicates.

Track an externally created entity as soon as its ID or response is
available, so that cleanup still runs if a later assertion fails.

Data fixtures provide test data managers and coordinate their lifecycle.

Factories generate data but do not perform API operations.

Test data managers create or track entities through API controllers
and perform cleanup.

Do not move factory responsibilities into test data managers.

Reuse existing data lifecycle mechanisms.

Keep data generation, preparation, and cleanup separate from the
business behavior under test.

Not every scenario requires every layer.

### Setup and Cleanup Validations

Business assertions belong in tests or dedicated reusable assertion
helpers, such as expectation classes and `CookiesExpect`.

Setup and test data management code may validate prerequisites in both
API and UI scenarios. For example, test data managers verify creation
status codes and returned IDs, and the admin session fixture verifies
the sign-in status and the admin role. These validations confirm that
prerequisites exist; they do not replace business assertions in tests.

Cleanup in test data managers uses `expect.soft`. For each tracked
entity, it accepts a 200 or 404 deletion status, records request
failures as soft failures, continues with the remaining entities, and
then clears the tracked IDs. Preserve this behavior.

## Fixture Architecture

The framework uses the following fixture relationships.
In this diagram, `A -> B` means that B extends A, and `A + B -> C`
means that C merges A and B with `mergeTests`.

```text
apiFixtures
  -> apiAuthFixtures
    -> dataFixtures

dataFixtures + uiFixtures
  -> combinedFixtures
    -> uiAuthFixtures
```

| Fixture module        | Responsibility                                                                                                  |
| --------------------- | --------------------------------------------------------------------------------------------------------------- |
| `apiFixtures.ts`      | Base unauthenticated API contexts and controllers                                                               |
| `apiAuthFixtures.ts`  | Worker-scoped admin session, admin API context and controllers, and the unauthenticated `studentApiContext`     |
| `dataFixtures.ts`     | Test data managers and cleanup, student registration and authentication, student controllers, and scenario data |
| `uiFixtures.ts`       | Page Objects, UI expectations, components, and technical fixtures                                               |
| `combinedFixtures.ts` | Combined UI and API-related fixture sets                                                                        |
| `uiAuthFixtures.ts`   | UI authentication extending combined fixtures                                                                   |

Student API fixtures:

- `studentApiContext` (`apiAuthFixtures`) is created without
  authentication.
- `authenticatedApiStudent` (`dataFixtures`) registers a generated
  student through `userTestData` using `studentApiContext`, which
  authenticates that context and tracks the user for cleanup.
- `studentCourseController` and `studentUserController` (`dataFixtures`)
  depend on `authenticatedApiStudent` and use the authenticated
  `studentApiContext`.
- `authenticatedStudent` (`uiAuthFixtures`) copies the storage state of
  `studentApiContext` into the browser context.

Import test and expect from the fixture module that provides the
required dependencies.

Use inherited fixtures instead of registering duplicate implementations.

Inspect existing fixture dependencies, options, scopes, and teardown
behavior before making changes.

Use extend for dependent fixture layers and mergeTests for combining
independent fixture sets.

Preserve automatic console error monitoring.

## Path Aliases

Use the existing TypeScript path aliases.

| Alias          | Target            |
| -------------- | ----------------- |
| `@api/*`       | `app/api/*`       |
| `@ui/*`        | `app/ui/*`        |
| `@fixtures/*`  | `app/fixtures/*`  |
| `@data/*`      | `app/data/*`      |
| `@factories/*` | `app/factories/*` |
| `@helpers/*`   | `app/helpers/*`   |

Do not introduce redundant aliases or change existing aliases without
approval.

### Imports

- Prefer configured aliases for imports across framework layers.
- Use direct relative imports between files belonging to the same
  module or architectural layer when appropriate.
- Page Objects may import BasePage using `../BasePage`.
- Import API types through `@api/types/...` with `import type`, including
  from controllers, factories, data modules, fixtures, and Page Objects.

### Exports

For new page and component modules:

- Prefer explicit named exports in the module-level `index.ts`.
- Export the Page Object or component and its Expect class when present
  and required by consumers outside the module.
- Keep locator classes internal unless an external consumer requires
  them.
- Re-export each module from the parent `index.ts` using a barrel
  re-export.
- Do not introduce duplicate exports.

Existing modules use mixed export styles. Do not migrate them unless
explicitly requested.

Export classes that are required by consumers outside their module.

Use existing barrel exports where applicable.

Do not perform unrelated import or export refactoring while
implementing a scenario.

## Inspecting the Existing Framework

Before making structural changes:

1. Read AGENTS.md and relevant available project skills.
2. Inspect the working tree and preserve user changes.
3. Read package.json, tsconfig.json, and playwright.config.ts.
4. Inspect relevant fixture modules.
5. Inspect existing tests in the same functional area.
6. Trace at least one relevant dependency chain from a test to its
   framework implementation.
7. Identify existing classes, methods, fixtures, and datasets that can
   be reused.
8. Determine the smallest appropriate change.

Do not assume that a missing abstraction requires a new architectural
layer.

Do not create duplicate implementations of existing functionality.

## Extending the Framework

When implementing an approved scenario:

1. Identify the functional area and appropriate test file.
2. Determine which fixture module provides the required dependencies.
3. Reuse existing Page Objects, controllers, helpers, and data managers.
4. Extend existing modules when the new behavior belongs to their
   responsibility.
5. Create new modules only when existing modules cannot reasonably
   represent the required functionality.
6. Update relevant exports and fixture registrations.
7. Implement a focused, readable test.
8. Verify the affected dependency chain.

Keep changes consistent with neighboring files.

Use the specialized skills when available:

- `page-object-creator` for Page Objects and components.
- `api-controller-creator` for API controllers.
- `playwright-fixtures` for fixtures and lifecycle management.
- `playwright-network` for network validation and interception.
- `playwright-cli` for browser exploration and debugging.
- `dojo-lms-business-context` for application behavior and business rules.

Do not assume a referenced skill is installed.
If it is unavailable, follow AGENTS.md and inspect the existing code.

## Structural Changes and Refactoring

Do not perform repository-wide refactoring merely because an alternative
architecture is possible.

When structural changes are explicitly requested:

1. Establish a baseline of existing tests and quality checks.
2. Identify affected modules and their dependencies.
3. Prepare a mapping of current paths to proposed paths.
4. Explain the reasons, risks, and expected impact.
5. Obtain approval before moving files or changing shared architecture.
6. Update affected imports, exports, aliases, configuration, CI paths,
   and documentation as necessary.
7. Verify that existing test behavior has been preserved.

Preserve:

- Test titles and scenario IDs.
- Existing assertions and expected results.
- Data-driven test coverage.
- Fixture scopes and dependencies.
- Authentication behavior.
- Setup and teardown behavior.
- Browser configuration.
- Documented expected failures.
- User changes.

Do not migrate the framework to another test runner, language,
or architecture without explicit approval.

## Verification

Run the appropriate project checks after approved changes.

```bash
npm run typecheck
npm run lint
npm run format:check
npx --no-install playwright test --list
```

Run relevant automated tests when the environment is available.

Before running tests, ensure that no manually started E2E server
occupies port 3106.

Do not stop user-managed processes without approval.

For structural refactoring, compare test discovery before and after
the changes.

Investigate unexpected differences in:

- Test count.
- Test titles and scenario IDs.
- Browser projects.
- Parameterized scenarios.
- Fixture behavior.
- Test results.

Do not weaken assertions or disable tests to resolve failures.

## Reporting

Report:

- Existing modules inspected and reused.
- Files created or modified.
- Architectural decisions and their reasons.
- Commands executed.
- Actual verification results.
- Remaining risks, blockers, or unverified behavior.

Never report checks as passed if they were not executed.
