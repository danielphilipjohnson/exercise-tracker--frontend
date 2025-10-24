import type { ButtonHTMLAttributes } from "react";
import { cn } from "../../lib/cn";

export function IconButton({
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn("btn btn-ghost w-10 h-10 p-0 aspect-square", className)}
      {...props}
    />
  );
}
