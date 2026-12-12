import type { LibraryTabRecord, LibraryTabSummary } from '@/types/library';

const DB_NAME = 'opentab_local_v1';
const DB_VERSION = 1;
const STORE_TABS = 'tabs';

function toSummary(record: LibraryTabRecord): LibraryTabSummary {
  const { data: _data, ...summary } = record;
  void _data;
  return summary;
}

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined';
}

export class LocalLibraryDb {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private memoryFallback = new Map<string, LibraryTabRecord>();

  private open(): Promise<IDBDatabase> {
    if (!hasIndexedDb()) {
      return Promise.reject(new Error('IndexedDB is unavailable in this environment.'));
    }
    if (!this.dbPromise) {
      this.dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(STORE_TABS)) {
            db.createObjectStore(STORE_TABS, { keyPath: 'id' });
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => {
          this.dbPromise = null;
          reject(request.error ?? new Error('Failed to open local library database.'));
        };
      });
    }
    return this.dbPromise;
  }

  private async runTransaction<T>(
    mode: IDBTransactionMode,
    executor: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    const db = await this.open();
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE_TABS, mode);
      const store = tx.objectStore(STORE_TABS);
      const request = executor(store);
      let result: T;
      request.onsuccess = () => {
        result = request.result;
        if (mode === 'readonly') {
          resolve(result);
        }
      };
      request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed.'));
      if (mode === 'readwrite') {
        tx.oncomplete = () => resolve(result);
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed.'));
        tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction aborted.'));
      }
    });
  }

  async listAllRecords(): Promise<LibraryTabSummary[]> {
    if (!hasIndexedDb()) {
      return [...this.memoryFallback.values()].map(toSummary);
    }
    try {
      const records = await this.runTransaction<LibraryTabRecord[]>('readonly', (store) =>
        store.getAll(),
      );
      return records.map(toSummary);
    } catch {
      return [...this.memoryFallback.values()].map(toSummary);
    }
  }

  async getRecord(id: string): Promise<LibraryTabRecord | null> {
    if (!hasIndexedDb()) {
      return this.memoryFallback.get(id) ?? null;
    }
    try {
      const record = await this.runTransaction<LibraryTabRecord | undefined>('readonly', (store) =>
        store.get(id),
      );
      return record ?? null;
    } catch {
      return this.memoryFallback.get(id) ?? null;
    }
  }

  async putRecord(record: LibraryTabRecord): Promise<void> {
    this.memoryFallback.set(record.id, record);
    if (!hasIndexedDb()) return;
    try {
      await this.runTransaction('readwrite', (store) => store.put(record));
    } catch {
      // Retain in memory fallback if quota or private-mode restriction blocks IndexedDB
    }
  }

  /**
   * Atomically updates metadata for a tab while preserving any existing binary ArrayBuffer data.
   */
  async upsertSummary(summary: LibraryTabSummary): Promise<void> {
    const existingMem = this.memoryFallback.get(summary.id);
    this.memoryFallback.set(summary.id, {
      ...summary,
      ...(existingMem?.data ? { data: existingMem.data } : {}),
    });
    if (!hasIndexedDb()) return;
    try {
      const db = await this.open();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_TABS, 'readwrite');
        const store = tx.objectStore(STORE_TABS);
        const getReq = store.get(summary.id) as IDBRequest<LibraryTabRecord | undefined>;
        getReq.onsuccess = () => {
          const existing = getReq.result;
          const nextRecord: LibraryTabRecord = {
            ...summary,
            ...(existing?.data ? { data: existing.data } : {}),
          };
          store.put(nextRecord);
        };
        getReq.onerror = () => reject(getReq.error ?? new Error('Failed to read record for update.'));
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('IndexedDB upsert failed.'));
        tx.onabort = () => reject(tx.error ?? new Error('IndexedDB upsert aborted.'));
      });
    } catch {
      // Retain in memory fallback
    }
  }

  async deleteRecord(id: string): Promise<void> {
    this.memoryFallback.delete(id);
    if (!hasIndexedDb()) return;
    try {
      await this.runTransaction('readwrite', (store) => store.delete(id));
    } catch {
      // Ignore deletion errors in restricted environments
    }
  }

  close(): void {
    if (this.dbPromise) {
      void this.dbPromise.then((db) => db.close()).catch(() => undefined);
      this.dbPromise = null;
    }
  }
}

export const localLibraryDb = new LocalLibraryDb();
