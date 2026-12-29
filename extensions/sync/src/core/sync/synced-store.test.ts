import { test, describe, afterEach } from 'node:test';
import assert from 'node:assert';
import {
  SyncedStore,
  type Change,
  type ConflictRule,
  type Entry,
  type SyncAdapter,
  type SyncStorage,
} from './synced-store.ts';

interface Task {
  id: string;
  text: string;
}
type State = { tasks: Task[] };

/** What indexed-db.ts does, in memory. e2e/sync.spec.js tests the real one. */
function memoryStorage(): SyncStorage {
  const entries = new Map<string, Entry>();
  let checkpoint: string | number | undefined;
  return {
    load: async () =>
      structuredClone({ entries: [...entries.values()], checkpoint }),
    update: async (updates, newCheckpoint) => {
      for (const { collection, id, next } of updates) {
        const key = `${collection}/${id}`;
        const entry = next(entries.get(key));
        if (entry) entries.set(key, structuredClone(entry));
        else entries.delete(key);
      }
      checkpoint = newCheckpoint ?? checkpoint;
    },
    close: () => {},
  };
}

/** A server that follows the documented contract, with a switch to fail. */
class Server implements SyncAdapter {
  online = true;
  pushes: Change[][] = [];
  records = new Map<string, { change: Change; seq: number }>();
  #seq = 0;

