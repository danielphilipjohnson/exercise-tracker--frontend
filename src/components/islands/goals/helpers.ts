import type {
  FitnessDB,
  GoalItem as FitnessGoal,
  StatRecord,
  WorkoutItem,
} from "../../../lib/fitnessdb";

export type GoalType = "Minutes" | "Calories" | "Workouts" | "Water" | "Steps";
export type Variant = "brand" | "success" | "warning" | "danger" | "info";
export type GoalRecord = Omit<FitnessGoal, "variant"> & { variant: Variant };

export const DAY_MS = 24 * 60 * 60 * 1000;

export const fallbackWeekly = [
  { label: "Mon", value: 65 },
  { label: "Tue", value: 80 },
  { label: "Wed", value: 45 },
  { label: "Thu", value: 90 },
  { label: "Fri", value: 70 },
  { label: "Sat", value: 100 },
  { label: "Sun", value: 25 },
];

export const typeMeta: Record<GoalType, { unit: string; variant: Variant }> = {
  Minutes: { unit: "min", variant: "brand" },
  Calories: { unit: "kcal", variant: "danger" },
  Workouts: { unit: "", variant: "info" },
  Water: { unit: "glasses", variant: "success" },
  Steps: { unit: "", variant: "success" },
};

export const defaultGoalSeed: GoalRecord[] = [
  {
    id: "goal-active-minutes",
    label: "Active Minutes",
    type: "Minutes",
    value: 45,
    max: 60,
    unit: "min",
    variant: "brand",
    remind: true,
    notes: "Evening walk to finish",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: "goal-calories",
    label: "Calories",
    type: "Calories",
    value: 820,
    max: 1000,
    unit: "kcal",
    variant: "danger",
    remind: false,
    notes: "",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: "goal-steps",
    label: "Steps",
    type: "Steps",
    value: 7234,
    max: 10000,
    unit: "",
    variant: "success",
    remind: false,
    notes: "",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: "goal-water",
    label: "Water Intake",
    type: "Water",
    value: 6,
    max: 8,
    unit: "glasses",
    variant: "success",
    remind: false,
    notes: "",
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

export function materializeGoal(goal: FitnessGoal): GoalRecord {
  const meta = typeMeta[(goal.type as GoalType) ?? "Minutes"] ?? typeMeta.Minutes;
  const now = Date.now();
  return {
    ...goal,
    unit: goal.unit ?? meta.unit,
    variant: (goal.variant as Variant) ?? meta.variant,
    remind: goal.remind ?? false,
    notes: goal.notes ?? "",
    createdAt: goal.createdAt ?? now,
    updatedAt: goal.updatedAt ?? now,
  };
}

export function serializeGoal(goal: GoalRecord): FitnessGoal {
  return {
    ...goal,
    variant: goal.variant,
  };
}

export function normalizeLabelKey(label: string) {
  return label.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function seedDefaultGoals(db: FitnessDB) {
  const timestamp = Date.now();
  const payload = defaultGoalSeed.map((goal) => ({
    ...goal,
    createdAt: timestamp,
    updatedAt: timestamp,
  }));
  await db.seedGoals(payload.map(serializeGoal));
  return payload;
}

export function buildWeeklyGoalSeries(stats: StatRecord[], workouts: WorkoutItem[]) {
  const slots = getLast7DaySlots();
  const minutesByDate = new Map(slots.map((slot) => [slot.date, 0]));

  stats.forEach((record) => {
    if (normalizeLabelKey(record.label) !== "active minutes") return;
    const value = extractNumericValue(record.value);
    if (value == null) return;
    minutesByDate.set(record.date, (minutesByDate.get(record.date) ?? 0) + value);
  });

  let chart = slots.map((slot) => ({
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

  chart = slots.map((slot) => ({
    label: slot.label,
    value: workoutMap.get(slot.date) ?? 0,
  }));

  return chart.some((point) => point.value > 0) ? chart : fallbackWeekly;
}

export function toYYYYMMDDLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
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

function extractNumericValue(value?: string | number | null) {
  if (value == null) return null;
  if (typeof value === "number") return value;
  const cleaned = value.replace(/,/g, "").replace(/[^\d.-]/g, "");
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}
