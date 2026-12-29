import { test, expect } from '@playwright/test';

// Requests made by the service worker would bypass page.route().
test.use({ serviceWorkers: 'block' });

/** Adds an in-app link to the page and clicks it. */
async function clickLink(page, href) {
  await page.evaluate((target) => {
    const link = document.createElement('a');
    link.setAttribute('href', target);
    document.body.append(link);
    link.click();
  }, href);
}

test('the last link clicked wins when an earlier page loads late', async ({
  page,
}) => {
  let release;
  const held = new Promise((resolve) => (release = resolve));
  await page.route(/todo-page[^/]*\.(ts|js)/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/');

  await clickLink(page, '/todo');
  await expect(page).toHaveURL('/todo');
  await clickLink(page, '/users');
  await expect(page.locator('#router-outlet > users-page')).toBeVisible();

  release();
  await page.waitForFunction(() => customElements.get('todo-page'));
  await expect(page.locator('#router-outlet > users-page')).toBeVisible();
  await expect(page.locator('todo-page')).toHaveCount(0);
  await expect(page).toHaveURL('/users');
});

test('a link with a hash opens the page at that element', async ({ page }) => {
  await page.goto('/users');
  await page.addStyleTag({
    content: 'todo-page { display: block; padding-top: 3000px; }',
  });
  await clickLink(page, '/todo#new-task-input');
  await expect(page).toHaveURL('/todo#new-task-input');
  await expect(page.locator('#new-task-input')).toBeInViewport();
});

test('a trailing slash still finds the page', async ({ page }) => {
  await page.goto('/todo/');
  await expect(page.locator('todo-page')).toBeVisible();
});

test('a link with a malformed escape still opens its page', async ({
  page,
}) => {
  await page.goto('/users');
  await clickLink(page, '/user/100%');
  await expect(page.locator('#user-name')).toHaveText('100%');
});

test('a new page opens at the top', async ({ page }) => {
  await page.goto('/users');
  await expect(page.locator('users-page')).toBeVisible();
  await page.addStyleTag({ content: 'body { min-height: 5000px; }' });
  await page.evaluate(() => window.scrollTo(0, 1000));
  await clickLink(page, '/todo');
  await expect(page.locator('todo-page')).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
