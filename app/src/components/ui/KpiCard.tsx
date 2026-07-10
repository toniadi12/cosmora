import { cn } from "@/lib/cn";

interface KpiCardProps {
  label: string;
  value: string | number;
  sub?: string;
  className?: string;
}

export function KpiCard({ label, value, sub, className }: KpiCardProps) {
  return (
    <div
      className={cn(
        "rounded-[14px] border border-border-mid bg-white-off p-5",
        className,
      )}
    >
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.5px] text-text-tertiary">
        {label}
      </p>
      <p className="text-[28px] font-extrabold leading-none tracking-[-1px] text-forest-dark">
        {value}
      </p>
      {sub && <p className="mt-1.5 text-xs text-text-secondary">{sub}</p>}
    </div>
  );
}
