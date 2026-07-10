import { cn } from "@/lib/cn";
import { Check } from "lucide-react";

interface StepsProps {
  steps: string[];
  current: number;
}

export function Steps({ steps, current }: StepsProps) {
  return (
    <div className="flex items-center">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;

        return (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2.5">
              <div
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-full text-xs font-bold transition-colors",
                  done && "bg-forest-dark text-white-off",
                  active && "border-2 border-forest-dark text-forest-dark",
                  !done && !active && "border border-border-mid text-text-tertiary",
                )}
              >
                {done ? <Check size={15} /> : i + 1}
              </div>
              <span
                className={cn(
                  "text-sm font-semibold",
                  active || done ? "text-forest-dark" : "text-text-tertiary",
                )}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "mx-3 h-px flex-1 transition-colors",
                  done ? "bg-forest-dark" : "bg-border-mid",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
