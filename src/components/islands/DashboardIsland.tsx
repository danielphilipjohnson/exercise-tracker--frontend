import React from "react";
import { Activity, User } from "lucide-react";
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
  type StatRecord,
  type WorkoutItem,
} from "../../lib/fitnessdb";
import {
  ActivityAndGoalsSection,
  DashboardHero,
  RecentWorkoutsPanel,
  StatCardsSection,
} from "./dashboard/Sections";
import {
  DAY_MS,
  fallbackStats,
  materializeGoalSummary,
  calculateGoalCompletion,
  normalizeLabelKey,
  toYYYYMMDDLocal,
  seedDefaultStats,
  seedDefaultWorkouts,
  buildStatCards,
  buildWeeklyActivitySeries,
  syncGoalProgress,
  extractNumericValue,
} from "./dashboard/helpers";
import type {
  GoalSummary,
  StatCardWithTrend,
  WeeklyActivityPoint,
} from "./dashboard/types";

const fallbackWeeklyActivity: WeeklyActivityPoint[] = weekly;
const fallbackGoalSummaries: GoalSummary[] = fallbackGoals.map((goal) => ({ ...goal }));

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

export default function DashboardIsland() {
  const [open, setOpen] = React.useState(false);
  const [currentWorkouts, setCurrentWorkouts] = React.useState<WorkoutItem[]>(defaultWorkoutSeed);
  const [statCards, setStatCards] = React.useState<StatCardWithTrend[]>(fallbackStats);
  const [goalSummaries, setGoalSummaries] = React.useState<GoalSummary[]>(fallbackGoalSummaries);
  const [goalRecords, setGoalRecords] = React.useState<GoalItem[]>([]);
  const [todayStats, setTodayStats] = React.useState<StatRecord[]>([]);
  const [weeklyActivity, setWeeklyActivity] = React.useState<WeeklyActivityPoint[]>(fallbackWeeklyActivity);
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
          storedWorkouts = await seedDefaultWorkouts(db, defaultWorkoutSeed);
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

      <div className="space-y-8">
        <DashboardHero onAddExercise={() => setOpen(true)} />
        <StatCardsSection statCards={statCards} />
        <ActivityAndGoalsSection weeklyActivity={weeklyActivity} goals={goalSummaries} />
        <RecentWorkoutsPanel workouts={currentWorkouts} />
      </div>

      <AddExerciseDialog open={open} onOpenChange={setOpen} onSubmit={handleAdd} />
    </>
  );
}
