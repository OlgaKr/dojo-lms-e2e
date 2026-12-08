# Component Catalog

Catalog of reusable UI components in the Dojo LMS E2E framework,
compiled by static inspection of `app/ui` and `app/fixtures`. No entry
was verified in a running browser while this catalog was written.

Re-inspect `app/ui/components/` before relying on this list.

## Implemented components

`Header` is the only implemented component.

| Component | Source                      | Responsibility                                                      | Locator scoping                                                                                                            | Owned by / exposed through                                                                           |
| --------- | --------------------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `Header`  | `app/ui/components/Header/` | Main navigation: role-dependent links, user name, `logout()` action | `root = page.getByRole('navigation', { name: 'Головна навігація', exact: true })`; all other locators are scoped to `root` | `BasePage.header` (every page); `header` and `headerExpect` fixtures in `app/fixtures/uiFixtures.ts` |

Source-code evidence:

- `app/ui/components/Header/Header.ts` — `logout()`.
- `app/ui/components/Header/HeaderLocators.ts` — `root`, `coursesLink`,
  `signInLink`, `signUpLink`, `logoutButton`, `myLearningLink`,
  `manageCoursesLink`, `userName`.
- `app/ui/components/Header/HeaderExpect.ts` —
  `expectLogoutButtonVisible`, `expectGuestHeader`,
  `expectStudentHeader`, `expectAdminHeader`.
- `app/ui/pages/BasePage.ts` — `this.header = new Header(page)`.
- Consumed in `tests/auth/login.spec.ts`, `tests/auth/logout.spec.ts`,
  and `tests/auth/role-navigation.spec.ts`.

Not implemented: `BaseComponent`, `BaseModal`, `Footer`, or any other
component class.

## Potential component candidates

These are observations, not implemented classes and not refactoring
recommendations. Extract a candidate only when a new requirement needs
it and the refactoring is approved.

### Course form fields

Evidence:

- `AdminCoursesPageLocators` and `AdminCourseDetailsPageLocators` both
  define `titleInput` (`Назва курсу`), `descriptionInput`
  (`Опис курсу (Markdown)`), `categoryInput` (`Категорія`), and
  `publishedCheckbox` (`Опубліковано`).
- `AdminCoursesPage.fillCourseForm(course: CourseData)` and
  `AdminCourseDetailsPage.fillCourseForm(course: CourseData)` have
  identical bodies.

Differences that an extraction would have to address:

- On the details page the fields are scoped to the `courseSettings`
  panel (`section.panel` filtered by the `Налаштування курсу`
  heading). On the courses page they are located on `page` without a
  container. No verified root container exists for the creation form.
- The submit buttons differ: `Створити курс` versus `Зберегти курс`.

### Repeated course entries

Evidence:

- Catalog cards: `CatalogPageLocators.courseCards`
  (`getByRole('article')`) with `courseCard(title)`,
  `courseLink(title)`, and `chapterCount(title)`.
- Admin list rows: `AdminCoursesPageLocators.courseRow(title)`
  (`listitem` filtered by the course link).

Each is used on a single page and is already handled by parameterized
locators. Extraction is not justified unless a card or row gains
independent behavior or appears on another page.
