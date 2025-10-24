import React from "react";
import { cn } from "../../../lib/cn";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input ref={ref} className={cn("input py-3 px-4", className)} {...props} />
));

Input.displayName = "Input";
