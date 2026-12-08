# API Controller Examples

Real excerpts from the Dojo LMS E2E framework. Excerpts marked
**shortened** omit unrelated lines; everything shown is copied from the
source file named above it.

Always re-read the current source before relying on an excerpt.

## 1. Typed JSON request

Source: `app/api/controllers/ChapterController.ts` (complete file)

```ts
import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { ChapterData } from '@api/types/course.types';

export class ChapterController {
  constructor(private readonly request: APIRequestContext) {}

  createChapter(courseId: string, data: ChapterData): Promise<APIResponse> {
    return this.request.post(`/api/courses/${courseId}/chapters`, { data });
  }
}
```

Demonstrates: constructor injection of `APIRequestContext`, a typed
JSON body sent through the `data` option, a path parameter, a relative
URL, and a raw `APIResponse` return value.

`AuthController.signUp` and `AuthController.signIn` follow the same
pattern for `/api/auth/sign-up` and `/api/auth/sign-in`.

## 2. Retrieving data

Source: `app/api/controllers/CourseController.ts` (shortened)

```ts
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
```

Demonstrates: a query parameter through the `params` option, and
separate methods for the public endpoint (`getCourse`) and the admin
endpoint (`getAdminCourse`). The method does not parse the body.

## 3. Updating and deleting entities

Source: `app/api/controllers/CourseController.ts` (shortened)

```ts
  updateCourse(courseId: string, data: CourseData): Promise<APIResponse> {
    return this.request.patch(`/api/courses/${courseId}`, { data });
  }

  deleteCourse(courseId: string): Promise<APIResponse> {
    return this.request.delete(`/api/courses/${courseId}`);
  }
```

Source: `app/api/controllers/UserController.ts` (complete file)

```ts
import type { APIRequestContext, APIResponse } from '@playwright/test';

export class UserController {
  constructor(private readonly request: APIRequestContext) {}

  deleteUser(userId: string): Promise<APIResponse> {
    return this.request.delete(`/api/users/${userId}`);
  }
}
```

Demonstrates: `PATCH` with a typed body and `DELETE` by ID. The same
method is used for success, authorization failure, and not-found
scenarios.

## 4. API types

Source: `app/api/types/course.types.ts` (shortened)

```ts
export type CourseData = {
  title: string;
  description: string;
  category: string;
  published: boolean;
};

export type Course = Omit<CourseData, 'published'> & {
  id: string;
  published: 0 | 1;
  created_at: number;
};

export type CreatedResourceResponse = {
  id: string;
};
```

Source: `app/api/types/user.types.ts` (shortened)

```ts
export type UserRegistrationData = {
  name: string;
  email: string;
  password: string;
};

export type AuthResponse = {
  user: User;
};
```

Demonstrates: request types (`CourseData`, `UserRegistrationData`) are
separate from response types (`Course`, `CreatedResourceResponse`,
`AuthResponse`). Response types reflect the actual API, for example
`published` is a boolean in requests and `0 | 1` in responses.

## 5. Controller registration through fixtures

Source: `app/fixtures/apiFixtures.ts` (shortened)

```ts
export const test = base.extend<ApiFixtures>({
  guestApiContext: async ({ baseURL }, use) => {
    const guestApiContext = await createApiContext(baseURL);

    try {
      await use(guestApiContext);
    } finally {
      await guestApiContext.dispose();
    }
  },

  courseController: async ({ apiContext }, use) => {
    await use(new CourseController(apiContext));
  },

  guestCourseController: async ({ guestApiContext }, use) => {
    await use(new CourseController(guestApiContext));
  },
});
```

Demonstrates: the fixture creates and disposes the context; the
controller fixture only wraps an existing context. The same controller
class is registered once per context.

## 6. Role-specific controller fixtures

Source: `app/fixtures/apiAuthFixtures.ts` (shortened)

```ts
  adminApiContext: async ({ baseURL, adminSession }, use) => {
    const adminApiContext = await createApiContext(
      baseURL,
      adminSession.storageState,
    );

    try {
      await use(adminApiContext);
    } finally {
      await adminApiContext.dispose();
    }
  },

  adminCourseController: async ({ adminApiContext }, use) => {
    await use(new CourseController(adminApiContext));
  },
```

Source: `app/fixtures/dataFixtures.ts` (shortened)

```ts
  authenticatedApiStudent: async ({ studentApiContext, userTestData }, use) => {
    const auth = new AuthController(studentApiContext);
    const user = await userTestData.createUser(auth, UserFactory.create());

    await use(user);
  },

  studentCourseController: async (
    { studentApiContext, authenticatedApiStudent: _authenticatedApiStudent },
    use,
  ) => {
    await use(new CourseController(studentApiContext));
  },
```

Demonstrates: the admin context is created from the worker-scoped admin
storage state. The student context is created without authentication
in `apiAuthFixtures` and becomes authenticated when
`authenticatedApiStudent` signs up through it. The student controller
depends on `authenticatedApiStudent` only to guarantee that order.

## 7. Assertions outside the controller

Source: `tests/auth/role-access.api.spec.ts` (shortened: the enclosing
`test.describe` and the role verification step are omitted)

```ts
import { test, expect } from '@fixtures/dataFixtures';
import { CourseFactory } from '@factories/CourseFactory';

test('AT-06.4: Student cannot create a course via API', async ({
  authenticatedApiStudent,
  studentCourseController,
}) => {
  const course = CourseFactory.create();

  await test.step('Attempt to create a course and verify access is denied', async () => {
    const response = await studentCourseController.createCourse(course);

    expect(response.status()).toBe(403);
    expect(await response.json()).toEqual({
      error: 'Потрібні права адміністратора',
    });
  });
});
```

Demonstrates: the controller returns the 403 response unchanged; the
test asserts the status and the Ukrainian error body. The same
`createCourse` method is used by `CourseTestData` for successful
creation.

## 8. Test data manager using controllers

Source: `app/data/CourseTestData.ts` (shortened)

```ts
export class CourseTestData {
  private courseIds: string[] = [];

  constructor(
    private readonly courseController: CourseController,
    private readonly chapterController: ChapterController,
  ) {}

  async createCourse(data: CourseData): Promise<string> {
    const response = await this.courseController.createCourse(data);
    expect(response.status()).toBe(201);

    const { id }: CreatedResourceResponse = await response.json();
    expect(id).toBeTruthy();

    this.trackCourse(id);

    return id;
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
```

Source: `app/fixtures/dataFixtures.ts` (shortened)

```ts
  courseTestData: async (
    { adminCourseController, adminChapterController },
    use,
  ) => {
    const courseTestData = new CourseTestData(
      adminCourseController,
      adminChapterController,
    );

    try {
      await use(courseTestData);
    } finally {
      await courseTestData.cleanup();
    }
  },
```

Demonstrates: the manager receives admin controllers from the fixture,
validates setup responses, tracks created IDs, and cleans up with soft
assertions in teardown. The controller itself stays free of
assertions and tracking.
