import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn";

const columnVariants = cva("", {
  variants: {
    span: {
      1: "col-span-1",
      2: "col-span-2",
      3: "col-span-3",
      4: "col-span-4",
    },
  },
  defaultVariants: {
    span: 1,
  },
});

export const Column = ({
  children,
  span,
}: {
  children: ReactNode;
  span?: VariantProps<typeof columnVariants>["span"];
}) => <div className={cn(columnVariants({ span }))}>{children}</div>;
