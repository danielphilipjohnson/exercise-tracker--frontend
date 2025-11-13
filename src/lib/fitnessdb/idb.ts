const isBrowser = typeof window !== "undefined" && typeof indexedDB !== "undefined";

export type UpgradeHandler = (db: IDBDatabase, oldVersion: number, event: IDBVersionChangeEvent) => void;

export async function openDB(name: string, version: number, upgrade?: UpgradeHandler) {
  if (!isBrowser) throw new Error("IndexedDB is not available in this environment");

  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(name, version);

    request.onerror = () => {
      reject(request.error ?? new Error("Failed to open IndexedDB"));
    };

    request.onupgradeneeded = (event) => {
      if (upgrade) {
        upgrade(request.result, event.oldVersion, event);
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };
  });
}

export async function runTransaction<T>(
  db: IDBDatabase,
  storeNames: string[],
  mode: IDBTransactionMode,
  fn: (tx: IDBTransaction, stores: Record<string, IDBObjectStore>) => T | Promise<T>,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(storeNames, mode);
    const stores: Record<string, IDBObjectStore> = {};
    for (const name of storeNames) {
      stores[name] = tx.objectStore(name);
    }

    let value: T;

    Promise.resolve()
      .then(() => fn(tx, stores))
      .then((result) => {
        value = result;
      })
      .catch((err) => {
        tx.abort();
        reject(err);
      });

    tx.oncomplete = () => resolve(value);
    tx.onerror = () => reject(tx.error ?? new Error("Transaction failed"));
    tx.onabort = () => {
      if (tx.error) {
        reject(tx.error);
      } else {
        reject(new Error("Transaction aborted"));
      }
    };
  });
}

export function closeDB(db?: IDBDatabase | null) {
  try {
    db?.close();
  } catch (err) {
    console.warn("Failed to close IndexedDB", err);
  }
}

export function requestToPromise<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IDB request failed"));
  });
}
