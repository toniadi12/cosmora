import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

type Variant =
  | "published"
  | "draft"
  | "overdue"
  | "enterprise"
  | "business"
  | "mono";

interface BadgeProps {
  variant?: Variant;
  children: ReactNode;
  className?: string;
}

const variants: Record<Variant, string> = {
  published: "bg-border-light text-forest-dark",
  draft: "bg-border-light text-text-tertiary",
  overdue: "bg-surface-light text-text-secondary",
  enterprise: "bg-forest-dark text-white-off",
  business: "bg-forest-mid/10 text-forest-mid",
  mono: "bg-text-tertiary/[0.18] text-text-tertiary font-mono text-[9px] tracking-[2px]",
};

export function Badge({ variant = "published", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[5px] px-2 py-1 text-[11px] font-semibold uppercase",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
