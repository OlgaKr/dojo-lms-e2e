import type { APIRequestContext, APIResponse } from '@playwright/test';

export class UserController {
  constructor(private readonly request: APIRequestContext) {}

  deleteUser(userId: string): Promise<APIResponse> {
    return this.request.delete(`/api/users/${userId}`);
  }
}
