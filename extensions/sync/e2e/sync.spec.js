import { test, expect } from '@playwright/test';

// These tests import the module by itself, which only the dev server serves,
// so every browser is sent there. The unit tests cover the sync rules; these
// cover what needs a browser: IndexedDB, connection events and several tabs.
const DEV_SERVER = 'http://localhost:5173/';

test.beforeEach(({ page: _page }, testInfo) => {
  test.skip(
    testInfo.project.name === 'production',
    'the same browser and server as the chromium project'
  );
});

/** Answers /api/changes the way rest-adapter.ts describes. */
async function serve(context) {
  const server = { online: true, records: new Map(), seq: 0 };
  await context.route('**/api/changes*', async (route) => {
    if (!server.online) return route.abort();
    const request = route.request();
    if (request.method() === 'POST') {
      for (const change of request.postDataJSON().changes) {
        const stored = server.records.get(change.id);
        if (stored && stored.change.updatedAt >= change.updatedAt) continue;
        server.records.set(change.id, { change, seq: ++server.seq });
      }
      return route.fulfill({ status: 204 });
    }
    const since = Number(new URL(request.url()).searchParams.get('since'));
    const changes = [...server.records.values()]
      .filter(({ seq }) => seq > since)
      .map(({ change }) => change);
    return route.fulfill({ json: { changes, checkpoint: server.seq } });
  });
  return server;
}

/** Loads the page and opens the store in it, as `window.store`. */
async function openStore(page) {
  await page.goto(DEV_SERVER);
  await page.evaluate(async () => {
    const { SyncedStore } = await import('/src/core/sync/synced-store.ts');
    const { restAdapter } = await import('/src/core/sync/rest-adapter.ts');
    window.store = await SyncedStore.open({
      name: 'e2e',
      collections: ['tasks'],
      adapter: restAdapter('/api/changes'),
    });
  });
}

const setTasks = (page, tasks) =>
  page.evaluate((tasks) => window.store.setState({ tasks }), tasks);
const tasksIn = (page) =>
  page.evaluate(() => window.store.getState().tasks.map(({ text }) => text));
const statusIn = (page) =>
  page.evaluate(() => {
    const { pending, error } = window.store.status.getState();
    return { pending, failed: error !== null };
  });

test('offline changes survive a reload and are sent when the connection returns', async ({
  page,
  context,
}) => {
  const server = await serve(context);
  server.online = false;
  await openStore(page);
  await setTasks(page, [
    { id: 'b', text: 'first' },
    { id: 'a', text: 'second' },
  ]);
  await expect.poll(() => statusIn(page)).toEqual({ pending: 2, failed: true });

  await openStore(page);
  expect(await tasksIn(page)).toEqual(['first', 'second']);
  await expect.poll(() => statusIn(page)).toEqual({ pending: 2, failed: true });

  await context.setOffline(true);
  server.online = true;
  await context.setOffline(false);
  // Sooner than the first retry (5 s): the "online" event started it.
  await expect
    .poll(() => statusIn(page), { timeout: 3000 })
    .toEqual({ pending: 0, failed: false });
  expect([...server.records.keys()]).toEqual(['b', 'a']);

  await setTasks(page, [{ id: 'a', text: 'second' }]);
  await expect.poll(() => server.records.get('b').change.value).toBeNull();
  await openStore(page);
  expect(await tasksIn(page)).toEqual(['second']);
});

test('receives what another device sent', async ({ page, context }) => {
  const server = await serve(context);
  const change = (text, updatedAt) => ({
    seq: ++server.seq,
    change: {
      collection: 'tasks',
      id: 'a',
      value: { id: 'a', text },
      updatedAt,
    },
  });
  server.records.set('a', change('theirs', 1));
  await openStore(page);
  await expect.poll(() => tasksIn(page)).toEqual(['theirs']);

  server.records.set('a', change('theirs again', 2));
  await page.evaluate(() => window.store.sync());
  expect(await tasksIn(page)).toEqual(['theirs again']);
});

test('two tabs show the same state and send a change once', async ({
  page,
  context,
}) => {
  const server = await serve(context);
  const other = await context.newPage();
  await openStore(page);
  await openStore(other);
  await setTasks(page, [{ id: 'a', text: 'hello' }]);
  await expect.poll(() => tasksIn(other)).toEqual(['hello']);
  await other.evaluate(() => window.store.sync());
  await expect
    .poll(() => statusIn(other))
    .toEqual({ pending: 0, failed: false });
  expect(server.seq).toBe(1);
});

test('saves nothing of an update that fails halfway', async ({ page }) => {
  await page.goto(DEV_SERVER);
  const result = await page.evaluate(async () => {
    const { openIndexedDb } = await import('/src/core/sync/indexed-db.ts');
    const storage = await openIndexedDb('e2e-atomic');
    const entry = (id) => ({
      collection: 'tasks',
      id,
      value: { id },
      updatedAt: 1,
    });
    const update = (id, next) => ({ collection: 'tasks', id, next });
    await storage.update([update('a', () => entry('a'))], 1);
    const error = await storage
      .update(
        [
          update('a', () => undefined),
          update('b', () => {
            throw new Error('halfway');
          }),
        ],
        2
      )
      .catch(({ message }) => message);
    const { entries, checkpoint } = await storage.load();
    return { error, ids: entries.map(({ id }) => id), checkpoint };
  });
  expect(result).toEqual({ error: 'halfway', ids: ['a'], checkpoint: 1 });
});
