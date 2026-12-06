import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ChapterData } from '@api/types/course.types';

export class ChapterController {
  constructor(private readonly request: APIRequestContext) {}

  createChapter(courseId: string, data: ChapterData): Promise<APIResponse> {
    return this.request.post(`/api/courses/${courseId}/chapters`, { data });
  }
}
