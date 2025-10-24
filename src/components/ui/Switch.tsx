import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const track = cva(
  [
    "relative inline-flex shrink-0 items-center rounded-full border transition-colors",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-focus",
    "data-[disabled=true]:opacity-50 data-[disabled=true]:cursor-not-allowed",
  ],
  {
    variants: {
      size: {
        sm: "h-5 w-9",
        md: "h-6 w-11",
        lg: "h-8 w-14",
      },
      state: {
        off: "bg-surface-3 border-border",
        on: "bg-brand border-transparent",
      },
    },
    defaultVariants: { size: "md", state: "off" },
  },
);

const thumb = cva(
  [
    "absolute top-0.5 left-0.5 rounded-full bg-white shadow-sm",
    "transition-transform will-change-transform",
  ],
  {
    variants: {
      size: {
        sm: "size-4",
        md: "size-5",
        lg: "size-7",
      },
      state: {
        off: "translate-x-0",
        // translate distances tuned to track widths
        on: "", // set per-size below
      },
    },
    defaultVariants: { size: "md", state: "off" },
  },
);

// per-size translate distances
const onTranslateBySize: Record<
  NonNullable<VariantProps<typeof track>["size"]>,
  string
> = {
  sm: "translate-x-4",
  md: "translate-x-5",
  lg: "translate-x-7",
};

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange">,
    VariantProps<typeof track> {
  /** Controlled state */
  checked?: boolean;
  /** Uncontrolled initial state */
  defaultChecked?: boolean;
  /** Change handler (receives next boolean) */
  onCheckedChange?: (checked: boolean) => void;
  /** Disable interactions */
  disabled?: boolean;
  /** Provide an accessible label if there’s no visible text label nearby */
  "aria-label"?: string;
  /** Id for associating with external <label htmlFor> if you want */
  id?: string;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      defaultChecked,
      onCheckedChange,
      disabled,
      size = "md",
      className,
      id,
      "aria-label": ariaLabel,
      ...rest
    },
    ref,
  ) => {
    // Controlled/uncontrolled
    const isControlled = typeof checked === "boolean";
    const [internal, setInternal] = React.useState(!!defaultChecked);
    const isOn = isControlled ? (checked as boolean) : internal;

    const setOn = (next: boolean) => {
      if (!isControlled) setInternal(next);
      onCheckedChange?.(next);
    };

    const toggle = () => {
      if (disabled) return;
      setOn(!isOn);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        toggle();
      }
    };

    const state: "on" | "off" = isOn ? "on" : "off";

    return (
      <button
        ref={ref}
        id={id}
        type="button"
        role="switch"
        aria-checked={isOn}
        aria-label={ariaLabel}
        data-state={state}
        data-disabled={disabled ? "true" : undefined}
        disabled={disabled}
        onClick={toggle}
        onKeyDown={onKeyDown}
        className={cn(track({ size, state }), className)}
        {...rest}
      >
        <span
          aria-hidden="true"
          className={cn(
            thumb({ size, state }),
            isOn && onTranslateBySize[size],
          )}
        />
      </button>
    );
  },
);

Switch.displayName = "Switch";
