import type { ApiModuleDetail, Module, LessonState } from "@/types";

/* State per lesson dari daftar lesson yang sudah selesai (tracking per-lesson).
   Lesson pertama yang belum selesai = aktif, sisanya terkunci. */
export function toCurriculum(modules: ApiModuleDetail[], completedLessonIds: string[]): Module[] {
  const done = new Set(completedLessonIds);
  let activeFound = false;

  return modules.map((m) => ({
    id: m.id,
    title: m.title,
    lessons: m.lessons.map((l) => {
      let state: LessonState;
      if (done.has(l.id)) {
        state = "completed";
      } else if (!activeFound) {
        state = "active";
        activeFound = true;
      } else {
        state = "locked";
      }
      return { id: l.id, title: l.title, duration: `${l.durationMin} mnt`, state };
    }),
  }));
}

/* Lesson aktif (pertama yang belum selesai) untuk player */
export function activeLessonOf(modules: ApiModuleDetail[], completedLessonIds: string[]) {
  const done = new Set(completedLessonIds);
  const flat = modules.flatMap((m, mi) =>
    m.lessons.map((l) => ({ ...l, moduleIndex: mi, moduleTitle: m.title })),
  );
  if (flat.length === 0) return null;
  const next = flat.find((l) => !done.has(l.id)) ?? flat[flat.length - 1];
  return { lesson: next, done: done.size, total: flat.length };
}
