---
name: api-controller-creator
description: Create or extend API controllers and API types in the Dojo LMS E2E framework, and expose them through the existing API fixtures. Use when adding or changing an API endpoint method, choosing the request context for a role, wiring a controller into fixtures, or verifying an API contract before writing API tests.
---

# API Controller Creator

## Purpose

Create or extend API controllers within the existing Dojo LMS E2E
framework.

Reuse existing controllers and preserve the established architecture.
Follow AGENTS.md and the `playwright-project-structure` skill.

Before implementing a change, read
[references/ExampleController.md](references/ExampleController.md) and
the existing controllers that are closest to the change.

## File Layout and Imports

- Controllers belong in `app/api/controllers/`, one class per file,
  named `<Domain>Controller`.
- API types belong in `app/api/types/`, grouped by domain in
  `<domain>.types.ts` files (`course.types.ts`, `user.types.ts`).
- Add a method to the existing controller for its domain before
  creating a new controller.
- Add types to the existing domain type file before creating a new one.
- Import types with `import type`.
- Import API types and controllers through the `@api/*` alias, for
  example `@api/types/user.types`.
- Import controllers by file, for example
  `@api/controllers/CourseController`.

Do not introduce an API barrel file, new aliases, a base controller,
or another abstraction layer merely because other projects use them.

## Controller Implementation

- Receive `APIRequestContext` through the constructor:
  `constructor(private readonly request: APIRequestContext) {}`.
- Do not create or dispose request contexts inside controllers.
  Fixtures own the context lifecycle.
- Use relative endpoint URLs, such as `/api/courses`. The context
  provides the base URL.
- Use the HTTP method of the actual contract. Existing controllers use
  `post`, `get`, `patch`, and `delete`.
- Send JSON bodies through the `data` option with a typed input.
- Build path parameters with template literals, such as
  `` `/api/courses/${courseId}` ``.
- Use the `params` option for query parameters only when the contract
  supports them, as in `getCourses`.
- Use meaningful method names that describe the operation, such as
  `createCourse`, `getAdminCourse`, or `deleteUser`.
- Keep HTTP details (paths, methods, payload shape) inside controllers.
- Return `Promise<APIResponse>` directly from each method.
- Do not parse responses, call `expect`, or branch on status codes
  inside controller methods.
- Do not hardcode credentials, session tokens, cookies, or entity IDs.
- Do not add artificial waits or retries.

## Positive and Negative API Testing

Controllers return the raw `APIResponse` so that the same method serves
both successful and unsuccessful scenarios. Tests can inspect the
status, body, and headers of 2xx responses as well as validation (4xx),
authentication (401), authorization (403), not-found (404), and
conflict (409) responses.

`createApiContext` sets `failOnStatusCode: false`, so non-2xx responses
are returned instead of thrown. Do not override this in controllers.

- Business assertions belong in tests or dedicated reusable assertion
  helpers.
- Setup and cleanup code may validate responses to confirm that
  prerequisites and data lifecycle operations succeeded, as described in
  `playwright-project-structure`.
- Never change expected status codes or error messages merely to make a
  test pass. Investigate whether the failure is an application defect.

## Authentication and Request Contexts

All API contexts are created by `createApiContext`
(`app/helpers/createApiContext.ts`), which:

- Throws if `baseURL` is not configured.
- Sets `baseURL` from the Playwright project configuration.
- Sends an `Origin` header equal to the base URL origin. The application
  checks the origin of non-GET requests.
- Sets `failOnStatusCode: false`.
- Optionally accepts a `storageState` to start an authenticated context.

Authentication is cookie-based. A successful sign-up or sign-in through
`AuthController` sets an HTTP-only session cookie in the context that
sent the request. Every later request from that context is
authenticated as that user. There is no token-based mechanism; do not
introduce one.

| Fixture                   | Module            | Authentication                                                                                            |
| ------------------------- | ----------------- | --------------------------------------------------------------------------------------------------------- |
| `apiContext`              | `apiFixtures`     | Created without authentication; becomes authenticated if the test signs in or up through `authController` |
| `guestApiContext`         | `apiFixtures`     | Created without authentication; used for guest scenarios                                                  |
| `adminSession`            | `apiAuthFixtures` | Worker-scoped; signs in the default administrator once and keeps its storage state                        |
| `adminApiContext`         | `apiAuthFixtures` | Created per test from the admin storage state                                                             |
| `studentApiContext`       | `apiAuthFixtures` | Created without authentication                                                                            |
| `authenticatedApiStudent` | `dataFixtures`    | Registers a generated student through `studentApiContext`, authenticating it                              |

