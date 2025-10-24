import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

type Align = "center" | "start" | "end";
type Tone = "muted" | "subtle" | "brand";

const toneText: Record<Tone, string> = {
  muted: "text-muted",
  subtle: "text-subtle",
  brand: "text-brand",
};
const toneBorder: Record<Tone, string> = {
  muted: "border-border",
  subtle: "border-border/70",
  brand: "border-brand/40",
};

export function Divider({
  children,
  align = "center",
  tone = "muted",
  className,
  inset = false,
  labelClassName,
  lineClassName,
}: {
  /** Text inside the divider */
  children: ReactNode;
  /** start | center | end (default center) */
  align?: Align;
  /** muted | subtle | brand (default muted) */
  tone?: Tone;
  /** Extra classes on the wrapper */
  className?: string;
  /** Add horizontal inset (mx-6) */
  inset?: boolean;
  /** Extra classes for the label chip */
  labelClassName?: string;
  /** Extra classes for the horizontal line */
  lineClassName?: string;
}) {
  return (
    <div className={cn("relative my-4", inset && "mx-6", className)}>
      {/* line */}
      <div className="absolute inset-0 flex items-center" aria-hidden="true">
        <div
          className={cn("w-full border-t", toneBorder[tone], lineClassName)}
        />
      </div>

      {/* label */}
      <div
        className={cn(
          "relative flex text-sm",
          align === "center"
            ? "justify-center"
            : align === "start"
              ? "justify-start"
              : "justify-end",
        )}
      >
        <span
          className={cn(
            "px-3 bg-background rounded",
            "leading-none", // avoid vertical jitter
            toneText[tone],
            labelClassName,
          )}
        >
          {children}
        </span>
      </div>
    </div>
  );
}
