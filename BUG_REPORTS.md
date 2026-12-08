# Bug Reports

## BUG-001 — Category dropdown retains its value after resetting catalog filters

### Environment

- Application: Dojo LMS Lite
- Found in commit: 76f930294a6218d0a3b15160aa3feec3e7656bc6
- Last verified commit: e36ab35973727f12cf7e2f73f879cef6025572d6
- Browser: Chromium
- Environment: Local isolated E2E stand

### Severity

Minor

### Priority

Medium

### Preconditions

- Published courses from different categories exist.
- User is not authenticated.

### Steps to reproduce

1. Open the public course catalog.
2. Enter a valid search query.
3. Select a category.
4. Click "Знайти".
5. Click "Скинути".

### Expected result

- Search input is cleared.
- Category dropdown displays "Усі категорії".
- URL contains no active filter parameters.
- Catalog displays unfiltered courses.

### Actual result

- Search input is cleared.
- URL filter parameters are reset.
- Catalog displays unfiltered courses.
- Category dropdown retains the previously selected value.

### Reproducibility

Reproduced on both documented application revisions:

- `76f930294a6218d0a3b15160aa3feec3e7656bc6`
- `e36ab35973727f12cf7e2f73f879cef6025572d6`

### Suspected root cause

The category select uses an uncontrolled React
component with defaultValue. Client-side navigation
may preserve its selected value after resetting
the URL parameters.

### Related automated test

- AT-08.5: Reset category dropdown (BUG-001)
- `tests/catalog/catalog-filters.spec.ts`

### Status

Open

## BUG-002 — Missing favicon causes a browser console error in headed Chromium

### Environment

- Application: Dojo LMS Lite
- Found in commit: e36ab35973727f12cf7e2f73f879cef6025572d6
- Last verified commit: e36ab35973727f12cf7e2f73f879cef6025572d6
- Browser: Chromium, headed mode
- Environment: Local isolated E2E stand

### Severity

Minor

### Priority

Not assigned

### Classification

- Technical application defect / application gap.
- No explicit functional requirement concerning the favicon was
  identified.

### Preconditions

- Port 3106 is available. The Playwright configuration starts and stops
  the isolated E2E server automatically; no manually started server is
  required.
- Tests are executed in headed Chromium.

### Steps to reproduce

1. Run AT-03 in headed Chromium:
   `npx --no-install playwright test --grep "AT-03" --headed`.
2. Inspect the test result and its trace.

### Expected result

- The application does not produce a resource-loading console error for
  its favicon.

### Actual result

- The browser console reports one error:
  "Failed to load resource: the server responded with a status of 404
  (Not Found)".
- The console event location is `http://127.0.0.1:3106/favicon.ico`.
- All business steps and assertions of the test pass.
- Test data cleanup completes without reported errors.
- The test fails in the teardown of the automatic `consoleErrors`
  fixture with "Unexpected browser console errors".

### Evidence

- AT-03 (`tests/auth/login.spec.ts`) failed in headed Chromium.
- AT-11.1, a temporary AI integration verification scenario that was
  later removed from the repository, also failed in headed Chromium. It
  was never part of the permanent regression suite.
- Each trace contains exactly one browser console error, located at
  `http://127.0.0.1:3106/favicon.ico`, reporting HTTP 404.
- In both tests the error was recorded shortly after the first page
  navigation.
- AT-11.1 passed in headless mode without any code changes.
- At the affected revision the application contains no favicon file
  (`public/` contains only `code-runner.html` and `logo.png`; there is no
  `favicon.ico`, `icon.*`, or `apple-icon.*` file in `src/app/`), and the
  root layout metadata (`src/app/layout.tsx`) defines no `icons`
  configuration.

### Limitations

- The favicon request was not captured in the Playwright network logs;
  the URL and status come from the browser console event only.
- The HTTP method (`GET`) is inferred, not directly captured.
- It has not been established that every UI test fails in headed mode.
- It has not been established that headless Chromium never requests a
  favicon.
- The missing favicon does not violate an explicit functional
  requirement.

### Reproducibility

Reproduced in headed Chromium with AT-03 and the since-removed AT-11.1
on `e36ab35973727f12cf7e2f73f879cef6025572d6`. Not observed in the
headless AT-11.1 run. AT-03 remains the reproducible reference test.

### Suspected root cause

The application provides neither a favicon file nor browser icon
metadata. Headed Chromium requests `/favicon.ico`, the server responds
with 404, and the browser logs the failed resource load as a console
error.

### Recommended application fix

Provide a valid favicon or configure the browser icon metadata
correctly.

### Framework decision

- Strict console monitoring is preserved.
- No exception is added for the generic 404 console message, because it
  could hide unrelated resource failures.
- The tested application is not modified.

### Related automated test

- AT-03: Login persists across reload
- `tests/auth/login.spec.ts`

### Status

Open
