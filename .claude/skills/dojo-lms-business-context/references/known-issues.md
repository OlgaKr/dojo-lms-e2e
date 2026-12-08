# Known Issues and Limitations

Evidence tags are defined in [../SKILL.md](../SKILL.md#evidence-classification).
`app:` paths are relative to the application repository
(revision `e36ab35973727f12cf7e2f73f879cef6025572d6`); `e2e:` paths are
relative to this automation repository.

This document is based on static inspection of the revision above;
unless stated otherwise, its statements have not been verified at
runtime. The exception is BUG-002, which is supported by trace
artifacts from headed and headless test runs. Statements about
reproduction come from `e2e:BUG_REPORTS.md` and existing tests. A
historical bug report is not proof that an issue is currently
reproducible.

## Contents

- [Documented application defects](#documented-application-defects)
- [Application behavior requiring clarification](#application-behavior-requiring-clarification)
- [Environment and test data limitations](#environment-and-test-data-limitations)
- [Automation framework limitations](#automation-framework-limitations)
- [Rules for handling known issues](#rules-for-handling-known-issues)

## Documented application defects

The primary defect record is `e2e:BUG_REPORTS.md`. It contains two
defects.

### BUG-001 — Category dropdown retains its value after resetting catalog filters

| Field                | Value (from `e2e:BUG_REPORTS.md` unless stated)                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Identifier           | BUG-001                                                                                                                                          |
| Functional area      | Public catalog — filters and reset ([catalog.md](catalog.md#form-empty-state-reset))                                                             |
| Documented severity  | Minor                                                                                                                                            |
| Documented priority  | Medium                                                                                                                                           |
| Found in             | `76f930294a6218d0a3b15160aa3feec3e7656bc6`                                                                                                       |
| Last verified        | `e36ab35973727f12cf7e2f73f879cef6025572d6` (the inspected revision)                                                                              |
| Environment          | Chromium, local isolated E2E stand                                                                                                               |
| Preconditions        | Published courses from different categories exist; user is not authenticated                                                                     |
| Steps                | 1. Open the public catalog. 2. Enter a valid search query. 3. Select a category. 4. Click `Знайти`. 5. Click `Скинути`.                          |
| Expected             | Search input cleared; category dropdown shows `Усі категорії`; URL has no active filter parameters; catalog shows unfiltered courses             |
| Actual               | Search input cleared; URL parameters reset; catalog unfiltered; category dropdown keeps the previously selected value                            |
| Reproducibility      | "Reproduced on both application versions"                                                                                                        |
| Suspected root cause | Uncontrolled `select` with `defaultValue`; client-side navigation may preserve the selection                                                     |
| Related requirement  | None. `lms.md` does not specify reset behavior `[UNK]`; `capstone.md` item 4 suggests testing "пошук/категорія, empty state" (not a requirement) |
| Related test         | AT-08.5 "Reset category dropdown (BUG-001)", `e2e:tests/catalog/catalog-filters.spec.ts`                                                         |
| Status               | Open                                                                                                                                             |

Source correlation `[INF]`: `app:src/app/courses/page.tsx` renders
`<select name="category" defaultValue={query.category || ""}>` and the
reset control is a Next.js `<Link href="/courses">`, which is consistent
with the suspected root cause. This is not a confirmed diagnosis.

Expected-failure annotation (approved, preserve as is):

```ts
test.fail(true, 'BUG-001: Category dropdown retains its value');
```

The call is located inside the step `Verify category dropdown is
reset`, but its effect is not limited to that step or to one
assertion. When `test.fail()` runs, it marks the **whole test** as
expected to fail:

- A failure that happens after the call, in any later assertion or
  action of the test, is reported as an expected failure, not only the
  dropdown assertion `expectCategoryReset()`.
- A failure that happens before the call is reached (in the steps
  `Apply category filter` or `Reset filters`) is reported as an
  ordinary failure, because the annotation has not been applied yet.
- If the test passes after the call, Playwright reports it as failed
  ("expected to fail, but passed").

Because of this, a green AT-08.5 result alone does not prove that the
dropdown assertion caused the failure. When investigating it, check the
error in the report or trace. If AT-08.5 starts passing unexpectedly,
report it for investigation; do not remove the annotation or close
BUG-001 without evidence and approval.

The approved expected behavior from the bug report remains the test
oracle: the dropdown must show `Усі категорії` (value `""`). This
expectation is not stated in application documentation; it follows
from the purpose of the reset control and was accepted when BUG-001 was
recorded.

### BUG-002 — Missing favicon causes a browser console error in headed Chromium

| Field                | Value (from `e2e:BUG_REPORTS.md` unless stated)                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identifier           | BUG-002                                                                                                                                           |
| Functional area      | Application shell — browser icon; affects console monitoring in UI tests                                                                          |
| Documented severity  | Minor                                                                                                                                             |
| Documented priority  | Not assigned                                                                                                                                      |
| Classification       | Technical application defect / application gap                                                                                                    |
| Found in             | `e36ab35973727f12cf7e2f73f879cef6025572d6`                                                                                                        |
| Last verified        | `e36ab35973727f12cf7e2f73f879cef6025572d6` (the inspected revision)                                                                               |
| Environment          | Chromium, headed mode, local isolated E2E stand                                                                                                   |
| Steps                | Run AT-03 in headed Chromium and inspect the trace                                                                                                |
| Expected             | The application does not produce a resource-loading console error for its favicon                                                                 |
| Actual               | One console error `Failed to load resource: … 404 (Not Found)` located at `http://127.0.0.1:3106/favicon.ico`; the `consoleErrors` teardown fails |
| Reproducibility      | Headed Chromium: AT-03 and AT-11.1 (temporary verification scenario, since removed). AT-11.1 passed headless without code changes                 |
| Suspected root cause | No favicon file and no icon metadata in the application                                                                                           |
| Related requirement  | None. No explicit functional requirement concerning the favicon was identified                                                                    |
| Related test         | AT-03 "Login persists across reload", `e2e:tests/auth/login.spec.ts`                                                                              |
| Status               | Open                                                                                                                                              |

Evidence:

- `[BUG]` In both headed traces, all business steps and assertions
  passed and test data cleanup completed without reported errors. The
  only failure was the automatic `consoleErrors` fixture teardown
  (`e2e:app/fixtures/uiFixtures.ts`).
- `[BUG]` Each trace contains exactly one browser console error; its
  location is `http://127.0.0.1:3106/favicon.ico` and its message
  reports HTTP 404. It was recorded shortly after the first navigation.
- `[IMPL]` `app:public/` contains only `code-runner.html` and
  `logo.png`; `app:src/app/` has no `favicon.ico`, `icon.*`, or
  `apple-icon.*`; the root layout metadata (`app:src/app/layout.tsx`)
  defines no `icons`.

Limitations:

- The favicon request is not captured in the Playwright network logs;
  URL and status come from the console event only. The `GET` method is
  `[INF]`.
- It is `[UNK]` whether every UI test fails in headed mode, and whether
  headless Chromium never requests a favicon. Do not claim either.
- The issue does not violate an explicit functional requirement.

Framework decision (approved, preserve):

- Keep strict console monitoring.
- Do not add an `expectedConsoleErrors` exception for the generic 404
  message: the text cannot distinguish the favicon from other resource
  failures and could hide unrelated defects.
- Do not modify the tested application.

A headed-run failure whose only console error is located at
`/favicon.ico` and whose business steps all passed is BUG-002, not an
automation defect. Verify the location in the trace before applying
this classification; a 404 with any other location is a separate
issue.

AT-07.3 expects the same generic 404 text for the draft course page.
That exception is scenario-specific to the draft course 404 response;
do not reuse it as a precedent for BUG-002.

## Application behavior requiring clarification

These items describe current implementation that the documentation
does not address, extends, or (item 1 only) contradicts. None is a
confirmed defect, and none has a bug identifier.

- Item 1 conflicts with a documented rule and is the only candidate for
  a defect report.
- Items 2 and 3 extend documented error contracts.
- Items 4–12 are undocumented implementation details. They describe
  current behavior, not business expectations.
- The former item 13 (missing favicon) is now documented as
  [BUG-002](#bug-002--missing-favicon-causes-a-browser-console-error-in-headed-chromium).

The items do not require immediate decisions or fixes. Ask the user to
decide only when the expected result of a planned scenario depends on
an item; until then, do not assert the behavior as either a defect or a
requirement.

| #   | Area           | Observation                                                                                                                                                        | Evidence                                                                          |
| --- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| 1   | Course files   | `DELETE /api/courses/:courseId/attachments/:fileId` returns 200 `{"ok": true}` for a nonexistent file ID, while `lms.md` states "невидимий/відсутній ресурс — 404" | `[REQ]` `lms.md`; `[IMPL]` `app:src/modules/course-files/server.ts`               |
| 2   | Error contract | Missing `Content-Type: application/json` returns 415, a code not listed in the `lms.md` status code summary                                                        | `[IMPL]` `app:src/platform/http.ts`                                               |
| 3   | Origin vs auth | A guest mutation without `Origin` returns 403, not 401, because the `Origin` check runs first. Documented for user deletion only                                   | `[IMPL]` route dispatcher; `[REQ]` user deletion table                            |
| 4   | Participants   | An admin can grant access to a draft course and can add any existing account, including an admin, by email                                                         | `[IMPL]` `app:src/modules/course-roster/server.ts`                                |
| 5   | User deletion  | Only self-deletion is blocked; one admin may delete another admin. Documentation does not address this                                                             | `[IMPL]` `app:src/modules/accounts/server.ts`                                     |
| 6   | Course details | `enrolled` is `true` for every admin, even without an enrollment row                                                                                               | `[IMPL]` `hasAccess`                                                              |
| 7   | Draft preview  | Admins get 404 on `/courses/:courseId` for a draft course; preview is possible only through `/learn/:courseId/:chapterId` and admin pages                          | `[REQ]` public page shows published courses only; admin chapter preview; `[IMPL]` |
| 8   | Catalog search | `LIKE` wildcards `%` and `_` are not escaped; case-insensitivity is ASCII-only `[INF]`; no requirement defines search semantics                                    | `[IMPL]` `app:src/modules/course-catalog/server.ts`                               |
| 9   | Catalog size   | Public list is capped at 200 courses with no pagination                                                                                                            | `[IMPL]`                                                                          |
| 10  | Rate limiting  | The auth limit counts successful as well as failed attempts per email (20 per 15 minutes), for sign-up and sign-in together                                        | `[IMPL]` `limitAuth`                                                              |
| 11  | Session        | Sign-out revokes only the current session; signing in does not revoke older sessions                                                                               | `[IMPL]`                                                                          |
| 12  | Homework       | Admins can submit homework and exercise attempts for themselves                                                                                                    | `[IMPL]` `accessibleChapter`                                                      |

## Environment and test data limitations

These are not application defects.

- **Shared default administrator.** The seed creates exactly one admin.
  Every admin-dependent test uses it. There is no API or UI to create
  admins, so scenarios such as "admin deletes another admin" cannot be
  automated without direct database changes (not allowed).
- **Worker-scoped admin session.** `adminSession`
  (`e2e:app/fixtures/apiAuthFixtures.ts`) signs in once per worker and
  shares the storage state with every test. The same session token is
  copied into browser contexts by `authenticatedAdmin`. Signing out
  through the UI or API with that state, or deleting the admin, revokes
  the shared session for later tests in the worker.
- **Auth rate limit.** 20 sign-up or sign-in attempts per email per
  15 minutes return 429. Repeated sign-ins of the same account (for
  example, the admin after worker restarts, or loops over one email) can
  reach the limit. Unique student emails avoid it. The counters are
  stored in the database `[IMPL]`, so each server run starts with
  fresh counters.
- **Admin credentials.** `ADMIN_EMAIL` and `ADMIN_PASSWORD` must match
  the seed values used by `app:scripts/e2e-server.mjs`. Any test that
  uses `userTestData`, `courseTestData`, or `authenticatedApiStudent`
  depends on the admin session for cleanup, so it fails without valid
  credentials.
- **Isolated server.** The database is temporary and seeded per run.
  Data does not persist between runs, but persists between tests within
  a run. `reuseExistingServer` is false: port 3106 must be free.
- **Exact `Origin`.** `APP_URL` is `http://127.0.0.1:3106`. Requests from
  `http://localhost:3106` are rejected with 403 on mutations.
- **Prebuilt application.** The server runs `.next/standalone/server.js`;
  the application must be built at the pinned revision.
- **Mutable seed data.** The demo course `demo-playwright` and the
  seeded student are shared; modifying them affects other tests in the
  same run.
- **JavaScript exercises.** Execution relies on a browser Worker inside a
  sandboxed iframe. API-only tests cannot run code; they can only submit
  a `passed` value, which the server accepts as reported by design.
- **Application's own tests** (`app:tests/**`) run with a separate
  configuration; they are not part of this framework's coverage.

## Automation framework limitations

Keep this concise; details belong to the specialized skills.

| Limitation                                                                                                                                                                                                                                                                    | Source                                    | Details in                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------ |
| Potential leak: if a test fails after a UI action but before `trackCourse` / `trackCreatedUser` runs (for example, a response wait times out), an entity the server did create is not cleaned up. It remains until the end of the run, when the temporary database is deleted | `e2e:tests/admin/course-creation.spec.ts` | `playwright-network`           |
| `CourseTestData.createCourse` asserts status 201 and a truthy ID before tracking                                                                                                                                                                                              | `e2e:app/data/CourseTestData.ts`          | `playwright-fixtures`          |
| `createChapter` does not track chapters; cleanup relies on the course cascade                                                                                                                                                                                                 | `e2e:app/data/CourseTestData.ts`          | `playwright-fixtures`          |
| `trackCourse` does not de-duplicate; cleanup accepts 200 or 404                                                                                                                                                                                                               | `e2e:app/data/CourseTestData.ts`          | `playwright-fixtures`          |
| `Network.waitForResponse` matches only pathname and method (query string and origin ignored)                                                                                                                                                                                  | `e2e:app/helpers/Network.ts`              | `playwright-network`           |
| The shared admin session would be invalidated if a test signed the admin out or deleted it. No current test does; AT-31.4 attempts admin self-deletion and relies on the 409 rejection                                                                                        | `e2e:app/fixtures/apiAuthFixtures.ts`     | `playwright-fixtures`          |
| No controllers, Page Objects, factories, or managers exist for enrollment, learning, exercises, homework, attachments, or participants                                                                                                                                        | `e2e:app/**`                              | `playwright-project-structure` |
| Catalog datasets generate their random prefix at module import, so all tests in a worker share one prefix; isolation relies on per-test creation and cleanup                                                                                                                  | `e2e:app/data/catalogTestData.ts`         | `playwright-fixtures`          |

Do not refactor the framework as a side effect of investigating an
application issue.

## Rules for handling known issues

- Do not change correct assertions to match defective behavior.
- Do not introduce blind retries or increase retries.
- Do not suppress unexpected console or network errors; extend
  `expectedConsoleErrors` only for a justified, scenario-specific error.
  Do not add an exception for BUG-002.
- Do not add arbitrary waits or timeouts.
- Do not mock backend responses to hide application failures.
- Do not add `test.skip`, `test.fixme`, or `test.fail` without explicit
  approval.
- Preserve existing approved expected-failure annotations (AT-08.5).
- Classify each failure as an application defect, a test defect, an
  environment failure, an incorrect prerequisite or test data problem,
  or an ambiguous requirement before proposing a change.
- Do not claim a defect is fixed without evidence from a run against an
  identified application revision.
- Report unexpected passes of expected-failure tests for investigation.
- Do not create new bug identifiers from speculation. Propose a new
  `BUG_REPORTS.md` entry with reproducible evidence and obtain approval.
- Do not treat items in
  [Application behavior requiring clarification](#application-behavior-requiring-clarification)
  as defects or as expected behavior without the user's decision. Ask
  for that decision only when a scenario depends on the item.
