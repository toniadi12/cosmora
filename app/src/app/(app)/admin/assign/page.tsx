"use client";

import { useState } from "react";
import { Check, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { SectionHeader, Steps, Button, FilterTabs, Avatar } from "@/components/ui";
import { coursesApi, usersApi, enrollmentsApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

const steps = ["Pilih Kursus", "Target", "Deadline", "Konfirmasi"];
const audiences = ["Semua Karyawan", "Per Departemen", "Pilih Manual"];

export default function AdminAssign() {
  const { data: courses } = useApi(() => coursesApi.list());
  const { data: users } = useApi(() => usersApi.list());

  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [audience, setAudience] = useState(audiences[0]);
  const [department, setDepartment] = useState("");
  const [pickedUsers, setPickedUsers] = useState<string[]>([]);
  const [dueAt, setDueAt] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<number | null>(null);

  const learners = (users ?? []).filter((u) => u.role === "employee" || u.role === "manager");
  const departments = [...new Set(learners.map((u) => u.department).filter(Boolean))] as string[];

  const targetUserIds =
    audience === "Semua Karyawan"
      ? learners.map((u) => u.id)
      : audience === "Per Departemen"
        ? learners.filter((u) => u.department === department).map((u) => u.id)
        : pickedUsers;

  const toggleCourse = (id: string) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleUser = (id: string) =>
    setPickedUsers((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  async function assignNow() {
    setBusy(true);
    try {
      let total = 0;
      for (const courseId of selected) {
        const res = await enrollmentsApi.assign(courseId, targetUserIds, dueAt || undefined);
        total += res.assigned;
      }
      setDone(total);
    } finally {
      setBusy(false);
    }
  }

  if (done !== null) {
    return (
      <div className="mx-auto grid max-w-5xl place-items-center py-24">
        <div className="flex flex-col items-center gap-3 text-center">
          <CheckCircle2 size={44} className="text-forest-mid" />
          <h1 className="text-xl font-extrabold text-forest-dark">{done} penugasan dibuat</h1>
          <p className="text-sm text-text-secondary">
            {selected.length} kursus ditugaskan ke {targetUserIds.length} karyawan.
            Penugasan duplikat dilewati otomatis.
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              setDone(null);
              setStep(0);
              setSelected([]);
              setPickedUsers([]);
            }}
          >
            Assign Lagi
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SectionHeader title="Assign Kursus" subtitle="Tugaskan kursus ke karyawan." />

      <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
        <Steps steps={steps} current={step} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-3">
          {step === 0 &&
            (courses ?? []).map((course) => {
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
                  <div className="h-10 w-14 rounded-[8px]" style={{ backgroundColor: course.thumbnail }} />
                  <div>
                    <p className="text-sm font-semibold text-forest-dark">{course.title}</p>
                    <p className="text-xs text-text-tertiary">{course.category}</p>
                  </div>
                </button>
              );
            })}

          {step === 1 && (
            <div className="space-y-4 rounded-[12px] border border-border-mid bg-white-off p-6">
              <h3 className="text-sm font-bold text-forest-dark">Target Audience</h3>
              <FilterTabs options={audiences} active={audience} onChange={setAudience} />

              {audience === "Per Departemen" && (
                <div className="flex flex-wrap gap-2">
                  {departments.map((d) => (
                    <button
                      key={d}
                      onClick={() => setDepartment(d)}
                      className={cn(
                        "rounded-[8px] border px-3 py-1.5 text-sm transition-colors",
                        department === d
                          ? "border-forest-dark bg-forest-dark text-white-off"
                          : "border-border-mid text-text-secondary hover:bg-surface-light",
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              )}

              {audience === "Pilih Manual" && (
                <div className="space-y-2">
                  {learners.map((u) => {
                    const checked = pickedUsers.includes(u.id);
                    return (
                      <button
                        key={u.id}
                        onClick={() => toggleUser(u.id)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-[10px] border p-3 text-left transition-colors",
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
                        <Avatar name={u.name} size={28} />
                        <span className="text-sm font-medium text-forest-dark">{u.name}</span>
                        <span className="ml-auto text-xs text-text-tertiary">{u.department}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="rounded-[12px] border border-border-mid bg-white-off p-6">
              <label className="mb-2 block text-sm font-bold text-forest-dark">Deadline (opsional)</label>
              <input
                type="date"
                value={dueAt}
                onChange={(e) => setDueAt(e.target.value)}
                className="h-10 w-full max-w-xs rounded-[8px] border border-border-mid px-3 text-sm text-forest-dark focus:border-forest-mid focus:outline-none"
              />
            </div>
          )}

          {step === 3 && (
            <div className="rounded-[12px] border border-border-mid bg-white-off p-6 text-sm text-text-secondary">
              <h3 className="mb-2 text-base font-bold text-forest-dark">Konfirmasi</h3>
              {selected.length} kursus akan ditugaskan ke {targetUserIds.length} karyawan ({audience}
              {audience === "Per Departemen" && department ? `: ${department}` : ""})
              {dueAt ? ` dengan deadline ${new Date(dueAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}` : ""}.
            </div>
          )}
        </div>

        <aside className="lg:sticky lg:top-[76px] lg:self-start">
          <div className="space-y-4 rounded-[14px] border border-border-mid bg-white-off p-5">
            <p className="text-sm font-semibold text-forest-dark">{selected.length} kursus dipilih</p>
            <p className="text-xs text-text-secondary">
              Target: {audience} ({targetUserIds.length} orang)
            </p>
            <div className="flex gap-2 border-t border-border-light pt-4">
              {step > 0 && (
                <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
                  Kembali
                </Button>
              )}
              {step < steps.length - 1 ? (
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => setStep((s) => s + 1)}
                  disabled={selected.length === 0 || (step === 1 && targetUserIds.length === 0)}
                >
                  Lanjut
                </Button>
              ) : (
                <Button variant="primary" fullWidth onClick={assignNow} disabled={busy || targetUserIds.length === 0}>
                  {busy ? "Menugaskan..." : "Assign Sekarang"}
                </Button>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
