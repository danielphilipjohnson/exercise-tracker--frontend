import React from "react";
import {
  Activity,
  Plus,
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
import { TopNav } from "../../components/nav/TopNav";
import {
  AddExerciseDialog,
  type Exercise,
} from "../../components/AddExerciseDialog";
import { weekly, workouts, goals } from "../../data";
import { navItems } from "../../data/navItems";

const stats = [
  {
    label: "Active Minutes",
    value: "2,847",
    change: "+12%",
    icon: <Timer className="w-6 h-6" />,
    gradient: "grad-blue-cyan" as const,
  },
  {
    label: "Calories Burned",
    value: "12,458",
    change: "+8%",
    icon: <Flame className="w-6 h-6" />,
    gradient: "grad-orange-red" as const,
  },
  {
    label: "Workouts",
    value: "34",
    change: "+23%",
    icon: <Dumbbell className="w-6 h-6" />,
    gradient: "grad-purple-pink" as const,
  },
  {
    label: "Goals Met",
    value: "89%",
    change: "+5%",
    icon: <Target className="w-6 h-6" />,
    gradient: "grad-green-emerald" as const,
  },
];

export default function DashboardIsland() {
  const [open, setOpen] = React.useState(false);
  const [currentWorkouts, setCurrentWorkouts] = React.useState(workouts);

  function handleAdd(ex: Exercise) {
    const row = {
      name: ex.name,
      duration: `${ex.duration} min`,
      calories: ex.calories,
      type: ex.type,
      intensity: ex.intensity,
    };
    setCurrentWorkouts((prev) => [row, ...prev]);
  }

  const logo = (
    <a href="/" className="inline-flex items-center gap-4">
      <div className="w-16 h-16 rounded-2xl grad-purple-pink grid place-items-center">
        <Activity className="w-8 h-8 text-white" />
      </div>
      <span className="t-h3">FitTrack</span>
    </a>
  );


  const items = navItems.map((item) =>
    item.label === "Dashboard" ? { ...item, active: true } : item,
  );

  const cta = (
    <Button
      className="hidden sm:inline-flex gap-2"
      onClick={() => setOpen(true)}
    >
      <Plus className="w-4 h-4" /> Add Exercise
    </Button>
  );

  const right = (
    <button className="btn btn-ghost size-10 rounded-full" aria-label="Account">
      <User className="w-5 h-5" />
    </button>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <TopNav logo={logo} items={items} cta={cta} right={right} />

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-muted bg-clip-text text-transparent">
                Fitness Dashboard
              </h1>
              <p className="text-muted text-sm">
                Track your progress and crush your goals
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <Row cols={4}>
        {stats.map((s, i) => (
          <Column key={i}>
            <StatCard
              icon={s.icon}
              value={s.value}
              label={s.label}
              change={
                <span className="inline-flex items-center gap-1">
                  <TrendingUp className="w-4 h-4" />
                  {s.change}
                </span>
              }
              gradient={s.gradient}
            />
          </Column>
        ))}
      </Row>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Activity */}
        <Panel className="lg:col-span-2">
          <SectionHeader
            title="Weekly Activity"
            meta={<span>Last 7 days</span>}
          />
          <BarsMiniChart data={weekly} tokenClass="grad-purple-pink" />
        </Panel>

        {/* Goals */}
        <Panel>
          <SectionHeader title="Today's Goals" />
          <div className="space-y-5">
            {goals.map((g, i) => (
              <Goal
                key={i}
                label={g.label}
                value={g.value}
                max={g.max}
                variant={g.variant}
                unit={g.unit}
              />
            ))}
          </div>
        </Panel>
      </div>

      {/* Recent Workouts */}
      <Panel className="mt-6">
        <SectionHeader title="Recent Workouts" />
        <div className="space-y-3">
          {currentWorkouts.map((w, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-4 bg-surface/50 border border-border rounded-xl"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl grad-purple-pink flex items-center justify-center">
                  <Dumbbell className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-semibold mb-1">{w.name}</div>
                  <div className="text-sm text-muted">{w.type}</div>
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm">
                <div className="text-right">
                  <div className="text-muted">Duration</div>
                  <div className="font-semibold">{w.duration}</div>
                </div>
                <div className="text-right">
                  <div className="text-muted">Calories</div>
                  <div className="font-semibold">{w.calories}</div>
                </div>
                <Badge data-intensity={w.intensity as any}>{w.intensity}</Badge>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <AddExerciseDialog
        open={open}
        onOpenChange={setOpen}
        onSubmit={handleAdd}
      />
    </div>
  );
}
