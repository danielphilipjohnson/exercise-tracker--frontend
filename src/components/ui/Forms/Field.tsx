import type { ReactNode } from "react";
import { cn } from "../../../lib/cn";
import { Label } from "./Label";

export function Field({
  label,
  htmlFor,
  hint,
  children,
  className,
  id,
}: {
  label: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  className?: string;
  children: ReactNode;
  id?: string;
}) {
  const inputId = id || htmlFor;
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={inputId}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}
