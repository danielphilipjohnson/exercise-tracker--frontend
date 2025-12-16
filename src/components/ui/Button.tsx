import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";

const buttonVariants = cva(
  // base
  "inline-flex items-center justify-center font-semibold rounded-xl transition \
   [transition-property:transform,filter,box-shadow] duration-200 \
   shadow-[0_1px_2px_hsl(0_0%_0%/.15)] disabled:opacity-60 disabled:pointer-events-none \
   focus-visible:outline-none focus-visible:[box-shadow:0_0_0_3px_hsl(var(--ring)/.35),0_0_0_6px_hsl(var(--ring-offset)/.9)]",
  {
    variants: {
      variant: {
        gradientBrand:
          "text-white bg-gradient-to-r from-[var(--color-btn-brand-from)] to-[var(--color-btn-brand-to)] hover:brightness-105 hover:-translate-y-[1px]",
        gradientMagenta:
          "text-white bg-gradient-to-r from-[var(--grad-purple)] to-[var(--grad-pink)] hover:brightness-105 hover:-translate-y-[1px]",
        solid:
          "text-white bg-brand hover:brightness-105 hover:-translate-y-[1px]",
        ghost:
          "bg-surface-2/60 border border-border text-foreground hover:bg-surface-2",
        outline:
          "bg-transparent border border-border text-foreground hover:bg-[hsl(var(--surface)/.4)]",
      },
      size: {
        sm: "px-3 py-2 text-sm rounded-lg",
        md: "px-4 py-3",
        lg: "px-5 py-4 text-base rounded-2xl",
        icon: "w-10 h-10 rounded-full p-0",
      },
      fullWidth: {
        true: "w-full",
      },
    },
    defaultVariants: {
      variant: "gradientBrand",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      leftIcon,
      rightIcon,
      loading,
      children,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        className={cn(
          "relative",
          buttonVariants({ variant, size, fullWidth }),
          className,
        )}
        disabled={props.disabled || loading}
        {...props}
      >
        {/* loader keeps width stable */}
        {loading && (
          <svg
            className="absolute animate-spin h-5 w-5 text-white"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle
              className="opacity-20"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              d="M22 12a10 10 0 00-10-10"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        )}
        <span
          className={cn(
            "inline-flex items-center gap-2",
            loading && "opacity-0",
          )}
        >
          {leftIcon}
          {children}
          {rightIcon}
        </span>
      </button>
    );
  },
);
Button.displayName = "Button";
