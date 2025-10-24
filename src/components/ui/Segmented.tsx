import { cn } from "../../lib/cn";

type Item = { id: string; label: string; variant?: "low" | "medium" | "high" };

export function Segmented({
  items,
  value,
  onChange,
  className,
}: {
  items: Item[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("segmented grid grid-cols-3", className)}>
      {items.map((it) => {
        const pressed = value === it.id;
        const v = it.variant ?? "medium";
        return (
          <button
            key={it.id}
            type="button"
            aria-pressed={pressed}
            data-variant={v}
            className="text-sm font-semibold"
            onClick={() => onChange(it.id)}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}
