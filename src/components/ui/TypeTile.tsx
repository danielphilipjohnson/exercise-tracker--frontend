import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type Variant = "cardio" | "strength" | "flexibility" | "sports";
const variantClass: Record<Variant, string> = {
  cardio: "grad-blue-cyan",
  strength: "grad-purple-pink",
  flexibility: "grad-green-emerald",
  sports: "grad-orange-red",
};

export function TypeTile({
  id,
  label,
  icon,
  selected,
  onSelect,
  variant,
}: {
  id: string;
  label: string;
  icon: ReactNode;
  selected: boolean;
  onSelect: (id: string) => void;
  variant: Variant;
}) {
  const labelId = `${id}-label`;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected ? "true" : "false"}
      aria-labelledby={labelId}
      tabIndex={selected ? 0 : -1}
      onClick={() => onSelect(id)}
      data-variant={variant}
      data-state={selected ? "selected" : undefined}
      className={cn(
        "p-4 rounded-xl border-2 transition-all text-center",
        selected
          ? cn("border-transparent", variantClass[variant])
          : "border-border bg-surface/50 hover:border-[color:var(--color-input-border-hover)]",
      )}
    >
      <div className="text-3xl mb-2">{icon}</div>
      <div id={labelId} className="text-sm font-semibold">
        {label}
      </div>
    </button>
  );
}
