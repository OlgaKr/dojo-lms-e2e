---
name: dojo-lms-business-context
description: Business and domain knowledge about Dojo LMS Lite, the application under test. Use before planning tests, designing scenarios and test data, generating tests, reviewing coverage, investigating failed tests, creating Page Objects or API controllers for application functionality, or analyzing application behavior, roles, permissions, publication rules, learning progress, exercises, homework, enrollment, attachments, user deletion, and known defects. Separates documented requirements from implementation, automated coverage, known defects, and inference.
---

# Dojo LMS Business Context

## Purpose

Provide evidence-classified domain knowledge about Dojo LMS Lite for
test planning, generation, review, and failure investigation.

This skill describes the **application under test**. Framework
architecture, fixtures, controllers, and Page Objects are described by
the implementation skills listed in
[Which skill to use next](#which-skill-to-use-next).

Detailed references:

- [references/catalog.md](references/catalog.md): courses, categories,
  chapters, exercises, attachments, catalog, publication, visibility.
- [references/flows.md](references/flows.md): registration,
  authentication, sessions, roles, enrollment, learning, exercises,
  homework, progress, administration, user deletion, API contracts.
- [references/known-issues.md](references/known-issues.md): documented
  defects, behavior requiring clarification, environment and framework
  limitations, rules for handling known issues.

## Application overview

Dojo LMS Lite is a small learning management system with a Ukrainian
user interface. All public courses are free. Students register, enroll
themselves in published courses, read chapter notes, solve quiz and
JavaScript exercises, submit homework, and track completion progress.
Administrators author courses, chapters, exercises, and course files,
manage course participants, review homework, and delete user accounts.

Technically it is a Next.js modular monolith backed by a single SQLite
file. All HTTP API routes are handled by one catch-all dispatcher.

| Role    | Source of role                           | Summary                                                |
| ------- | ---------------------------------------- | ------------------------------------------------------ |
| Guest   | No valid `dojo_session` cookie           | Public catalog and published course details only       |
| Student | `STUDENT`; every self-registered account | Enrollment, learning, exercises, homework, progress    |
| Admin   | `ADMIN`; created only by the seed script | Authoring, participants, reviews, files, user deletion |

Main domain entities: User, Session, Course (with `category` text
attribute), Chapter, Exercise (`QUIZ` or `CODE`), Enrollment,
Progress (chapter read flag), Attempt, Submission (homework),
Attachment. See [references/catalog.md](references/catalog.md).

### Isolated E2E environment

- Base URL `http://127.0.0.1:3106`; health check `GET /api/health`
  returns `{"status":"ok"}`.
- Playwright starts `node scripts/e2e-server.mjs` from the application
  repository (`../dojo.lms.lite` or `LMS_PATH`). The script creates a
  temporary SQLite database, runs the seed, starts the standalone
  server with `APP_URL=http://127.0.0.1:3106`, and deletes the database
  on exit. Every test run starts from a freshly seeded database.
- Mutating requests must send `Origin: http://127.0.0.1:3106` exactly.
  The framework's `createApiContext` sets this header.

The automation framework (`dojo-lms-e2e`) is a separate repository. Do
not modify the application.

## Sources and evidence

Inspected application revision:
`e36ab35973727f12cf7e2f73f879cef6025572d6` ("feat: implement user
deletion API and update documentation"). It matches the pinned revision
in `README.md` and the last verified revision of BUG-001 and BUG-002.

Path convention in this skill: `app:` = application repository root,
`e2e:` = automation repository root.

| Source                                | Kind                                           |
| ------------------------------------- | ---------------------------------------------- |
| `app:docs/documentation/lms.md`       | Primary requirements: rules, API table, codes  |
| `app:docs/documentation/exercises.md` | Requirements for quiz and JavaScript authoring |
| `app:README.md`                       | Setup and seed overview                        |
| `app:docs/testing/capstone.md`        | Scenario ideas, not normative requirements     |
| `app:docs/testing/local-setup.md`     | Local setup and seed description               |
| `app:src/**`, `app:scripts/seed.ts`   | Implementation                                 |
| `app:tests/**`                        | Application's own tests; not this framework    |
| `e2e:tests/**`                        | Automated coverage                             |
| `e2e:BUG_REPORTS.md`                  | Known defects                                  |

Evidence gap:

- Neither repository contains a dedicated functional requirements
  specification. `lms.md` and `exercises.md` are the only normative
  sources; behavior they do not describe is `[IMPL]`, `[INF]`, or
  `[UNK]`.

### Evidence classification

Every rule in this skill and its references is tagged:

| Tag      | Meaning                                                     |
| -------- | ----------------------------------------------------------- |
| `[REQ]`  | Explicitly specified in `lms.md` or `exercises.md`          |
| `[IMPL]` | Established by reading current application source code      |
| `[COV]`  | Checked by an existing automated test in this framework     |
| `[BUG]`  | Documented discrepancy between expected and actual behavior |
| `[INF]`  | Derived from evidence, not directly confirmed               |
| `[UNK]`  | Insufficient evidence                                       |

Rules:

- Implementation is not a requirement. An `[IMPL]`-only rule describes
  current behavior; it is not a confirmed business expectation.
- An existing test does not prove that its expectation is correct, and
  an earlier pass is not a new runtime execution.
- When requirement and implementation disagree, keep the requirement
  as the test oracle, record both, and report the discrepancy. Do not
  silently reconcile them.
- `capstone.md` lists suggested testing scenarios. Its items are not
  requirements and are never tagged `[REQ]` unless `lms.md` or
  `exercises.md` states the same rule.
- This skill is based on static inspection of the revision above. Its
  statements have not been verified at runtime.

## Domain map

| Area                       | Purpose                                | Roles            | UI routes                                                 | Main API endpoints                                                                                                                                                           | Framework objects                                                | Reference      | Coverage   |
| -------------------------- | -------------------------------------- | ---------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | -------------- | ---------- |
| Health                     | Process availability                   | Any              | `/` redirects to `/courses`                               | `GET /api/health`                                                                                                                                                            | none                                                             | flows          | Partial    |
| Registration               | Create a student account and session   | Guest            | `/sign-up`                                                | `POST /api/auth/sign-up`                                                                                                                                                     | `SignUpPage`, `AuthController`                                   | flows          | Partial    |
| Authentication and session | Sign in, persist, sign out             | Guest, all users | `/sign-in`, header `Вийти`                                | `POST /api/auth/sign-in`, `POST /api/auth/sign-out`                                                                                                                          | `SignInPage`, `Header`, `AuthController`, `Cookies`, `Session`   | flows          | Partial    |
| Role navigation and access | Route guards and API authorization     | All              | header links, `/admin`, `/dashboard`                      | all protected endpoints                                                                                                                                                      | `Header`, `AdminPage`, `CourseController`                        | flows          | Partial    |
| Public catalog             | Find published courses                 | All              | `/courses?q=&category=`                                   | `GET /api/courses?q=`                                                                                                                                                        | `CatalogPage`, `CourseController.getCourses`                     | catalog        | Core       |
| Course details             | Description, program, enrollment CTA   | All              | `/courses/:courseId`                                      | `GET /api/courses/:courseId`                                                                                                                                                 | `CourseDetailsPage`, `CourseController.getCourse`                | catalog        | Partial    |
| Enrollment                 | Self-enrollment in a published course  | Student          | `/courses/:courseId` (`Записатися на курс`)               | `POST /api/courses/:courseId/enroll`                                                                                                                                         | none                                                             | flows          | Uncovered  |
| Participants               | Admin grant and revoke access by email | Admin            | `/admin/courses/:courseId`                                | `POST`/`DELETE /api/courses/:courseId/students`                                                                                                                              | none                                                             | flows          | Uncovered  |
| Learning player            | Notes, video, homework, exercises      | Enrolled, Admin  | `/learn/:courseId/:chapterId`                             | `GET /api/courses/:courseId/chapters/:chapterId`, `POST /api/courses/:courseId/chapters/:chapterId/progress`                                                                 | none                                                             | flows, catalog | Uncovered  |
| Exercises (student)        | Quiz and JavaScript attempts           | Enrolled, Admin  | `/learn/:courseId/:chapterId` tab `Вправи`                | `POST /api/courses/:courseId/chapters/:chapterId/exercises/:exerciseId/attempt`                                                                                              | none                                                             | flows          | Uncovered  |
| Homework and review        | Submit, revise, accept                 | Student, Admin   | `/learn/:courseId/:chapterId` tab `ДЗ`; admin course page | `POST /api/courses/:courseId/chapters/:chapterId/homework`, `PATCH /api/courses/:courseId/reviews/:submissionId`                                                             | none                                                             | flows          | Uncovered  |
| Dashboard and progress     | Enrolled courses and completion        | Signed-in        | `/dashboard`                                              | none (server-rendered)                                                                                                                                                       | `DashboardPage`, `DashboardPageExpect`                           | flows          | Partial    |
| Course administration      | Course CRUD and publication            | Admin            | `/admin/courses`, `/admin/courses/:courseId`              | `POST /api/courses`, `PATCH`/`DELETE /api/courses/:courseId`, `GET /api/admin/courses[/:courseId]`                                                                           | `AdminCoursesPage`, `AdminCourseDetailsPage`, `CourseController` | flows, catalog | Core       |
| Chapter administration     | Chapter CRUD, publication, ordering    | Admin            | `/admin/courses/:courseId/chapters/:chapterId`            | `POST`/`PATCH`/`DELETE /api/courses/:courseId/chapters[/:chapterId]`, `POST /api/courses/:courseId/chapters/reorder`, `GET /api/admin/courses/:courseId/chapters/:chapterId` | `ChapterController.createChapter` (setup only)                   | flows, catalog | Setup only |
| Exercise administration    | Exercise CRUD and ordering             | Admin            | admin chapter page                                        | `POST`/`PATCH`/`DELETE /api/courses/:courseId/chapters/:chapterId/exercises[/:exerciseId]`, `POST /api/courses/:courseId/chapters/:chapterId/exercises/reorder`              | none                                                             | flows, catalog | Uncovered  |
| Course files               | Upload, download, delete attachments   | Admin; enrolled  | admin course page; `/learn/:courseId/:chapterId` sidebar  | `POST /api/courses/:courseId/attachments`, `GET`/`DELETE /api/courses/:courseId/attachments/:fileId`                                                                         | none                                                             | flows, catalog | Uncovered  |
| User deletion              | Permanently delete an account          | Admin            | none (API only)                                           | `DELETE /api/users/:userId`                                                                                                                                                  | `UserController`, `UserTestData`                                 | flows          | Core       |

Coverage values are defined in [Coverage guidance](#coverage-guidance).

## Roles and permissions

`[IMPL]` Role and identity come only from the server session
(`app:src/app/api/[...path]/route.ts`); `[REQ]` "роль/ідентифікатор
беруться тільки із сесії" (`lms.md`). A hidden UI link is not proof of
API access control; verify both layers separately.

| Operation                                         | Guest              | Student                              | Admin                 | Evidence                            |
| ------------------------------------------------- | ------------------ | ------------------------------------ | --------------------- | ----------------------------------- |
| View catalog, published course details            | Yes                | Yes                                  | Yes                   | `[REQ][IMPL][COV]`                  |
| View draft course via `/courses/:courseId` or API | 404                | 404                                  | 404 (use admin read)  | `[REQ][IMPL]`; guest `[COV]`        |
| Register, sign in                                 | Yes                | UI pages → `/dashboard`; API allowed | Same                  | `[IMPL]`                            |
| `/dashboard`                                      | → `/sign-in`       | Yes                                  | Yes                   | `[IMPL]`; guest, student `[COV]`    |
| Self-enroll in published course                   | 401                | Yes (idempotent)                     | Yes                   | `[REQ][IMPL]`; idempotency `[IMPL]` |
| Read chapter player, files                        | 401 / → `/sign-in` | Enrolled only; else 403              | Yes, including drafts | `[REQ][IMPL]`                       |
| Exercise attempt, mark read, submit homework      | 401                | Enrolled, published chapter          | Yes                   | `[IMPL]`                            |
| Admin pages `/admin/**`                           | → `/sign-in`       | → `/dashboard`                       | Yes                   | `[IMPL][COV]`                       |
| Course, chapter, exercise CRUD and reorder        | 401                | 403                                  | Yes                   | `[REQ][IMPL]`; course `[COV]`       |
| Admin reads `/api/admin/**`                       | 401                | 403                                  | Yes                   | `[REQ][IMPL]`                       |
| Grant or revoke participants                      | 401                | 403                                  | Yes                   | `[REQ][IMPL]`                       |
| Review homework                                   | 401                | 403                                  | Yes                   | `[REQ][IMPL]`                       |
| Upload or delete attachments                      | 401                | 403                                  | Yes                   | `[REQ][IMPL]`                       |
| Delete user                                       | 401                | 403                                  | Yes, not self (409)   | `[REQ][IMPL][COV]`                  |

Notes:

- `[IMPL]` For every non-`GET` API request, the `Origin` check runs
  before authentication. A missing or foreign `Origin` returns 403
  `Неприпустиме джерело запиту` even for guests.
- `[IMPL]` There is no resource ownership model between users: admins
  can modify every course; students can only read and write their own
  progress, attempts, and submissions (scoped by session user ID).
- `[IMPL]` Admins have implicit access to every course (`hasAccess`
  returns true), so course details report `enrolled: true` for admins.
- `[IMPL]` Header links: guest `Курси`, `Увійти`, `Зареєструватися`;
  signed-in `Курси`, `Моє навчання`, user name, `Вийти`; admin also
  `Керування курсами`. `[COV]` AT-06.1–AT-06.3.

## Core business rules

Authentication and session:

- `[REQ]` Sign-up signs the user in automatically. `[IMPL]` Every
  self-registered account is a `STUDENT`; a supplied `role` is
  discarded. `[COV]` role in AT-01.
- `[REQ]` Duplicate registration returns 409. `[IMPL]` Emails are
  normalized to lowercase, so the duplicate check is case-insensitive.
  `[COV]` AT-02.
- `[REQ]` The session is the `dojo_session` cookie; sign-out revokes
  the session. `[IMPL]` HttpOnly, SameSite=Lax, path `/`, 7 days.
  `[COV]` AT-03, AT-05.
- `[IMPL]` Sign-up and sign-in share a limit of 20 attempts per email
  per 15 minutes (429).

Publication and visibility:

- `[REQ]` Draft courses and chapters are hidden from students; the
  public course page shows only published courses and never chapter
  content. Admins may open a draft chapter for preview. `[COV]` AT-07,
  AT-10.2, AT-10.3.
- `[REQ]` Chapter content and files require enrollment or admin role.
- `[IMPL]` Exercises have no publication flag; they follow their
  chapter.

Learning and progress:

- `[REQ]` Course completion requires every published chapter to be
  read, all its exercises passed, and assigned homework `ACCEPTED`. An
  empty course is 0%, not 100%.
- `[REQ]` Editing an exercise resets its results; a failed attempt after
  success does not cancel success.
- `[REQ]` Quiz grading is server-side; the correct answer is not sent to
  students. JavaScript results are reported by the browser and can be
  forged by a deliberate client (documented limitation).
- `[REQ]` Homework: `PENDING` → `REVISION` (comment required) →
  resubmit `PENDING` → `ACCEPTED`; accepted work cannot be resubmitted
  (409); admin may return it to revision.

Administration and lifecycle:

- `[REQ]` Revoking access keeps progress; a revoked student may
  re-enroll because the catalog is open.
- `[REQ]` `PATCH` saves the full form; omitted optional fields reset to
  defaults.
- `[IMPL]` Deleting a course cascades to chapters, exercises,
  enrollments, progress, attempts, submissions, and attachments.
- `[REQ][IMPL]` Deleting a user removes sessions, enrollments,
  progress, attempts, and submissions; self-deletion returns 409.
  `[COV]` session removal and status codes (AT-31); removal of learning
  data is not asserted.

Details, validation limits, and exact messages:
[references/flows.md](references/flows.md) and
[references/catalog.md](references/catalog.md).

## Test data guidance

- **Seed data** (`app:scripts/seed.ts`): one admin, one student, and the
  published demo course with fixed ID `demo-playwright` («Перші кроки в
  автоматизації», two published chapters, one quiz, one JavaScript
  exercise, homework in the first chapter). Use seed data only for
  read-only checks; never modify, enroll into, or delete it in
  automated tests unless a scenario explicitly requires and restores it.
- **Default administrator**: credentials come from `ADMIN_EMAIL` and
  `ADMIN_PASSWORD` (`e2e:app/data/users.ts`); they must match the seed
  values used by the E2E server. The administrator is shared by all
  tests through the worker-scoped `adminSession`. Never sign it out,
  delete it, or change it. There is no API to create another admin.
- **Students**: create a unique student per test with `UserFactory`
  and `UserTestData.createUser`, or use `authenticatedApiStudent` /
  `authenticatedStudent`. Do not use the seeded student for mutable
  scenarios.
- **Courses and chapters**: create them through `CourseTestData`
  (`createCourse`, `createCourses`, `createChapter`) with
  `CourseFactory` and `ChapterFactory`. Chapters are removed by the
  course cascade.
- **Datasets**: `e2e:app/data/authTestData.ts`,
  `catalogTestData.ts`, `catalogVisibilityTestData.ts`. Catalog datasets
  use random prefixes (`AT07-…`, `AT08-…`) so assertions can be scoped
  to own data.
- **Track entities created by the operation under test** immediately:
  `courseTestData.trackCourse(id)` after UI creation,
  `userTestData.trackCreatedUser(response, email)` after UI or API
  registration.
- Do not hardcode generated IDs, catalog sizes, or category lists; the
  catalog returns at most 200 courses and other tests may add data.
- Exercises, enrollments, attempts, submissions, and attachments have
  no factory, controller, or manager yet. Creating them requires new
  framework code through the implementation skills; cleanup can rely on
  the course or user cascade.
- Never print or commit credentials, cookies, session tokens, or
  storage state.

## Coverage guidance

Derived from assertions in `e2e:tests/**` (41 tests, including the
smoke test and parameterized cases; see
[references/flows.md](references/flows.md) for per-flow mapping).

Coverage statuses:

| Status     | Meaning                                                                                               |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| Core       | The core scenarios of the area are covered; known gaps remain. Not comprehensive coverage of the area |
| Partial    | Some scenarios are covered; significant scenarios in the area are not                                 |
| Setup only | Used only to prepare data for other tests; the behavior itself is not asserted                        |
| Uncovered  | No automated test asserts the behavior                                                                |

No functional area is comprehensively covered.

| Status    | Covered scenarios                                                                                                                                                                                                                                                                                                                                                       | Known gaps                                                                                                                                                                                                                                                             |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Core      | Public catalog: visibility (AT-07.1–07.5), search, category filter, combined filters, reset, empty state (AT-08.1–08.5)                                                                                                                                                                                                                                                 | Card badge fallback and description truncation, category list source, 200-item limit, `q` truncation, Cyrillic case handling, `%`/`_` wildcards                                                                                                                        |
| Core      | Course administration: create, edit, publish, unpublish, delete (AT-09, AT-10.1–10.4); student 403 on course create, update, delete (AT-06.4–06.6)                                                                                                                                                                                                                      | Field validation and limits, guest 401, admin reads as student, unknown course 404, full-form `PATCH` reset of omitted fields, admin list empty state, preview link                                                                                                    |
| Core      | User deletion API: success, session invalidation, nonexistent user, self-deletion, student 403, guest 401 (AT-31.1–31.6)                                                                                                                                                                                                                                                | `Origin` enforcement, cascade of learning data, deletion of another admin (not testable in E2E)                                                                                                                                                                        |
| Partial   | Registration (AT-01, AT-01-N, AT-02); login (AT-03, AT-04); logout (AT-05); role navigation and course API access (AT-06.1–06.6); dashboard: URL, `Моє навчання` heading, and welcome message after registration and sign-in (AT-01, AT-03) and before logout (AT-05), URL after a student is redirected from `/admin` (AT-06.2); health (smoke test opens the catalog) | Name validation, maximum lengths, UI error messages, rate limiting, chapter and exercise API access by role, dashboard course cards, progress, and empty state                                                                                                         |
| Uncovered | —                                                                                                                                                                                                                                                                                                                                                                       | Enrollment, participants, learning player, mark read, quiz and JavaScript attempts, homework and review, progress and completion, chapter CRUD and reorder (chapter creation is setup only), exercise CRUD and reorder, attachments, Origin/CSRF, 413/415/429 handling |
| Uncertain | —                                                                                                                                                                                                                                                                                                                                                                       | Whitespace handling around emails, Cyrillic case-insensitive search, exact default validation messages for length limits (see `[UNK]` entries in references)                                                                                                           |

Rules:

- A Page Object, controller method, or fixture alone is not coverage.
- Preserve existing AT identifiers. Do not invent new AT identifiers or
  permanent tests while using this skill for documentation; new tests
  need an explicit request.
- This skill is not a test plan.

## Known issues

- **BUG-001** (Open): the category dropdown keeps its selected value
  after `Скинути`. AT-08.5 is an approved expected failure.
- **BUG-002** (Open, Minor): the application serves no favicon. In headed
  Chromium, the `/favicon.ico` 404 is logged as a browser console error
  and fails the automatic `consoleErrors` check, although all business
  assertions pass (observed in AT-03 and in AT-11.1, a temporary
  verification scenario since removed from the repository). Details are
  in `e2e:BUG_REPORTS.md`. Keep strict console monitoring; do not add an
  exception for the generic 404 message.

[references/known-issues.md](references/known-issues.md) also records
implemented behavior that the documentation does not address or that
differs from it (for example, deleting a nonexistent attachment returns
200). These items are not confirmed defects. Most need a decision only
when a scenario depends on them.

Do not normalize defective behavior into expected behavior. Do not
change assertions, add retries, waits, or skip/fail annotations to make
a test pass.

## Which skill to use next

| Need                                                     | Skill                          |
| -------------------------------------------------------- | ------------------------------ |
| File locations, layering, new modules                    | `playwright-project-structure` |
| New or changed API controller methods and types          | `api-controller-creator`       |
| New Page Objects, locators, Expect classes, components   | `page-object-creator`          |
| Fixtures, authentication contexts, test data lifecycle   | `playwright-fixtures`          |
| Waiting for and asserting browser requests and responses | `playwright-network`           |
| Exploring or verifying real application behavior         | `playwright-cli`               |

This skill answers _what the application should do and why_; the others
answer _how to implement it in this framework_.

The `playwright-test-planner`, `playwright-test-generator`, and
`playwright-test-healer` agents described in `AGENTS.md` must consult
this skill before planning, generating, or healing tests for
application scenarios.

## How to use this skill

1. Identify the functional area in the [Domain map](#domain-map).
2. Read its section in the relevant reference file.
3. Confirm the applicable requirement (`[REQ]`) and role.
4. Check the implementation (`[IMPL]`) and existing coverage (`[COV]`).
5. Check [references/known-issues.md](references/known-issues.md) for
   defects and discrepancies.
6. Choose isolated test data and prerequisites (see
   [Test data guidance](#test-data-guidance)).
7. Verify `[INF]` or `[UNK]` behavior through approved exploration with
   `playwright-cli` before relying on it.
8. Implement with the appropriate implementation skill.
9. Report unresolved requirements and evidence gaps to the user.

Do not modify this skill or its references automatically when a new
observation is made. Propose the update with evidence and obtain
approval first.
