import { cn } from "../../lib/cn";

export type ProgressBarVariant =
  | "brand"
  | "success"
  | "warning"
  | "danger"
  | "info";

const fills: Record<ProgressBarVariant, string> = {
  brand: "bg-brand",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
};

export interface ProgressBarProps {
  value: number;
  max?: number;
  variant?: ProgressBarVariant;
  label?: string;
  className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  variant = "brand",
  label,
  className,
}: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div aria-label={label} className={cn("w-full", className)}>
      <div className="h-2 bg-surface-3 rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full", fills[variant])}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
