import { test } from '@fixtures/authFixtures';
import { createCatalogTestData } from '@data/catalogTestData';
import type { CatalogPage, CatalogPageExpect } from '@ui/pages';

type CatalogTestData = ReturnType<typeof createCatalogTestData>;

type CourseKey = keyof CatalogTestData['courses'];

type FilterTestCase = {
  name: string;
  getQuery: (data: CatalogTestData) => string;
  getCategory: (data: CatalogTestData) => string;
  expectedCourses: CourseKey[];
  ownCoursesOnly?: boolean;
  resetFilters?: boolean;
};

const testCases: FilterTestCase[] = [
  {
    name: 'No filters',
    getQuery: () => '',
    getCategory: () => '',
    expectedCourses: ['A', 'B', 'C', 'D'],
    ownCoursesOnly: true,
  },
  {
    name: 'Search matches title or description',
    getQuery: (data) => data.marker,
    getCategory: () => '',
    expectedCourses: ['A', 'B', 'C'],
  },
  {
    name: 'Search is case insensitive for ASCII',
    getQuery: (data) => data.marker.toUpperCase(),
    getCategory: () => '',
    expectedCourses: ['A', 'B', 'C'],
  },
  {
    name: 'Filter by category',
    getQuery: () => '',
    getCategory: (data) => data.categories.automation,
    expectedCourses: ['A', 'B'],
  },
  {
    name: 'Combined search and category filters with reset',
    getQuery: (data) => data.marker,
    getCategory: (data) => data.categories.automation,
    expectedCourses: ['A', 'B'],
    resetFilters: true,
  },
  {
    name: 'Nonexistent search returns empty catalog',
    getQuery: (data) => `${data.prefix}-nonexistent`,
    getCategory: (data) => data.categories.javascript,
    expectedCourses: [],
  },
];

async function verifyResetIfRequired(
  testCase: FilterTestCase,
  data: CatalogTestData,
  catalogPage: CatalogPage,
  catalogPageExpect: CatalogPageExpect,
): Promise<void> {
  if (!testCase.resetFilters) {
    return;
  }

  await test.step('Reset filters and verify catalog', async () => {
    await catalogPage.resetFilters();

    await catalogPageExpect.expectResetFilters(
      data.prefix,
      Object.values(data.courses).map((course) => course.title),
    );
  });
}

test.describe('Catalog search and filters', () => {
  for (const testCase of testCases) {
    test(
      testCase.name,
      async ({ courseTestData, catalogPage, catalogPageExpect }) => {
        const data = createCatalogTestData();

        const query = testCase.getQuery(data);
        const category = testCase.getCategory(data);

        const expectedTitles = testCase.expectedCourses.map(
          (key) => data.courses[key].title,
        );

        await test.step('Prepare courses via API', async () => {
          await courseTestData.createCourses(Object.values(data.courses));
        });

        await test.step('Open public catalog', async () => {
          await catalogPage.open();
        });

        await test.step('Apply search and category filters', async () => {
          await catalogPage.applyFilters(query, category);
        });

        await test.step('Verify filtered courses', async () => {
          await catalogPageExpect.expectFiltersInUrl(query, category);

          await catalogPageExpect.expectFilteredCourses(
            expectedTitles,
            testCase.ownCoursesOnly ? data.prefix : undefined,
          );
        });

        await verifyResetIfRequired(
          testCase,
          data,
          catalogPage,
          catalogPageExpect,
        );
      },
    );
  }
});
