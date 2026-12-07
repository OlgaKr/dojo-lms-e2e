import { expect } from '@playwright/test';
import { CourseController } from '@api/controllers/CourseController';
import { ChapterController } from '@api/controllers/ChapterController';
import type {
  CourseData,
  ChapterData,
  CreatedResourceResponse,
} from '@api/types/course.types';

export class CourseTestData {
  private courseIds: string[] = [];

  constructor(
    private readonly courseController: CourseController,
    private readonly chapterController: ChapterController,
  ) {}

  trackCourse(courseId: string): void {
    this.courseIds.push(courseId);
  }

  async createCourse(data: CourseData): Promise<string> {
    const response = await this.courseController.createCourse(data);
    expect(response.status()).toBe(201);

    const { id }: CreatedResourceResponse = await response.json();
    expect(id).toBeTruthy();

    this.trackCourse(id);

    return id;
  }

  async createChapter(courseId: string, data: ChapterData): Promise<string> {
    const response = await this.chapterController.createChapter(courseId, data);
    expect(response.status()).toBe(201);

    const { id }: CreatedResourceResponse = await response.json();
    expect(id).toBeTruthy();

    return id;
  }

  async createCourses(courses: CourseData[]): Promise<void> {
    for (const course of courses) {
      await this.createCourse(course);
    }
  }

  async cleanup(): Promise<void> {
    try {
      for (const courseId of this.courseIds) {
        try {
          const response = await this.courseController.deleteCourse(courseId);

          expect
            .soft(
              [200, 404],
              `Cleanup: unexpected response status for course ${courseId}`,
            )
            .toContain(response.status());
        } catch {
          expect
            .soft(false, `Cleanup: request failed for course ${courseId}`)
            .toBe(true);
        }
      }
    } finally {
      this.courseIds = [];
    }
  }
}
