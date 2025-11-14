import { openDB, runTransaction, requestToPromise } from "./idb";
import { DB_NAME, DB_VERSION, STORES, upgrade } from "./schema";

export type StatGradient =
  | "grad-blue-cyan"
  | "grad-orange-red"
  | "grad-purple-pink"
  | "grad-green-emerald";

export interface StatDef {
  id: string;
  label: string;
  labelKey: string;
  iconKey?: string;
  gradient?: StatGradient;
  order?: number;
  archived?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface StatInput {
  label: string;
  value: string;
  change?: string;
  gradient?: StatGradient;
  iconKey?: string;
  statDefId?: string;
}

export interface StatRecord extends StatInput {
  id: string;
  date: string;
  createdAt: number;
  updatedAt: number;
}

export interface GoalItem {
  id: string;
  label: string;
  type: string;
  value: number;
  max: number;
  unit: string;
  variant?: string;
  remind?: boolean;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface WorkoutItem {
  id: string;
  name: string;
  duration: string;
  calories: number;
  type: string;
  intensity: string;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

export interface Settings {
  retentionDays: number;
  tzMode: "device";
}

export interface FitnessDB {
  init(): Promise<void>;
  createStatDef(input: Pick<StatDef, "label" | "iconKey" | "gradient"> & { order?: number }): Promise<StatDef>;
  updateStatDef(id: string, patch: Partial<Omit<StatDef, "id" | "createdAt" | "labelKey">>): Promise<StatDef>;
  listStatDefs(opts?: { includeArchived?: boolean }): Promise<StatDef[]>;
  archiveStatDef(id: string): Promise<void>;
  upsertDailyStats(stats: StatInput[], opts?: { date?: Date }): Promise<void>;
  getTodayStats(): Promise<StatRecord[]>;
  getRangeStats(startYYYYMMDD: string, endYYYYMMDD: string): Promise<StatRecord[]>;
  seedGoals(seed: GoalItem[]): Promise<void>;
  upsertGoal(goal: GoalItem): Promise<void>;
  getGoal(id: string): Promise<GoalItem | undefined>;
  listGoals(): Promise<GoalItem[]>;
  deleteGoal(id: string): Promise<void>;
  seedWorkouts(workouts: WorkoutItem[]): Promise<void>;
  upsertWorkout(workout: WorkoutItem): Promise<void>;
  listWorkouts(): Promise<WorkoutItem[]>;
  deleteWorkout(id: string): Promise<void>;
  purgeOldStats(retentionDays?: number): Promise<number>;
  exportJSON(): Promise<{
    stat_defs: StatDef[];
    stats: StatRecord[];
    goals: GoalItem[];
    workouts: WorkoutItem[];
    settings: Settings;
  }>;
  importJSON(payload: {
    stat_defs?: StatDef[];
    stats?: StatRecord[];
    goals?: GoalItem[];
    workouts?: WorkoutItem[];
    settings?: Partial<Settings>;
  }): Promise<void>;
}

const isBrowser = typeof window !== "undefined" && typeof indexedDB !== "undefined";
const DEFAULT_SETTINGS: Settings = { retentionDays: 365, tzMode: "device" };

export function createFitnessDB(): FitnessDB {
  if (!isBrowser) {
    return createNoopClient();
  }

  let dbPromise: Promise<IDBDatabase> | null = null;

  async function getDB() {
    if (!dbPromise) {
      dbPromise = openDB(DB_NAME, DB_VERSION, upgrade);
    }
    return dbPromise;
  }

  async function ensureSettingsRecord(db: IDBDatabase) {
    await runTransaction(db, [STORES.META], "readwrite", async (_, stores) => {
      const metaStore = stores[STORES.META];
      const existing = await requestToPromise<IDBValidKey | undefined>(
        metaStore.get("settings"),
      );
      if (!existing) {
        await requestToPromise(metaStore.put({ key: "settings", value: DEFAULT_SETTINGS }));
      }
    });
  }

  async function readSettings(db: IDBDatabase) {
    return runTransaction(db, [STORES.META], "readonly", async (_, stores) => {
      const metaStore = stores[STORES.META];
      const record = (await requestToPromise(metaStore.get("settings"))) as
        | { key: string; value: Settings }
        | undefined;
      return record?.value ? { ...DEFAULT_SETTINGS, ...record.value } : DEFAULT_SETTINGS;
    });
  }

  async function writeSettings(db: IDBDatabase, settings: Settings) {
    await runTransaction(db, [STORES.META], "readwrite", async (_, stores) => {
      await requestToPromise(
        stores[STORES.META].put({ key: "settings", value: { ...DEFAULT_SETTINGS, ...settings } }),
      );
    });
  }

  async function init() {
    const db = await getDB();
    await ensureSettingsRecord(db);
  }

  async function createStatDef(
    input: Pick<StatDef, "label" | "iconKey" | "gradient"> & { order?: number },
  ) {
    const db = await getDB();
    const labelKey = normalizeLabelKey(input.label);
    const now = Date.now();
    const record: StatDef = {
      id: crypto.randomUUID(),
      label: input.label.trim(),
      labelKey,
      iconKey: input.iconKey,
      gradient: input.gradient,
      order: input.order ?? now,
      archived: false,
      createdAt: now,
      updatedAt: now,
    };

    await runTransaction(db, [STORES.STAT_DEFS], "readwrite", async (_, stores) => {
      await requestToPromise(stores[STORES.STAT_DEFS].add(record));
    });

    return record;
  }

  async function updateStatDef(
    id: string,
    patch: Partial<Omit<StatDef, "id" | "createdAt" | "labelKey">>,
  ) {
    const db = await getDB();
    return runTransaction(db, [STORES.STAT_DEFS], "readwrite", async (_, stores) => {
      const store = stores[STORES.STAT_DEFS];
      const existing = (await requestToPromise(store.get(id))) as StatDef | undefined;
      if (!existing) throw new Error(`StatDef ${id} not found`);

      const nextLabel = patch.label ?? existing.label;
      const updated: StatDef = {
        ...existing,
        ...patch,
        label: nextLabel,
        labelKey: normalizeLabelKey(nextLabel),
        updatedAt: Date.now(),
      };

      await requestToPromise(store.put(updated));
      return updated;
    });
  }

  async function listStatDefs(opts?: { includeArchived?: boolean }) {
    const db = await getDB();
    const includeArchived = opts?.includeArchived ?? false;
    const defs = await runTransaction(db, [STORES.STAT_DEFS], "readonly", async (_, stores) => {
      return (await requestToPromise(stores[STORES.STAT_DEFS].getAll())) as StatDef[];
    });
    return includeArchived ? defs : defs.filter((d) => !d.archived);
  }

  async function archiveStatDef(id: string) {
    await updateStatDef(id, { archived: true });
  }

  async function upsertDailyStats(stats: StatInput[], opts?: { date?: Date }) {
    if (!stats.length) return;
    const db = await getDB();
    const date = toYYYYMMDDLocal(opts?.date);

    await runTransaction(db, [STORES.STATS], "readwrite", async (_, stores) => {
      const store = stores[STORES.STATS];
      for (const stat of stats) {
        if (!stat.label && !stat.statDefId) {
          throw new Error("Stat entry requires a label when statDefId is missing");
        }
        const key = `${date}::${stat.statDefId ?? stat.label}`;
        const existing = (await requestToPromise(store.get(key))) as StatRecord | undefined;
        const now = Date.now();
        const record: StatRecord = {
          ...stat,
          id: key,
          date,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        };
        await requestToPromise(store.put(record));
      }
    });
  }

  async function getRangeStats(start: string, end: string) {
    const db = await getDB();
    if (end < start) throw new Error("End date must be after start date");

    return runTransaction(db, [STORES.STATS], "readonly", async (_, stores) => {
      const index = stores[STORES.STATS].index("date");
      const range = IDBKeyRange.bound(start, end);
      const result = (await requestToPromise(index.getAll(range))) as StatRecord[];
      return result.sort((a, b) => a.date.localeCompare(b.date));
    });
  }

  async function getTodayStats() {
    const today = toYYYYMMDDLocal();
    return getRangeStats(today, today);
  }

  async function seedGoals(seed: GoalItem[]) {
    if (!seed.length) return;
    const db = await getDB();
    await runTransaction(db, [STORES.GOALS], "readwrite", async (_, stores) => {
      const store = stores[STORES.GOALS];
      await Promise.all(
        seed.map((goal) =>
          requestToPromise(
            store.put({
              ...goal,
              createdAt: goal.createdAt ?? Date.now(),
              updatedAt: goal.updatedAt ?? Date.now(),
            }),
          ),
        ),
      );
    });
  }

  async function upsertGoal(goal: GoalItem) {
    const db = await getDB();
    await runTransaction(db, [STORES.GOALS], "readwrite", async (_, stores) => {
      const store = stores[STORES.GOALS];
      const existing = (await requestToPromise(store.get(goal.id))) as GoalItem | undefined;
      const now = Date.now();
      await requestToPromise(
        store.put({
          ...goal,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        }),
      );
    });
  }

  async function getGoal(id: string) {
    const db = await getDB();
    return runTransaction(db, [STORES.GOALS], "readonly", async (_, stores) => {
      return (await requestToPromise(stores[STORES.GOALS].get(id))) as GoalItem | undefined;
    });
  }

  async function listGoals() {
    const db = await getDB();
    return runTransaction(db, [STORES.GOALS], "readonly", async (_, stores) => {
      return (await requestToPromise(stores[STORES.GOALS].getAll())) as GoalItem[];
    });
  }

  async function deleteGoal(id: string) {
    const db = await getDB();
    await runTransaction(db, [STORES.GOALS], "readwrite", async (_, stores) => {
      await requestToPromise(stores[STORES.GOALS].delete(id));
    });
  }

  async function seedWorkouts(seed: WorkoutItem[]) {
    if (!seed.length) return;
    const db = await getDB();
    await runTransaction(db, [STORES.WORKOUTS], "readwrite", async (_, stores) => {
      const store = stores[STORES.WORKOUTS];
      await Promise.all(
        seed.map((workout) =>
          requestToPromise(
            store.put({
              id: workout.id ?? crypto.randomUUID(),
              name: workout.name,
              duration: workout.duration,
              calories: workout.calories,
              type: workout.type,
              intensity: workout.intensity,
              createdAt: workout.createdAt ?? Date.now(),
              updatedAt: workout.updatedAt ?? Date.now(),
            }),
          ),
        ),
      );
    });
  }

  async function upsertWorkout(workout: WorkoutItem) {
    const db = await getDB();
    await runTransaction(db, [STORES.WORKOUTS], "readwrite", async (_, stores) => {
      const store = stores[STORES.WORKOUTS];
      const existing = (await requestToPromise(store.get(workout.id))) as WorkoutItem | undefined;
      const now = Date.now();
      await requestToPromise(
        store.put({
          ...workout,
          createdAt: existing?.createdAt ?? workout.createdAt ?? now,
          updatedAt: now,
        }),
      );
    });
  }

  async function listWorkouts() {
    const db = await getDB();
    return runTransaction(db, [STORES.WORKOUTS], "readonly", async (_, stores) => {
      const items = (await requestToPromise(stores[STORES.WORKOUTS].getAll())) as WorkoutItem[];
      return items.sort((a, b) => b.createdAt - a.createdAt);
    });
  }

  async function deleteWorkout(id: string) {
    const db = await getDB();
    await runTransaction(db, [STORES.WORKOUTS], "readwrite", async (_, stores) => {
      await requestToPromise(stores[STORES.WORKOUTS].delete(id));
    });
  }

  async function purgeOldStats(retentionDays?: number) {
    const db = await getDB();
    const settings = await readSettings(db);
    const days = retentionDays ?? settings.retentionDays;
    if (!days || days <= 0) return 0;

    const cutoff = toYYYYMMDDLocal(new Date(Date.now() - days * 24 * 60 * 60 * 1000));
    let deleted = 0;

    await runTransaction(db, [STORES.STATS], "readwrite", async (_, stores) => {
      const index = stores[STORES.STATS].index("date");
      await new Promise<void>((resolve, reject) => {
        const cursorRequest = index.openCursor(IDBKeyRange.upperBound(cutoff, true));
        cursorRequest.onsuccess = () => {
          const cursor = cursorRequest.result;
          if (!cursor) {
            resolve();
            return;
          }
          cursor.delete();
          deleted += 1;
          cursor.continue();
        };
        cursorRequest.onerror = () => reject(cursorRequest.error ?? new Error("Cursor failed"));
      });
    });

    return deleted;
  }

  async function exportJSON() {
    const db = await getDB();
    const [statDefs, stats, goals, workouts, settings] = await Promise.all([
      runTransaction(db, [STORES.STAT_DEFS], "readonly", async (_, stores) => {
        return (await requestToPromise(stores[STORES.STAT_DEFS].getAll())) as StatDef[];
      }),
      runTransaction(db, [STORES.STATS], "readonly", async (_, stores) => {
        return (await requestToPromise(stores[STORES.STATS].getAll())) as StatRecord[];
      }),
      runTransaction(db, [STORES.GOALS], "readonly", async (_, stores) => {
        return (await requestToPromise(stores[STORES.GOALS].getAll())) as GoalItem[];
      }),
      runTransaction(db, [STORES.WORKOUTS], "readonly", async (_, stores) => {
        return (await requestToPromise(stores[STORES.WORKOUTS].getAll())) as WorkoutItem[];
      }),
      readSettings(db),
    ]);

    return { stat_defs: statDefs, stats, goals, workouts, settings };
  }

  async function importJSON(payload: {
    stat_defs?: StatDef[];
    stats?: StatRecord[];
    goals?: GoalItem[];
    workouts?: WorkoutItem[];
    settings?: Partial<Settings>;
  }) {
    const db = await getDB();

    if (payload.stat_defs) {
      await runTransaction(db, [STORES.STAT_DEFS], "readwrite", async (_, stores) => {
        const store = stores[STORES.STAT_DEFS];
        if (!payload.stat_defs!.length) {
          await requestToPromise(store.clear());
          return;
        }
        await Promise.all(
          payload.stat_defs!.map((record) => requestToPromise(store.put(record))),
        );
      });
    }

    if (payload.stats) {
      await runTransaction(db, [STORES.STATS], "readwrite", async (_, stores) => {
        const store = stores[STORES.STATS];
        if (!payload.stats!.length) {
          await requestToPromise(store.clear());
          return;
        }
        await Promise.all(
          payload.stats!.map((record) => requestToPromise(store.put(record))),
        );
      });
    }

    if (payload.goals) {
      await runTransaction(db, [STORES.GOALS], "readwrite", async (_, stores) => {
        const store = stores[STORES.GOALS];
        if (!payload.goals!.length) {
          await requestToPromise(store.clear());
          return;
        }
        await Promise.all(
          payload.goals!.map((record) => requestToPromise(store.put(record))),
        );
      });
    }

    if (payload.workouts) {
      await runTransaction(db, [STORES.WORKOUTS], "readwrite", async (_, stores) => {
        const store = stores[STORES.WORKOUTS];
        if (!payload.workouts!.length) {
          await requestToPromise(store.clear());
          return;
        }
        await Promise.all(
          payload.workouts!.map((record) => requestToPromise(store.put(record))),
        );
      });
    }

    if (payload.settings) {
      await writeSettings(db, { ...DEFAULT_SETTINGS, ...payload.settings });
    }
  }

  return {
    init,
    createStatDef,
    updateStatDef,
    listStatDefs,
    archiveStatDef,
    upsertDailyStats,
    getTodayStats,
    getRangeStats,
    seedGoals,
    upsertGoal,
    getGoal,
    listGoals,
    deleteGoal,
    seedWorkouts,
    upsertWorkout,
    listWorkouts,
    deleteWorkout,
    purgeOldStats,
    exportJSON,
    importJSON,
  };
}

function normalizeLabelKey(label: string) {
  return label.trim().toLowerCase().replace(/\s+/g, " ");
}

function toYYYYMMDDLocal(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createNoopClient(): FitnessDB {
  let warned = false;
  const warn = () => {
    if (!warned && typeof console !== "undefined") {
      console.warn("FitnessDB is a browser-only API. Calls are no-ops during SSR.");
      warned = true;
    }
  };

  return {
    async init() {
      warn();
    },
    async createStatDef() {
      warn();
      return undefined as unknown as StatDef;
    },
    async updateStatDef() {
      warn();
      return undefined as unknown as StatDef;
    },
    async listStatDefs() {
      warn();
      return [];
    },
    async archiveStatDef() {
      warn();
    },
    async upsertDailyStats() {
      warn();
    },
    async getTodayStats() {
      warn();
      return [];
    },
    async getRangeStats() {
      warn();
      return [];
    },
    async seedGoals() {
      warn();
    },
    async upsertGoal() {
      warn();
    },
    async getGoal() {
      warn();
      return undefined;
    },
    async listGoals() {
      warn();
      return [];
    },
    async deleteGoal() {
      warn();
    },
    async seedWorkouts() {
      warn();
    },
    async upsertWorkout() {
      warn();
    },
    async listWorkouts() {
      warn();
      return [];
    },
    async deleteWorkout() {
      warn();
    },
    async purgeOldStats() {
      warn();
      return 0;
    },
    async exportJSON() {
      warn();
      return { stat_defs: [], stats: [], goals: [], settings: DEFAULT_SETTINGS };
    },
    async importJSON() {
      warn();
    },
  };
}
