import { test } from '@fixtures/authFixtures';
import * as data from '@data/catalogTestData';

test.use({ useAdminSession: true });

test.describe('Catalog search and filters', () => {
  test.beforeEach(async ({ courseTestData, catalogPage }) => {
    await courseTestData.createCourses(Object.values(data.courses));
    await catalogPage.open();
  });

  test('AT-08.1: No filters', async ({ catalogPage, catalogPageExpect }) => {
    await test.step('Apply empty filters', async () => {
      await catalogPage.applyFilters('', '');
    });

    await test.step('Verify all test courses', async () => {
      await catalogPageExpect.expectFiltersInUrl('', '');
      await catalogPageExpect.expectOwnCourses(data.prefix, data.allTitles);
    });
  });

  for (const testCase of data.testCases) {
    test(`AT-08.2: ${testCase.name}`, async ({
      catalogPage,
      catalogPageExpect,
    }) => {
      await test.step('Apply filters', async () => {
        await catalogPage.applyFilters(testCase.query, testCase.category);
      });

      await test.step('Verify search results', async () => {
        await catalogPageExpect.expectFiltersInUrl(
          testCase.query,
          testCase.category,
        );

        await catalogPageExpect.expectCourses(testCase.expected);
      });
    });
  }

  test('AT-08.3: Reset catalog filters', async ({
    catalogPage,
    catalogPageExpect,
  }) => {
    await test.step('Apply filters', async () => {
      await catalogPage.applyFilters(data.marker, data.categories.automation);

      await catalogPageExpect.expectCourses([
        data.courses.A.title,
        data.courses.B.title,
      ]);
    });

    await test.step('Reset filters', async () => {
      await catalogPage.resetFilters();
    });

    await test.step('Verify reset results', async () => {
      await catalogPageExpect.expectFiltersInUrl('', '');
      await catalogPageExpect.expectOwnCourses(data.prefix, data.allTitles);
      await catalogPageExpect.expectSearchInputEmpty();
    });
  });

  test('AT-08.4: Empty catalog message', async ({
    catalogPage,
    catalogPageExpect,
  }) => {
    await test.step('Search for nonexistent course', async () => {
      await catalogPage.applyFilters(`${data.prefix}-nonexistent`);
    });

    await test.step('Verify empty catalog message', async () => {
      await catalogPageExpect.expectEmptyCatalog();
    });
  });

  test('AT-08.5: Reset category dropdown (BUG-001)', async ({
    catalogPage,
    catalogPageExpect,
  }) => {
    await test.step('Apply category filter', async () => {
      await catalogPage.applyFilters('', data.categories.automation);

      await catalogPageExpect.expectFiltersInUrl(
        '',
        data.categories.automation,
      );
    });

    await test.step('Reset filters', async () => {
      await catalogPage.resetFilters();
      await catalogPageExpect.expectFiltersInUrl('', '');
    });

    await test.step('Verify category dropdown is reset', async () => {
      test.fail(true, 'BUG-001: Category dropdown retains its value');

      await catalogPageExpect.expectCategoryReset();
    });
  });
});
