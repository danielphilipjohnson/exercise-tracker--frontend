import { cn } from "../../lib/cn";

export function Tabs({
  tabs,
  value,
  onChange,
  className,
}: {
  tabs: Array<{ id: string; label: string }>;
  value: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={cn("grid grid-cols-2 border-b border-border", className)}
    >
      {tabs.map((t) => {
        const sel = t.id === value;
        return (
          <button
            key={t.id}
            role="tab"
            aria-selected={sel}
            data-pressed={sel ? "true" : undefined}
            className="py-4 font-semibold transition-all data-[pressed=true]:bg-surface-2/60"
            onClick={() => onChange(t.id)}
          >
            <span className={sel ? "text-foreground" : "text-muted"}>
              {t.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
