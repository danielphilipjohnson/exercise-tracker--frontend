import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

export function SectionHeader({
  title,
  meta,
  className,
}: {
  title: ReactNode;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between mb-4", className)}>
      <h2 className="section-title">{title}</h2>
      {meta && <div className="section-meta">{meta}</div>}
    </div>
  );
}
