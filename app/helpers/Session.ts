import type { BrowserContext } from '@playwright/test';

type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>;

export class Session {
  constructor(private readonly context: BrowserContext) {}

  async save(): Promise<StorageState> {
    return await this.context.storageState();
  }

  async restore(state: StorageState): Promise<void> {
    await this.context.setStorageState(state);
  }
}
