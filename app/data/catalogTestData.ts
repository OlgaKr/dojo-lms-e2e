import { randomUUID } from 'node:crypto';
import { CourseFactory } from '../factories/CourseFactory';

export function createCatalogTestData() {
  const prefix = `AT08-${randomUUID().slice(0, 8)}`;
  const marker = `${prefix}-search`;

  const categories = {
    automation: `${prefix}-Automation`,
    javascript: `${prefix}-JavaScript`,
  };

  const courses = {
    A: CourseFactory.create({
      title: `${prefix} Course A ${marker}`,
      category: categories.automation,
      published: true,
    }),

    B: CourseFactory.create({
      title: `${prefix} Course B`,
      description: `Description with ${marker}`,
      category: categories.automation,
      published: true,
    }),

    C: CourseFactory.create({
      title: `${prefix} Course C ${marker}`,
      category: categories.javascript,
      published: true,
    }),

    D: CourseFactory.create({
      title: `${prefix} Course D`,
      category: categories.javascript,
      published: true,
    }),
  };

  return {
    prefix,
    marker,
    categories,
    courses,
  };
}

export const { prefix, marker, categories, courses } = createCatalogTestData();

export const allTitles = [
  courses.A.title,
  courses.B.title,
  courses.C.title,
  courses.D.title,
];

export const testCases = [
  {
    name: 'Search matches title or description',
    query: marker,
    category: '',
    expected: [courses.A.title, courses.B.title, courses.C.title],
  },
  {
    name: 'Search is case insensitive for ASCII',
    query: marker.toUpperCase(),
    category: '',
    expected: [courses.A.title, courses.B.title, courses.C.title],
  },
  {
    name: 'Filter by category',
    query: '',
    category: categories.automation,
    expected: [courses.A.title, courses.B.title],
  },
  {
    name: 'Combined search and category filters',
    query: marker,
    category: categories.automation,
    expected: [courses.A.title, courses.B.title],
  },
  {
    name: 'Nonexistent search returns empty catalog',
    query: `${prefix}-nonexistent`,
    category: categories.javascript,
    expected: [],
  },
];
