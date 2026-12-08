# Locator Class Examples

Real excerpts from the Dojo LMS E2E framework. Excerpts marked
**shortened** omit unrelated lines; everything shown is copied from the
source file named above it.

Always re-read the current source before relying on an excerpt.

**Verification status:** these locators were collected by static
inspection of the automation source. They are used by the existing
automated tests, but they were not re-verified in a browser while this
reference was written. Verify any locator in the running application
before reusing it in a new context.

## 1. Form fields with labels and roles (authentication)

Source: `app/ui/pages/SignInPage/SignInPageLocators.ts` (complete file)

```ts
import { Locator, Page } from '@playwright/test';

export class SignInPageLocators {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;

  constructor(page: Page) {
    this.emailInput = page.getByLabel('Email', { exact: true });
    this.passwordInput = page.getByLabel('Пароль', { exact: true });
    this.signInButton = page.getByRole('button', {
      name: 'Увійти',
      exact: true,
    });
  }
}
```

Source: `app/ui/pages/SignUpPage/SignUpPageLocators.ts` (shortened)

<!-- prettier-ignore -->
```ts
    this.nameInput = page.getByLabel('Ім’я', { exact: true });
```

Demonstrates:

- `readonly Locator` fields assigned in the constructor.
- `getByLabel` for inputs and `getByRole('button', ...)` for actions,
  both with Ukrainian names and `exact: true`.
- `page` is a plain constructor parameter because no locator method
  needs it later.
- `Ім’я` uses the typographic apostrophe `’` (U+2019). Copy accessible
  names exactly; an ASCII `'` would not match.

## 2. Collections, parameterized locators, and filtering (catalog)

Source: `app/ui/pages/CatalogPage/CatalogPageLocators.ts` (complete file)

```ts
import { Locator, Page } from '@playwright/test';

export class CatalogPageLocators {
  readonly heading: Locator;
  readonly searchInput: Locator;
  readonly categorySelect: Locator;
  readonly searchButton: Locator;
  readonly resetLink: Locator;
  readonly courseCards: Locator;
  readonly emptyMessage: Locator;
  readonly courseTitles: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', {
      name: 'Курси',
      level: 1,
    });

    this.searchInput = page.getByRole('searchbox', {
      name: 'Пошук',
    });

    this.categorySelect = page.getByLabel('Категорія');

    this.searchButton = page.getByRole('button', {
      name: 'Знайти',
      exact: true,
    });

    this.resetLink = page.getByRole('link', {
      name: 'Скинути',
    });

    this.courseCards = page.getByRole('article');

    this.emptyMessage = page.getByText(
      'Курсів не знайдено. Спробуйте інший запит.',
      { exact: true },
    );

    this.courseTitles = this.courseCards.getByRole('heading', {
      level: 2,
    });
  }

  courseCard(title: string): Locator {
    return this.courseCards.filter({
      has: this.page.getByRole('heading', {
        name: title,
        exact: true,
        level: 2,
      }),
    });
  }

  courseLink(title: string): Locator {
    return this.courseCard(title).getByRole('link', {
      name: title,
      exact: true,
    });
  }

  chapterCount(title: string): Locator {
    return this.courseCard(title).getByText(/^Розділів:/);
  }
}
```

Demonstrates:

- `constructor(private readonly page: Page)` — the page is kept because
  the parameterized methods build locators after construction.
- `heading` combines the accessible name with `level: 1`, restricting
  it to the top-level page heading; course titles are level-2
  headings.
- `courseCards` and `courseTitles` are multi-element locators for
  repeated entities, consumed by list assertions in
  `CatalogPageExpect`.
- `courseCard(title)` identifies one repeated entity by a business
  identifier, its exact title, through `filter({ has })`. No `.nth()`.
- `courseLink` and `chapterCount` reuse `courseCard` and scope inside
  it.
- `getByText` with an exact string for a fixed message, and an anchored
  regular expression (`/^Розділів:/`) for text with a variable part.

## 3. Repeated rows in an admin list (course administration)

