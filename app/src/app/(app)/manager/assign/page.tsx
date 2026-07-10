"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { SectionHeader, Button, FilterTabs, Avatar } from "@/components/ui";
import { coursesApi, usersApi, enrollmentsApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

const targets = ["Semua Tim", "Pilih Manual"];

function formatDuration(min: number) {
  const h = Math.floor(min / 60);
  return h > 0 ? `${h}h ${min % 60}m` : `${min}m`;
}

export default function AssignCourse() {
  const { data: courses } = useApi(() => coursesApi.list());
  const { data: team } = useApi(() => usersApi.team());

  const [selected, setSelected] = useState<string[]>([]);
  const [target, setTarget] = useState(targets[0]);
  const [picked, setPicked] = useState<string[]>([]);
  const [dueAt, setDueAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const published = (courses ?? []).filter((c) => c.status === "published");
  const targetIds = target === "Semua Tim" ? (team ?? []).map((m) => m.id) : picked;

  const toggleCourse = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const togglePicked = (id: string) =>
    setPicked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  async function assignNow() {
    setBusy(true);
    setResult(null);
    try {
      let total = 0;
      for (const courseId of selected) {
        const res = await enrollmentsApi.assign(courseId, targetIds, dueAt || undefined);
        total += res.assigned;
      }
      setResult(`${total} penugasan dibuat untuk ${targetIds.length} anggota. Duplikat dilewati.`);
      setSelected([]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Assign Kursus" subtitle="Tugaskan kursus ke anggota tim." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-text-tertiary">
            Pilih Kursus
          </h2>
          {published.length === 0 && (
            <p className="text-sm text-text-tertiary">Belum ada kursus published.</p>
          )}
          {published.map((course) => {
            const checked = selected.includes(course.id);
            return (
              <button
                key={course.id}
                onClick={() => toggleCourse(course.id)}
                className={cn(
                  "flex w-full items-center gap-4 rounded-[12px] border bg-white-off p-4 text-left transition-colors",
                  checked ? "border-forest-dark" : "border-border-mid hover:bg-surface-light",
                )}
              >
                <span
                  className={cn(
                    "grid h-5 w-5 shrink-0 place-items-center rounded-[5px] border",
                    checked ? "border-forest-dark bg-forest-dark" : "border-border-mid",
                  )}
                >
                  {checked && <Check size={13} className="text-white-off" />}
                </span>
                <div
                  className="h-10 w-14 shrink-0 rounded-[8px]"
                  style={{ backgroundColor: course.thumbnail }}
                />
                <div>
                  <p className="text-sm font-semibold text-forest-dark">{course.title}</p>
                  <p className="text-xs text-text-tertiary">
                    {course.category} · {formatDuration(course.durationMin)}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <aside className="lg:sticky lg:top-[76px] lg:self-start">
          <div className="space-y-5 rounded-[14px] border border-border-mid bg-white-off p-5">
            <p className="text-sm font-semibold text-forest-dark">
              {selected.length} kursus dipilih
            </p>

            <div>
              <label className="mb-2 block text-xs font-semibold text-text-secondary">
                Target Audience
              </label>
              <FilterTabs options={targets} active={target} onChange={setTarget} />
            </div>

            {target === "Pilih Manual" && (
              <div className="space-y-2">
                {(team ?? []).map((m) => {
                  const checked = picked.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      onClick={() => togglePicked(m.id)}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-[10px] border p-2.5 text-left transition-colors",
                        checked ? "border-forest-dark" : "border-border-mid hover:bg-surface-light",
                      )}
                    >
                      <span
                        className={cn(
                          "grid h-4.5 w-4.5 shrink-0 place-items-center rounded-[5px] border",
                          checked ? "border-forest-dark bg-forest-dark" : "border-border-mid",
                        )}
                      >
                        {checked && <Check size={11} className="text-white-off" />}
                      </span>
                      <Avatar name={m.name} size={26} />
                      <span className="text-sm font-medium text-forest-dark">{m.name}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div>
              <label className="mb-2 block text-xs font-semibold text-text-secondary">
                Deadline (opsional)
              </label>
              <input
                type="date"
                value={dueAt}
                onChange={(e) => setDueAt(e.target.value)}
                className="h-10 w-full rounded-[8px] border border-border-mid bg-white-off px-3 text-sm text-forest-dark focus:border-forest-mid focus:outline-none"
              />
            </div>

            <Button
              variant="primary"
              fullWidth
              onClick={assignNow}
              disabled={busy || selected.length === 0 || targetIds.length === 0}
            >
              {busy ? "Menugaskan..." : "Assign Sekarang"}
            </Button>
            {result && <p className="text-xs font-medium text-forest-mid">{result}</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
