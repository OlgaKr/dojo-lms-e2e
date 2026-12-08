import { randomUUID } from 'node:crypto';
import type { UserRegistrationData } from '@api/types/user.types';

export class UserFactory {
  static create(): UserRegistrationData {
    const id = randomUUID();

    return {
      name: `Test User ${id.slice(0, 8)}`,
      email: `test-${id}@example.com`,
      password: 'TestPassword123!',
    };
  }
}
