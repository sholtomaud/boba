import { Store } from '../store.ts';
import { openIndexedDb } from './indexed-db.ts';

/** A version of one record. `value` is `null` if the record was deleted. */
export interface Change {
  collection: string;
  id: string;
  value: { id: string } | null;
  /** When it was changed: milliseconds since 1970, by the device's clock. */
  updatedAt: number;
}

/** Marks how far a device has read the server's changes. Set by the server. */
export type Checkpoint = string | number;

/** Connects a `SyncedStore` to a server. Both methods reject on failure. */
export interface SyncAdapter {
  /** Fetches the changes since the checkpoint; all records if there is none. */
  pull(
    since: Checkpoint | undefined
  ): Promise<{ changes: Change[]; checkpoint: Checkpoint }>;
  /**
   * Sends changes. The server must ignore a change that isn't newer than its
   * own version of the record: the same one can be sent twice.
   */
  push(changes: Change[]): Promise<void>;
}

/**
 * Decides between a change that wasn't sent yet and one from the server to the
 * same record. Returns one of the two, or `{ ...local, value: merged }`.
 */
export type ConflictRule = (local: Change, remote: Change) => Change;

/** The default rule: the change with the later `updatedAt` replaces the other. */
export const lastWriteWins: ConflictRule = (local, remote) =>
  local.updatedAt > remote.updatedAt ? local : remote;

/** A record as it is stored on the device. */
export interface Entry extends Change {
  /** The `updatedAt` of the last version known to be on the server. */
  syncedAt?: number;
}

/** Where a `SyncedStore` keeps its records: IndexedDB, or a stand-in in tests. */
export interface SyncStorage {
  load(): Promise<{ entries: Entry[]; checkpoint?: Checkpoint }>;
  /**
   * In one transaction, replaces each record's entry with what `next` returns
   * for it (`undefined` removes it) and saves the checkpoint, if given.
   */
  update(updates: EntryUpdate[], checkpoint?: Checkpoint): Promise<void>;
  close(): void;
}

export interface EntryUpdate {
  collection: string;
  id: string;
  next: (stored: Entry | undefined) => Entry | undefined;
}

export interface SyncStatus {
  /** How many records have changes that haven't reached the server. */
  pending: number;
  syncing: boolean;
  /** Why the last attempt failed. It is retried by itself. */
  error: Error | null;
}

export interface SyncedStoreOptions<T> {
  /** The name of the IndexedDB database. Use a different one for each user. */
  name: string;
  /** The keys of the state. Each one holds a list of records. */
  collections: (keyof T & string)[];
  /** Without an adapter, changes are only kept on the device. */
  adapter?: SyncAdapter;
  onConflict?: ConflictRule;
  storage?: SyncStorage;
}

const FIRST_RETRY = 5_000;
const LAST_RETRY = 300_000;

/**
 * A `Store` whose state is kept in IndexedDB and synced with a server. Use
 * `getState()`, `setState()` and the `change` event as with any store.
 *
 * The state is lists of records: plain JSON objects with a unique string `id`
 * (`crypto.randomUUID()` makes one). `setState()` finds out which records were
 * added, changed or removed, and queues only those until they can be sent.
 *
 * @example
 * export const taskStore = await SyncedStore.open<{ tasks: Task[] }>({
 *   name: 'my-app',
 *   collections: ['tasks'],
 *   adapter: restAdapter('/api/changes'),
 * });
 */
export class SyncedStore<
  T extends Record<keyof T, { id: string }[]>,
