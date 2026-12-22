# Dojo LMS Lite — Test Automation Framework

[![Playwright Report](https://img.shields.io/badge/Playwright-HTML_Report-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](https://olgakr.github.io/dojo-lms-e2e/)

End-to-end and API test automation framework for Dojo LMS Lite using Playwright and TypeScript, with an AI-assisted workflow based on Claude Code.

Graduation project for the QA Dojo Playwright + TypeScript course.

## Technology Stack

Playwright Test 1.65, TypeScript 5.9 (strict), Node.js 22.17.1, ESLint, Prettier, GitHub Actions, SQLite, Claude Code and Playwright CLI.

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
├── .claude/
│   ├── agents/          # Planner, generator and healer agents
│   └── skills/          # Project skills for Claude Code
├── .github/workflows/
├── app/
│   ├── api/             # controllers/, types/
│   ├── data/            # Parameterized datasets
│   ├── factories/       # Test data factories
│   ├── fixtures/        # Playwright fixtures
│   ├── helpers/         # Network, cookies, session helpers
│   └── ui/              # components/, pages/
├── specs/               # AI-generated test plans
├── tests/               # admin/, auth/, catalog/, smoke/
├── AGENTS.md            # Instructions for AI agents
├── CLAUDE.md            # Claude Code entry point (imports AGENTS.md)
├── BUG_REPORTS.md
└── playwright.config.ts
```

## Framework Design

- Page Object Model with separate locator and assertion classes, and reusable UI components.
- API controllers for HTTP operations; pure API tests run without a browser.
- Custom fixtures with lazy initialization and independent guest, student and administrator API contexts.
- Worker-scoped administrator sessions, API-based authentication transferred into the browser.
- Automatic browser console error monitoring.
- Test data factories, parameterized datasets and exception-safe user and course cleanup.
- TypeScript path aliases and high-level tests organized with `test.describe` and `test.step`.

| Fixture module        | Responsibility                                            |
| --------------------- | --------------------------------------------------------- |
| `apiFixtures.ts`      | Base API contexts and controllers                         |
| `apiAuthFixtures.ts`  | Role-based API contexts and administrator sessions        |
| `dataFixtures.ts`     | Test data preparation, student authentication and cleanup |
| `uiFixtures.ts`       | Page objects, UI helpers and console monitoring           |
| `combinedFixtures.ts` | Composition of UI and API fixtures                        |
| `uiAuthFixtures.ts`   | Transfer of API authentication into the browser           |

All custom API contexts are created through the shared `createApiContext` helper and disposed of by their owning fixtures.

## Installation

Prerequisites: Git, Node.js 22.17.1 and npm. Clone both repositories into the same parent directory:

```bash
git clone https://github.com/qa-senpai/dojo.lms.lite.git
git clone https://github.com/OlgaKr/dojo-lms-e2e.git

cd dojo.lms.lite
git checkout e36ab35973727f12cf7e2f73f879cef6025572d6   # pinned for reproducibility
npm ci && npm run build

cd ../dojo-lms-e2e
npm ci
npx playwright install chromium   # on Linux: npx playwright install --with-deps chromium
```

Create a `.env` file based on `.env.example` and provide `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Tests without administrator dependencies can run without valid credentials. If the application is not in the sibling directory, set `LMS_PATH`. Never commit credentials or the `.env` file.

## Running Tests

| Command                                               | Description                      |
| ----------------------------------------------------- | -------------------------------- |
| `npm test`                                            | Run all tests                    |
| `npm run test:headed`                                 | Run tests in headed mode         |
| `npm run test:ui`                                     | Open Playwright UI Mode          |
| `npx --no-install playwright test --list`             | List available tests             |
| `npx --no-install playwright test tests/auth`         | Run authentication tests         |
| `npx --no-install playwright test -g "AT-08"`         | Run tests by scenario identifier |
| `npx --no-install playwright test "\.api\.spec\.ts$"` | Run pure API tests               |
| `npm run test:report`                                 | Open HTML report                 |

Playwright starts the isolated application server (`scripts/e2e-server.mjs`) automatically at `http://127.0.0.1:3106`, waits for `/api/health`, and uses a separate SQLite database for each run. `reuseExistingServer` is disabled, so port 3106 must be free. Tracked users and courses are cleaned up after each test, including failed tests.

## Code Quality and CI

```bash
npm run typecheck
npm run lint
npm run format:check   # npm run format applies formatting
```

GitHub Actions runs on pushes and pull requests to `main` and supports manual execution.

The workflow builds the pinned application, runs static analysis and Playwright tests, and uploads the HTML report as an artifact with a retention period of 30 days.

Successful runs on `main` automatically publish the latest Playwright HTML report to GitHub Pages.

Administrator credentials are stored in GitHub repository secrets.

- [View GitHub Actions](https://github.com/OlgaKr/dojo-lms-e2e/actions)
- [View Playwright HTML Report](https://olgakr.github.io/dojo-lms-e2e/)

## AI Integration

The repository is prepared for AI-assisted test design, implementation and maintenance with [Claude Code](https://claude.com/claude-code). AI tooling is optional: the framework and CI run without it.

### Components

- **Claude Code** — the AI coding agent used in the terminal or VS Code. It reads the project instructions, loads skills on demand and delegates work to specialized agents.
- **Playwright CLI** — browser exploration through the locally installed package: `npx --no-install playwright cli`. No global install and no MCP server are used. Artifacts go to the ignored `.playwright-cli/` directory.
- **`AGENTS.md`** — the single source of project rules for AI agents: environment, architecture, conventions, data safety, failure investigation and change management.
- **`CLAUDE.md`** — the Claude Code entry point; it imports `AGENTS.md` so the rules are maintained in one place.

### Skills (`.claude/skills/`)

| Skill                          | Purpose                                                                |
| ------------------------------ | ---------------------------------------------------------------------- |
| `playwright-cli`               | Browser exploration and debugging (vendor skill, kept unchanged)       |
| `dojo-lms-business-context`    | LMS roles, permissions, publication rules and known defects            |
| `playwright-project-structure` | Framework architecture and file placement                              |
| `page-object-creator`          | Page Objects, locators, Expect classes and UI components               |
| `api-controller-creator`       | API controllers, types and contract verification                       |
| `playwright-fixtures`          | Fixture design, authentication and test data lifecycle                 |
| `playwright-network`           | Network waits, response and payload validation, interception if needed |

### Agents (`.claude/agents/`)

| Agent                       | Role                                                                   |
| --------------------------- | ---------------------------------------------------------------------- |
| `playwright-test-planner`   | Explores the app, reviews coverage, writes `specs/<feature>.plan.md`   |
| `playwright-test-generator` | Implements approved scenarios using existing fixtures and Page Objects |
| `playwright-test-healer`    | Diagnoses failures and fixes only verified automation defects          |

Typical workflow: **plan → review and approve → generate → run → heal**. See [specs/README.md](./specs/README.md) for plan conventions.

### Usage Examples

```text
Use playwright-test-planner to create a test plan for course enrollment.
Use playwright-test-generator to implement AT-XX.1 from specs/course-enrollment.plan.md.
Use playwright-test-healer to investigate the AT-03 failure.
Explore the admin course editor with playwright-cli and report its locators.
Add a CourseEditorPage with locators and an Expect class.
Which fixture module should a test that needs both UI and API import?
Which roles may view a draft course? Check the business context.
```

Claude Code can also choose the appropriate agents itself from the task description:

```text
Cover course enrollment with tests: plan, implement and verify them using the appropriate project agents.
```

### Guardrails

- Modifying the application under test is prohibited.
- Commits, pushes, pull requests and package installation or updates require explicit approval.
- Agents never expose credentials or session tokens, weaken assertions, or add `test.skip`, `test.fixme`, retries or arbitrary waits to make tests pass.
- Permanent tests are created only on explicit request.

## Known Issues

Known application defects are documented in [BUG_REPORTS.md](./BUG_REPORTS.md).

- **BUG-001:** The category dropdown retains its selected value after resetting catalog filters. The corresponding automated test is marked as an expected failure.
- **BUG-002:** The application serves no favicon. In headed Chromium, the `/favicon.ico` 404 is logged as a console error and can fail the automatic console monitoring (observed in AT-03). Strict monitoring is intentionally preserved; prefer headless mode (`npm test`).
