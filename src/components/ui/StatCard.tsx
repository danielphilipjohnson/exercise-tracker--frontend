import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export function StatCard({
  icon,
  value,
  label,
  change,
  gradient = "grad-blue-cyan",
  className,
}: {
  icon: ReactNode;
  value: ReactNode;
  label: ReactNode;
  change?: ReactNode;
  gradient?:
    | "grad-blue-cyan"
    | "grad-orange-red"
    | "grad-purple-pink"
    | "grad-green-emerald";
  className?: string;
}) {
  return (
    <div className={cn("panel p-6 panel-hover", className)}>
      <div className="flex items-start justify-between mb-4">
        <div
          className={cn(
            "w-12 h-12 rounded-xl flex items-center justify-center text-white",
            gradient,
          )}
        >
          {icon}
        </div>
        {change && (
          <span className="text-success text-sm font-semibold">{change}</span>
        )}
      </div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-muted text-sm">{label}</div>
    </div>
  );
}
