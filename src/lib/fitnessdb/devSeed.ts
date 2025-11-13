import { createFitnessDB, type FitnessDB, type GoalItem, type StatDef, type StatInput } from "./index";

export interface SeedOptions {
  days?: number;
  clearBefore?: boolean;
}

export interface SeedResult {
  statDefs: StatDef[];
  goals: GoalItem[];
  todayStats: Awaited<ReturnType<FitnessDB["getTodayStats"]>>;
  rangeStats: Awaited<ReturnType<FitnessDB["getRangeStats"]>>;
}

const demoStatDefs: Array<Pick<StatDef, "label" | "iconKey" | "gradient">> = [
  { label: "Active Minutes", iconKey: "timer", gradient: "grad-blue-cyan" },
  { label: "Calories Burned", iconKey: "flame", gradient: "grad-orange-red" },
  { label: "Workouts", iconKey: "dumbbell", gradient: "grad-purple-pink" },
];

const demoGoals: GoalItem[] = [
  {
    id: "goal-active-minutes",
    label: "Active minutes",
    type: "Minutes",
    value: 45,
    max: 60,
    unit: "min",
    variant: "brand",
    remind: true,
    notes: "15-minute HIIT to finish",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: "goal-calories",
    label: "Calories burned",
    type: "Calories",
    value: 820,
    max: 1000,
    unit: "kcal",
    variant: "danger",
    remind: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: "goal-workouts",
    label: "Workouts this week",
    type: "Workouts",
    value: 3,
    max: 4,
    unit: "",
    variant: "info",
    remind: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

const DAY = 24 * 60 * 60 * 1000;

export async function seedDemoFitnessData(opts: SeedOptions = {}): Promise<SeedResult> {
  if (typeof window === "undefined") {
    throw new Error("seedDemoFitnessData must be run in the browser environment");
  }

  const db = createFitnessDB();
  await db.init();

  if (opts.clearBefore) {
    await clearStores(db);
  }

  const statDefs = await ensureStatDefs(db);
  await seedGoals(db);
  const rangeStats = await seedStatsSeries(db, statDefs, opts.days ?? 5);
  const todayStats = await db.getTodayStats();
  const goals = await db.listGoals();

  return { statDefs, goals, todayStats, rangeStats };
}

async function ensureStatDefs(db: FitnessDB) {
  const existing = await db.listStatDefs({ includeArchived: true });
  const byLabel = new Map(existing.map((def) => [normalizeLabelKey(def.label), def]));

  const created: StatDef[] = [];
  for (const def of demoStatDefs) {
    const key = normalizeLabelKey(def.label);
    const match = byLabel.get(key);
    if (match) {
      created.push(match);
      continue;
    }
    const next = await db.createStatDef(def);
    byLabel.set(key, next);
    created.push(next);
  }
  return created;
}

async function seedGoals(db: FitnessDB) {
  await Promise.all(demoGoals.map((goal) => db.upsertGoal(goal)));
}

async function seedStatsSeries(db: FitnessDB, statDefs: StatDef[], days: number) {
  const today = new Date();
  const defByLabel = new Map(statDefs.map((def) => [normalizeLabelKey(def.label), def]));
  let earliest = toYYYYMMDDLocal(today);

  for (let i = 0; i < days; i++) {
    const date = new Date(today.getTime() - i * DAY);
    earliest = toYYYYMMDDLocal(date);
    const stats: StatInput[] = [
      buildStatInput(defByLabel.get("active minutes"), 40 + i * 3, `+${5 + i}%`),
      buildStatInput(defByLabel.get("calories burned"), 820 + i * 20, `+${i + 3}%`),
      buildStatInput(defByLabel.get("workouts"), 3 + (i % 2), `+${i}%`),
    ];
    await db.upsertDailyStats(stats, { date });
  }

  const latest = toYYYYMMDDLocal(today);
  return db.getRangeStats(earliest, latest);
}

function buildStatInput(def: StatDef | undefined, value: number, change: string): StatInput {
  if (def) {
    return {
      statDefId: def.id,
      label: def.label,
      value: value.toLocaleString(),
      change,
      gradient: def.gradient,
      iconKey: def.iconKey,
    };
  }
  return {
    label: "Stat",
    value: value.toLocaleString(),
    change,
  };
}

async function clearStores(db: FitnessDB) {
  const snapshot = await db.exportJSON();
  await db.importJSON({ stat_defs: [], stats: [], goals: [] });
  return snapshot;
}

export async function logDemoFitnessSeed(opts?: SeedOptions) {
  const result = await seedDemoFitnessData(opts);
  console.group("FitnessDB demo seed");
  console.log("Stat defs", result.statDefs);
  console.log("Goals", result.goals);
  console.log("Today's stats", result.todayStats);
  console.log("Range stats", result.rangeStats);
  console.groupEnd();
  return result;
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
