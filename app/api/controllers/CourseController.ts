import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { CourseData } from '@api/types/course.types';

export class CourseController {
  constructor(private readonly request: APIRequestContext) {}

  createCourse(data: CourseData): Promise<APIResponse> {
    return this.request.post('/api/courses', { data });
  }

  getCourses(query = ''): Promise<APIResponse> {
    return this.request.get('/api/courses', {
      params: { q: query },
    });
  }

  getCourse(courseId: string): Promise<APIResponse> {
    return this.request.get(`/api/courses/${courseId}`);
  }

  getAdminCourse(courseId: string): Promise<APIResponse> {
    return this.request.get(`/api/admin/courses/${courseId}`);
  }

  updateCourse(courseId: string, data: CourseData): Promise<APIResponse> {
    return this.request.patch(`/api/courses/${courseId}`, { data });
  }

  deleteCourse(courseId: string): Promise<APIResponse> {
    return this.request.delete(`/api/courses/${courseId}`);
  }
}
