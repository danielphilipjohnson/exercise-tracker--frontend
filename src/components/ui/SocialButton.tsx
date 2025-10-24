import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import type { ButtonHTMLAttributes, ReactNode } from "react";

const socialVariants = cva(
  "w-full border border-border rounded-xl transition-colors \
   bg-surface-2/60 hover:bg-surface-2 focus-visible:outline-none \
   focus-visible:[box-shadow:0_0_0_3px_hsl(var(--ring)/.35),0_0_0_6px_hsl(var(--ring-offset)/.9)]",
  {
    variants: {
      orientation: {
        vertical: "py-5",
        horizontal: "py-3 px-4",
      },
    },
    defaultVariants: { orientation: "horizontal" },
  },
);

const stack = cva("flex items-center", {
  variants: {
    orientation: {
      vertical: "flex-col gap-2",
      horizontal: "flex-row justify-center gap-2",
    },
  },
  defaultVariants: { orientation: "horizontal" },
});

export interface SocialButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof socialVariants> {
  icon: ReactNode;
}

export function SocialButton({
  icon,
  children,
  orientation,
  className,
  ...props
}: SocialButtonProps) {
  return (
    <button
      className={cn(socialVariants({ orientation }), className)}
      {...props}
    >
      <span className={stack({ orientation })}>
        <span aria-hidden className="text-foreground/90">
          {icon}
        </span>
        <span className="font-semibold">{children}</span>
      </span>
    </button>
  );
}
