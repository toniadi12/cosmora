import { CheckCircle2, PlayCircle, Lock } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Module, LessonState } from "@/types";

interface CurriculumProps {
  modules: Module[];
  variant?: "light" | "dark";
}

const stateIcon: Record<LessonState, typeof CheckCircle2> = {
  completed: CheckCircle2,
  active: PlayCircle,
  locked: Lock,
};

export function Curriculum({ modules, variant = "light" }: CurriculumProps) {
  const dark = variant === "dark";

  return (
    <div className="space-y-5">
      {modules.map((module, i) => (
        <div key={module.id}>
          <h3
            className={cn(
              "mb-2 text-[11px] font-semibold uppercase tracking-[0.5px]",
              dark ? "text-white-off/40" : "text-text-tertiary",
            )}
          >
            Modul {i + 1} · {module.title}
          </h3>
          <div className="space-y-1">
            {module.lessons.map((lesson) => {
              const Icon = stateIcon[lesson.state];
              const active = lesson.state === "active";
              const locked = lesson.state === "locked";

              return (
                <div
                  key={lesson.id}
                  className={cn(
                    "flex items-center gap-3 rounded-[10px] px-3 py-2.5",
                    active && (dark ? "bg-white-off/[0.08]" : "bg-surface-light"),
                    locked && "opacity-50",
                  )}
                >
                  <Icon
                    size={18}
                    className={cn(
                      lesson.state === "completed" && "text-forest-mid",
                      active && (dark ? "text-white-off" : "text-forest-dark"),
                      locked && (dark ? "text-white-off/40" : "text-text-tertiary"),
                    )}
                  />
                  <span
                    className={cn(
                      "flex-1 text-sm",
                      dark ? "text-white-off/80" : "text-forest-dark",
                      active && "font-semibold",
                    )}
                  >
                    {lesson.title}
                  </span>
                  <span className={cn("text-xs", dark ? "text-white-off/40" : "text-text-tertiary")}>
                    {lesson.duration}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
