import React from "react";

import { Activity, Flag, Plus, Target, Trophy, User } from "lucide-react";
import { TopNav } from "../../components/nav/TopNav";
import {
  Panel,
  SectionHeader,
  Button,
  Field,
  Input,
  Textarea,
  Goal,
  Dialog,
  Row,
  Column,
  Switch,
  BarsMiniChart,
} from "../../components/ui";
import { Text } from "../../components/ui/Text";
import {
  createFitnessDB,
  type GoalItem as FitnessGoal,
  type StatRecord,
  type WorkoutItem,
} from "../../lib/fitnessdb";

type GoalType = "Minutes" | "Calories" | "Workouts" | "Water" | "Steps";
type Variant = "brand" | "success" | "warning" | "danger" | "info";

type GoalRecord = Omit<FitnessGoal, "variant"> & { variant: Variant };

// --- mock weekly for the small chart
const DAY_MS = 24 * 60 * 60 * 1000;

const fallbackWeekly = [
  { label: "Mon", value: 65 },
  { label: "Tue", value: 80 },
  { label: "Wed", value: 45 },
  { label: "Thu", value: 90 },
  { label: "Fri", value: 70 },
  { label: "Sat", value: 100 },
  { label: "Sun", value: 25 },
];

// --- nav slots
import { navItems } from "../../data/navItems";

const logo = (
  <a href={navItems[0].href} className="inline-flex items-center gap-2">
    <div className="w-9 h-9 rounded-2xl grad-purple-pink grid place-items-center">
      <Activity className="w-5 h-5 text-white" />
    </div>
    <span className="t-h5">FitTrack</span>
  </a>
);

// ... other code ...

const items = navItems.map((item) =>
  item.label === "Goals" ? { ...item, active: true } : item,
);
const right = (
  <button className="btn btn-ghost size-10 rounded-full" aria-label="Account">
    <User className="w-5 h-5" />
  </button>
);

const typeMeta: Record<GoalType, { unit: string; variant: Variant }> = {
  Minutes: { unit: "min", variant: "brand" },
  Calories: { unit: "kcal", variant: "danger" },
  Workouts: { unit: "", variant: "info" },
  Water: { unit: "glasses", variant: "success" },
  Steps: { unit: "", variant: "success" },
};

