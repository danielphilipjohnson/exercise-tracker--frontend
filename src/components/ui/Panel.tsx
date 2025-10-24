import type { HTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export type PanelProps = HTMLAttributes<HTMLDivElement> & {
  hover?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
};
const pad = { none: "", sm: "p-3", md: "p-6", lg: "p-8" } as const;

export function Panel({
  className,
  hover = true,
  padding = "md",
  ...props
}: PanelProps) {
  return (
    <div
      className={cn("panel", hover && "panel-hover", pad[padding], className)}
      {...props}
    />
  );
}
