import type { LabelHTMLAttributes } from "react";
import { cn } from "../../../lib/cn";

export function Label({
  className,
  children,
  ...props
}: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "block text-sm font-semibold mb-2 inline-flex items-center gap-2 text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </label>
  );
}
