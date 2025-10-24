import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

const rowVariants = cva("grid gap-4 mb-8", {
  variants: {
    cols: {
      1: "grid-cols-1",
      2: "grid-cols-1 md:grid-cols-2",
      3: "grid-cols-1 md:grid-cols-3",
      4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
    },
  },
  defaultVariants: {
    cols: 4,
  },
});

export const Row = ({
  children,
  cols,
}: {
  children: ReactNode;
  cols?: VariantProps<typeof rowVariants>["cols"];
}) => <div className={cn(rowVariants({ cols }))}>{children}</div>;
