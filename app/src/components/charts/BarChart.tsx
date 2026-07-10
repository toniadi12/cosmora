import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/cn";

interface BarDatum {
  label: string;
  value: number;
}

interface BarChartProps {
  data: BarDatum[];
  max?: number;
  suffix?: string;
  highlight?: string;
}

export function BarChart({ data, max, suffix = "", highlight }: BarChartProps) {
  const ceiling = max ?? Math.max(...data.map((d) => d.value));

  return (
    <div className="flex h-52 items-end gap-4">
      {data.map((d) => {
        const marked = d.label === highlight;
        return (
          <div key={d.label} className="flex flex-1 flex-col items-center gap-2">
            <span className="flex items-center gap-1 text-xs font-semibold text-forest-dark tabular-nums">
              {marked && <AlertTriangle size={12} className="text-text-secondary" />}
              {d.value}
              {suffix}
            </span>
            <div className="flex w-full flex-1 items-end">
              <div
                className={cn(
                  "w-full rounded-t-[6px] transition-[height]",
                  marked ? "bg-text-secondary" : "bg-forest-dark",
                )}
                style={{ height: `${(d.value / ceiling) * 100}%` }}
              />
            </div>
            <span className="text-[11px] text-text-tertiary">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}
