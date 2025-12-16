import type React from "react";
import type { GoalItem } from "../../../lib/fitnessdb";

export type GoalVariant = "brand" | "success" | "warning" | "danger" | "info";

export type WeeklyActivityPoint = {
  label: string;
  value: number;
};

export type GoalSummary = {
  label: string;
  value: number;
  max: number;
  variant: GoalVariant;
  unit: string;
};

export type StatGradient =
  | "grad-blue-cyan"
  | "grad-orange-red"
  | "grad-purple-pink"
  | "grad-green-emerald";

export interface StatCardWithTrend {
  label: string;
  value: string;
  change: string;
  gradient: StatGradient;
  icon: React.ReactNode;
  isUp: boolean;
}

export interface GoalCompletion {
  completed: number;
  total: number;
  percent: number;
}

export type GoalSummaryMapper = (goal: GoalItem) => GoalSummary;
