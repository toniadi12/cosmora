import { cn } from "@/lib/cn";

interface ProgressBarProps {
  value: number;
  showLabel?: boolean;
  className?: string;
}

/* Fill color follows completion tier per design spec */
function fillColor(value: number) {
  if (value >= 70) return "bg-forest-dark";
  if (value >= 40) return "bg-text-secondary";
  return "bg-text-tertiary";
}

export function ProgressBar({ value, showLabel, className }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border-light">
        <div
          className={cn("h-full rounded-full transition-[width] duration-500", fillColor(clamped))}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-text-secondary tabular-nums">{clamped}%</span>
      )}
    </div>
  );
}
