"use client";

import { cn } from "@/lib/cn";

interface FilterTabsProps {
  options: string[];
  active: string;
  onChange: (value: string) => void;
}

export function FilterTabs({ options, active, onChange }: FilterTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option}
          onClick={() => onChange(option)}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
            active === option
              ? "bg-forest-dark text-white-off"
              : "border border-border-mid bg-white-off text-text-secondary hover:bg-surface-light",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
