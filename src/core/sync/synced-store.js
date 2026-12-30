import { Store } from '../store.js';
import { openIndexedDb } from './indexed-db.js';

/** A version of one record. `value` is `null` if the record was deleted. */
                         
                     
             
                               
                                                                             
                    
 

/** Marks how far a device has read the server's changes. Set by the server. */
                                         

/** Connects a `SyncedStore` to a server. Both methods reject on failure. */
                              
                                                                                
       
                                 
                                                            
     
                                                                             
                                                               
     
                                         
 

/**
 * Decides between a change that wasn't sent yet and one from the server to the
 * same record. Returns one of the two, or `{ ...local, value: merged }`.
 */
                                                                     

/** The default rule: the change with the later `updatedAt` replaces the other. */
export const lastWriteWins               = (local, remote) =>
  local.updatedAt > remote.updatedAt ? local : remote;

/** A record as it is stored on the device. */
                                       
                                                                       
                    
 

/** Where a `SyncedStore` keeps its records: IndexedDB, or a stand-in in tests. */
                              
                                                                 
     
                                                                              
                                                                        
     
                                                                         
                
 

                              
                     
             
                                                         
 

                             
                                                                       
                  
                   
                                                              
                      
 

                                        
                                                                               
               
                                                                 
                                    
                                                                 
                        
                            
                        
 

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
export class SyncedStore 
                                              
  extends Store    {
  /** For showing the state of the sync, such as "2 changes not sent yet". */
           status = new Store            ({
    pending: 0,
    syncing: false,
    error: null,
  });

  #options                       ;
  #storage             ;
  /** The records in the state, by collection and id, as JSON. */
  #known = new Map                             ();
  /** Changes to the state that aren't in storage yet. */
  #unsaved                = [];
  #saving                = Promise.resolve();
  #edits = 0;

  #syncing                           ;
  #syncAgain = false;
  #failures = 0;
  #retry                                           ;

  /** Tells the app's other tabs that the storage changed. */
  #tabs                  ;
  #closing = new AbortController();

  /** Opens the store with the records that are on the device. */
  static async open                                             (
    options                       
  )                          {
    const storage = options.storage ?? (await openIndexedDb(options.name));
    const store = new SyncedStore   (options, storage);
    await store.#refresh();
    store.#listen();
    void store.sync();
    return store;
  }

          constructor(options                       , storage             ) {
    super(
      Object.fromEntries(
        options.collections.map((name) => [name, []])
      )                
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
           setState(newState            )       {
    const lists = this.#options.collections
      .filter((name) => newState[name])
      .map((name) => [name, index(newState[name] )]         );

    const now = Date.now();
    for (const [collection, records] of lists) {
      const before = this.#known.get(collection) ;
      const edit = (id        , value                 ) =>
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
  sync()                {
    if (!this.#options.adapter || this.#closing.signal.aborted) {
      return Promise.resolve();
    }
    this.#syncAgain = true;
    this.#syncing ??= this.#run(this.#options.adapter);
    return this.#syncing;
  }

  /** Saves what is left to save, stops syncing and closes the database. */
  async close()                {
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

  #report = (error       ) => {
    if (!this.#closing.signal.aborted) this.status.setState({ error });
  };

  /** Syncs until there is nothing new to sync, or schedules another attempt. */
  async #run(adapter             ) {
    // Let sync() store this promise before anything below can call it again.
    await Promise.resolve();
    clearTimeout(this.#retry);
    this.status.setState({ syncing: true });

    let error               = null;
    try {
      while (this.#syncAgain) {
        this.#syncAgain = false;
        await this.#oneTabAtATime(() => this.#exchange(adapter));
      }
      this.#failures = 0;
    } catch (reason) {
      error = reason         ;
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

  #oneTabAtATime(task                     )                {
    // Not available on plain http:// (except localhost). Syncing in two tabs
    // at once is then possible, and does the work twice.
    const locks                          = globalThis.navigator?.locks;
    return locks
      ? locks.request(`boba-sync:${this.#options.name}`, task)
      : task();
  }

  async #exchange(adapter             ) {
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
  #save()                {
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
    let entries         ;
    let edits        ;
    do {
      await this.#save();
      edits = this.#edits;
      ({ entries } = await this.#storage.load());
      // If the state changed in the meantime, these entries are out of date.
    } while (edits !== this.#edits);

    const changed             = {};
    for (const name of this.#options.collections) {
      const list = entries
        .filter(({ collection, value }) => collection === name && value)
        .map(({ value }) => value );
      const records = index(list);
      if (!sameRecords(records, this.#known.get(name) )) {
        this.#known.set(name, records);
        changed[name] = list                  ;
      }
    }
    if (Object.keys(changed).length > 0) super.setState(changed);

    const pending = entries.filter(isPending).length;
    if (pending !== this.status.getState().pending) {
      this.status.setState({ pending });
    }
  }
}

function isPending({ updatedAt, syncedAt }       ) {
  return updatedAt !== syncedAt;
}

function toChange({ collection, id, value, updatedAt }       )         {
  return { collection, id, value, updatedAt };
}

/** The entry for a record after a change to it arrives from the server. */
function receive(
  stored                   ,
  remote        ,
  rule              
)                    {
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
function acknowledge(stored                   , sent        ) {
  return stored && { ...stored, syncedAt: sent.updatedAt };
}

function index(records                  )                      {
  const byId = new Map                ();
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

function sameRecords(a                     , b                     ) {
  return a.size === b.size && [...a].every(([id, json]) => b.get(id) === json);
}
