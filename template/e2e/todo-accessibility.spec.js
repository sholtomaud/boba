import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/todo');
});

test('to-do list: tasks are ticked off with the keyboard', async ({ page }) => {
  await page.getByRole('textbox', { name: 'New task' }).focus();
  await page.keyboard.type('Brew tea');
  await page.keyboard.press('Enter');

  const brewTea = page.getByRole('checkbox', { name: 'Brew tea' });
  await expect(brewTea).not.toBeChecked();
  await brewTea.focus();
  await page.keyboard.press('Space');
  await expect(brewTea).toBeChecked();

  // Focus survives the list being re-rendered, so Space also undoes it.
  await expect(brewTea).toBeFocused();
  await page.keyboard.press('Space');
  await expect(brewTea).not.toBeChecked();
  await expect(brewTea).toBeFocused();
});

test('to-do list: checkboxes are reachable with Tab', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName === 'webkit',
    'Safari only tabs to text fields unless the user turns on full keyboard access'
  );
  const reached = page.getByRole('checkbox', { name: 'Discover' });
  await page.getByRole('textbox', { name: 'New task' }).focus();
  // Add, three filters, Clear Completed, then the first task.
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab');
  await expect(reached).toBeFocused();
});

test('to-do list: focus moves to a neighbour when a task leaves the list', async ({
  page,
}) => {
  const remove = (name) => page.getByRole('button', { name: `Delete ${name}` });

  await remove('Explore').focus();
  await page.keyboard.press('Enter');
  await expect(remove('Explore')).toHaveCount(0);
  await expect(remove('Build')).toBeFocused();

  // The last task has no next one, so focus goes to the one before it.
  await page.keyboard.press('Enter');
  await expect(remove('Discover')).toBeFocused();

  // An empty list leaves focus on the current filter.
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'All' })).toBeFocused();
});

test('to-do list: ticking a task under a filter keeps focus in the list', async ({
  page,
}) => {
  await page.getByRole('button', { name: 'Active' }).click();
  await page.getByRole('checkbox', { name: 'Explore' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('checkbox')).toHaveCount(1);
  await expect(page.getByRole('checkbox', { name: 'Build' })).toBeFocused();
});

test('to-do list: filters say which is pressed, and clearing keeps focus', async ({
  page,
}) => {
  const filter = (name) =>
    page
      .getByRole('group', { name: 'Filter tasks' })
      .getByRole('button', { name });
  await expect(filter('All')).toHaveAttribute('aria-pressed', 'true');

  await filter('Completed').focus();
  await page.keyboard.press('Enter');
  await expect(filter('Completed')).toHaveAttribute('aria-pressed', 'true');
  await expect(filter('All')).toHaveAttribute('aria-pressed', 'false');

  // The button hides itself once nothing is completed.
  await page.getByRole('button', { name: 'Clear Completed' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await expect(filter('Completed')).toBeFocused();
});

test.describe('in dark mode', () => {
  // Set before the page loads: switching later would fade the colours.
  test.use({ colorScheme: 'dark' });

  test('to-do list: unticked tasks use the page text colour', async ({
    page,
  }) => {
    const task = page.getByText('Explore the upgraded');
    await expect
      .poll(() =>
        task.evaluate(
          (text) =>
            getComputedStyle(text).color ===
            getComputedStyle(text.closest('#task-list')).color
        )
      )
      .toBe(true);
  });
});
