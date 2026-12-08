import type { APIRequestContext, APIResponse } from '@playwright/test';
import type {
  UserRegistrationData,
  UserLoginData,
} from '@api/types/user.types';

export class AuthController {
  constructor(private readonly request: APIRequestContext) {}

  signUp(data: UserRegistrationData): Promise<APIResponse> {
    return this.request.post('/api/auth/sign-up', {
      data,
    });
  }

  signIn(data: UserLoginData): Promise<APIResponse> {
    return this.request.post('/api/auth/sign-in', {
      data,
    });
  }
}
