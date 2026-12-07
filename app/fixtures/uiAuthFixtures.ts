import { test as base } from './combinedFixtures';
import type { User } from '@api/types/user.types';

type UiAuthFixtures = {
  authenticatedStudent: User;
  authenticatedAdmin: User;
};

export const test = base.extend<UiAuthFixtures>({
  authenticatedStudent: async (
    { authenticatedApiStudent, studentApiContext, context },
    use,
  ) => {
    const state = await studentApiContext.storageState();

    await context.setStorageState(state);

    await use(authenticatedApiStudent);
  },

  authenticatedAdmin: async (
    { authenticatedApiAdmin, adminApiContext, context },
    use,
  ) => {
    const state = await adminApiContext.storageState();

    await context.setStorageState(state);

    await use(authenticatedApiAdmin);
  },
});

export { expect } from '@playwright/test';
