# Dojo LMS Lite — Test Automation Framework

[![Playwright Report](https://img.shields.io/badge/Playwright-HTML_Report-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](https://olgakr.github.io/dojo-lms-e2e/)

My graduation project for the QA Dojo Playwright + TypeScript course: UI and API tests for Dojo LMS Lite, with Claude Code as an AI assistant.

**Stack:** Playwright Test 1.65, TypeScript 5.9 (strict), Node.js 22.17.1, SQLite, ESLint, Prettier, GitHub Actions, Claude Code, Playwright CLI.

## What is tested

33 functional scenarios and 1 smoke test. With parameterized data this gives 41 test runs, including one expected failure (BUG-001).

- **Auth:** registration, input validation, login, invalid credentials, sessions, cookies, logout
- **Roles and accounts:** navigation and API access for each role, who can delete an account, and that its session stops working
- **Catalog:** public courses and chapters, search, category filters, empty results
- **Admin:** create, edit, publish, unpublish and delete courses
- **Browser console:** tests check for console errors automatically

## Project structure

```text
.claude/            # AI agents and skills
.github/workflows/  # CI
app/
├── api/            # API controllers and types
├── data/, factories/  # Parameterized data and test data generators
├── fixtures/       # Playwright fixtures
├── helpers/        # Network, cookie and session helpers
└── ui/             # Page Objects and components
specs/              # AI-generated test plans
tests/              # admin, auth, catalog, smoke
```

## How it works

- **Page Objects** keep locators and assertions in separate classes and reuse UI components.
- **API controllers** send the HTTP requests. Pure API tests run without a browser.
- **Login goes through the API**, then the session is passed to the browser. The admin logs in once per worker.
- **Guest, student and admin** have separate API contexts. The shared `createApiContext` helper creates them, and their fixtures close them.
- **Test data** comes from factories. Users and courses are deleted after each test, even if it fails.

Fixtures are created only when a test needs them. They are split into modules:

- `apiFixtures.ts` — basic API contexts and controllers; `apiAuthFixtures.ts` — API contexts for each role, admin sessions
- `dataFixtures.ts` — test data, student login, cleanup
- `uiFixtures.ts` — Page Objects, UI helpers, console monitoring
- `combinedFixtures.ts` — UI and API fixtures together; `uiAuthFixtures.ts` — passes the API login to the browser

## Installation

You need Git, npm and Node.js 22.17.1. Clone both repositories into the same folder:

```bash
git clone https://github.com/qa-senpai/dojo.lms.lite.git
git clone https://github.com/OlgaKr/dojo-lms-e2e.git
cd dojo.lms.lite && git checkout e36ab35973727f12cf7e2f73f879cef6025572d6   # fixed app version
npm ci && npm run build
cd ../dojo-lms-e2e && npm ci
npx playwright install chromium   # Linux: add --with-deps
```

Create `.env` from `.env.example` and set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (only admin tests need them). If the app is in another folder, set `LMS_PATH`. Never commit `.env`.

## Running tests

| Command                                                       | What it does                                       |
| ------------------------------------------------------------- | -------------------------------------------------- |
| `npm test`                                                    | Run all tests                                      |
| `npm run test:headed` / `npm run test:ui`                     | Run with a visible browser / open UI Mode          |
| `npm run test:report`                                         | Open the HTML report                               |
| `npx --no-install playwright test --list`                     | Show all tests                                     |
| `npx --no-install playwright test tests/auth`                 | Run one folder                                     |
| `npx --no-install playwright test -g "AT-08"`                 | Run one scenario by ID                             |
| `npx --no-install playwright test "\.api\.spec\.ts$"`         | Run only pure API tests                            |
| `npm run typecheck` / `npm run lint` / `npm run format:check` | Check the code (`npm run format` fixes formatting) |

Playwright starts the app itself at `http://127.0.0.1:3106` with a new SQLite database for each run. Port 3106 must be free.

**CI:** GitHub Actions checks the code and runs the tests on every push and pull request to `main`, or manually. Reports are stored for 30 days, and the latest successful one from `main` is [published here](https://olgakr.github.io/dojo-lms-e2e/). Admin credentials are kept in GitHub Secrets. See [all runs](https://github.com/OlgaKr/dojo-lms-e2e/actions).

## AI integration

AI is optional: the tests and CI work without it. Rules for AI agents are in `AGENTS.md`, and `CLAUDE.md` imports them. Agents explore the app with `npx --no-install playwright cli` (no MCP server). Project skills in `.claude/skills/` cover LMS business rules, project structure, Page Objects, API controllers, fixtures, network checks and Playwright CLI.

Workflow: **plan → review and approve → generate → run → heal** (see [specs/README.md](./specs/README.md)). Example prompts:

- `Use playwright-test-planner to create a test plan for course enrollment.` — explores the app and writes a plan
- `Use playwright-test-generator to implement AT-XX.1 from specs/course-enrollment.plan.md.` — writes approved tests
- `Use playwright-test-healer to investigate the AT-03 failure.` — finds the cause and fixes only test code problems

Agents must not change the tested app, expose credentials or tokens, or make tests pass with weaker assertions, skips, retries or random waits. They need my approval to commit, push, open pull requests or install and update packages, and add permanent tests only when asked.

### AI Usage and Personal Contribution

I independently designed the test scenarios, defined the framework architecture, implemented the test logic, and made the final technical decisions.

AI assistance was used in the following areas:

| Area                             | Estimated AI Assistance | Description                                                                                           |
| -------------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------- |
| TypeScript typing                | ~80%                    | Exploring unfamiliar TypeScript constructs, defining complex types, and improving type safety.        |
| Documentation                    | 100%                    | Generating README files, technical documentation, and project descriptions.                           |
| AI integration files             | 100%                    | Preparing AI-related instructions, configuration files, skills, and supporting documentation.         |
| Fixtures, API controllers, tests | ~30%                    | Requesting implementation assistance when I could not fully implement my initial ideas independently. |

All AI-generated code was reviewed, adapted, and tested by me.

The percentages are subjective estimates of AI involvement within each area, not percentages of the entire codebase.

## Known issues

See [BUG_REPORTS.md](./BUG_REPORTS.md) for details.

- **BUG-001:** the category dropdown keeps its old value after filters are reset. Its test is marked as an expected failure.
- **BUG-002:** the app has no favicon, so headed Chromium logs a 404 error that can fail a test (seen in AT-03). The strict console check stays on purpose, so use headless mode: `npm test`.
