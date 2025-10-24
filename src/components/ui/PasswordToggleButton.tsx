import { Eye, EyeOff } from "lucide-react";
import { cn } from "../../lib/cn";
import type { ButtonHTMLAttributes } from "react";

export interface PasswordToggleButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** whether the password is currently visible */
  shown: boolean;
  /** called when user toggles */
  onToggle: (boolean) => void;
  /** accessible labels (optional overrides) */
  labelShow?: string; // e.g. "Show password"
  labelHide?: string; // e.g. "Hide password"
  /** icon size in tailwind (w-5 h-5 by default) */
  iconClassName?: string;
}

/**
 * Drop-in eye toggle. Place inside a parent with `relative`.
 * Defaults to absolute placement at input's right edge.
 */
export function PasswordToggleButton({
  shown,
  onToggle,
  labelShow = "Show password",
  labelHide = "Hide password",
  className,
  iconClassName = "w-5 h-5",
  ...props
}: PasswordToggleButtonProps) {
  return (
    <button
      type="button"
      aria-label={shown ? labelHide : labelShow}
      onClick={() => onToggle(!shown)}
      className={cn(
        "absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-foreground",
        "focus-visible:outline-none focus-visible:[box-shadow:0_0_0_3px_hsl(var(--ring)/.35),0_0_0_6px_hsl(var(--ring-offset)/.9)]",
        className,
      )}
      {...props}
    >
      {shown ? (
        <EyeOff className={iconClassName} />
      ) : (
        <Eye className={iconClassName} />
      )}
    </button>
  );
}