> extends Store<T> {
  /** For showing the state of the sync, such as "2 changes not sent yet". */
  readonly status = new Store<SyncStatus>({
    pending: 0,
    syncing: false,
    error: null,
  });

  #options: SyncedStoreOptions<T>;
  #storage: SyncStorage;
  /** The records in the state, by collection and id, as JSON. */
  #known = new Map<string, Map<string, string>>();
  /** Changes to the state that aren't in storage yet. */
  #unsaved: EntryUpdate[] = [];
  #saving: Promise<void> = Promise.resolve();
  #edits = 0;

  #syncing: Promise<void> | undefined;
  #syncAgain = false;
  #failures = 0;
  #retry: ReturnType<typeof setTimeout> | undefined;

  /** Tells the app's other tabs that the storage changed. */
  #tabs: BroadcastChannel;
  #closing = new AbortController();

  /** Opens the store with the records that are on the device. */
  static async open<T extends Record<keyof T, { id: string }[]>>(
    options: SyncedStoreOptions<T>
  ): Promise<SyncedStore<T>> {
    const storage = options.storage ?? (await openIndexedDb(options.name));
    const store = new SyncedStore<T>(options, storage);
    await store.#refresh();
    store.#listen();
    void store.sync();
    return store;
  }

  private constructor(options: SyncedStoreOptions<T>, storage: SyncStorage) {
    super(
      Object.fromEntries(
        options.collections.map((name) => [name, []])
      ) as unknown as T
    );
    this.#options = options;
    this.#storage = storage;
    this.#tabs = new BroadcastChannel(`boba-sync:${options.name}`);
    for (const name of options.collections) this.#known.set(name, new Map());
  }

  /**
   * Replaces the given lists. A record that is missing from the new list is
   * deleted, also on the server, so derive the list from a fresh `getState()`
   * and not from one read before an `await`.
   */
  override setState(newState: Partial<T>): void {
    const lists = this.#options.collections
      .filter((name) => newState[name])
      .map((name) => [name, index(newState[name]!)] as const);

    const now = Date.now();
    for (const [collection, records] of lists) {
      const before = this.#known.get(collection)!;
      const edit = (id: string, value: Change['value']) =>
        this.#unsaved.push({
          collection,
          id,
          next: (stored) => ({
            collection,
            id,
            value,
            // Later than the version it replaces, even if that one came from
            // a device whose clock is ahead.
            updatedAt: Math.max(now, (stored?.updatedAt ?? 0) + 1),
            syncedAt: stored?.syncedAt,
          }),
        });
      for (const [id, json] of records) {
        if (before.get(id) !== json) edit(id, JSON.parse(json));
      }
      for (const id of before.keys()) {
        if (!records.has(id)) edit(id, null);
      }
      this.#known.set(collection, records);
    }

    if (this.#unsaved.length > 0) {
      this.#edits++;
      this.#refresh().then(() => this.sync(), this.#report);
    }
    super.setState(newState);
  }

  /**
   * Fetches changes from the server and sends the ones made here. This happens
   * by itself when the store is opened or changed, when the connection returns
   * and when the user comes back to the page; call it to sync at other times.
   * It doesn't reject: see `status` for the outcome.
   */
  sync(): Promise<void> {
    if (!this.#options.adapter || this.#closing.signal.aborted) {
      return Promise.resolve();
    }
    this.#syncAgain = true;
    this.#syncing ??= this.#run(this.#options.adapter);
    return this.#syncing;
  }

  /** Saves what is left to save, stops syncing and closes the database. */
  async close(): Promise<void> {
    this.#closing.abort();
    clearTimeout(this.#retry);
    try {
      await this.#save();
    } finally {
      this.#tabs.close();
      this.#storage.close();
    }
  }

  #listen() {
    const { signal } = this.#closing;
    const sync = () => void this.sync();
    // Neither exists in Node, where the tests run.
    globalThis.window?.addEventListener('online', sync, { signal });
    globalThis.document?.addEventListener(
      'visibilitychange',
      () => document.visibilityState === 'visible' && sync(),
      { signal }
    );
    this.#tabs.onmessage = () => this.#refresh().catch(this.#report);
  }

  #report = (error: Error) => {
    if (!this.#closing.signal.aborted) this.status.setState({ error });
  };

  /** Syncs until there is nothing new to sync, or schedules another attempt. */
  async #run(adapter: SyncAdapter) {
    // Let sync() store this promise before anything below can call it again.
    await Promise.resolve();
    clearTimeout(this.#retry);
    this.status.setState({ syncing: true });

    let error: Error | null = null;
    try {
      while (this.#syncAgain) {
        this.#syncAgain = false;
        await this.#oneTabAtATime(() => this.#exchange(adapter));
      }
      this.#failures = 0;
    } catch (reason) {
      error = reason as Error;
    }

    this.#syncing = undefined;
    if (this.#closing.signal.aborted) return;
    if (error) {
      const delay = FIRST_RETRY * 2 ** this.#failures++;
      this.#retry = setTimeout(
        () => void this.sync(),
        Math.min(delay, LAST_RETRY)
      );
    }
    this.status.setState({ syncing: false, error });
  }

  #oneTabAtATime(task: () => Promise<void>): Promise<void> {
    // Not available on plain http:// (except localhost). Syncing in two tabs
    // at once is then possible, and does the work twice.
    const locks: LockManager | undefined = globalThis.navigator?.locks;
    return locks
      ? locks.request(`boba-sync:${this.#options.name}`, task)
      : task();
  }

  async #exchange(adapter: SyncAdapter) {
    await this.#save();
    const { checkpoint } = await this.#storage.load();
    const pulled = await adapter.pull(checkpoint);
    const rule = this.#options.onConflict ?? lastWriteWins;
    await this.#storage.update(
      pulled.changes.map((remote) => ({
        collection: remote.collection,
        id: remote.id,
        next: (stored) => receive(stored, remote, rule),
      })),
      pulled.checkpoint
    );
    this.#tabs.postMessage('changed');
    await this.#refresh();

    const { entries } = await this.#storage.load();
    const changes = entries.filter(isPending).map(toChange);
    if (changes.length === 0) return;
    await adapter.push(changes);
    await this.#storage.update(
      changes.map((sent) => ({
        collection: sent.collection,
        id: sent.id,
        next: (stored) => acknowledge(stored, sent),
      }))
    );
    this.#tabs.postMessage('changed');
    await this.#refresh();
  }

  /** Writes the unsaved changes to storage, in the order they were made. */
  #save(): Promise<void> {
    const save = async () => {
      const updates = this.#unsaved;
      if (updates.length === 0) return;
      this.#unsaved = [];
      try {
        await this.#storage.update(updates);
      } catch (error) {
        this.#unsaved = [...updates, ...this.#unsaved];
        throw error;
      }
      this.#tabs.postMessage('changed');
    };
    this.#saving = this.#saving.then(save, save);
    return this.#saving;
  }

  /** Brings the state and `status.pending` up to date with the storage. */
  async #refresh() {
    let entries: Entry[];
    let edits: number;
    do {
      await this.#save();
      edits = this.#edits;
      ({ entries } = await this.#storage.load());
      // If the state changed in the meantime, these entries are out of date.
    } while (edits !== this.#edits);

    const changed: Partial<T> = {};
    for (const name of this.#options.collections) {
      const list = entries
        .filter(({ collection, value }) => collection === name && value)
        .map(({ value }) => value!);
      const records = index(list);
      if (!sameRecords(records, this.#known.get(name)!)) {
        this.#known.set(name, records);
        changed[name] = list as T[typeof name];
      }
    }
    if (Object.keys(changed).length > 0) super.setState(changed);

    const pending = entries.filter(isPending).length;
    if (pending !== this.status.getState().pending) {
      this.status.setState({ pending });
    }
  }
}

function isPending({ updatedAt, syncedAt }: Entry) {
  return updatedAt !== syncedAt;
}

function toChange({ collection, id, value, updatedAt }: Entry): Change {
  return { collection, id, value, updatedAt };
}

/** The entry for a record after a change to it arrives from the server. */
function receive(
  stored: Entry | undefined,
  remote: Change,
  rule: ConflictRule
): Entry | undefined {
  // The same `updatedAt` means that this is our own change, sent before.
  if (stored && isPending(stored) && remote.updatedAt !== stored.updatedAt) {
    if (remote.updatedAt === stored.syncedAt) return stored;
    const chosen = rule(toChange(stored), remote);
    if (chosen !== remote) {
      return {
        ...toChange(stored),
        value: chosen.value,
        // Newer than the server's version, or the server would ignore it.
        updatedAt: Math.max(stored.updatedAt, remote.updatedAt + 1),
        syncedAt: remote.updatedAt,
      };
    }
  }
  return remote.value
    ? { ...toChange(remote), syncedAt: remote.updatedAt }
    : undefined;
}

/**
 * The entry for a record after the server accepted a change to it. If the
 * record was changed again since, that change is still to be sent.
 */
function acknowledge(stored: Entry | undefined, sent: Change) {
  return stored && { ...stored, syncedAt: sent.updatedAt };
}

function index(records: { id: string }[]): Map<string, string> {
  const byId = new Map<string, string>();
  for (const record of records) {
    if (typeof record.id !== 'string') {
      throw new TypeError('A synced record needs a string id');
    }
    if (byId.has(record.id)) {
      throw new TypeError(`Two synced records have the same id: ${record.id}`);
    }
    byId.set(record.id, JSON.stringify(record));
  }
  return byId;
}

function sameRecords(a: Map<string, string>, b: Map<string, string>) {
  return a.size === b.size && [...a].every(([id, json]) => b.get(id) === json);
}
