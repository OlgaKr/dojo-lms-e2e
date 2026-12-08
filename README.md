# Dojo LMS Lite — Test Automation Framework

End-to-end and API test automation framework for Dojo LMS Lite using Playwright and TypeScript.

Graduation project for the QA Dojo Playwright + TypeScript course.

## Technology Stack

Playwright, TypeScript, Node.js 22.17.1, ESLint, Prettier, GitHub Actions and SQLite.

## Test Coverage

The test suite contains 33 functional test scenarios and 1 smoke test, resulting in 41 test executions, including parameterized datasets and one expected failure (BUG-001).

Covered functionality:

- User registration and input validation
- Authentication and invalid credentials
- Session persistence, cookie validation and logout
- Role-based navigation and API access control
- User account deletion, session invalidation and deletion access control
- Public course and chapter visibility
- Course search, category filters and empty states
- Admin course creation, editing, publishing, unpublishing and deletion
- Browser console error monitoring

## Project Structure

```text
dojo-lms-e2e/
├── .github/workflows/
├── app/
│   ├── api/
│   │   ├── controllers/
│   │   └── types/
│   ├── data/
│   ├── factories/
│   ├── fixtures/
│   ├── helpers/
│   └── ui/
│       ├── components/
│       └── pages/
├── tests/
│   ├── admin/
│   ├── auth/
│   ├── catalog/
│   └── smoke/
├── .env.example
├── BUG_REPORTS.md
├── eslint.config.mjs
├── playwright.config.ts
├── package.json
└── tsconfig.json
```

## Framework Design

- Page Object Model with separate locator and assertion classes.
- Reusable UI components through composition.
- API controllers for HTTP operations.
- Custom fixtures with lazy initialization.
- Independent guest, student and administrator API contexts.
- Worker-scoped administrator sessions and test-scoped API contexts.
- API-based authentication and browser storage state.
- Browser-independent execution of pure API tests.
- Automatic browser console error monitoring.
- Test data factories, parameterized datasets and unified user and course lifecycle management with exception-safe cleanup.
- TypeScript path aliases.
- High-level tests organized with `test.describe` and `test.step`.

### Fixture Architecture

| Module                | Responsibility                                            |
| --------------------- | --------------------------------------------------------- |
| `apiFixtures.ts`      | Base API contexts and controllers                         |
| `apiAuthFixtures.ts`  | Role-based API contexts and administrator sessions        |
| `dataFixtures.ts`     | Test data preparation, student authentication and cleanup |
| `uiFixtures.ts`       | Page objects, UI helpers and console monitoring           |
| `combinedFixtures.ts` | Composition of UI and API fixtures                        |
| `uiAuthFixtures.ts`   | Transfer of API authentication into the browser           |

All custom API contexts are created through the shared `createApiContext` helper and disposed of by their owning fixtures.

Administrator authentication is initialized only when required. Pure API tests do not launch a browser, while UI tests retain automatic console error monitoring.

## Prerequisites

- Git
- Node.js 22.17.1
- npm

## Installation

### 1. Clone both repositories

Clone the repositories into the same parent directory:

```bash
git clone https://github.com/qa-senpai/dojo.lms.lite.git
git clone https://github.com/OlgaKr/dojo-lms-e2e.git
```

### 2. Prepare the application

```bash
cd dojo.lms.lite
git checkout e36ab35973727f12cf7e2f73f879cef6025572d6
npm ci
npm run build
```

The application version is pinned to ensure reproducible test execution.

### 3. Install test dependencies

```bash
cd ../dojo-lms-e2e
npm ci
npx playwright install chromium
```

On Linux, install browser system dependencies if required:

```bash
npx playwright install --with-deps chromium
```

### 4. Configure environment variables

Create a `.env` file based on `.env.example`:

```dotenv
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

Provide valid administrator credentials for the full test suite.

Tests without administrator dependencies can run without valid administrator credentials.

If the application is located outside the expected sibling directory, configure the optional `LMS_PATH` variable.

Do not commit credentials or the `.env` file.

## Running Tests

| Command                                  | Description                      |
| ---------------------------------------- | -------------------------------- |
| `npm test`                               | Run all tests                    |
| `npm run test:headed`                    | Run tests in headed mode         |
| `npm run test:ui`                        | Open Playwright UI Mode          |
| `npx playwright test --list`             | List available tests             |
| `npx playwright test tests/auth`         | Run authentication tests         |
| `npx playwright test tests/catalog`      | Run catalog tests                |
| `npx playwright test tests/admin`        | Run administrator tests          |
| `npx playwright test -g "AT-08"`         | Run tests by scenario identifier |
| `npx playwright test "\.api\.spec\.ts$"` | Run pure API tests               |
| `npm run test:report`                    | Open HTML report                 |

## Test Environment

Playwright automatically starts the isolated application server using `scripts/e2e-server.mjs`.

- Base URL: `http://127.0.0.1:3106`
- Health check endpoint: `/api/health`
- Separate SQLite database for each test server run
- Automatic cleanup of tracked users and courses after each test, including failed tests

The application server does not need to be started manually.

## Code Quality

```bash
npm run typecheck
npm run lint
npm run format:check
```

Apply automatic formatting:

```bash
npm run format
```

## Continuous Integration

GitHub Actions runs on pushes to `main` and pull requests targeting `main`.

The workflow installs dependencies, builds the pinned application version, runs static analysis and Playwright tests, and uploads the HTML report.

Administrator credentials are provided through GitHub Actions secrets.

[View GitHub Actions](https://github.com/OlgaKr/dojo-lms-e2e/actions)

## Known Issues

Known application defects are documented in [BUG_REPORTS.md](./BUG_REPORTS.md).

BUG-001: The category dropdown retains its selected value after resetting catalog filters. The corresponding automated test is marked as an expected failure.
