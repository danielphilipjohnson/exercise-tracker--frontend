export const DB_NAME = "astro-fitness-db";
export const DB_VERSION = 4;

export const STORES = {
  STAT_DEFS: "stat_defs",
  STATS: "stats",
  GOALS: "goals",
  META: "meta",
  WORKOUTS: "workouts",
} as const;

function getUpgradeTransaction(event: IDBVersionChangeEvent) {
  const request = event.target as IDBOpenDBRequest | null;
  return request?.transaction ?? null;
}

export function upgrade(db: IDBDatabase, oldVersion: number, event: IDBVersionChangeEvent) {
  if (oldVersion < 1) {
    const stats = db.createObjectStore(STORES.STATS, { keyPath: "id" });
    stats.createIndex("date", "date", { unique: false });
    stats.createIndex("label", "label", { unique: false });

    const goals = db.createObjectStore(STORES.GOALS, { keyPath: "id" });
    goals.createIndex("label", "label", { unique: false });

    db.createObjectStore(STORES.META, { keyPath: "key" });
  }

  if (oldVersion < 2) {
    if (!db.objectStoreNames.contains(STORES.STAT_DEFS)) {
      const statDefs = db.createObjectStore(STORES.STAT_DEFS, { keyPath: "id" });
      statDefs.createIndex("label", "label", { unique: false });
      statDefs.createIndex("order", "order", { unique: false });
      statDefs.createIndex("archived", "archived", { unique: false });
    }

    const tx = getUpgradeTransaction(event);
    const statsStore = tx?.objectStore(STORES.STATS);
    try {
      statsStore?.createIndex("statDefId", "statDefId", { unique: false });
    } catch (err) {
      console.warn("statDefId index already exists", err);
    }
  }

  if (oldVersion < 3) {
    const tx = getUpgradeTransaction(event);
    const statDefsStore = tx?.objectStore(STORES.STAT_DEFS);
    const needsLabelKey = (() => {
      try {
        statDefsStore?.index("labelKey");
        return false;
      } catch {
        return true;
      }
    })();

    if (needsLabelKey) {
      statDefsStore?.createIndex("labelKey", "labelKey", { unique: true });
    }
  }

  if (oldVersion < 4) {
    if (!db.objectStoreNames.contains(STORES.WORKOUTS)) {
      const workouts = db.createObjectStore(STORES.WORKOUTS, { keyPath: "id" });
      workouts.createIndex("createdAt", "createdAt", { unique: false });
    }
  }
}
