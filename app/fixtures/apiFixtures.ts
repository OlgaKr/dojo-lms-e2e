import { test as base, request } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';
import { AuthController } from '../api/controllers/AuthController';

type ApiFixtures = {
  apiContext: APIRequestContext;
  authController: AuthController;
};

export const test = base.extend<ApiFixtures>({
  apiContext: async ({ baseURL }, use) => {
    if (!baseURL) {
      throw new Error('baseURL is not configured');
    }

    const apiContext = await request.newContext({
      baseURL,
      extraHTTPHeaders: {
        Origin: new URL(baseURL).origin,
      },
      failOnStatusCode: false,
    });

    try {
      await use(apiContext);
    } finally {
      await apiContext.dispose();
    }
  },

  authController: async ({ apiContext }, use) => {
    await use(new AuthController(apiContext));
  },
});

export { expect } from '@playwright/test';
