"use client";

import { SectionHeader, KpiCard, Table, Avatar, Badge, Button, type Column } from "@/components/ui";
import { platformApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatCount } from "@/lib/format";
import type { ApiPlatformUser, Role } from "@/types";

const roleLabel: Record<Role, string> = {
  super_admin: "Super Admin",
  company_admin: "Company Admin",
  manager: "Manager",
  employee: "Employee",
  instructor: "Instructor",
};

function lastLogin(iso: string | null) {
  if (!iso) return "Belum pernah";
  const diff = Date.now() - new Date(iso).getTime();
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return "Baru saja";
  if (h < 24) return `${h} jam lalu`;
  return `${Math.floor(h / 24)} hari lalu`;
}

const columns: Column<ApiPlatformUser>[] = [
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
  { key: "company", header: "Perusahaan", render: (row) => row.company?.name ?? "—" },
  { key: "role", header: "Role", render: (row) => <Badge variant="mono">{roleLabel[row.role]}</Badge> },
  { key: "lastLogin", header: "Terakhir Login", render: (row) => lastLogin(row.lastLoginAt) },
  {
    key: "status",
    header: "Status",
    render: (row) => (
      <Badge variant={row.status === "active" ? "published" : "overdue"}>
        {row.status === "active" ? "Aktif" : "Suspended"}
      </Badge>
    ),
  },
  {
    key: "action",
    header: "",
    align: "right",
    render: () => <Button variant="ghost" size="sm">Kelola</Button>,
  },
];

export default function PlatformUsers() {
  const { data, loading, error } = useApi(() => platformApi.users());

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Manajemen User" subtitle="Semua user lintas perusahaan." />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiCard label="Total User" value={data ? formatCount(data.kpis.total) : "—"} />
        <KpiCard label="Aktif" value={data ? formatCount(data.kpis.active) : "—"} />
        <KpiCard label="Admin" value={data ? data.kpis.admins.toLocaleString("id-ID") : "—"} />
        <KpiCard label="Suspended" value={data ? data.kpis.suspended : "—"} />
      </div>

      {loading && <p className="text-sm text-text-secondary">Memuat...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}
      {data && <Table columns={columns} data={data.users} rowKey={(row) => row.id} />}
    </div>
  );
}
