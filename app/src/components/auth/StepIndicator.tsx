import { cn } from "@/lib/cn";
import { Check } from "lucide-react";

interface StepIndicatorProps {
  steps: string[];
  current: number;
}

export function StepIndicator({ steps, current }: StepIndicatorProps) {
  return (
    <div className="mb-6 flex items-center">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;

        return (
          <div key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-full text-xs font-bold transition-colors",
                  done && "bg-white-off text-forest-dark",
                  active && "border-2 border-white-off text-white-off",
                  !done && !active && "border border-white-off/20 text-white-off/40",
                )}
              >
                {done ? <Check size={15} /> : i + 1}
              </div>
              <span
                className={cn(
                  "text-[10px] font-semibold uppercase tracking-wide",
                  active || done ? "text-white-off/70" : "text-white-off/30",
                )}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "mx-2 mb-5 h-px flex-1 transition-colors",
                  done ? "bg-white-off/60" : "bg-white-off/15",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