Source: `app/ui/pages/AdminCoursesPage/AdminCoursesPageLocators.ts`
(shortened)

```ts
  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', {
      name: 'Керування курсами',
      level: 1,
    });

    // ...

    this.publishedCheckbox = page.getByRole('checkbox', {
      name: 'Опубліковано',
    });

    this.createButton = page.getByRole('button', {
      name: 'Створити курс',
      exact: true,
    });
  }

  courseRow(title: string): Locator {
    return this.page.getByRole('listitem').filter({
      has: this.page.getByRole('link', {
        name: title,
        exact: true,
      }),
    });
  }
```

Demonstrates: the same filter-by-business-identifier pattern applied to
list items. `AdminCoursesPageExpect.expectCourseStatus` scopes further
inside the returned row.

## 4. Scoping to a section (course administration)

Source:
`app/ui/pages/AdminCourseDetailsPage/AdminCourseDetailsPageLocators.ts`
(shortened)

```ts
  constructor(page: Page) {
    this.heading = page.getByRole('heading', { level: 1 });

    this.courseSettings = page.locator('section.panel').filter({
      has: page.getByRole('heading', {
        name: 'Налаштування курсу',
        exact: true,
      }),
    });

    this.titleInput = this.courseSettings.getByLabel('Назва курсу');
    this.descriptionInput = this.courseSettings.getByLabel(
      'Опис курсу (Markdown)',
    );
    this.categoryInput = this.courseSettings.getByLabel('Категорія');

    this.publishedCheckbox = this.courseSettings.getByRole('checkbox', {
      name: 'Опубліковано',
    });

    this.saveButton = this.courseSettings.getByRole('button', {
      name: 'Зберегти курс',
      exact: true,
    });

    this.deleteButton = page.getByRole('button', {
      name: 'Видалити курс',
      exact: true,
    });
  }
```

Demonstrates:

- A container (`courseSettings`) found by a CSS class combined with a
  semantic `filter({ has: heading })`, then used as the scope for the
  form fields.
- `heading` without a name, because the course title is dynamic; the
  Expect class asserts its text.
- `deleteButton` is deliberately located on `page`, outside the
  settings panel.

## 5. Scoping to a landmark root and a CSS selector (Header)

Source: `app/ui/components/Header/HeaderLocators.ts` (shortened)

<!-- prettier-ignore -->
```ts
    this.root = page.getByRole('navigation', {
      name: 'Головна навігація',
      exact: true,
    });

    this.logoutButton = this.root.getByRole('button', {
      name: 'Вийти',
      exact: true,
    });

    // ...

    this.userName = this.root.locator('span.username');
```

Demonstrates: every Header locator is scoped to the navigation
landmark, so names such as `Курси` or `Увійти` do not collide with page
content. `span.username` is a CSS selector used because the user name
has no semantic role or label.

## 6. Other CSS-based locators

Source: `app/ui/pages/CourseDetailsPage/CourseDetailsPageLocators.ts`
(shortened)

<!-- prettier-ignore -->
```ts
    this.programList = page.locator('ol.list');

    this.programItems = this.programList.getByRole('listitem');
```

Demonstrates: a CSS container narrowed by a semantic child role. Prefer
a semantic container when the application exposes one.

## Summary of patterns

| Pattern                              | Example                                     |
| ------------------------------------ | ------------------------------------------- |
| `readonly` field, `getByRole`        | `signInButton`, `heading`                   |
| `readonly` field, `getByLabel`       | `emailInput`, `titleInput`                  |
| `getByText` exact or anchored regex  | `emptyMessage`, `chapterCount`              |
| Multi-element collection             | `courseCards`, `courseTitles`               |
| Parameterized method + `filter(has)` | `courseCard(title)`, `courseRow(title)`     |
| Scoped container                     | `courseSettings`, Header `root`             |
| CSS selector                         | `span.username`, `ol.list`, `section.panel` |

Not present in the current framework: `getByTestId`, `.first()`,
`.nth()`, and XPath. Do not add them without a verified reason.
