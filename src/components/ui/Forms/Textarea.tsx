import React from "react";
import { cn } from "../../../lib/cn";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn("textarea resize-none", className)}
    {...props}
  />
));
Textarea.displayName = "Textarea";
