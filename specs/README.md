# Test Plans

This directory stores test plans for Dojo LMS Lite. Plans are created by
the `playwright-test-planner` agent and consumed by the
`playwright-test-generator` agent. See the
[AI Integration](../README.md#ai-integration) section of the main README
for the overall setup.

A plan is documentation, not executable code. Creating a plan does not
create automated tests: scenarios are implemented only after they are
reviewed and explicitly requested.

## Workflow

1. **Plan** — the planner reads the business context, reviews existing
   coverage and `BUG_REPORTS.md`, optionally explores the application with
   Playwright CLI, and writes a plan.
2. **Review** — a person checks scope, expected results, evidence, AT
   identifiers and open questions, and approves selected scenarios.
3. **Generate** — the generator implements only the approved scenarios
   with existing fixtures, Page Objects, controllers and factories.
4. **Run and heal** — tests run headless (`npm test` or
   `npx --no-install playwright test --grep "AT-XX"`), because headed
   Chromium is affected by
   [BUG-002](../BUG_REPORTS.md#bug-002--missing-favicon-causes-a-browser-console-error-in-headed-chromium);
   failures are investigated by the `playwright-test-healer` agent, which
   fixes only verified automation defects and reports application defects.

Example prompts:

```text
Use playwright-test-planner to create a test plan for chapter management.
Review specs/chapter-management.plan.md against existing coverage.
Use playwright-test-generator to implement AT-XX.1 and AT-XX.2 from specs/chapter-management.plan.md.
```

## Naming

- One plan per feature: `specs/<feature-name>.plan.md`, kebab-case.
- Existing plans are not overwritten without approval.

## Plan Structure

Each plan contains these sections:

1. **Application Overview** — feature purpose, business rules and scope.
2. **Sources and Evidence** — requirements, implementation sources,
   runtime observations and uncertainties.
3. **Existing Coverage** — relevant existing tests and remaining gaps.
4. **Test Scenarios** — grouped scenarios, each with heading
   `[AT-XX.X] <Title>`.
5. **Open Questions and Limitations** — anything that could not be
   verified.

Each scenario defines: type (UI or API), priority, role (Guest, Student
or Admin), suggested spec file, preconditions, test data, steps with
expected results, cleanup, evidence and notes.

## Rules

- Preserve the AT identifier scheme and avoid conflicts with existing
  identifiers.
- Base expected results on evidence; distinguish requirements from current
  implementation, and record unverified behavior as an open question.
- Keep correct expected results for known defects and reference the bug
  identifier (for example, BUG-001) instead of weakening them.
- Do not prescribe `skip`, `fixme`, expected-failure annotations, retries,
  mocking or console error exceptions as workarounds.
- Use exact Ukrainian UI labels and messages when supported by evidence.
- Never include credentials, session tokens or cookie values.
- Never plan changes to the application under test: modifying it is
  prohibited. Commits and package installation require explicit approval.
