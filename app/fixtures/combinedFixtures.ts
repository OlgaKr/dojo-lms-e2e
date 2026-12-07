import { mergeTests } from '@playwright/test';

import { test as uiTest } from './uiFixtures';
import { test as apiTest } from './apiAuthFixtures';

export const test = mergeTests(uiTest, apiTest);

export { expect } from '@playwright/test';