Creating a context and authenticating it are separate steps.
`studentApiContext` stays anonymous until `authenticatedApiStudent`
signs up a student through it.

Administrator credentials come from environment variables through
`app/data/users.ts`. Never read, log, or expose credentials, cookie
values, or storage state.

## Fixture Integration

Controllers are exposed as fixtures, never instantiated in tests.

| Module            | Controller fixtures                                                      | Context                           |
| ----------------- | ------------------------------------------------------------------------ | --------------------------------- |
| `apiFixtures`     | `authController`, `courseController`, `chapterController`                | `apiContext`                      |
| `apiFixtures`     | `guestCourseController`, `guestUserController`                           | `guestApiContext`                 |
| `apiAuthFixtures` | `adminCourseController`, `adminChapterController`, `adminUserController` | `adminApiContext`                 |
| `dataFixtures`    | `studentCourseController`, `studentUserController`                       | `studentApiContext` after sign-up |

- `apiFixtures` and `apiAuthFixtures` create the request contexts.
- `dataFixtures` provides the authenticated student controllers. They
  depend on `authenticatedApiStudent`, so the student is registered
  before the controller is used.
- Choose the context that matches the role and operation under test:
  guest, administrator, or student.
- Register a new controller fixture in the module that already owns its
  context, following the `<role><Domain>Controller` naming of
  neighboring fixtures.
- Use the existing inheritance chain:
  `apiFixtures -> apiAuthFixtures -> dataFixtures`.
- API test specifications import `test` and `expect` from
  `@fixtures/dataFixtures`.
- Do not create new fixture modules for a single controller.

## Test Data and Cleanup

```text
Factory          -> prepared data (no API requests)
Test data manager -> controller -> APIRequestContext
Data fixture     -> creates the manager and runs cleanup in teardown
```

- Factories (`UserFactory`, `CourseFactory`, `ChapterFactory`) generate
  data without performing API requests.
- Test data managers (`CourseTestData`, `UserTestData`) accept prepared
  data, call controllers, track created entities, and perform cleanup.
- Entities created externally through the UI or API under test are
  registered with `trackCourse`, `trackCreatedUser`, or `trackUser`.
- Managers clean up with the administrator controllers injected by
  `dataFixtures`.
- Do not move data generation, tracking, or cleanup into controllers.
- Never delete shared seed data, the default administrator, or data not
  created by the current test.

## API Contract Verification

Before creating or extending a controller:

1. Inspect the existing controllers and API types.
2. Check the application documentation and implementation in the
   application repository (default path `../dojo.lms.lite`, or
   `LMS_PATH`). Do not modify it.
3. Verify the HTTP method, endpoint path, path and query parameters,
   request payload, authentication and role requirements, status codes,
   and response body for both success and failure.
4. When additional runtime evidence is needed and the E2E environment is
   available, inspect network traffic with the `playwright-cli` skill.

For browser exploration, use `npx --no-install playwright cli`, prefer
PowerShell on Windows, and use a dedicated named session. Do not use
MCP.

In the report, distinguish verified behavior from assumptions.
Do not invent endpoints, fields, response schemas, or status codes.

## Implementation Workflow

For an approved controller change:

1. Verify the API contract.
2. Add or update request and response types in the domain type file.
3. Add the method to the existing domain controller, or create a new
   controller only for a new domain.
4. Register a controller fixture in the module that owns the required
   context, only if no existing fixture provides it.
5. Use the controller from tests or test data managers through fixtures.
6. Run the checks:

```bash
npm run typecheck
npm run lint
npm run format:check
npx --no-install playwright test --list
```

Run relevant automated tests only when authorized and the environment is
available. Before running them, ensure that no manually started server
occupies port 3106. Do not stop user-managed processes without approval.

Report the files changed, the contract evidence used, the actual check
results, and any unverified behavior.
