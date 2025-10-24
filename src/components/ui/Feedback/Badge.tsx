import type { HTMLAttributes } from "react";
import { cn } from "../../../lib/cn";

type Variant = "neutral" | "success" | "warning" | "danger" | "info";

const map: Record<Variant, string> = {
  neutral: "bg-surface-3 text-subtle",
  success: "bg-success/20 text-success",
  warning: "bg-warning/20 text-warning",
  danger: "bg-danger/20 text-danger",
  info: "bg-info/20 text-info",
};

export function Badge({
  variant = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return <span className={cn("badge", map[variant], className)} {...props} />;
}
