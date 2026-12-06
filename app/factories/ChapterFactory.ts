import { randomUUID } from 'node:crypto';
import type { ChapterData } from '@api/types/course.types';

export class ChapterFactory {
  static create(overrides: Partial<ChapterData> = {}): ChapterData {
    return {
      title: `Test Chapter ${randomUUID().slice(0, 8)}`,
      notes: 'Test chapter notes',
      video_url: '',
      homework: '',
      published: false,
      ...overrides,
    };
  }
}
