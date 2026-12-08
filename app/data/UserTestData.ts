import { expect } from '@playwright/test';
import type { APIResponse, Response } from '@playwright/test';
import { AuthController } from '@api/controllers/AuthController';
import { UserController } from '@api/controllers/UserController';
import type {
  AuthResponse,
  User,
  UserRegistrationData,
} from '@api/types/user.types';

export class UserTestData {
  private userIds: string[] = [];

  constructor(private readonly userController: UserController) {}

  trackUser(userId: string): void {
    if (!this.userIds.includes(userId)) {
      this.userIds.push(userId);
    }
  }

  async trackCreatedUser(
    response: APIResponse | Response,
    email: string,
  ): Promise<User | undefined> {
    if (response.status() !== 201) {
      return;
    }

    const { user }: AuthResponse = await response.json();

    expect(typeof user.id).toBe('string');
    expect(user.id).toBeTruthy();
    expect(user.email.toLowerCase()).toBe(email.toLowerCase());

    this.trackUser(user.id);

    return user;
  }

  async createUser(
    authController: AuthController,
    data: UserRegistrationData,
  ): Promise<User> {
    const response = await authController.signUp(data);
    const user = await this.trackCreatedUser(response, data.email);

    expect(response.status()).toBe(201);

    if (!user) {
      throw new Error('User registration did not return a created user');
    }

    expect(user.role).toBe('STUDENT');

    return user;
  }

  async cleanup(): Promise<void> {
    try {
      for (const userId of this.userIds) {
        try {
          const response = await this.userController.deleteUser(userId);

          expect
            .soft(
              [200, 404],
              `Cleanup: unexpected response status for user ${userId}`,
            )
            .toContain(response.status());
        } catch {
          expect
            .soft(false, `Cleanup: request failed for user ${userId}`)
            .toBe(true);
        }
      }
    } finally {
      this.userIds = [];
    }
  }
}
