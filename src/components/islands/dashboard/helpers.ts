import React from "react";
import { Activity, Flame, Target, Timer, Dumbbell } from "lucide-react";

import type {
  FitnessDB,
  GoalItem,
  StatInput,
  StatRecord,
  WorkoutItem,
} from "../../../lib/fitnessdb";
import type {
  GoalCompletion,
  GoalSummary,
  GoalVariant,
  StatCardWithTrend,
  WeeklyActivityPoint,
} from "./types";

const iconLookup: Record<string, React.ComponentType<{ className?: string }>> = {
  timer: Timer,
  flame: Flame,
  target: Target,
  dumbbell: Dumbbell,
  activity: Activity,
};

export const defaultStatSeed = [
  {
    label: "Active Minutes",
    value: "2,847",
    change: "+12%",
    iconKey: "timer",
    gradient: "grad-blue-cyan" as const,
  },
  {
    label: "Calories Burned",
    value: "12,458",
    change: "+8%",
    iconKey: "flame",
    gradient: "grad-orange-red" as const,
  },
  {
    label: "Workouts",
    value: "34",
    change: "+23%",
    iconKey: "dumbbell",
    gradient: "grad-purple-pink" as const,
  },
  {
    label: "Goals Met",
    value: "89%",
    change: "+5%",
    iconKey: "target",
    gradient: "grad-green-emerald" as const,
  },
] as const;

export const fallbackStats: StatCardWithTrend[] = defaultStatSeed.map((seed) => {
  const Icon = iconLookup[seed.iconKey] ?? Activity;
  return {
    label: seed.label,
    value: seed.value,
    change: seed.change,
    gradient: seed.gradient,
    icon: React.createElement(Icon, { className: "w-6 h-6" }),
    isUp: true,
  };
});

const goalTypeMeta: Record<string, { unit: string; variant: GoalVariant }> = {
  Minutes: { unit: "min", variant: "brand" },
  Calories: { unit: "kcal", variant: "danger" },
  Workouts: { unit: "", variant: "info" },
  Water: { unit: "glasses", variant: "info" },
  Steps: { unit: "", variant: "success" },
};

export const DAY_MS = 24 * 60 * 60 * 1000;

export function materializeGoalSummary(goal: GoalItem): GoalSummary {
  const meta = goalTypeMeta[goal.type] ?? goalTypeMeta.Minutes;
  return {
    label: goal.label,
    value: goal.value,
    max: goal.max,
    variant: (goal.variant as GoalVariant) ?? meta.variant,
    unit: goal.unit ?? meta.unit,
  };
}

export function calculateGoalCompletion(goals: GoalItem[]): GoalCompletion | null {
  const tracked = goals.filter((goal) => goal.max > 0);
  if (!tracked.length) return null;
  const completed = tracked.filter((goal) => goal.value >= goal.max).length;
  return { completed, total: tracked.length, percent: (completed / tracked.length) * 100 };
}

export function normalizeLabelKey(label: string) {
  return label.trim().toLowerCase().replace(/\s+/g, " ");
}

export function toYYYYMMDDLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function seedDefaultStats(db: FitnessDB) {
  const defs = await db.listStatDefs({ includeArchived: true });
  const map = new Map(defs.map((def) => [normalizeLabelKey(def.label), def]));
  const statInputs: StatInput[] = [];

  for (const seed of defaultStatSeed) {
    const key = normalizeLabelKey(seed.label);
    let def = map.get(key);
    if (!def) {
      def = await db.createStatDef({ label: seed.label, iconKey: seed.iconKey, gradient: seed.gradient });
      map.set(key, def);
    }

    statInputs.push({
      statDefId: def.id,
      label: seed.label,
      value: seed.value,
      change: seed.change,
      gradient: seed.gradient,
      iconKey: seed.iconKey,
    });
  }

  await db.upsertDailyStats(statInputs);
  return db.getTodayStats();
}

