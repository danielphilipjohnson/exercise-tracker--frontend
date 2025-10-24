import { cn } from "../../lib/cn";

export function BarsMiniChart({
  data,
  className,
  tokenClass = "grad-purple-pink",
}: {
  data: Array<{ label: string; value: number }>;
  className?: string;
  tokenClass?: string; // your grad-* class
}) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div
      className={cn(
        "flex items-end justify-between gap-3 select-none",
        className,
      )}
      style={{ height: 256 }} // fixed chart height
      role="list"
      aria-label="Weekly activity"
    >
      {data.map((d, i) => {
        const h = (d.value / max) * 100;
        return (
          <div
            key={i}
            className="flex-1 min-w-0 flex flex-col items-center gap-3 h-full" // ← add h-full
            role="listitem"
            aria-label={`${d.label}: ${d.value}`}
          >
            <div className="w-full flex-1 flex items-end h-full">
              {" "}
              {/* ← add h-full */}
              <div
                className={cn(
                  "relative w-full cursor-pointer group transition-[height] duration-300 ease-out rounded-lg",
                  "bg-gradient-to-t", // ensure gradient direction
                  tokenClass, // e.g. grad-purple-pink
                )}
                style={{ height: `${h}%` }} // now % has a base height
              >
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface px-2 py-1 rounded text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {d.value}
                </div>
              </div>
            </div>
            <div className="text-sm text-muted font-medium truncate">
              {d.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