  async pull(since: string | number = 0) {
    this.#check();
    const changes = [...this.records.values()]
      .filter(({ seq }) => seq > Number(since))
      .map(({ change }) => change);
    return structuredClone({ changes, checkpoint: this.#seq });
  }

  async push(changes: Change[]) {
    this.#check();
    this.pushes.push(changes);
    for (const change of changes) this.write(change);
  }

  write(change: Change) {
    const key = `${change.collection}/${change.id}`;
    const stored = this.records.get(key);
    if (stored && stored.change.updatedAt >= change.updatedAt) return;
    this.records.set(key, { change, seq: ++this.#seq });
  }

  text(id: string) {
    return (this.records.get(`tasks/${id}`)?.change.value as Task | null)?.text;
  }

  #check() {
    if (!this.online) throw new Error('offline');
  }
}

const task = (id: string, text: string): Task => ({ id, text });
const change = (id: string, text: string | null, updatedAt: number) => ({
  collection: 'tasks',
  id,
  value: text === null ? null : task(id, text),
  updatedAt,
});
const FUTURE = Date.now() + 3_600_000;

describe('SyncedStore', () => {
  const opened: SyncedStore<State>[] = [];
  let names = 0;

  async function open(
    options: {
      name?: string;
      storage?: SyncStorage;
      adapter?: SyncAdapter;
      onConflict?: ConflictRule;
    } = {}
  ) {
    const store = await SyncedStore.open<State>({
      name: `test-${++names}`,
      collections: ['tasks'],
      storage: memoryStorage(),
      ...options,
    });
    opened.push(store);
    return store;
  }
  const texts = (store: SyncedStore<State>) =>
    store.getState().tasks.map(({ text }) => text);

  afterEach(async () => {
    await Promise.all(opened.splice(0).map((store) => store.close()));
  });

  test('keeps the state across a reload, without an adapter', async () => {
    const storage = memoryStorage();
    const first = await open({ storage });
    assert.deepStrictEqual(first.getState(), { tasks: [] });
    first.setState({ tasks: [task('b', 'one'), task('a', 'two')] });
    first.setState({ tasks: [task('b', 'uno'), task('a', 'two')] });
    assert.deepStrictEqual(texts(first), ['uno', 'two']);
    await first.close();

    const second = await open({ storage });
    assert.deepStrictEqual(second.getState(), {
      tasks: [task('b', 'uno'), task('a', 'two')],
    });
  });

  test('notices records that were changed in place', async () => {
    const storage = memoryStorage();
    const first = await open({ storage });
    first.setState({ tasks: [task('a', 'one')] });
    const { tasks } = first.getState();
    tasks[0].text = 'changed';
    tasks.push(task('b', 'pushed'));
    first.setState({ tasks });
    await first.close();
    assert.deepStrictEqual(texts(await open({ storage })), [
      'changed',
      'pushed',
    ]);
  });

  test('refuses records without a unique string id', async () => {
    const store = await open();
    const numeric = { id: 1, text: 'x' } as unknown as Task;
    assert.throws(() => store.setState({ tasks: [numeric] }), /string id/);
    assert.throws(
      () => store.setState({ tasks: [task('a', 'x'), task('a', 'y')] }),
      /same id/
    );
    assert.deepStrictEqual(store.getState(), { tasks: [] });
  });

  test('sends only what changed', async () => {
    const server = new Server();
    const store = await open({ adapter: server });
    store.setState({ tasks: [task('a', 'one'), task('b', 'two')] });
    await store.sync();
    const { tasks } = store.getState();
    store.setState({ tasks: [tasks[0], { ...tasks[1], text: 'dos' }] });
    await store.sync();
    store.setState({ tasks: store.getState().tasks.slice(1) });
    await store.sync();
    await store.sync();
    assert.deepStrictEqual(
      server.pushes.map((changes) =>
        changes.map(({ id, value }) => [id, value])
      ),
      [
        [
          ['a', task('a', 'one')],
          ['b', task('b', 'two')],
        ],
        [['b', task('b', 'dos')]],
        [['a', null]],
      ]
    );
  });

  test('keeps offline changes, even across a reload, and sends them later', async () => {
    const server = new Server();
    server.online = false;
    const storage = memoryStorage();
    const first = await open({ storage, adapter: server });
    first.setState({ tasks: [task('a', 'draft')] });
    first.setState({ tasks: [task('a', 'final'), task('b', 'other')] });
    await first.sync();
    assert.strictEqual(first.status.getState().pending, 2);
    assert.match(String(first.status.getState().error), /offline/);
    await first.close();

    server.online = true;
    const second = await open({ storage, adapter: server });
    await second.sync();
    assert.strictEqual(server.text('a'), 'final');
    assert.strictEqual(server.text('b'), 'other');
    assert.deepStrictEqual(second.status.getState(), {
      pending: 0,
      syncing: false,
      error: null,
    });
  });

  test('retries by itself after a failure', async (t) => {
    const server = new Server();
    server.online = false;
    const store = await open({ adapter: server });
    t.mock.timers.enable({ apis: ['setTimeout'] });
    store.setState({ tasks: [task('a', 'one')] });
    await store.sync();
    // Let the attempt that setState() starts fail too.
    await new Promise((resolve) => setImmediate(resolve));
    server.online = true;
    const sent = new Promise<void>((resolve) =>
      store.status.addEventListener('change', () => {
        if (store.status.getState().pending === 0) resolve();
      })
    );
    t.mock.timers.tick(300_000);
    await sent;
    assert.strictEqual(server.text('a'), 'one');
  });

  test('receives changes and deletions made elsewhere', async () => {
    const server = new Server();
    const store = await open({ adapter: server });
    let events = 0;
    store.addEventListener('change', () => events++);

    server.write(change('a', 'theirs', 10));
    await store.sync();
    assert.deepStrictEqual(texts(store), ['theirs']);
    await store.sync();
    assert.strictEqual(events, 1, 'no event when nothing changed');

    server.write(change('a', null, 20));
    await store.sync();
    assert.deepStrictEqual(texts(store), []);
    assert.strictEqual(server.pushes.length, 0, 'received changes stay put');
  });

  test('shows received changes even when sending fails', async () => {
    const server = new Server();
    server.push = async () => {
      throw new Error('read-only');
    };
    server.write(change('b', 'theirs', 10));
    const store = await open({ adapter: server });
    store.setState({ tasks: [task('a', 'mine')] });
    await store.sync();
    assert.deepStrictEqual(texts(store).toSorted(), ['mine', 'theirs']);
    assert.strictEqual(store.status.getState().pending, 1);
  });

  describe('conflicts', () => {
    /** A store with an unsent edit of a record it had synced. */
    async function edited(onConflict?: ConflictRule) {
      const server = new Server();
      const store = await open({ adapter: server, onConflict });
      store.setState({ tasks: [task('a', 'original')] });
      await store.sync();
      server.online = false;
      store.setState({ tasks: [task('a', 'mine')] });
      await store.sync();
      server.online = true;
      return { server, store };
    }

    test('the newer change wins: theirs', async () => {
      const { server, store } = await edited();
      server.write(change('a', 'theirs', FUTURE));
      await store.sync();
      assert.deepStrictEqual(texts(store), ['theirs']);
      assert.strictEqual(server.text('a'), 'theirs');
      assert.strictEqual(store.status.getState().pending, 0);
    });

    test('the newer change wins: mine', async () => {
      const server = new Server();
      const store = await open({ adapter: server });
      server.write(change('a', 'theirs', 10));
      store.setState({ tasks: [task('a', 'mine')] });
      await store.sync();
      assert.deepStrictEqual(texts(store), ['mine']);
      assert.strictEqual(server.text('a'), 'mine');
    });

    test('a newer deletion wins over an edit', async () => {
      const { server, store } = await edited();
      server.write(change('a', null, FUTURE));
      await store.sync();
      assert.deepStrictEqual(texts(store), []);
    });

    test('an edit made after seeing a change wins, whatever the clocks say', async () => {
      const server = new Server();
      server.write(change('a', 'from a fast clock', FUTURE));
      const store = await open({ adapter: server });
      await store.sync();
      store.setState({ tasks: [task('a', 'later edit')] });
      await store.sync();
      assert.strictEqual(server.text('a'), 'later edit');
    });

    test('onConflict can merge, and the result reaches the server', async () => {
      const { server, store } = await edited((local, remote) => ({
        ...local,
        value: task(
          'a',
          `${(local.value as Task).text}+${(remote.value as Task).text}`
        ),
      }));
      server.write(change('a', 'theirs', FUTURE));
      await store.sync();
      assert.deepStrictEqual(texts(store), ['mine+theirs']);
      assert.strictEqual(server.text('a'), 'mine+theirs');
    });

    test('onConflict can keep an older local change', async () => {
      const { server, store } = await edited((local) => local);
      server.write(change('a', 'theirs', FUTURE));
      await store.sync();
      assert.strictEqual(server.text('a'), 'mine');
      await store.sync();
      assert.deepStrictEqual(texts(store), ['mine']);
    });

    test('our own change coming back is not a conflict', async () => {
      let conflicts = 0;
      const { server, store } = await edited((local) => {
        conflicts++;
        return local;
      });
      // The pull returns the "original" that this store itself sent.
      await store.sync();
      assert.strictEqual(server.text('a'), 'mine');

      // The server saved the change, but its answer got lost.
      const push = server.push.bind(server);
      server.push = async (changes) => {
        await push(changes);
        throw new Error('connection lost');
      };
      store.setState({ tasks: [task('a', 'again')] });
      await store.sync();
      assert.strictEqual(store.status.getState().pending, 1);
      server.push = push;
      await store.sync();
      assert.strictEqual(store.status.getState().pending, 0);
      assert.strictEqual(conflicts, 0);
    });
  });

  test('an edit made while syncing is kept and sent', async () => {
    const server = new Server();
    const store = await open({ adapter: server });
    const push = server.push.bind(server);
    server.push = async (changes) => {
      server.push = push;
      store.setState({ tasks: [task('a', 'second')] });
      await push(changes);
    };
    store.setState({ tasks: [task('a', 'first')] });
    await store.sync();
    assert.deepStrictEqual(texts(store), ['second']);
    assert.strictEqual(server.text('a'), 'second');
    assert.strictEqual(store.status.getState().pending, 0);
  });

  test('an edit made while the storage is being read is not undone', async () => {
    const storage = memoryStorage();
    const store = await open({ storage });
    const { load } = storage;
    const edited = new Promise<void>((resolve) => {
      storage.load = async () => {
        storage.load = load;
        const loaded = await load();
        store.setState({ tasks: [task('a', 'second')] });
        resolve();
        return loaded;
      };
    });
    const seen: string[][] = [];
    store.addEventListener('change', () => seen.push(texts(store)));
    store.setState({ tasks: [task('a', 'first')] });
    await edited;
    await new Promise((resolve) => setImmediate(resolve));
    assert.deepStrictEqual(seen, [['first'], ['second']]);
  });

  test('forgets a deleted record once the server knows', async () => {
    const storage = memoryStorage();
    const store = await open({ storage, adapter: new Server() });
    store.setState({ tasks: [task('a', 'one')] });
    await store.sync();
    store.setState({ tasks: [] });
    await store.sync();
    await store.sync(); // The deletion comes back from the server.
    assert.deepStrictEqual((await storage.load()).entries, []);
  });

  test('tabs that share storage show each other’s changes', async () => {
    const shared = { name: 'tabs', storage: memoryStorage() };
    const one = await open(shared);
    const two = await open(shared);
    const seen = new Promise((resolve) =>
      two.addEventListener('change', resolve, { once: true })
    );
    one.setState({ tasks: [task('a', 'hello')] });
    await seen;
    assert.deepStrictEqual(texts(two), ['hello']);
  });

  test('a change that could not be saved is saved with the next one', async () => {
    const storage = memoryStorage();
    const { update } = storage;
    const store = await open({ storage });
    const failed = new Promise<void>((resolve) =>
      store.status.addEventListener('change', () => {
        if (store.status.getState().error) resolve();
      })
    );
    storage.update = async () => {
      throw new Error('disk full');
    };
    store.setState({ tasks: [task('a', 'one')] });
    await failed;
    assert.deepStrictEqual(texts(store), ['one']);

    storage.update = update;
    store.setState({ tasks: [task('a', 'one'), task('b', 'two')] });
    await store.close();
    assert.deepStrictEqual(texts(await open({ storage })), ['one', 'two']);
  });
});