export async function seedDefaultWorkouts(db: FitnessDB, seed: WorkoutItem[]) {
  await db.seedWorkouts(
    seed.map((workout) => ({
      ...workout,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
  );
  return db.listWorkouts();
}

export function buildStatCards(
  records: StatRecord[],
  previousByLabel: Record<string, number>,
  goalCompletion: GoalCompletion | null,
): StatCardWithTrend[] {
  const cards: StatCardWithTrend[] = [];
  const byKey = new Map(records.map((record) => [normalizeLabelKey(record.label), record]));

  defaultStatSeed.forEach((seed) => {
    const key = normalizeLabelKey(seed.label);
    if (key === "goals met" && goalCompletion) {
      cards.push(createGoalsMetCard(goalCompletion, previousByLabel[key] ?? goalCompletion.percent));
      return;
    }

    const record = byKey.get(key);
    if (!record) {
      cards.push(createSeedFallbackCard(seed));
      return;
    }

    cards.push(createStatCardFromRecord(record, previousByLabel[key]));
  });

  return cards.length ? cards : fallbackStats;
}

export function buildWeeklyActivitySeries(stats: StatRecord[], workouts: WorkoutItem[]): WeeklyActivityPoint[] {
  const slots = getLast7DaySlots();
  const minutesByDate = new Map(slots.map((slot) => [slot.date, 0]));

  stats.forEach((record) => {
    if (normalizeLabelKey(record.label) !== "active minutes") return;
    const value = extractNumericValue(record.value);
    if (value == null) return;
    minutesByDate.set(record.date, (minutesByDate.get(record.date) ?? 0) + value);
  });

  const chart = slots.map((slot) => ({
    label: slot.label,
    value: minutesByDate.get(slot.date) ?? 0,
  }));

  if (chart.some((point) => point.value > 0)) {
    return chart;
  }

  const workoutMap = new Map(slots.map((slot) => [slot.date, 0]));
  workouts.forEach((workout) => {
    const date = toYYYYMMDDLocal(new Date(workout.createdAt));
    if (!workoutMap.has(date)) return;
    workoutMap.set(
      date,
      (workoutMap.get(date) ?? 0) + parseDurationMinutes(workout.duration),
    );
  });

  return slots.map((slot) => ({
    label: slot.label,
    value: workoutMap.get(slot.date) ?? 0,
  }));
}

export async function syncGoalProgress({
  db,
  goals,
  stats,
  workouts,
}: {
  db: FitnessDB;
  goals: GoalItem[];
  stats: StatRecord[];
  workouts: WorkoutItem[];
}) {
  const statsMap = new Map(stats.map((stat) => [normalizeLabelKey(stat.label), extractNumericValue(stat.value) ?? 0]));
  const summary = summarizeWorkouts(workouts);

  const updates: GoalItem[] = [];
  const nextGoals = goals.map((goal) => {
    const derivedValue = deriveGoalValue(goal, statsMap, summary);
    if (derivedValue == null) return goal;
    if (derivedValue === goal.value) return goal;
    const updated = { ...goal, value: derivedValue, updatedAt: Date.now() };
    updates.push(updated);
    return updated;
  });

  if (updates.length) {
    await Promise.all(updates.map((goal) => db.upsertGoal(goal)));
    return nextGoals;
  }

  return goals;
}

function summarizeWorkouts(workouts: WorkoutItem[]) {
  return workouts.reduce(
    (acc, workout) => {
      acc.minutes += parseDurationMinutes(workout.duration);
      acc.calories += workout.calories ?? 0;
      acc.count += 1;
      return acc;
    },
    { minutes: 0, calories: 0, count: 0 },
  );
}

function deriveGoalValue(
  goal: GoalItem,
  statsMap: Map<string, number>,
  workouts: { minutes: number; calories: number; count: number },
) {
  const typeKey = goal.type?.toLowerCase() ?? "";
  switch (typeKey) {
    case "minutes":
      return workouts.minutes;
    case "calories":
      return workouts.calories;
    case "workouts":
      return workouts.count;
    case "water":
    case "water intake":
      return statsMap.get("water intake") ?? null;
    case "steps":
      return statsMap.get("steps") ?? null;
    default:
      return statsMap.get(normalizeLabelKey(goal.label)) ?? null;
  }
}

function createSeedFallbackCard(seed: (typeof defaultStatSeed)[number]): StatCardWithTrend {
  const Icon = iconLookup[seed.iconKey] ?? Activity;
  return {
    label: seed.label,
    value: seed.value,
    change: seed.change,
    gradient: seed.gradient,
    icon: React.createElement(Icon, { className: "w-6 h-6" }),
    isUp: true,
  };
}

function createStatCardFromRecord(record: StatRecord, previousValue?: number): StatCardWithTrend {
  const Icon = iconLookup[record.iconKey ?? ""] ?? Activity;
  const currentNumeric = extractNumericValue(record.value) ?? previousValue ?? 0;
  const previous = previousValue ?? currentNumeric;
  const { text, isUp } = computeTrend(currentNumeric, previous);

  return {
    label: record.label,
    value: record.value,
    change: text ?? record.change ?? "0%",
    gradient: (record.gradient ?? "grad-purple-pink") as StatCardWithTrend["gradient"],
    icon: React.createElement(Icon, { className: "w-6 h-6" }),
    isUp,
  };
}

function createGoalsMetCard(goal: GoalCompletion, previousPercent: number): StatCardWithTrend {
  const currentPercent = Math.round(goal.percent);
  const { text, isUp } = computeTrend(currentPercent, previousPercent ?? currentPercent);
  return {
    label: "Goals Met",
    value: `${currentPercent}%`,
    change: text,
    gradient: "grad-green-emerald",
    icon: React.createElement(Target, { className: "w-6 h-6" }),
    isUp,
  };
}

function computeTrend(current: number, previous: number) {
  if (previous === 0) return { text: `+${current}%`, isUp: true };
  const delta = ((current - previous) / Math.abs(previous)) * 100;
  const rounded = `${delta > 0 ? "+" : ""}${Math.round(delta)}%`;
  return { text: rounded, isUp: delta >= 0 };
}

function getLast7DaySlots() {
  const formatter = new Intl.DateTimeFormat(undefined, { weekday: "short" });
  const slots: Array<{ date: string; label: string }> = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date(Date.now() - i * DAY_MS);
    slots.push({ date: toYYYYMMDDLocal(date), label: formatter.format(date) });
  }
  return slots;
}

function parseDurationMinutes(duration: string) {
  if (!duration) return 0;
  const match = duration.match(/\d+(?:\.\d+)?/);
  return match ? Number(match[0]) : 0;
}

export function extractNumericValue(value?: string | number | null) {
  if (value == null) return null;
  if (typeof value === "number") return value;
  const cleaned = value.replace(/,/g, "").replace(/[^\d.-]/g, "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}
