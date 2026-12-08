# User and Administrative Flows

Evidence tags are defined in [../SKILL.md](../SKILL.md#evidence-classification).
`app:` paths are relative to the application repository
(revision `e36ab35973727f12cf7e2f73f879cef6025572d6`); `e2e:` paths are
relative to this automation repository. This document is based on
static inspection; its statements have not been verified at runtime.

Main implementation sources: `app:src/app/api/[...path]/route.ts`
(single API dispatcher), `app:src/modules/*/server.ts`,
`app:src/modules/*/rules.ts`, `app:src/app/**/page.tsx`.

## Contents

- [Common API behavior](#common-api-behavior)
- [Registration](#registration)
- [Authentication and session lifecycle](#authentication-and-session-lifecycle)
- [Role-based access](#role-based-access)
- [Enrollment and participants](#enrollment-and-participants)
- [Student learning](#student-learning)
- [Exercises and evaluation](#exercises-and-evaluation)
- [Homework and review](#homework-and-review)
- [Progress and dashboard](#progress-and-dashboard)
- [Course administration](#course-administration)
- [Chapter and exercise administration](#chapter-and-exercise-administration)
- [Course files](#course-files)
- [User deletion](#user-deletion)
- [Validation and response contracts](#validation-and-response-contracts)

## Common API behavior

| Rule                                                                                                     | Evidence      |
| -------------------------------------------------------------------------------------------------------- | ------------- |
| JSON mutations require `Content-Type: application/json` and `Origin: <APP_URL>`                          | `[REQ][IMPL]` |
| Every non-`GET` request is checked for exact `Origin` first → 403 `Неприпустиме джерело запиту`          | `[IMPL]`      |
| Missing JSON content type → 415 `Потрібен application/json`                                              | `[IMPL]`      |
| Malformed JSON → 400 `Некоректний JSON`; missing body → 400 `Порожній запит`                             | `[IMPL]`      |
| Body over 128 KiB → 413 `Завеликий запит`                                                                | `[REQ][IMPL]` |
| Errors are `{"error": "<message>"}`; validation returns the first issue's message                        | `[IMPL]`      |
| Unknown route → 404 `Маршрут не знайдено`; unexpected error → 500 `Не вдалося виконати дію`              | `[IMPL]`      |
| All API responses carry `Cache-Control: private, no-store`                                               | `[REQ][IMPL]` |
| Codes: 401 unauthenticated, 403 forbidden, 404 invisible or missing, 400 invalid, 409 conflict, 413, 429 | `[REQ]`       |

Browser forms use a shared `RemoteForm` component `[IMPL]`
(`app:src/components/ui/remote-form.tsx`): success shows
`Збережено` (`role="status"`) and refreshes or redirects; failure shows
the API `error` text in `role="alert"`; the submit button shows
`Зачекайте…` while busy. Forms with `confirm` open a native
`window.confirm` dialog.

## Registration

| Aspect     | Details                                                                                                       | Evidence                                                              |
| ---------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Purpose    | Create a student account and start a session                                                                  | `[REQ]`                                                               |
| Actor      | Guest; signed-in users opening `/sign-up` are redirected to `/dashboard`                                      | `[IMPL]`                                                              |
| UI         | `/sign-up`, heading `Створити обліковий запис`; fields `Ім’я`, `Email`, `Пароль`; button `Зареєструватися`    | `[IMPL][COV]`                                                         |
| API        | `POST /api/auth/sign-up` `{name, email, password}` → 201 `{user: {id, name, email, role}}` and `dojo_session` | `[REQ]` endpoint, body, automatic sign-in; `[IMPL]` response; `[COV]` |
| Role       | Always `STUDENT`; extra `role` in body is discarded                                                           | `[IMPL]`; `[COV]` role                                                |
| Success UI | Redirect to `/dashboard`, welcome `Вітаємо, <name>. Продовжуйте з того місця, де зупинилися.`                 | `[IMPL][COV]` AT-01                                                   |
| Cleanup    | Track with `userTestData.trackCreatedUser(response, email)`; cleanup deletes the user via admin API           | framework                                                             |

Server validation (`app:src/modules/accounts/rules.ts`):

| Field      | Rule                                          | Message                          | Evidence                            |
| ---------- | --------------------------------------------- | -------------------------------- | ----------------------------------- |
| `name`     | String, trimmed, 2–80 characters              | `Вкажіть ім’я` (minimum)         | `[IMPL]`                            |
| `email`    | Valid email, lowercased, up to 254 characters | `Вкажіть коректний email`        | `[IMPL]`; `[COV]` AT-01-N           |
| `password` | String, 8–128 characters, not trimmed         | `Пароль — щонайменше 8 символів` | `[IMPL]`; `[COV]` AT-01-N (7 chars) |
| duplicate  | Case-insensitive existing email → 409         | `Цей email уже зареєстровано`    | `[REQ][IMPL]`; `[COV]` AT-02        |

- `[UNK]` Whether leading or trailing spaces around an email are
  accepted: the schema applies `trim()` after the email format check;
  the effective order was not verified.
- `[UNK]` Exact messages for maximum lengths (name > 80, email > 254,
  password > 128) are built-in validator texts and are not established.
- `[IMPL]` Browser-side constraints: `required`, name `minLength=2`
  `maxLength=80`, email `type=email` `maxLength=254`, password
  `minLength=8` `maxLength=128`. These can block submission before any
  request is sent; test server validation through the API.
- `[IMPL]` Rate limit shared with sign-in: 20 attempts per normalized
  email per 15 minutes → 429 `Забагато спроб. Повторіть через 15 хвилин`.
  At most two concurrent password hash operations → 429
  `Сервер зайнятий. Повторіть за кілька секунд`.

Coverage: AT-01 (UI success, request payload, response body, cookie),
AT-01-N (API: invalid email, short password), AT-02 (API duplicate:
exact and uppercase email). Uncovered: name validation, maximum lengths,
UI error display, signed-in redirect, rate limit.

## Authentication and session lifecycle

### Sign-in

| Aspect            | Details                                                                                                              | Evidence                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| UI                | `/sign-in`, heading `Увійти до навчання`; fields `Email`, `Пароль`; button `Увійти`; link `Створити обліковий запис` | `[IMPL][COV]`                             |
| API               | `POST /api/auth/sign-in` `{email, password}` → 200 `{user}` and new session cookie                                   | `[REQ]` endpoint, body; `[IMPL]` response |
| Invalid           | Unknown email or wrong password → 401 `Неправильний email або пароль` (same message for both)                        | `[IMPL]`; `[COV]` AT-04                   |
| Invalid (UI)      | Message shown in `role="alert"`; asserted only by the application's own test `app:tests/e2e/lms.spec.ts`             | `[IMPL]`                                  |
| Validation        | Same email and password rules as registration (400)                                                                  | `[IMPL]`                                  |
| Success UI        | Redirect to `/dashboard`                                                                                             | `[IMPL][COV]` AT-03                       |
| Already signed in | `/sign-in` and `/sign-up` redirect to `/dashboard`; the API still accepts sign-in and creates an additional session  | `[IMPL]`                                  |

### Session

- `[REQ][IMPL]` Cookie `dojo_session`; `[IMPL]` value is 64 hex
  characters, HttpOnly, SameSite=Lax, path `/`, `Secure` only when
  `APP_URL` is HTTPS (false in E2E), max age 7 days. `[COV]`
  `CookiesExpect.expectSessionCookie` (AT-01, AT-03, AT-05).
- `[IMPL]` The server stores only a SHA-256 hash of the token with an
  expiry 7 days after creation. Expired sessions are rejected and purged
  when a new session is created. There is no sliding renewal.
- `[IMPL]` A user may hold several sessions at once; signing in does not
  revoke other sessions.
- `[COV]` AT-03: session persists across reload with the same token.

### Sign-out

- `[REQ][IMPL]` `POST /api/auth/sign-out` revokes the current server
  session and deletes the cookie; response 200 `{"ok": true}`. Requires
  `Origin`. Without a session it still returns 200 `[IMPL]`.
- `[IMPL]` UI: header button `Вийти`, then redirect to `/sign-in`.
- `[IMPL]` Only the current token is revoked; other sessions of the same
  user remain valid.
- Browser cookie removal ≠ server invalidation. AT-05 proves server
  invalidation by restoring the saved storage state and confirming that
  `/dashboard` still redirects to `/sign-in` `[COV]`.

### Protected routes

| Route                                            | Guest        | Student                     | Admin                           | Evidence                   |
| ------------------------------------------------ | ------------ | --------------------------- | ------------------------------- | -------------------------- |
| `/dashboard`                                     | → `/sign-in` | Allowed                     | Allowed                         | `[IMPL][COV]` AT-05        |
| `/learn/:courseId/:chapterId`                    | → `/sign-in` | Enrolled; else → `/courses` | Allowed                         | `[IMPL]`                   |
| `/admin` → `/admin/courses`                      | → `/sign-in` | → `/dashboard`              | Allowed                         | `[IMPL][COV]` AT-06.1–06.3 |
| `/admin/courses/:courseId[/chapters/:chapterId]` | → `/sign-in` | → `/dashboard`              | Allowed; unknown ID → not-found | `[IMPL]`                   |

## Role-based access

API authorization is enforced server-side by `requireUser` (401
`Увійдіть до облікового запису`) and `requireAdmin` (403
`Потрібні права адміністратора`) in `app:src/modules/accounts/server.ts`
`[IMPL]`.

- `[REQ]` "Неавторизований запит — 401; недостатні права — 403"
  (`lms.md`, HTTP API).
- `capstone.md` item 3 suggests testing that a student does not see the
  admin area and receives 403 on admin mutations. This is a suggested
  scenario, not an additional requirement.
- `[COV]` AT-06.4–AT-06.6: student course create, update, delete → 403
  with the message above; data unchanged.
- `[IMPL]` Guest admin mutations → 401 (asserted for course creation
  only by the application's own tests).
- `[IMPL]` Admin-only endpoints call `requireAdmin` before reading the
  body, so authorization errors take precedence over validation errors.
  `Origin` errors take precedence over both.
- Uncovered: admin reads (`/api/admin/**`) as student, chapter and
  exercise mutations as student or guest, participant and review
  endpoints, Origin enforcement.

## Enrollment and participants

### Self-enrollment

| Aspect      | Details                                                                            | Evidence      |
| ----------- | ---------------------------------------------------------------------------------- | ------------- |
| Purpose     | A signed-in user joins a free published course                                     | `[REQ]`       |
| UI          | `/courses/:courseId` button `Записатися на курс`; afterwards `Перейти до навчання` | `[IMPL]`      |
| API         | `POST /api/courses/:courseId/enroll` (body ignored) → 200 `{"ok": true}`           | `[REQ][IMPL]` |
| Negative    | Guest → 401; unknown or draft course → 404 `Курс не знайдено`                      | `[IMPL]`      |
| Idempotency | Repeated enrollment is ignored (still 200)                                         | `[IMPL]`      |
| State       | Adds an `enrollments` row; the course appears on `/dashboard`                      | `[IMPL]`      |

### Admin grant and revoke

| Aspect   | Details                                                                                                                                                                 | Evidence      |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| UI       | Admin course page panel `Учасники (N)`; field `Email студента`, button `Додати учасника`; per student `Відкликати доступ` with confirm `Відкликати доступ для <email>?` | `[IMPL]`      |
| API      | `POST` / `DELETE /api/courses/:courseId/students` `{email}` → 200 `{"ok": true}`                                                                                        | `[REQ][IMPL]` |
| Negative | Invalid email → 400; unknown course → 404 `Курс не знайдено`; unknown user → 404 `Користувача з таким email не знайдено`                                                | `[IMPL]`      |
| Rules    | Revocation keeps progress; the student can self-enroll again; revocation is not a ban                                                                                   | `[REQ]`       |
| `[IMPL]` | Grant works for draft courses and for any existing account email, including admins; both operations are idempotent                                                      | `[IMPL]`      |

Coverage: none.

## Student learning

Preconditions: signed-in user enrolled in a published course (or
admin), published chapter (admins may open drafts).

### Chapter player

- `[REQ][IMPL]` `GET /api/courses/:courseId/chapters/:chapterId` returns
  `{chapter, course, chapters, exercises, read, submission}`.
  `exercises` items omit `answer` and include `passed`, `saved_answer`,
  `options`, `starter`, and `tests` (JSON strings).
- Negative `[IMPL]`: guest 401; not enrolled 403
  `Спочатку запишіться на курс`; draft or unknown course 404
  `Курс не знайдено`; draft (for students), unknown, or foreign
  chapter 404 `Розділ не знайдено`.
- UI layout, tabs, and navigation: [catalog.md](catalog.md#learning-player-learncourseidchapterid).

### Mark notes as read

| Aspect      | Details                                                                                                                       | Evidence      |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------- |
| UI          | Tab `Конспект`: button `Позначити як прочитане`; afterwards `✓ Конспект прочитано` and button `Скасувати позначку прочитання` | `[IMPL]`      |
| API         | `POST /api/courses/:courseId/chapters/:chapterId/progress` `{done: boolean}` → 200 `{"ok": true}`                             | `[REQ][IMPL]` |
| Rules       | `done: false` clears the flag; non-boolean `done` → 400                                                                       | `[IMPL]`      |
| Empty notes | Displays `Конспект ще готується.`                                                                                             | `[IMPL]`      |

Coverage: none.

## Exercises and evaluation

### Quiz (`QUIZ`)

- `[REQ]` 2–8 options, one correct answer, server-side grading; the
  answer is not sent to the student player.
- `[IMPL]` `POST /api/courses/:courseId/chapters/:chapterId/exercises/:exerciseId/attempt` `{answer: <integer>}`
  → 200 `{passed: boolean}`. Non-integer, negative, or out-of-range
  answers → 400 `Оберіть відповідь`. A numeric string is rejected.
- UI `[IMPL]`: button `Перевірити відповідь` (disabled until an option
  is selected); results `✓ Правильно!` or
  `Відповідь неправильна. Спробуйте ще раз.`; passed exercises show
  `✓ Виконано`. The last submitted answer is preselected on reload.

### JavaScript (`CODE`)

- `[REQ]` The student implements `solve(...input)`; each test compares
  the JSON-compatible result with `expected`; object key order is
  ignored; array order and value types matter; up to 30 tests, 10
  arguments each, code up to 20 000 characters, 5-second timeout for the
  whole set. Code runs in a Worker inside a sandboxed iframe with no
  network, not on the server.
- `[REQ]` The browser reports `passed`; this is learning progress, not
  secure assessment. A deliberate client can forge `passed`.
- `[IMPL]` `POST /api/courses/:courseId/chapters/:chapterId/exercises/:exerciseId/attempt` `{code: string ≤ 20000, passed: boolean}` →
  200 `{passed}`; otherwise 400 `Некоректний результат виконання`.
- UI `[IMPL]` (`app:public/code-runner.html`, `app:src/platform/run-code.ts`):
  textarea `JavaScript` prefilled with the saved answer or starter;
  button `Запустити тести`. Result lines: `✓ Тест N` or
  `✗ Тест N: очікується <expected>, отримано <actual>`. Errors shown in
  `role="alert"`: `Оголосіть функцію solve`,
  `Час виконання перевищено (5 секунд)`, `Помилка JavaScript`, or the
  runtime error message. When execution errors or times out, no attempt
  is sent `[IMPL]`.
- `[INF]` A syntax error surfaces the browser's error message; the exact
  text depends on the browser.

### Attempt rules (both types)

- `[REQ][IMPL]` One attempt record per user and exercise. `passed` is
  monotonic: a failed attempt after success keeps `passed`. The stored
  answer is always the latest.
- `[REQ][IMPL]` Editing an exercise (`PATCH`) deletes all attempts for
  it, resetting every student's result.
- `[IMPL]` Attempts require chapter access (same as the player). Unknown
  or foreign exercise → 404 `Вправу не знайдено`.
- `[UNK]` No scoring, attempt limit, or grading algorithm beyond the
  above exists in documentation or code.

Coverage: none in this framework.

## Homework and review

| Step                | Details                                                                                                                                                                                                               | Evidence      |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| Assignment          | A chapter has homework when its `homework` text is non-empty; tab `ДЗ` appears                                                                                                                                        | `[IMPL]`      |
| Submit              | `POST /api/courses/:courseId/chapters/:chapterId/homework` `{content}` → 200; UI field `Відповідь або посилання`, button `Надіслати роботу`                                                                           | `[REQ][IMPL]` |
| Content rule        | Trimmed, 3–10 000 characters → else 400 `Додайте відповідь або посилання` (minimum)                                                                                                                                   | `[IMPL]`      |
| No homework         | 400 `Для цього розділу немає ДЗ`                                                                                                                                                                                      | `[IMPL]`      |
| Status after submit | `PENDING` (`Очікує перевірки`); feedback cleared                                                                                                                                                                      | `[REQ][IMPL]` |
| Review              | `PATCH /api/courses/:courseId/reviews/:submissionId` `{status: "ACCEPTED" \| "REVISION", feedback}` → 200                                                                                                             | `[REQ][IMPL]` |
| Review UI           | Admin course page `Домашні роботи`; entry `<name> · <chapter> · <status>`; select `Рішення` (`На доопрацювання`, `Зараховано`), `Коментар`, button `Зберегти перевірку`; empty state `Робіт на перевірку поки немає.` | `[IMPL]`      |
| Revision rule       | `REVISION` requires non-empty feedback → 400 `Поясніть, що потрібно доопрацювати`; feedback up to 5000 characters                                                                                                     | `[REQ][IMPL]` |
| Resubmit            | Allowed from `PENDING` or `REVISION`; button `Надіслати повторно`; status returns to `PENDING`                                                                                                                        | `[REQ][IMPL]` |
| Accepted            | `Зараховано`; student sees `✓ Домашнє завдання зараховано`; resubmission → 409 `Роботу вже зараховано`                                                                                                                | `[REQ][IMPL]` |
| Reopen              | Admin may set `ACCEPTED` back to `REVISION`                                                                                                                                                                           | `[REQ][IMPL]` |
| Not found           | Submission not in the course → 404 `Роботу не знайдено`                                                                                                                                                               | `[IMPL]`      |

- `[REQ]` No automatic GitHub, LLM, or email effects.
- `[IMPL]` An admin can review directly from `PENDING` to `ACCEPTED`.
- `[IMPL]` Admins can also submit homework because they pass the
  chapter access check.

Coverage: none.

## Progress and dashboard

- `[REQ][IMPL]` A chapter is complete when it is read, all its exercises
  are passed, and its homework (if assigned) is `ACCEPTED`
  (`app:src/modules/learning/rules.ts`).
- `[REQ][IMPL]` Course percent = completed published chapters / all
  published chapters, rounded; an empty course is 0%.
- `[REQ]` A newly published chapter or exercise changes the progress
  denominator. `[IMPL]` Adding an exercise to a completed chapter makes
  that chapter incomplete again.
- Dashboard `/dashboard` `[IMPL]`: heading `Моє навчання`, welcome
  text, one card per enrolled **published** course with badge
  `Завершено` (100%) or `У процесі`, `Завершено розділів: X / Y`,
  progress bar labelled `Прогрес: <title>`, `N%`, link `Продовжити →`
  (first published chapter, else course page). Empty state:
  `Ви ще не записані на курси.` with link `Обрати курс →`.

Coverage: `DashboardPageExpect.expectDashboardDisplayed` asserts the
`/dashboard` URL, the `Моє навчання` heading, and the exact welcome
message with the user's name after UI registration (AT-01), after
sign-in and after reload (AT-03), and before logout (AT-05). AT-06.2
asserts only the `/dashboard` URL after a student is redirected from
`/admin`. Course cards, progress, completion, and the empty state are
uncovered.

## Course administration

| Operation | UI                                                                                                                                                                             | API                                          | Result                                             | Evidence                   |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------- | -------------------------------------------------- | -------------------------- |
| List      | `/admin/courses` heading `Керування курсами`, panel `Усі курси`, status `Опубліковано` / `Чернетка`; empty `Створіть перший курс.`                                             | `GET /api/admin/courses` (all, newest first) | Array of courses                                   | `[IMPL]`; UI `[COV]`       |
| Create    | Panel `Новий курс`: `Назва курсу`, `Опис курсу (Markdown)`, `Категорія`, checkbox `Опубліковано` (unchecked), button `Створити курс`                                           | `POST /api/courses`                          | 201 `{id}`; redirect to `/admin/courses/:courseId` | `[REQ][IMPL][COV]` AT-09   |
| Read      | `/admin/courses/:courseId`                                                                                                                                                     | `GET /api/admin/courses/:courseId`           | `{course, chapters}` (all chapters)                | `[REQ][IMPL][COV]`         |
| Edit      | Panel `Налаштування курсу`, button `Зберегти курс`                                                                                                                             | `PATCH /api/courses/:courseId`               | 200 `{id}`; full-form save                         | `[REQ][IMPL][COV]` AT-10.1 |
| Publish   | Check `Опубліковано`, save                                                                                                                                                     | `PATCH` with `published: true`               | Visible in catalog and public API                  | `[REQ][IMPL][COV]` AT-10.2 |
| Unpublish | Uncheck, save                                                                                                                                                                  | `PATCH` with `published: false`              | Public API 404; admin read still 200               | `[REQ][IMPL][COV]` AT-10.3 |
| Delete    | Panel `Видалення курсу` («Курс, розділи, файли та всі результати буде видалено.»), button `Видалити курс`, confirm `Видалити курс і всі його дані?`, redirect `/admin/courses` | `DELETE /api/courses/:courseId`              | 200 `{"ok": true}`; cascade                        | `[IMPL][COV]` AT-10.4      |
| Preview   | Link `Переглянути курс` (published courses only)                                                                                                                               | —                                            | Opens `/courses/:courseId`                         | `[IMPL]`                   |

Negative: student 403, guest 401 `[IMPL]`; `[COV]` student 403 for
create, update, delete (AT-06.4–06.6). Unknown course on read, update,
or delete → 404 `Курс не знайдено` `[IMPL]`. Validation runs before the
existence check on update, so an invalid body for an unknown course
returns 400 `[IMPL]`.

Cleanup: track UI-created courses with `courseTestData.trackCourse(id)`;
API-created courses are tracked by `createCourse`.

## Chapter and exercise administration

Course, chapter, and exercise APIs do not support identical operations.

### Chapters

| Operation | UI                                                                                                                                                               | API                                                    | Result / rules                                                                                            | Evidence                          |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Create    | Admin course page `Розділи` → `Новий розділ`: `Назва розділу`, `Опубліковано`, button `Створити розділ`; redirect to the chapter page                            | `POST /api/courses/:courseId/chapters`                 | 201 `{id}`; appended at the end                                                                           | `[REQ][IMPL]`; API setup in AT-07 |
| Read      | `/admin/courses/:courseId/chapters/:chapterId`                                                                                                                   | `GET /api/admin/courses/:courseId/chapters/:chapterId` | `{chapter, exercises}` with quiz answers                                                                  | `[REQ][IMPL]`                     |
| Edit      | Panel `Матеріали розділу`: `Назва розділу`, `Конспект (Markdown)`, `Посилання на відео`, `Домашнє завдання (Markdown)`, `Опубліковано`, button `Зберегти розділ` | `PATCH /api/courses/:courseId/chapters/:chapterId`     | 200 `{id}`; full-form save                                                                                | `[REQ][IMPL]`                     |
| Reorder   | Buttons `↑ <title>` / `↓ <title>` in the ordered list                                                                                                            | `POST /api/courses/:courseId/chapters/reorder` `{ids}` | All chapter IDs (drafts included) exactly once → else 400 `Порядок має містити всі елементи без повторів` | `[REQ][IMPL]`                     |
| Delete    | Panel `Видалення розділу`, button `Видалити розділ`, confirm `Видалити розділ і його результати?`                                                                | `DELETE /api/courses/:courseId/chapters/:chapterId`    | 200; cascades exercises, attempts, progress, submissions                                                  | `[IMPL]`                          |
| Preview   | Link `Переглянути розділ` → `/learn/:courseId/:chapterId` (works for drafts)                                                                                     | —                                                      |                                                                                                           | `[REQ][IMPL]`                     |

A chapter ID used with another course's ID → 404 `Розділ не знайдено`
`[IMPL]`.

### Exercises

| Operation | UI                                                                                                                                                                                                                                                                         | API                                                                         | Result / rules                      | Evidence      |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------- | ------------- |
| Create    | Panel `Вправи (N)` → `Нова вправа`: `Назва вправи`, `Тип` (`Тест` / `JavaScript`), `Умова`, `Варіанти тесту (JSON масив рядків)`, `Правильна відповідь тесту (нумерація від 0)`, `Стартовий JavaScript — функція solve`, `Тести JavaScript (JSON)`, button `Додати вправу` | `POST /api/courses/:courseId/chapters/:chapterId/exercises`                 | 201 `{id}`; appended                | `[REQ][IMPL]` |
| Edit      | Expand `<title> · Тест` or `· JavaScript`, button `Зберегти вправу`                                                                                                                                                                                                        | `PATCH /api/courses/:courseId/chapters/:chapterId/exercises/:exerciseId`    | 200 `{id}`; **resets all attempts** | `[REQ][IMPL]` |
| Reorder   | `↑ <title>` / `↓ <title>`                                                                                                                                                                                                                                                  | `POST /api/courses/:courseId/chapters/:chapterId/exercises/reorder` `{ids}` | All exercise IDs exactly once       | `[REQ][IMPL]` |
| Delete    | Button `Видалити вправу`, confirm `Видалити вправу та її результати?`                                                                                                                                                                                                      | `DELETE /api/courses/:courseId/chapters/:chapterId/exercises/:exerciseId`   | 200; attempts removed               | `[IMPL]`      |

- `[IMPL]` The admin form parses the JSON fields in the browser; invalid
  JSON shows `Некоректний JSON: options` or `Некоректний JSON: tests`
  without sending a request.
- `[IMPL]` The form always sends quiz and code fields; irrelevant ones
  are stored but ignored for the chosen kind.
- `[REQ]` Authoring examples and limits: `app:docs/documentation/exercises.md`.

Coverage: chapters only as API setup (`CourseTestData.createChapter`);
exercises none. `ChapterController` has only `createChapter`; there is
no exercise controller.

## Course files

| Operation | UI                                                                        | API                                                        | Rules / result                                                                           | Evidence      |
| --------- | ------------------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------- |
| Upload    | Admin course page `Матеріали курсу`: `Файл до 5 MB`, button `Додати файл` | `POST /api/courses/:courseId/attachments` multipart `file` | 201 `{id}`                                                                               | `[REQ][IMPL]` |
| Size      |                                                                           |                                                            | 1 byte to 5 MiB → else 400 `Файл має бути від 1 байта до 5 MB`; much larger bodies → 413 | `[REQ][IMPL]` |
| Type      | `accept` attribute limits the picker                                      |                                                            | Extension check → else 400 `Дозволено PDF, TXT, MD, CSV, JSON, PNG, JPG, ZIP`            | `[REQ][IMPL]` |
| No file   |                                                                           |                                                            | 400 `Оберіть файл`                                                                       | `[IMPL]`      |
| Download  | Learner sidebar `Файли курсу` (`<name> ↓`); admin list                    | `GET /api/courses/:courseId/attachments/:fileId`           | Access as for chapter content; unknown → 404 `Файл не знайдено`                          | `[REQ][IMPL]` |
| Delete    | `Видалити файл`, confirm `Видалити <name>?`                               | `DELETE /api/courses/:courseId/attachments/:fileId`        | 200 `{"ok": true}`                                                                       | `[IMPL]`      |

- `[IMPL]` File names have `/`, `\`, and line breaks replaced with `_`
  and are truncated to 180 characters. The extension check is by file
  name only.
- Deleting a nonexistent attachment returns 200: see
  [known-issues.md](known-issues.md#application-behavior-requiring-clarification).

Coverage: none.

## User deletion

| Aspect                         | Details                                                                                                                                               | Evidence                            |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Purpose                        | Permanently delete an account by ID                                                                                                                   | `[REQ]`                             |
| Endpoint                       | `DELETE /api/users/:userId`, no body, `Origin` required                                                                                               | `[REQ][IMPL]`                       |
| Authorized role                | Admin only; no UI exists                                                                                                                              | `[REQ][IMPL]`                       |
| Success                        | 200 `{"ok": true}`                                                                                                                                    | `[REQ][IMPL][COV]` AT-31.1          |
| No or invalid session          | 401 `Увійдіть до облікового запису`                                                                                                                   | `[REQ][IMPL][COV]` AT-31.6          |
| Non-admin                      | 403 `Потрібні права адміністратора`                                                                                                                   | `[REQ][IMPL][COV]` AT-31.5          |
| Missing or wrong `Origin`      | 403 `Неприпустиме джерело запиту`                                                                                                                     | `[REQ][IMPL]`                       |
| Nonexistent or already deleted | 404 `Користувача не знайдено`                                                                                                                         | `[REQ][IMPL][COV]` AT-31.1, AT-31.3 |
| Self-deletion                  | 409 `Ви не можете видалити власний обліковий запис`                                                                                                   | `[REQ][IMPL][COV]` AT-31.4          |
| Session invalidation           | All sessions of the deleted user are removed; their next request is 401                                                                               | `[REQ][IMPL][COV]` AT-31.2          |
| Related data                   | Enrollments, progress, attempts, and submissions are deleted by cascade                                                                               | `[REQ][IMPL]`                       |
| Other admins                   | `[IMPL]` Only self-deletion is blocked; deleting another admin is not prevented. Not testable in E2E: only one admin exists and no API creates admins | `[IMPL]`                            |

Check order `[IMPL]`: `Origin` → authentication → admin role → self
check → existence. AT-31 asserts the implemented status codes; deletion
of related learning data is untested because no learning data is
created in AT-31.

Automation: `UserController.deleteUser`, `UserTestData.cleanup` (accepts
200 or 404), fixtures `adminUserController`, `studentUserController`,
`guestUserController`.

## Validation and response contracts

Endpoint summary (`[REQ]` `lms.md` API table, confirmed `[IMPL]`):

| Method         | Path                                                                       | Success                | Main failures           |
| -------------- | -------------------------------------------------------------------------- | ---------------------- | ----------------------- |
| GET            | `/api/health`                                                              | 200 `{status:"ok"}`    | —                       |
| POST           | `/api/auth/sign-up`                                                        | 201 `{user}`           | 400, 409, 429           |
| POST           | `/api/auth/sign-in`                                                        | 200 `{user}`           | 400, 401, 429           |
| POST           | `/api/auth/sign-out`                                                       | 200 `{ok:true}`        | 403 (Origin)            |
| DELETE         | `/api/users/:userId`                                                       | 200 `{ok:true}`        | 401, 403, 404, 409      |
| GET            | `/api/courses?q=`                                                          | 200 array              | —                       |
| GET            | `/api/courses/:courseId`                                                   | 200 details            | 404                     |
| POST           | `/api/courses`                                                             | 201 `{id}`             | 400, 401, 403           |
| PATCH / DELETE | `/api/courses/:courseId`                                                   | 200 `{id}` / `{ok}`    | 400, 401, 403, 404      |
| GET            | `/api/admin/courses[/:courseId[/chapters/:chapterId]]`                     | 200                    | 401, 403, 404           |
| POST           | `/api/courses/:courseId/enroll`                                            | 200 `{ok:true}`        | 401, 404                |
| POST / DELETE  | `/api/courses/:courseId/students`                                          | 200 `{ok:true}`        | 400, 401, 403, 404      |
| POST           | `/api/courses/:courseId/chapters`                                          | 201 `{id}`             | 400, 401, 403, 404      |
| GET            | `/api/courses/:courseId/chapters/:chapterId`                               | 200 player             | 401, 403, 404           |
| PATCH / DELETE | `/api/courses/:courseId/chapters/:chapterId`                               | 200                    | 400, 401, 403, 404      |
| POST           | `/api/courses/:courseId/chapters/reorder`                                  | 200 `{ok:true}`        | 400, 401, 403, 404      |
| POST           | `/api/courses/:courseId/chapters/:chapterId/exercises`                     | 201 `{id}`             | 400, 401, 403, 404      |
| PATCH / DELETE | `/api/courses/:courseId/chapters/:chapterId/exercises/:exerciseId`         | 200                    | 400, 401, 403, 404      |
| POST           | `/api/courses/:courseId/chapters/:chapterId/exercises/reorder`             | 200 `{ok:true}`        | 400, 401, 403, 404      |
| POST           | `/api/courses/:courseId/chapters/:chapterId/exercises/:exerciseId/attempt` | 200 `{passed}`         | 400, 401, 403, 404      |
| POST           | `/api/courses/:courseId/chapters/:chapterId/progress`                      | 200 `{ok:true}`        | 400, 401, 403, 404      |
| POST           | `/api/courses/:courseId/chapters/:chapterId/homework`                      | 200 `{ok:true}`        | 400, 401, 403, 404, 409 |
| PATCH          | `/api/courses/:courseId/reviews/:submissionId`                             | 200 `{ok:true}`        | 400, 401, 403, 404      |
| POST           | `/api/courses/:courseId/attachments`                                       | 201 `{id}`             | 400, 401, 403, 404, 413 |
| GET / DELETE   | `/api/courses/:courseId/attachments/:fileId`                               | 200 file / `{ok:true}` | 401, 403, 404           |

All non-`GET` rows can also return 403 for `Origin`, 415 for a missing
JSON content type (JSON endpoints), and 400 for malformed JSON
`[IMPL]`. Failure lists are derived from code paths `[IMPL]`; only the
codes marked `[COV]` in earlier sections are asserted by this framework.
Do not assume a status code that is neither documented nor traced in
code.

Browser-side versus server-side validation: HTML constraints
(`required`, `minLength`, `maxLength`, `type`, `min`, `max`, `accept`)
are convenience checks only. Server rules in `rules.ts` files are
authoritative. Do not infer a boundary from a single tested value.
