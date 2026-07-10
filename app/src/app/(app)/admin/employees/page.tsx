"use client";

import { Upload, UserPlus } from "lucide-react";
import { SectionHeader, Table, Avatar, Badge, Button, type Column } from "@/components/ui";
import { usersApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { ApiUser, Role } from "@/types";

const roleLabel: Record<Role, string> = {
  super_admin: "Super Admin",
  company_admin: "Admin",
  manager: "Manager",
  employee: "Karyawan",
  instructor: "Instruktur",
};

/* Format waktu login terakhir jadi relatif sederhana */
function lastActive(iso: string | null) {
  if (!iso) return "Belum pernah";
  const diff = Date.now() - new Date(iso).getTime();
  const hours = Math.floor(diff / 3_600_000);
  if (hours < 1) return "Baru saja";
  if (hours < 24) return `${hours} jam lalu`;
  return `${Math.floor(hours / 24)} hari lalu`;
}

const columns: Column<ApiUser>[] = [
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
  { key: "department", header: "Departemen", render: (row) => row.department ?? "-" },
  { key: "role", header: "Role", render: (row) => roleLabel[row.role] },
  { key: "lastActive", header: "Terakhir Aktif", render: (row) => lastActive(row.lastLoginAt) },
  {
    key: "status",
    header: "Status",
    render: (row) => (
      <Badge variant={row.status === "active" ? "published" : "draft"}>{row.status}</Badge>
    ),
  },
];

export default function EmployeeManagement() {
  const { data, loading, error } = useApi(() => usersApi.list());

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader
        title="Manajemen Karyawan"
        subtitle={data ? `${data.length} karyawan terdaftar.` : "Memuat data karyawan..."}
        action={
          <div className="flex gap-2">
            <Button variant="secondary">
              <Upload size={15} /> Import CSV
            </Button>
            <Button variant="primary">
              <UserPlus size={15} /> Undang Karyawan
            </Button>
          </div>
        }
      />

      {loading && <StateBox text="Memuat data..." />}
      {error && <StateBox text={error} />}
      {data && data.length === 0 && <StateBox text="Belum ada karyawan." />}
      {data && data.length > 0 && (
        <Table columns={columns} data={data} rowKey={(row) => row.id} />
      )}
    </div>
  );
}

function StateBox({ text }: { text: string }) {
  return (
    <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
      {text}
    </div>
  );
}
