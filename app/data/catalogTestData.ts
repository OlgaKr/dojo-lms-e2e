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