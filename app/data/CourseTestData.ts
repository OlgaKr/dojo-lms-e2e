import { expect } from '@playwright/test';
import { CourseController } from '@api/controllers/CourseController';
import { ChapterController } from '@api/controllers/ChapterController';
import type {
  CourseData,
  ChapterData,
  CreatedResourceResponse,
} from '@api/types/course.types';

export class CourseTestData {
  private readonly courseIds = new Set<string>();

  constructor(
    private readonly courseController: CourseController,
    private readonly chapterController: ChapterController,
  ) {}

  trackCourse(courseId: string): void {
    this.courseIds.add(courseId);
  }

  async createCourse(data: CourseData): Promise<string> {
    const response = await this.courseController.createCourse(data);
    expect(response.status()).toBe(201);

    const { id }: CreatedResourceResponse = await response.json();
    this.trackCourse(id);

    expect(id).toBeTruthy();

    return id;
  }

  async createChapter(courseId: string, data: ChapterData): Promise<string> {
    const response = await this.chapterController.createChapter(courseId, data);

    expect(response.status()).toBe(201);

    const { id }: CreatedResourceResponse = await response.json();
    expect(id).toBeTruthy();

    return id;
  }

  async cleanup(): Promise<void> {
    const errors: string[] = [];

    for (const courseId of this.courseIds) {
      try {
        const response = await this.courseController.deleteCourse(courseId);

        if (![200, 404].includes(response.status())) {
          errors.push(`${courseId}: HTTP ${response.status()}`);
        }
      } catch (error) {
        errors.push(`${courseId}: ${String(error)}`);
      }
    }

    this.courseIds.clear();

    expect(errors, 'Course cleanup errors').toEqual([]);
  }

  async createCourses(courses: CourseData[]): Promise<void> {
    for (const course of courses) {
      await this.createCourse(course);
    }
  }
}
