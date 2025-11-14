import React from "react";
import {
  Activity,
  Plus,
  TrendingDown,
  TrendingUp,
  Dumbbell,
  Flame,
  Target,
  Timer,
  User,
} from "lucide-react";
import {
  Panel,
  SectionHeader,
  Button,
  StatCard,
  BarsMiniChart,
  Badge,
  Row,
  Column,
  Goal,
} from "../../components/ui";
import { cn } from "../../lib/cn";
import { TopNav } from "../../components/nav/TopNav";
import {
  AddExerciseDialog,
  type Exercise,
} from "../../components/AddExerciseDialog";
import { weekly, workouts, goals as fallbackGoals } from "../../data";
import { navItems } from "../../data/navItems";
import {
  createFitnessDB,
  type GoalItem,
  type StatInput,
  type StatRecord,
  type WorkoutItem,
} from "../../lib/fitnessdb";

type GoalVariant = "brand" | "success" | "warning" | "danger" | "info";

const DAY_MS = 24 * 60 * 60 * 1000;

const iconLookup: Record<string, React.ComponentType<{ className?: string }>> = {
  timer: Timer,
  flame: Flame,
  dumbbell: Dumbbell,
  target: Target,
  activity: Activity,
};

const defaultStatSeed = [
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

const fallbackStats = defaultStatSeed.map((seed) => {
  const Icon = iconLookup[seed.iconKey] ?? Activity;
  return {
    label: seed.label,
    value: seed.value,
    change: seed.change,
    gradient: seed.gradient,
    icon: <Icon className="w-6 h-6" />,
    isUp: true,
  };
});

const fallbackWeeklyActivity = weekly;

const defaultWorkoutSeed = workouts.map((workout, index) => ({
  id: `fallback-workout-${index}`,
  name: workout.name,
  duration: workout.duration,
  calories: workout.calories,
  type: workout.type,
  intensity: workout.intensity,
  notes: (workout as any).notes,
  createdAt: Date.now() - index * 1000,
  updatedAt: Date.now() - index * 1000,
}));

interface StatCardWithTrend {
  label: string;
  value: string;
  change: string;
  gradient: (typeof fallbackStats)[number]["gradient"];
  icon: React.ReactNode;
  isUp: boolean;
}

interface GoalCompletion {
  completed: number;
  total: number;
  percent: number;
}

export default function DashboardIsland() {
  const [open, setOpen] = React.useState(false);
  const [currentWorkouts, setCurrentWorkouts] = React.useState<WorkoutItem[]>(defaultWorkoutSeed);
  const [statCards, setStatCards] = React.useState<StatCardWithTrend[]>(fallbackStats);
  const [goalSummaries, setGoalSummaries] = React.useState(fallbackGoals);
  const [goalRecords, setGoalRecords] = React.useState<GoalItem[]>([]);
  const [todayStats, setTodayStats] = React.useState<StatRecord[]>([]);
  const [weeklyActivity, setWeeklyActivity] = React.useState(fallbackWeeklyActivity);
  const dbRef = React.useRef(createFitnessDB());

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const db = dbRef.current;
    let cancelled = false;

    (async () => {
      try {
        await db.init();
        const today = new Date();
        const startDate = toYYYYMMDDLocal(new Date(today.getTime() - 6 * DAY_MS));
        const endDate = toYYYYMMDDLocal(today);
        const previousDate = toYYYYMMDDLocal(new Date(today.getTime() - DAY_MS));

        let [
          todayStatsSnapshot,
          storedGoals,
          storedWorkouts,
          weeklyStats,
          previousStats,
        ] = await Promise.all([
          db.getTodayStats(),
          db.listGoals(),
          db.listWorkouts(),
          db.getRangeStats(startDate, endDate),
          db.getRangeStats(previousDate, previousDate),
        ]);

        if (!todayStatsSnapshot.length) {
          todayStatsSnapshot = await seedDefaultStats(db);
        }

        if (!storedWorkouts.length) {
          storedWorkouts = await seedDefaultWorkouts(db);
        }

        if (!weeklyStats.length) {
          weeklyStats = todayStatsSnapshot;
        }

        if (cancelled) return;

        setTodayStats(todayStatsSnapshot);

        let resolvedGoals = storedGoals;
        if (storedGoals.length) {
          resolvedGoals = await syncGoalProgress({
            db,
            goals: storedGoals,
            stats: weeklyStats,
            workouts: storedWorkouts,
          });
          setGoalRecords(resolvedGoals);
          setGoalSummaries(resolvedGoals.map(materializeGoalSummary));
        }
        if (storedWorkouts.length) {
          setCurrentWorkouts(storedWorkouts);
        }

        const weeklyData = buildWeeklyActivitySeries(weeklyStats, storedWorkouts);
        if (weeklyData.length) {
          setWeeklyActivity(weeklyData);
        }

        const prevLookup = Object.fromEntries(
          previousStats.map((stat) => [
            normalizeLabelKey(stat.label),
            extractNumericValue(stat.value) ?? 0,
          ]),
        );
        const goalCompletion = calculateGoalCompletion(resolvedGoals);
        setStatCards(buildStatCards(todayStatsSnapshot, prevLookup, goalCompletion));
      } catch (err) {
        if (!cancelled) {
          console.error("Failed to load FitnessDB data", err);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleAdd(ex: Exercise) {
    const now = Date.now();
    const workout: WorkoutItem = {
      id: crypto.randomUUID(),
      name: ex.name,
      duration: `${ex.duration} min`,
      calories: ex.calories,
      type: ex.type,
      intensity: ex.intensity,
      notes: ex.notes,
      createdAt: now,
      updatedAt: now,
    };
    const updatedWorkouts = [workout, ...currentWorkouts];
    setCurrentWorkouts(updatedWorkouts);

    const db = dbRef.current;
    db
      .upsertWorkout(workout)
      .then(() => {
        const weeklyData = buildWeeklyActivitySeries(todayStats, updatedWorkouts);
        if (weeklyData.length) {
          setWeeklyActivity(weeklyData);
        }
        if (!goalRecords.length) return goalRecords;
        return syncGoalProgress({
          db,
          goals: goalRecords,
          stats: todayStats,
          workouts: updatedWorkouts,
        });
      })
      .then((synced) => {
        if (synced && synced.length) {
          setGoalRecords(synced);
          setGoalSummaries(synced.map(materializeGoalSummary));
        }
      })
      .catch((err) => console.error("Failed to save workout", err));
  }

  const logo = (
    <a href={navItems[0].href} className="inline-flex items-center gap-2">
      <div className="w-9 h-9 rounded-2xl grad-purple-pink grid place-items-center">
        <Activity className="w-5 h-5 text-white" />
      </div>
      <span className="t-h5">FitTrack</span>
    </a>
  );

  const items = navItems.map((item) =>
    item.label === "Dashboard" ? { ...item, active: true } : item,
  );

  const right = (
    <button className="btn btn-ghost size-10 rounded-full" aria-label="Account">
      <User className="w-5 h-5" />
    </button>
  );

  return (
    <>
      <TopNav logo={logo} items={items} right={right} />

      <div className="mb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-muted bg-clip-text text-transparent">
              Fitness Dashboard
            </h1>
            <p className="text-muted text-sm">Track your progress and crush your goals</p>
          </div>

          <Button className="gap-2" onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4" /> Add Exercise
          </Button>
        </div>
      </div>

      <Row cols={4}>
        {statCards.map((card, index) => (
          <Column key={index}>
            <StatCard
              icon={<span className="inline-flex items-center gap-1">{card.icon}</span>}
              value={card.value}
              label={card.label}
              change={
                <span
                  className={cn(
                    "inline-flex items-center gap-1 text-sm font-semibold",
                    card.isUp ? "text-success" : "text-danger",
                  )}
                >
                  {card.isUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {card.change}
                </span>
              }
              gradient={card.gradient}
            />
          </Column>
        ))}
      </Row>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Panel className="lg:col-span-2">
          <SectionHeader title="Weekly Activity" meta={<span>Last 7 days</span>} />
          <BarsMiniChart data={weeklyActivity} tokenClass="grad-purple-pink" />
        </Panel>

        <Panel>
          <SectionHeader title="Today's Goals" />
          <div className="space-y-5">
            {goalSummaries.map((goal, index) => (
              <Goal
                key={index}
                label={goal.label}
                value={goal.value}
                max={goal.max}
                variant={goal.variant}
                unit={goal.unit}
              />
            ))}
          </div>
        </Panel>
      </div>

      <Panel className="mt-6">
        <SectionHeader title="Recent Workouts" />
        <div className="space-y-3">
          {currentWorkouts.map((workout, index) => (
            <div
              key={workout.id ?? index}
              className="flex items-center justify-between p-4 bg-surface/50 border border-border rounded-xl"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl grad-purple-pink flex items-center justify-center">
                  <Dumbbell className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-semibold mb-1">{workout.name}</div>
                  <div className="text-sm text-muted">{workout.type}</div>
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm">
                <div className="text-right">
                  <div className="text-muted">Duration</div>
                  <div className="font-semibold">{workout.duration}</div>
                </div>
                <div className="text-right">
                  <div className="text-muted">Calories</div>
                  <div className="font-semibold">{workout.calories}</div>
                </div>
                <Badge data-intensity={workout.intensity as any}>{workout.intensity}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <AddExerciseDialog open={open} onOpenChange={setOpen} onSubmit={handleAdd} />
    </>
  );
}

const goalTypeMeta: Record<string, { unit: string; variant: GoalVariant }> = {
  Minutes: { unit: "min", variant: "brand" },
  Calories: { unit: "kcal", variant: "danger" },
  Workouts: { unit: "", variant: "info" },
  Water: { unit: "glasses", variant: "info" },
  Steps: { unit: "", variant: "success" },
};

function materializeGoalSummary(goal: GoalItem) {
  const meta = goalTypeMeta[goal.type] ?? goalTypeMeta.Minutes;
  return {
    label: goal.label,
    value: goal.value,
    max: goal.max,
    variant: (goal.variant as GoalVariant) ?? meta.variant,
    unit: goal.unit ?? meta.unit,
  };
}

function calculateGoalCompletion(goals: GoalItem[]): GoalCompletion | null {
  const tracked = goals.filter((goal) => goal.max > 0);
  if (!tracked.length) return null;
  const completed = tracked.filter((goal) => goal.value >= goal.max).length;
  return { completed, total: tracked.length, percent: (completed / tracked.length) * 100 };
}

function normalizeLabelKey(label: string) {
  return label.trim().toLowerCase().replace(/\s+/g, " ");
}

function toYYYYMMDDLocal(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function seedDefaultStats(db: ReturnType<typeof createFitnessDB>) {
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

async function seedDefaultWorkouts(db: ReturnType<typeof createFitnessDB>) {
  await db.seedWorkouts(
    defaultWorkoutSeed.map((workout) => ({
      ...workout,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })),
  );
  return db.listWorkouts();
}

function buildStatCards(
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

function createSeedFallbackCard(seed: (typeof defaultStatSeed)[number]): StatCardWithTrend {
  const Icon = iconLookup[seed.iconKey] ?? Activity;
  return {
    label: seed.label,
    value: seed.value,
    change: seed.change,
    gradient: seed.gradient,
    icon: <Icon className="w-6 h-6" />,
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
    gradient: (record.gradient ?? "grad-purple-pink") as (typeof fallbackStats)[number]["gradient"],
    icon: <Icon className="w-6 h-6" />,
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
    icon: <Target className="w-6 h-6" />,
    isUp,
  };
}

function computeTrend(current: number, previous: number) {
  if (!Number.isFinite(previous) || previous === 0) {
    return {
      text: `${current >= 0 ? "+" : ""}${current.toFixed(1)}%`,
      isUp: current >= 0,
    };
  }
  const diff = current - previous;
  const percent = (diff / previous) * 100;
  return {
    text: `${diff >= 0 ? "+" : ""}${percent.toFixed(1)}%`,
    isUp: diff >= 0,
  };
}

interface SyncGoalArgs {
  db: ReturnType<typeof createFitnessDB>;
  goals: GoalItem[];
  stats: StatRecord[];
  workouts: WorkoutItem[];
}

async function syncGoalProgress({ db, goals, stats, workouts }: SyncGoalArgs) {
  if (!goals.length) return goals;

  const statsMap = new Map(
    stats.map((record) => [normalizeLabelKey(record.label), extractNumericValue(record.value) ?? 0]),
  );
  const workoutSummary = summarizeWorkouts(workouts);
  const updates: GoalItem[] = [];

  const nextGoals = goals.map((goal) => {
    const derived = deriveGoalValue(goal, statsMap, workoutSummary);
    if (derived == null) return goal;
    const max = goal.max > 0 ? goal.max : derived;
    const clamped = Math.min(Math.max(derived, 0), max);
    if (clamped <= goal.value) return goal;
    const updated = { ...goal, value: clamped, updatedAt: Date.now() };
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

function buildWeeklyActivitySeries(stats: StatRecord[], workouts: WorkoutItem[]) {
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
