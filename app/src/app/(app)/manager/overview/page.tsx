"use client";

import { AlertTriangle } from "lucide-react";
import { KpiCard, Avatar, ProgressBar, Button, DonutProgress } from "@/components/ui";
import { usersApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

export default function TeamOverview() {
  const { data, loading, error } = useApi(() => usersApi.team());
  const team = data ?? [];

  const total = team.length;
  const avgCompletion = total ? Math.round(team.reduce((s, m) => s + m.progress, 0) / total) : 0;
  const overdueCount = team.filter((m) => m.status === "overdue").length;
  const onTrack = team.filter((m) => m.status !== "overdue").length;
  const completed = team.filter((m) => m.status === "completed").length;
  const needsAttention = team.filter((m) => m.status === "overdue");

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-[-1px] text-forest-dark">Team Overview</h1>
        <p className="mt-1 text-sm text-text-secondary">
          Pantau progress belajar tim kamu di kuartal ini.
        </p>
      </div>

      {loading && <p className="text-sm text-text-secondary">Memuat data tim...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <KpiCard label="Anggota Tim" value={total} />
            <KpiCard label="Avg Completion" value={`${avgCompletion}%`} />
            <KpiCard label="Overdue" value={overdueCount} sub="perlu perhatian" />
            <KpiCard label="Selesai" value={completed} />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
            <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
              <h2 className="mb-5 text-lg font-bold text-forest-dark">Progress per Anggota</h2>
              {team.length === 0 ? (
                <p className="text-sm text-text-tertiary">Belum ada anggota tim.</p>
              ) : (
                <div className="space-y-4">
                  {team.map((member) => (
                    <div key={member.id} className="flex items-center gap-3">
                      <Avatar name={member.name} size={32} />
                      <span className="w-32 truncate text-sm font-medium text-forest-dark">
                        {member.name}
                      </span>
                      <ProgressBar value={member.progress} showLabel className="flex-1" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="flex flex-col items-center gap-3 rounded-[14px] border border-border-mid bg-white-off p-6">
                <h2 className="text-sm font-bold text-forest-dark">Rata-rata Progres</h2>
                <DonutProgress value={avgCompletion} />
                <p className="text-xs text-text-tertiary">{onTrack} dari {total} anggota on track</p>
              </div>

              <div className="rounded-[14px] border border-border-mid bg-white-off p-5">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-forest-dark">
                  <AlertTriangle size={16} className="text-text-secondary" /> Perlu Perhatian
                </h2>
                {needsAttention.length === 0 ? (
                  <p className="text-xs text-text-tertiary">Semua anggota on track 🎉</p>
                ) : (
                  <div className="space-y-3">
                    {needsAttention.map((member) => (
                      <div key={member.id} className="flex items-center gap-3">
                        <Avatar name={member.name} size={30} />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-forest-dark">{member.name}</p>
                          <p className="text-xs text-text-tertiary">{member.progress}% · overdue</p>
                        </div>
                        <Button variant="secondary" size="sm">Ingatkan</Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
