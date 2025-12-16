import React from "react";
import { Plus, TrendingDown, TrendingUp, Dumbbell } from "lucide-react";

import { Button, Row, Column, StatCard, Panel, SectionHeader, BarsMiniChart, Goal, Badge } from "../../ui";
import { cn } from "../../../lib/cn";
import type { GoalSummary, StatCardWithTrend, WeeklyActivityPoint } from "./types";
import type { WorkoutItem } from "../../../lib/fitnessdb";

export function DashboardHero({ onAddExercise }: { onAddExercise: () => void }) {
  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-muted bg-clip-text text-transparent">
          Fitness Dashboard
        </h1>
        <p className="text-muted text-sm">Track your progress and crush your goals</p>
      </div>

      <Button className="gap-2" onClick={onAddExercise}>
        <Plus className="w-4 h-4" /> Add Exercise
      </Button>
    </section>
  );
}

export function StatCardsSection({ statCards }: { statCards: StatCardWithTrend[] }) {
  return (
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
  );
}

export function ActivityAndGoalsSection({
  weeklyActivity,
  goals,
}: {
  weeklyActivity: WeeklyActivityPoint[];
  goals: GoalSummary[];
}) {
  return (
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Panel className="lg:col-span-2">
        <SectionHeader title="Weekly Activity" meta={<span>Last 7 days</span>} />
        <BarsMiniChart data={weeklyActivity} tokenClass="grad-purple-pink" />
      </Panel>

      <Panel>
        <SectionHeader title="Today's Goals" />
        <div className="space-y-5">
          {goals.map((goal, index) => (
            <Goal
              key={`${goal.label}-${index}`}
              label={goal.label}
              value={goal.value}
              max={goal.max}
              variant={goal.variant}
              unit={goal.unit}
            />
          ))}
        </div>
      </Panel>
    </section>
  );
}

export function RecentWorkoutsPanel({ workouts }: { workouts: WorkoutItem[] }) {
  return (
    <Panel>
      <SectionHeader title="Recent Workouts" />
      <div className="space-y-3">
        {workouts.map((workout, index) => (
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
  );
}
