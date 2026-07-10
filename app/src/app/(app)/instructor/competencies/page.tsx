"use client";

import { useEffect, useState } from "react";
import { Check, Save } from "lucide-react";
import { SectionHeader, Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { coursesApi, competenciesApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useAppStore } from "@/store/useAppStore";
import type { ApiCompetency, ApiCourse } from "@/types";

/* Satu kartu per kursus: pilih kompetensi yang dikembangkan lalu simpan */
function CourseMapper({ course, competencies }: { course: ApiCourse; competencies: ApiCompetency[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    coursesApi
      .getCompetencies(course.id)
      .then((ids) => active && setSelected(ids))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [course.id]);

  function toggle(id: string) {
    setSaved(false);
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function save() {
    setSaving(true);
    try {
      const rows = await coursesApi.setCompetencies(course.id, selected);
      setSelected(rows.map((r) => r.competencyId));
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-forest-dark">{course.title}</h3>
          <p className="text-xs text-text-tertiary">{course.category}</p>
        </div>
        <div className="flex items-center gap-3">
          {saved && <span className="text-xs font-medium text-forest-mid">Tersimpan</span>}
          <Button variant="primary" size="sm" onClick={save} disabled={saving || loading}>
            <Save size={14} /> {saving ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-text-tertiary">Memuat pemetaan...</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {competencies.map((c) => {
            const on = selected.includes(c.id);
            return (
              <button
                key={c.id}
                onClick={() => toggle(c.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[8px] border px-3 py-1.5 text-sm transition-colors",
                  on
                    ? "border-forest-dark bg-forest-dark text-white-off"
                    : "border-border-mid bg-surface-light text-text-secondary hover:border-forest-mid",
                )}
              >
                {on && <Check size={13} />}
                {c.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function InstructorCompetencies() {
  const currentUser = useAppStore((s) => s.currentUser);
  const { data: courses, loading: loadingCourses, error } = useApi(() => coursesApi.list());
  const { data: competencies, loading: loadingComps } = useApi(() => competenciesApi.list());

  const myCourses = (courses ?? []).filter((c) => c.instructor?.id === currentUser?.id);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SectionHeader
        title="Peta Kompetensi"
        subtitle="Petakan tiap kursus ke kompetensi yang dikembangkannya, agar rekomendasi training otomatis akurat."
      />

      {(loadingCourses || loadingComps) && (
        <p className="text-sm text-text-secondary">Memuat...</p>
      )}
      {error && <p className="text-sm text-text-secondary">{error}</p>}

      {courses && competencies && myCourses.length === 0 && (
        <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
          Belum ada kursus untuk dipetakan.
        </div>
      )}

      {competencies &&
        myCourses.map((course) => (
          <CourseMapper key={course.id} course={course} competencies={competencies} />
        ))}
    </div>
  );
}
