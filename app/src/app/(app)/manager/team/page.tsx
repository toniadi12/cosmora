"use client";

import { SectionHeader, Table, Avatar, Badge, ProgressBar, type Column } from "@/components/ui";
import { usersApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { ApiTeamMember, TeamStatus } from "@/types";

const statusLabel: Record<TeamStatus, { text: string; variant: "published" | "draft" | "overdue" }> = {
  on_track: { text: "On track", variant: "published" },
  overdue: { text: "Overdue", variant: "overdue" },
  completed: { text: "Completed", variant: "draft" },
};

const columns: Column<ApiTeamMember>[] = [
  {
    key: "name",
    header: "Nama",
    render: (row) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.name} size={32} />
        <span className="font-semibold">{row.name}</span>
      </div>
    ),
  },
  {
    key: "progress",
    header: "Progress",
    render: (row) => <ProgressBar value={row.progress} showLabel className="w-40" />,
  },
  { key: "courses", header: "Kursus Aktif", render: (row) => row.activeCourses },
  {
    key: "status",
    header: "Status",
    render: (row) => (
      <Badge variant={statusLabel[row.status].variant}>{statusLabel[row.status].text}</Badge>
    ),
  },
];

export default function TeamMembers() {
  const { data, loading, error } = useApi(() => usersApi.team());

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SectionHeader
        title="Anggota Tim"
        subtitle={data ? `${data.length} anggota dalam tim kamu.` : "Memuat data tim..."}
      />

      {loading && <p className="text-sm text-text-secondary">Memuat...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}
      {data && data.length === 0 && (
        <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
          Belum ada anggota tim.
        </div>
      )}
      {data && data.length > 0 && (
        <Table columns={columns} data={data} rowKey={(row) => row.id} />
      )}
    </div>
  );
}