const defaultGoalSeed: GoalRecord[] = [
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

export default function GoalsIsland() {
  const [goals, setGoals] = React.useState<GoalRecord[]>([]);
  const [loadingGoals, setLoadingGoals] = React.useState(true);
  const [status, setStatus] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const dbRef = React.useRef<ReturnType<typeof createFitnessDB> | null>(null);
  if (typeof window !== "undefined" && !dbRef.current) {
    dbRef.current = createFitnessDB();
  }
  const [weeklyData, setWeeklyData] = React.useState(fallbackWeekly);

  // add goal dialog state
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    label: "",
    type: "Minutes" as GoalType,
    max: "",
    notes: "",
    remind: true,
  });

  const refreshGoalsFromDb = React.useCallback(async () => {
    const db = dbRef.current;
    if (!db) return;
    try {
      const data = await db.listGoals();
      setGoals(data.map(materializeGoal));
    } catch (err) {
      console.error(err);
    }
  }, []);
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const db = dbRef.current ?? createFitnessDB();
    dbRef.current = db;
    let cancelled = false;

    (async () => {
      try {
        await db.init();
        const now = new Date();
        const startDate = toYYYYMMDDLocal(new Date(now.getTime() - 6 * DAY_MS));
        const endDate = toYYYYMMDDLocal(now);

        let [goalItems, statItems, workoutItems] = await Promise.all([
          db.listGoals(),
          db.getRangeStats(startDate, endDate),
          db.listWorkouts(),
        ]);

        if (!goalItems.length) {
          goalItems = await seedDefaultGoals(db);
        }

        if (!cancelled) {
          const materialized = goalItems.map(materializeGoal);
          setGoals(materialized);
          setStatus(
            materialized.length
              ? `Loaded ${materialized.length} goals from IndexedDB`
              : "No goals available",
          );
          const weeklySeries = buildWeeklyGoalSeries(statItems, workoutItems);
          if (weeklySeries.length) {
            setWeeklyData(weeklySeries);
          }
        }
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          setError((err as Error).message ?? "Failed to load goals");
        }
      } finally {
        if (!cancelled) {
          setLoadingGoals(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // quick KPI
  const completed = goals.filter((g) => g.value >= g.max).length;

  function persistGoal(goal: GoalRecord, opts?: { refetch?: boolean }) {
    const db = dbRef.current;
    if (!db) return;
    db
      .upsertGoal(serializeGoal(goal))
      .then(() => (opts?.refetch ? refreshGoalsFromDb() : undefined))
      .catch((err) => {
        console.error(err);
        setError((err as Error).message ?? "Failed to save goal");
      });
  }

  function nudge(id: string, delta: number) {
    const goal = goals.find((g) => g.id === id);
    if (!goal) return;

    const maxValue = goal.max > 0 ? goal.max : Number.MAX_SAFE_INTEGER;
    const nextValue = clamp(goal.value + delta, 0, maxValue);
    if (nextValue === goal.value) return;

    const updatedGoal: GoalRecord = {
      ...goal,
      value: nextValue,
      updatedAt: Date.now(),
    };

    setGoals((prev) => prev.map((g) => (g.id === id ? updatedGoal : g)));
    persistGoal(updatedGoal, { refetch: true });
  }

  function toggleRemind(id: string, next: boolean) {
    let nextGoal: GoalRecord | null = null;
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const updated = { ...g, remind: next, updatedAt: Date.now() };
        nextGoal = updated;
        return updated;
      }),
    );
    if (nextGoal) persistGoal(nextGoal, { refetch: true });
  }

  function remove(id: string) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    const db = dbRef.current;
    if (!db) return;
    db
      .deleteGoal(id)
      .then(refreshGoalsFromDb)
      .catch((err) => {
        console.error(err);
        setError((err as Error).message ?? "Failed to remove goal");
      });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const meta = typeMeta[form.type];
    const now = Date.now();

    const newGoal: GoalRecord = {
      id: crypto.randomUUID(),
      label: form.label || form.type,
      type: form.type,
      value: 0,
      max: Number(form.max) || 0,
      unit: meta.unit,
      variant: meta.variant,
      remind: form.remind,
      notes: form.notes || "",
      createdAt: now,
      updatedAt: now,
    };
    setGoals((p) => [newGoal, ...p]);
    setOpen(false);
    setForm({ label: "", type: "Minutes", max: "", notes: "", remind: true });
    persistGoal(newGoal, { refetch: true });
  }

  const isReady = !loadingGoals;

  return (
    <>
      <TopNav logo={logo} items={items} right={right} />

      <div className="p-6 space-y-6">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl grad-green-emerald grid place-items-center">
              <Target className="w-6 h-6 text-white" />
            </div>
            <div>
              <Text as="h1" variant="h3" className="mb-0">
                Goals
              </Text>
              <Text as="p" variant="regular" className="text-muted">
                Track, tweak, and celebrate your progress
              </Text>
            </div>
          </div>

          <Button className="gap-2" onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4" /> Add Goal
          </Button>
        </div>

        {(status || error || loadingGoals) && (
          <Panel>
            <p className="text-sm font-medium">Status</p>
            <p className="text-sm text-muted mt-1">
              {loadingGoals ? "Loading goals from IndexedDB..." : status || error}
            </p>
            {error && (
              <p className="text-sm text-danger mt-2">
                {error}
              </p>
            )}
          </Panel>
        )}

        {/* KPI Row */}
        <Row cols={3}>
          <Column>
            <Panel>
              <SectionHeader
                title="Completed"
                meta={<Trophy className="w-4 h-4 text-success" />}
              />
              <Text as="div" variant="h2">
                {completed}
              </Text>
              <Text as="div" variant="small" className="text-muted">
                goals reached
              </Text>
            </Panel>
          </Column>
          <Column>
            <Panel>
              <SectionHeader title="Active Goals" />
              <Text as="div" variant="h2">
                {goals.length}
              </Text>
              <Text as="div" variant="small" className="text-muted">
                currently tracking
              </Text>
            </Panel>
          </Column>
          <Column>
            <Panel>
          <SectionHeader title="This Week" meta={<span>Minutes</span>} />
          <BarsMiniChart data={weeklyData} tokenClass="grad-purple-pink" />
            </Panel>
          </Column>
        </Row>

        {/* Goal list */}
        <Panel>
          <SectionHeader
            title="Your Goals"
            meta={<span>{goals.length} total</span>}
          />
          <div className="space-y-5">
            {isReady && goals.length === 0 && (
              <p className="text-sm text-muted">
                No goals found. Use the Add Goal button or run the dev seeder to populate data.
              </p>
            )}
            {goals.map((g) => (
              <div
                key={g.id}
                className="p-4 bg-surface/50 border border-border rounded-xl"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-2">
                      <Flag className="w-4 h-4 text-accent" />
                      <Text as="h3" variant="h5" className="mb-0">
                        {g.label}
                      </Text>
                    </div>
                    {g.notes ? (
                      <Text as="p" variant="small" className="text-muted mt-1">
                        {g.notes}
                      </Text>
                    ) : null}
                  </div>

                  {/* Reminders */}
                  <div className="flex items-center gap-2">
                    <Text as="span" variant="small" className="text-muted">
                      Remind
                    </Text>
                    <Switch
                      checked={g.remind}
                      onCheckedChange={(v) => toggleRemind(g.id, v)}
                      disabled={!isReady}
                    />
                  </div>
                </div>

                {/* Progress */}
                <div className="mt-4">
                  <Goal
                    label={`${g.value}/${g.max} ${g.unit}`}
                    value={g.value}
                    max={g.max}
                    variant={g.variant}
                    unit={g.unit}
                  />
                </div>

                {/* Controls */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => nudge(g.id, +1)}
                    disabled={!isReady || g.value >= g.max}
                  >
                    +1
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => nudge(g.id, +5)}
                    disabled={!isReady || g.value >= g.max}
                  >
                    +5
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => nudge(g.id, -1)}
                    disabled={!isReady || g.value <= 0}
                  >
                    -1
                  </Button>
                  <span className="text-muted text-sm ml-auto">
                    Type: {g.type}
                  </span>
                  <Button variant="ghost" onClick={() => remove(g.id)} disabled={!isReady}>
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      {/* Add Goal Dialog */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        titleId="add-goal-title"
      >
        <>
          <div className="sticky top-0 bg-surface border-b border-border p-6 flex items-center justify-between rounded-t-3xl">
            <div>
              <h2 id="add-goal-title" className="text-2xl font-bold">
                Add Goal
              </h2>
              <p className="text-muted text-sm mt-1">
                Create a new target to track
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close"
              onClick={() => setOpen(false)}
            >
              <XIcon />
            </Button>
          </div>

          <form onSubmit={submit} className="p-6 space-y-6">
            <Field id="g-label" label="Label">
              <Input
                id="g-label"
                value={form.label}
                onChange={(e) =>
                  setForm((f) => ({ ...f, label: e.target.value }))
                }
                placeholder="e.g., Daily minutes"
                required
              />
            </Field>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field id="g-type" label="Type">
                <select
                  id="g-type"
                  className="input px-4 py-3" /* optional: create a Select DS later */
                  value={form.type}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, type: e.target.value as GoalType }))
                  }
                >
                  {(["Minutes", "Calories", "Workouts", "Water"] as const).map(
                    (t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ),
                  )}
                </select>
              </Field>
              <Field id="g-target" label="Target">
                <Input
                  id="g-target"
                  type="number"
                  min={0}
                  value={form.max}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, max: e.target.value }))
                  }
                  placeholder="e.g., 60"
                  required
                />
              </Field>
            </div>

            <Field id="g-notes" label="Notes (optional)">
              <Textarea
                id="g-notes"
                rows={3}
                value={form.notes}
                onChange={(e) =>
                  setForm((f) => ({ ...f, notes: e.target.value }))
                }
                placeholder="Any context or motivation"
              />
            </Field>

            <div className="flex items-center gap-3">
              <Switch
                checked={form.remind}
                onCheckedChange={(v) => setForm((f) => ({ ...f, remind: v }))}
                aria-label="Enable reminders"
              />
              <Text as="span" variant="regular">
                Enable reminders
              </Text>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="ghost"
                type="button"
                onClick={() => setOpen(false)}
                fullWidth
              >
                Cancel
              </Button>
              <Button variant="gradientMagenta" type="submit" fullWidth>
                Save Goal
              </Button>
            </div>
          </form>
        </>
      </Dialog>
    </>
  );
}

function materializeGoal(goal: FitnessGoal): GoalRecord {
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

function serializeGoal(goal: GoalRecord): FitnessGoal {
  return {
    ...goal,
    variant: goal.variant,
  };
}

function normalizeLabelKey(label: string) {
  return label.trim().toLowerCase().replace(/\s+/g, " ");
}

async function seedDefaultGoals(db: ReturnType<typeof createFitnessDB>) {
  const timestamp = Date.now();
  const payload = defaultGoalSeed.map((goal) => ({
    ...goal,
    createdAt: timestamp,
    updatedAt: timestamp,
  }));
  await db.seedGoals(payload.map(serializeGoal));
  return payload;
}

function buildWeeklyGoalSeries(stats: StatRecord[], workouts: WorkoutItem[]) {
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

function toYYYYMMDDLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

// tiny icon shim so we don't re-import in the dialog header
function XIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        d="M18 6 6 18M6 6l12 12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
