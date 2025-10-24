import {
  forwardRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";
import { PasswordToggleButton } from "./PasswordToggleButton";

export interface InputPasswordProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: ReactNode;
  inputClassName?: string;
}

export const InputPassword = forwardRef<HTMLInputElement, InputPasswordProps>(
  ({ label, className, inputClassName, ...props }, ref) => {
    const [shown, setShown] = useState(false);
    return (
      <div className={cn("space-y-2", className)}>
        {label && (
          <label className="block text-sm font-semibold">{label}</label>
        )}
        <div className="relative">
          <input
            ref={ref}
            type={shown ? "text" : "password"}
            className={cn(
              "w-full px-4 py-3 bg-surface-2/50 border border-border rounded-xl",
              "focus:outline-none focus:border-brand transition-colors",
              inputClassName,
            )}
            {...props}
          />
          <PasswordToggleButton shown={shown} onToggle={setShown} />
        </div>
      </div>
    );
  },
);
InputPassword.displayName = "InputPassword";
