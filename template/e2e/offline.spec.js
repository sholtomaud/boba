import { test, expect } from '@playwright/test';

test('pages that were not visited yet open offline', async ({
  page,
  context,
}, testInfo) => {
  test.skip(
    testInfo.project.name === 'chromium',
    'the service worker is only registered in production builds'
  );
  await page.goto('/');
  // The worker is ready once it has cached every page's module.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);

  await context.setOffline(true);
  await page.goto('/todo');
  await expect(page.locator('todo-page h1')).toBeVisible();
  await page.goto('/user/Ada');
  await expect(page.locator('#user-name')).toHaveText('Ada');
});
