import { test } from '@fixtures/authFixtures';
import * as data from '@data/catalogTestData';

test.describe('Catalog search and filters', () => {
  test.beforeEach(async ({ courseTestData, catalogPage }) => {
    await courseTestData.createCourses(Object.values(data.courses));
    await catalogPage.open();
  });

  test('No filters', async ({ catalogPage, catalogPageExpect }) => {
    await test.step('Apply empty filters', async () => {
      await catalogPage.applyFilters('', '');
    });

    await test.step('Verify all test courses', async () => {
      await catalogPageExpect.expectFiltersInUrl('', '');
      await catalogPageExpect.expectOwnCourses(data.prefix, data.allTitles);
    });
  });

  for (const testCase of data.testCases) {
    test(testCase.name, async ({ catalogPage, catalogPageExpect }) => {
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

  test('Reset catalog filters', async ({ catalogPage, catalogPageExpect }) => {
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

      test.fail(true, 'BUG-001: Category dropdown retains its value');
      await catalogPageExpect.expectCategoryReset();
    });
  });

  test('Empty catalog message', async ({ catalogPage, catalogPageExpect }) => {
    await test.step('Search for nonexistent course', async () => {
      await catalogPage.applyFilters(`${data.prefix}-nonexistent`);
    });

    await test.step('Verify empty catalog message', async () => {
      await catalogPageExpect.expectEmptyCatalog();
    });
  });
});
