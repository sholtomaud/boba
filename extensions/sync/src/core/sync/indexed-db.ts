import type { Entry, SyncStorage } from './synced-store.ts';

/** `seq` numbers the records in the order they were added on this device. */
type StoredEntry = Entry & { seq: number };

/** Opens (or creates) the IndexedDB database that a `SyncedStore` is kept in. */
export async function openIndexedDb(name: string): Promise<SyncStorage> {
  const opening = indexedDB.open(name, 1);
  opening.onupgradeneeded = () => {
    const db = opening.result;
    db.createObjectStore('entries', {
      keyPath: 'seq',
      autoIncrement: true,
    }).createIndex('record', ['collection', 'id'], { unique: true });
    db.createObjectStore('meta');
  };
  const db = await result(opening);

  return {
    async load() {
      const transaction = db.transaction(['entries', 'meta']);
      const [entries, checkpoint] = await Promise.all([
        result<StoredEntry[]>(transaction.objectStore('entries').getAll()),
        result(transaction.objectStore('meta').get('checkpoint')),
      ]);
      return { entries, checkpoint };
    },

    async update(updates, checkpoint) {
      const transaction = db.transaction(['entries', 'meta'], 'readwrite');
      const finished = new Promise<void>((resolve, reject) => {
        transaction.oncomplete = () => resolve();
        transaction.onabort = () => reject(transaction.error);
      });
      const entries = transaction.objectStore('entries');
      const records = entries.index('record');

      async function apply() {
        for (const { collection, id, next } of updates) {
          const stored: StoredEntry | undefined = await result(
            records.get([collection, id])
          );
          const entry = next(stored);
          if (entry) {
            entries.put(stored ? { ...entry, seq: stored.seq } : entry);
          } else if (stored) {
            entries.delete(stored.seq);
          }
        }
        if (checkpoint !== undefined) {
          transaction.objectStore('meta').put(checkpoint, 'checkpoint');
        }
      }

      const applied = apply().catch((error) => {
        try {
          transaction.abort();
        } catch {
          // It had already failed, which is what the error is about.
        }
        throw error;
      });
      await Promise.all([applied, finished]);
    },

    close: () => db.close(),
  };
}

function result<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
