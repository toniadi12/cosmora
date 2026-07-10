"use client";

import { useState } from "react";
import { KpiCard, Avatar, Button, ProgressBar, Input } from "@/components/ui";
import { enrollmentsApi, certificatesApi, usersApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useAppStore } from "@/store/useAppStore";

export default function Profile() {
  const currentUser = useAppStore((s) => s.currentUser);
  const updateUser = useAppStore((s) => s.updateUser);
  const { data: enrollments } = useApi(() => enrollmentsApi.listMine());
  const { data: certificates } = useApi(() => certificatesApi.listMine());

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [savingName, setSavingName] = useState(false);

  async function saveName() {
    if (nameDraft.trim().length < 2) return;
    setSavingName(true);
    try {
      const updated = await usersApi.updateSelf(nameDraft.trim());
      updateUser({ name: updated.name });
      setEditing(false);
    } finally {
      setSavingName(false);
    }
  }

  const completed = (enrollments ?? []).filter((e) => e.status === "completed").length;
  const totalMinutes = (enrollments ?? []).reduce(
    (s, e) => s + Math.round((e.course.durationMin * e.progress) / 100),
    0,
  );
  const avgScore = certificates?.length
    ? Math.round(certificates.reduce((s, c) => s + c.score, 0) / certificates.length)
    : null;

  // Progress rata-rata per kategori kursus
  const catMap = new Map<string, number[]>();
  for (const e of enrollments ?? []) {
    if (!catMap.has(e.course.category)) catMap.set(e.course.category, []);
    catMap.get(e.course.category)!.push(e.progress);
  }
  const categoryProgress = [...catMap.entries()].map(([label, values]) => ({
    label,
    value: Math.round(values.reduce((s, v) => s + v, 0) / values.length),
  }));

  const achievements = [
    { emoji: "🏆", label: `${certificates?.length ?? 0} Sertifikat` },
    { emoji: "📚", label: `${completed} Kursus selesai` },
    { emoji: "⏱️", label: `${Math.round(totalMinutes / 60)} Jam belajar` },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-4">
          <div className="flex flex-col items-center gap-3 rounded-[14px] border border-border-mid bg-white-off p-6 text-center">
            <Avatar name={currentUser?.name ?? ""} size={72} />
            <div>
              <h1 className="text-lg font-extrabold text-forest-dark">{currentUser?.name}</h1>
              <p className="text-sm text-text-secondary">{currentUser?.email}</p>
            </div>
            {editing ? (
              <div className="w-full space-y-2">
                <Input value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} placeholder="Nama lengkap" />
                <div className="flex gap-2">
                  <Button variant="primary" size="sm" fullWidth onClick={saveName} disabled={savingName}>
                    {savingName ? "Menyimpan..." : "Simpan"}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>Batal</Button>
                </div>
              </div>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => {
                  setNameDraft(currentUser?.name ?? "");
                  setEditing(true);
                }}
              >
                Edit Profil
              </Button>
            )}
          </div>

          <div className="rounded-[14px] border border-border-mid bg-white-off p-5">
            <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.5px] text-text-tertiary">
              Pencapaian
            </h2>
            <div className="space-y-2">
              {achievements.map((a) => (
                <div key={a.label} className="flex items-center gap-3 text-sm">
                  <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-surface-light text-lg">
                    {a.emoji}
                  </span>
                  <span className="font-medium text-forest-dark">{a.label}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-4">
            <KpiCard label="Total Jam" value={`${Math.round(totalMinutes / 60)}h`} />
            <KpiCard label="Avg Skor" value={avgScore === null ? "—" : `${avgScore}%`} />
            <KpiCard label="Kursus Selesai" value={String(completed)} sub={`dari ${enrollments?.length ?? 0} kursus`} />
          </div>

          <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
            <h2 className="mb-5 text-lg font-bold text-forest-dark">Progress per Kategori</h2>
            {categoryProgress.length === 0 && (
              <p className="text-sm text-text-tertiary">Belum ada kursus.</p>
            )}
            <div className="space-y-4">
              {categoryProgress.map((cat) => (
                <div key={cat.label}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span className="font-medium text-forest-dark">{cat.label}</span>
                  </div>
                  <ProgressBar value={cat.value} showLabel />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
