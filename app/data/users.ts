import type { UserLoginData } from '@api/types/user.types';
import { getRequiredEnv } from '@helpers/env';

export const users = {
  get admin(): UserLoginData {
    return {
      email: getRequiredEnv('ADMIN_EMAIL'),
      password: getRequiredEnv('ADMIN_PASSWORD'),
    };
  },
} satisfies Record<string, UserLoginData>;
