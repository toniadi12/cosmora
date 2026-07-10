"use client";

import { SectionHeader, Table, Avatar, Badge, Button, type Column } from "@/components/ui";
import { platformApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatIdr } from "@/lib/format";
import type { ApiPlatformCompany, Plan } from "@/types";

const planVariant: Record<Plan, "enterprise" | "business" | "draft"> = {
  Enterprise: "enterprise",
  Business: "business",
  Starter: "draft",
};

const columns: Column<ApiPlatformCompany>[] = [
  {
    key: "name",
    header: "Perusahaan",
    render: (row) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.name} size={32} shape="square" />
        <span className="font-semibold">{row.name}</span>
      </div>
    ),
  },
  {
    key: "plan",
    header: "Paket",
    render: (row) => <Badge variant={planVariant[row.plan]}>{row.plan}</Badge>,
  },
  { key: "users", header: "Users", render: (row) => row.userCount.toLocaleString("id-ID") },
  { key: "mrr", header: "MRR", render: (row) => formatIdr(row.mrrIdr) },
  {
    key: "action",
    header: "",
    align: "right",
    render: () => <Button variant="ghost" size="sm">Kelola</Button>,
  },
];

export default function Companies() {
  const { data, loading, error } = useApi(() => platformApi.companies());

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader
        title="Companies"
        subtitle={data ? `${data.length} perusahaan terdaftar di platform.` : "Memuat data..."}
      />

      {loading && <p className="text-sm text-text-secondary">Memuat...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}
      {data && data.length > 0 && (
        <Table columns={columns} data={data} rowKey={(row) => row.id} />
      )}
    </div>
  );
}
