import { cn } from "@/lib/cn";
import { forwardRef, type InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label htmlFor={id} className="text-xs font-semibold text-text-secondary">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            "h-10 rounded-[8px] border border-border-mid bg-white-off px-3 text-sm text-forest-dark placeholder:text-text-tertiary",
            "focus:border-forest-mid focus:outline-none focus:ring-2 focus:ring-forest-mid/15",
            error && "border-text-secondary",
            className,
          )}
          {...props}
        />
        {error && <span className="text-xs text-text-secondary">{error}</span>}
      </div>
    );
  },
);

Input.displayName = "Input";
