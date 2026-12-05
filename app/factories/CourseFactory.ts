import { randomUUID } from 'node:crypto';
import type { CourseData } from '@api/types/course.types';

export class CourseFactory {
  static create(overrides: Partial<CourseData> = {}): CourseData {
    return {
      title: `Test Course ${randomUUID().slice(0, 8)}`,
      description: 'Test course description',
      category: 'Automation',
      published: false,
      ...overrides,
    };
  }
}
