"use client";

import { useState } from "react";
import { Check, ClipboardList, Sparkles } from "lucide-react";
import { SectionHeader, FilterTabs, Button, Avatar, Table, type Column } from "@/components/ui";
import { cn } from "@/lib/cn";
import { competenciesApi, tnaApi, usersApi, enrollmentsApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { ApiAssessment, ApiMemberGapRow, ApiTeamGap } from "@/types";

const tabs = ["Nilai Tim", "Gap Tim"];
const levels = [1, 2, 3, 4, 5];

const selectClass =
  "h-10 rounded-[8px] border border-border-mid bg-white-off px-3 text-sm text-forest-dark focus:border-forest-mid focus:outline-none focus:ring-2 focus:ring-forest-mid/15";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

/* ── Tab 1: form nilai level aktual anggota + riwayat penilaian ── */
function TabNilai() {
  const [refresh, setRefresh] = useState(0);
  const { data: team } = useApi(() => usersApi.team());
  const { data: competencies } = useApi(() => competenciesApi.list());
  const { data: assessments } = useApi(() => competenciesApi.assessments(), [refresh]);

  const [userId, setUserId] = useState("");
  const [competencyId, setCompetencyId] = useState("");
  const [level, setLevel] = useState(3);
  const [busy, setBusy] = useState(false);
  const [savedFor, setSavedFor] = useState<string | null>(null);

  async function save() {
    if (!userId || !competencyId) return;
    setBusy(true);
    try {
      await competenciesApi.assess({ userId, competencyId, actualLevel: level });
      setSavedFor(team?.find((m) => m.id === userId)?.name ?? null);
      setRefresh((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  const columns: Column<ApiAssessment>[] = [
    {
      key: "member",
      header: "Anggota",
      render: (a) => (
        <div className="flex items-center gap-3">
          <Avatar name={a.user.name} size={32} />
          <span className="font-semibold">{a.user.name}</span>
        </div>
      ),
    },
    { key: "competency", header: "Kompetensi", render: (a) => a.competency.name },
    { key: "level", header: "Level Aktual", render: (a) => `${a.actualLevel} / 5` },
    { key: "date", header: "Dinilai", render: (a) => formatDate(a.assessedAt) },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
        <h2 className="mb-1 text-lg font-bold text-forest-dark">Nilai Anggota Tim</h2>
        <p className="mb-4 text-sm text-text-tertiary">
          Skala 1–5: 1 Novice · 2 Basic · 3 Competent · 4 Proficient · 5 Expert. Nilai baru menimpa nilai lama.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary">Anggota</label>
            <select className={cn(selectClass, "min-w-48")} value={userId} onChange={(e) => setUserId(e.target.value)}>
              <option value="">Pilih anggota</option>
              {(team ?? []).map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary">Kompetensi</label>
            <select className={cn(selectClass, "min-w-48")} value={competencyId} onChange={(e) => setCompetencyId(e.target.value)}>
              <option value="">Pilih kompetensi</option>
              {(competencies ?? []).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-text-secondary">Level Aktual</label>
            <div className="flex gap-1.5">
              {levels.map((l) => (
                <button
                  key={l}
                  onClick={() => setLevel(l)}
                  className={cn(
                    "grid h-10 w-10 place-items-center rounded-[8px] border text-sm font-bold transition-colors",
                    level === l
                      ? "border-forest-dark bg-forest-dark text-white-off"
                      : "border-border-mid bg-white-off text-text-secondary hover:border-forest-mid",
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <Button variant="primary" onClick={save} disabled={busy || !userId || !competencyId}>
            <Check size={16} /> {busy ? "Menyimpan..." : "Simpan Nilai"}
          </Button>
        </div>
        {savedFor && <p className="mt-3 text-sm font-medium text-forest-mid">Penilaian untuk {savedFor} tersimpan.</p>}
      </div>

      <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
        <h2 className="mb-4 text-lg font-bold text-forest-dark">Riwayat Penilaian</h2>
        {assessments && assessments.length > 0 ? (
          <Table columns={columns} data={assessments} rowKey={(a) => a.id} />
        ) : (
          <p className="text-sm text-text-tertiary">Belum ada penilaian.</p>
        )}
      </div>
    </div>
  );
}

/* ── Rekomendasi inline per anggota (dipakai Tab Gap) ── */
function MemberRecommendations({ userId }: { userId: string }) {
  const [refresh, setRefresh] = useState(0);
  const { data: recs, loading } = useApi(() => tnaApi.recommendations(userId), [userId, refresh]);

  async function assign(courseId: string) {
    await enrollmentsApi.assign(courseId, [userId]);
    setRefresh((n) => n + 1);
  }

  if (loading) return <p className="mt-3 text-sm text-text-tertiary">Mencari kursus penutup gap...</p>;
  if (!recs || recs.length === 0)
    return <p className="mt-3 text-sm text-text-tertiary">Tidak ada rekomendasi — gap tertutup atau kursus sudah di-assign.</p>;

  return (
    <div className="mt-3 space-y-2">
      {recs.map((r) => (
        <div key={r.id} className="flex items-center gap-3 rounded-[10px] bg-surface-light p-3">
          <div className="h-9 w-9 shrink-0 rounded-[8px]" style={{ backgroundColor: r.thumbnail }} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-forest-dark">{r.title}</p>
            <p className="text-xs text-text-tertiary">{r.category}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => assign(r.id)}>
            <ClipboardList size={13} /> Assign
          </Button>
        </div>
      ))}
    </div>
  );
}

/* ── Tab 2: gap per anggota + rekomendasi ── */
function TabGapTim() {
  const { data, loading } = useApi(() => tnaApi.gapsByMember());
  const [openRecs, setOpenRecs] = useState<string | null>(null);

  const columns: Column<ApiMemberGapRow>[] = [
    { key: "competency", header: "Kompetensi", render: (r) => r.competency.name },
    { key: "required", header: "Dibutuhkan", render: (r) => `${r.requiredLevel}` },
    { key: "actual", header: "Aktual", render: (r) => (r.actualLevel === null ? "Belum dinilai" : `${r.actualLevel}`) },
    {
      key: "gap",
      header: "Gap",
      render: (r) => (
        <span className={cn("font-bold", r.gap > 0 ? "text-forest-dark" : "text-text-tertiary")}>
          {r.gap > 0 ? `−${r.gap}` : "0"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {loading && <p className="text-sm text-text-secondary">Memuat gap tim...</p>}
      {(data ?? []).map((member: ApiTeamGap) => (
        <div key={member.user.id} className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Avatar name={member.user.name} size={36} />
              <div>
                <p className="text-sm font-bold text-forest-dark">{member.user.name}</p>
                <p className="text-xs text-text-tertiary">{member.user.department ?? "Tanpa departemen"}</p>
              </div>
            </div>
            {member.gaps.some((g) => g.gap > 0) && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setOpenRecs(openRecs === member.user.id ? null : member.user.id)}
              >
                <Sparkles size={13} /> {openRecs === member.user.id ? "Tutup" : "Rekomendasi"}
              </Button>
            )}
          </div>
          {member.gaps.length > 0 ? (
            <Table columns={columns} data={member.gaps} rowKey={(r) => r.competency.id} />
          ) : (
            <p className="text-sm text-text-tertiary">Tidak ada kebutuhan kompetensi untuk departemen ini.</p>
          )}
          {openRecs === member.user.id && <MemberRecommendations userId={member.user.id} />}
        </div>
      ))}
    </div>
  );
}

export default function ManagerTna() {
  const [tab, setTab] = useState(tabs[0]);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader
        title="Kebutuhan Tim"
        subtitle="Nilai level kompetensi anggota timmu dan tutup gap-nya dengan kursus."
      />
      <FilterTabs options={tabs} active={tab} onChange={setTab} />
      {tab === "Nilai Tim" && <TabNilai />}
      {tab === "Gap Tim" && <TabGapTim />}
    </div>
  );
}
