# Bug Reports

## BUG-001 — Category dropdown retains its value after resetting catalog filters

### Environment

- Application: Dojo LMS Lite
- Commit: 76f930294a6218d0a3b15160aa3feec3e7656bc6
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

2/2 automated executions.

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
