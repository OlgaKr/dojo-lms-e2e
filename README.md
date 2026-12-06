# Dojo LMS Lite — Test Automation Framework

End-to-end and API test automation framework for Dojo LMS Lite using Playwright and TypeScript.

Developed as a graduation project for the QA Dojo Playwright + TypeScript course.

## Technology Stack

- Playwright
- TypeScript
- Node.js 22.17.1
- ESLint
- Prettier
- GitHub Actions
- SQLite (isolated application test database)

## Test Coverage

The framework currently covers:

- User registration and input validation
- Duplicate email validation
- Authentication and invalid credentials
- Session persistence and cookie validation
- Logout and server-side session invalidation
- Role-based navigation and API access control
- Public course catalog visibility
- Course search, category filters and empty states
- Admin course creation, editing, publishing, unpublishing and deletion
- Browser console error monitoring

The test suite is under active development.

## Project Structure

```text
dojo-lms-e2e/
├── .github/
│   └── workflows/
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

The framework uses:

- Page Object Model with separate locator and assertion classes.
- Reusable UI components through composition.
- API controllers for HTTP operations.
- UI, API, combined and authentication fixtures.
- Automatic fixtures for browser console error monitoring.
- API-based authentication and browser storage state.
- Test data factories and parameterized datasets.
- Automatic cleanup of tracked course test data.
- TypeScript path aliases.
- High-level test scenarios organized with `test.describe` and `test.step`.

Tests are designed to be readable, independent and maintainable.

## Prerequisites

- Git
- Node.js 22.17.1
- npm

## Installation

### 1. Clone the repositories

Clone both repositories into the same parent directory:

```bash
git clone https://github.com/qa-senpai/dojo.lms.lite.git
git clone https://github.com/OlgaKr/dojo-lms-e2e.git
```

Expected directory structure:

```text
workspace/
├── dojo.lms.lite/
└── dojo-lms-e2e/
```

### 2. Prepare the application

```bash
cd dojo.lms.lite
git checkout 76f930294a6218d0a3b15160aa3feec3e7656bc6
npm ci
npm run build
```

The application commit is pinned to ensure consistent and reproducible test execution.

### 3. Install test dependencies

```bash
cd ../dojo-lms-e2e
npm ci
npx playwright install chromium
```

On Linux, browser system dependencies can also be installed using:

```bash
npx playwright install --with-deps chromium
```

### 4. Configure environment variables

Create a `.env` file based on `.env.example` in the test framework root directory.

```dotenv
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

Provide the administrator credentials configured for the application test environment.

If the application repository is located outside the expected sibling directory, set the optional `LMS_PATH` environment variable.

Example:

```dotenv
LMS_PATH=D:/dojo.lms.lite
```

Do not commit the `.env` file or credentials to the repository.

## Running Tests

Run the entire test suite:

```bash
npm test
```

Run tests with a visible browser:

```bash
npm run test:headed
```

Open Playwright UI Mode:

```bash
npm run test:ui
```

Run a specific test file:

```bash
npx playwright test tests/auth/login.spec.ts
```

Run tests by scenario identifier:

```bash
npx playwright test -g "AT-08"
```

## Test Environment

Playwright automatically starts the isolated LMS test server using the application's `scripts/e2e-server.mjs`.

Base URL:

```text
http://127.0.0.1:3106
```

Health check endpoint:

```text
/api/health
```

A separate SQLite test database is created for each test server run. Tracked course test data is automatically removed after individual tests.

The application server does not need to be started manually.

## Code Quality

TypeScript validation:

```bash
npm run typecheck
```

ESLint validation:

```bash
npm run lint
```

Prettier validation:

```bash
npm run format:check
```

Automatic formatting:

```bash
npm run format
```

## Test Reports

Open the HTML report:

```bash
npm run test:report
```

The framework provides:

- Console test execution reports.
- HTML reports with detailed test steps.
- Screenshots on failure.
- Playwright traces retained on failure where trace recording is enabled.
- Browser console and unhandled JavaScript error checks.

## Continuous Integration

GitHub Actions automatically runs the test suite on pushes to `main` and pull requests targeting `main`.

The CI workflow:

1. Checks out the test framework.
2. Checks out the pinned LMS application version.
3. Installs dependencies and builds the application.
4. Runs TypeScript, ESLint and Prettier checks.
5. Installs Chromium.
6. Executes Playwright tests.
7. Uploads the HTML test report as an artifact.

Administrator credentials are provided through GitHub Actions secrets.

[View GitHub Actions](https://github.com/OlgaKr/dojo-lms-e2e/actions)

## Known Issues

Known application defects are documented in [BUG_REPORTS.md](./BUG_REPORTS.md).

BUG-001 concerns the category dropdown retaining its selected value after resetting catalog filters.

The corresponding automated test is marked as an expected failure to detect changes in the application's behavior.

## Application Under Test

- Repository: https://github.com/qa-senpai/dojo.lms.lite
- Application version: `76f930294a6218d0a3b15160aa3feec3e7656bc6`
