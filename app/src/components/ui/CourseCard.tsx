import { cn } from "@/lib/cn";
import { ProgressBar } from "./ProgressBar";
import type { Course } from "@/types";

interface CourseCardProps {
  course: Course;
  className?: string;
}

export function CourseCard({ course, className }: CourseCardProps) {
  const { title, category, thumbnail, progress, duration } = course;

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[14px] border border-border-mid bg-white-off",
        className,
      )}
    >
      <div className="relative h-[90px]" style={{ backgroundColor: thumbnail }}>
        <span className="absolute left-3 top-3 rounded-[4px] bg-white-off/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white-off">
          {category}
        </span>
      </div>

      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold text-forest-dark">{title}</h3>
        </div>
        <p className="text-xs text-text-tertiary">{duration}</p>
        {progress !== undefined && <ProgressBar value={progress} showLabel />}
      </div>
    </div>
  );
}
