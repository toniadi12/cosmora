"use client";

import { SectionHeader, Table, Badge, Button, ProgressBar, type Column } from "@/components/ui";
import { billingApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatIdr } from "@/lib/format";
import type { ApiInvoice, ApiUsageMetric, Plan } from "@/types";

const planBadge: Record<Plan, "enterprise" | "business" | "draft"> = {
  Enterprise: "enterprise",
  Business: "business",
  Starter: "draft",
};

function gb(bytes: number) {
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}

/* Persen terpakai; limit null (tak terbatas) → 0 agar bar tidak penuh */
function pct(m: ApiUsageMetric) {
  return m.limit ? Math.min(100, (m.used / m.limit) * 100) : 0;
}

const invoiceColumns: Column<ApiInvoice>[] = [
  { key: "period", header: "Periode", render: (row) => row.period },
  { key: "amount", header: "Jumlah", render: (row) => formatIdr(row.amountIdr) },
  {
    key: "status",
    header: "Status",
    render: (row) => (
      <Badge variant={row.status === "paid" ? "published" : "overdue"}>
        {row.status === "paid" ? "Lunas" : "Pending"}
      </Badge>
    ),
  },
  { key: "action", header: "", align: "right", render: () => <Button variant="ghost" size="sm">Unduh</Button> },
];

export default function AdminBilling() {
  const sub = useApi(() => billingApi.subscription());
  const inv = useApi(() => billingApi.invoices());
  const s = sub.data;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Billing & Subscription" subtitle="Kelola paket dan tagihan." />

      {sub.loading && <p className="text-sm text-text-secondary">Memuat...</p>}
      {sub.error && <p className="text-sm text-text-secondary">{sub.error}</p>}

      {s && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col gap-4 rounded-[16px] bg-forest-dark p-6">
            <Badge variant={planBadge[s.plan]}>{s.plan}</Badge>
            <div>
              <p className="text-3xl font-extrabold text-white-off">{formatIdr(s.priceIdr)}</p>
              <p className="text-sm text-white-off/50">per bulan · ditagih bulanan</p>
            </div>
            <p className="text-sm text-white-off/60">
              Hingga {s.usage.users.limit?.toLocaleString("id-ID")} pengguna,{" "}
              {s.usage.courses.limit ? `${s.usage.courses.limit} kursus` : "kursus tanpa batas"}.
            </p>
            <Button variant="inverse" size="sm" className="w-fit">Ubah Paket</Button>
          </div>

          <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
            <h2 className="mb-5 text-lg font-bold text-forest-dark">Penggunaan</h2>
            <div className="space-y-4">
              <UsageBar label="Pengguna" used={`${s.usage.users.used}`} limit={s.usage.users.limit?.toString() ?? "∞"} value={pct(s.usage.users)} />
              <UsageBar label="Kursus" used={`${s.usage.courses.used}`} limit={s.usage.courses.limit?.toString() ?? "∞"} value={pct(s.usage.courses)} />
              <UsageBar label="Storage" used={gb(s.usage.storageBytes.used)} limit={s.usage.storageBytes.limit ? gb(s.usage.storageBytes.limit) : "∞"} value={pct(s.usage.storageBytes)} />
            </div>
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-3 text-lg font-bold text-forest-dark">Riwayat Invoice</h2>
        {inv.data && inv.data.length > 0 ? (
          <Table columns={invoiceColumns} data={inv.data} rowKey={(row) => row.id} />
        ) : (
          <p className="text-sm text-text-tertiary">Belum ada invoice.</p>
        )}
      </div>
    </div>
  );
}

function UsageBar({ label, used, limit, value }: { label: string; used: string; limit: string; value: number }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="font-medium text-forest-dark">{label}</span>
        <span className="text-text-secondary tabular-nums">{used} / {limit}</span>
      </div>
      <ProgressBar value={value} />
    </div>
  );
}
