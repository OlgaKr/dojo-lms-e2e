import { request } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

type StorageState = Awaited<ReturnType<APIRequestContext['storageState']>>;

export async function createApiContext(
  baseURL: string | undefined,
  storageState?: StorageState,
): Promise<APIRequestContext> {
  if (!baseURL) {
    throw new Error('baseURL is not configured');
  }

  return request.newContext({
    baseURL,
    extraHTTPHeaders: {
      Origin: new URL(baseURL).origin,
    },
    failOnStatusCode: false,
    storageState,
  });
}
