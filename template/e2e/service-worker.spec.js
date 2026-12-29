import { test, expect } from '@playwright/test';

// `cache: 'no-store'` asks for the server's own answer. The service worker
// must not keep those answers, nor give an old one when offline.
test('the service worker leaves no-store requests alone', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name === 'chromium',
    'the service worker is only registered in production builds'
  );
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);

  const cached = await page.evaluate(async () => {
    await fetch('data/users.json?no-store', { cache: 'no-store' });
    await fetch('data/users.json?normal');
    // Fetched last, so by the time it is in the cache the first would be too.
    while (!(await caches.match('data/users.json?normal'))) {
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    return Boolean(await caches.match('data/users.json?no-store'));
  });
  expect(cached).toBe(false);
});
