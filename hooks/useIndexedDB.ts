'use client';

import { useCallback, useEffect, useState } from 'react';

const DB_NAME = 'SwiftdropDB';
const DB_VERSION = 1;

interface IndexConfig {
  name: string;
  keyPath: string | string[];
  options?: IDBIndexParameters;
}

interface UseIndexedDBOptions {
  storeName: string;
  keyPath?: string | string[];
  indexes?: IndexConfig[];
  version?: number;
}

export function useIndexedDB<T extends Record<string, unknown>>(options: UseIndexedDBOptions) {
  const [db, setDb] = useState<IDBDatabase | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const request = indexedDB.open(DB_NAME, options.version || DB_VERSION);

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;
      if (!database.objectStoreNames.contains(options.storeName)) {
        const store = database.createObjectStore(options.storeName, {
          keyPath: options.keyPath || 'id',
        });
        options.indexes?.forEach((idx) => {
          store.createIndex(idx.name, idx.keyPath, idx.options);
        });
      }
    };

    request.onsuccess = () => {
      setDb(request.result);
      setIsReady(true);
    };

    request.onerror = () => {
      setError(request.error);
    };

    return () => {
      request.result?.close();
    };
  }, [options.storeName, options.keyPath, options.indexes, options.version]);

  const add = useCallback(
    async (data: T): Promise<IDBValidKey> => {
      if (!db) throw new Error('Database not ready');
      return new Promise((resolve, reject) => {
        const tx = db.transaction(options.storeName, 'readwrite');
        const store = tx.objectStore(options.storeName);
        const req = store.add(data);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    },
    [db, options.storeName]
  );

  const put = useCallback(
    async (data: T): Promise<IDBValidKey> => {
      if (!db) throw new Error('Database not ready');
      return new Promise((resolve, reject) => {
        const tx = db.transaction(options.storeName, 'readwrite');
        const store = tx.objectStore(options.storeName);
        const req = store.put(data);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    },
    [db, options.storeName]
  );

  const get = useCallback(
    async (key: IDBValidKey): Promise<T | undefined> => {
      if (!db) throw new Error('Database not ready');
      return new Promise((resolve, reject) => {
        const tx = db.transaction(options.storeName, 'readonly');
        const store = tx.objectStore(options.storeName);
        const req = store.get(key);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    },
    [db, options.storeName]
  );

  const getAll = useCallback(async (): Promise<T[]> => {
    if (!db) throw new Error('Database not ready');
    return new Promise((resolve, reject) => {
      const tx = db.transaction(options.storeName, 'readonly');
      const store = tx.objectStore(options.storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }, [db, options.storeName]);

  const getByIndex = useCallback(
    async (indexName: string, value: IDBValidKey | IDBKeyRange): Promise<T[]> => {
      if (!db) throw new Error('Database not ready');
      return new Promise((resolve, reject) => {
        const tx = db.transaction(options.storeName, 'readonly');
        const store = tx.objectStore(options.storeName);
        const index = store.index(indexName);
        const req = index.getAll(value);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    },
    [db, options.storeName]
  );

  const remove = useCallback(
    async (key: IDBValidKey): Promise<void> => {
      if (!db) throw new Error('Database not ready');
      return new Promise((resolve, reject) => {
        const tx = db.transaction(options.storeName, 'readwrite');
        const store = tx.objectStore(options.storeName);
        const req = store.delete(key);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
    },
    [db, options.storeName]
  );

  const clear = useCallback(async (): Promise<void> => {
    if (!db) throw new Error('Database not ready');
    return new Promise((resolve, reject) => {
      const tx = db.transaction(options.storeName, 'readwrite');
      const store = tx.objectStore(options.storeName);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }, [db, options.storeName]);

  const count = useCallback(async (): Promise<number> => {
    if (!db) throw new Error('Database not ready');
    return new Promise((resolve, reject) => {
      const tx = db.transaction(options.storeName, 'readonly');
      const store = tx.objectStore(options.storeName);
      const req = store.count();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }, [db, options.storeName]);

  const update = useCallback(
    async (key: IDBValidKey, updates: Partial<T>): Promise<IDBValidKey> => {
      const existing = await get(key);
      if (!existing) throw new Error(`Record with key ${key} not found`);
      return put({ ...existing, ...updates } as T);
    },
    [get, put]
  );

  const addMany = useCallback(
    async (items: T[]): Promise<IDBValidKey[]> => {
      if (!db) throw new Error('Database not ready');
      return new Promise((resolve, reject) => {
        const tx = db.transaction(options.storeName, 'readwrite');
        const store = tx.objectStore(options.storeName);
        const results: IDBValidKey[] = [];
        items.forEach((item) => {
          const req = store.add(item);
          req.onsuccess = () => results.push(req.result);
        });
        tx.oncomplete = () => resolve(results);
        tx.onerror = () => reject(tx.error);
      });
    },
    [db, options.storeName]
  );

  const removeMany = useCallback(
    async (keys: IDBValidKey[]): Promise<void> => {
      if (!db) throw new Error('Database not ready');
      return new Promise((resolve, reject) => {
        const tx = db.transaction(options.storeName, 'readwrite');
        const store = tx.objectStore(options.storeName);
        keys.forEach((key) => store.delete(key));
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    },
    [db, options.storeName]
  );

  const search = useCallback(
    async (predicate: (item: T) => boolean): Promise<T[]> => {
      const all = await getAll();
      return all.filter(predicate);
    },
    [getAll]
  );

  return {
    isReady,
    error,
    db,
    add,
    put,
    get,
    getAll,
    getByIndex,
    remove,
    clear,
    count,
    update,
    addMany,
    removeMany,
    search,
  };
}

export default useIndexedDB;
