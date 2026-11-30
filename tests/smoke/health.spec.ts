import { test } from '@fixtures/uiFixtures';

test.describe('Smoke', () => {
  test('Application is available', async ({
    catalogPage,
    catalogPageExpect,
  }) => {
    await test.step('Open application', async () => {
      await catalogPage.open();
    });

    await test.step('Verify application title', async () => {
      await catalogPageExpect.expectTitle();
    });

    await test.step('Verify catalog heading', async () => {
      await catalogPageExpect.expectHeading();
    });
  });
});
