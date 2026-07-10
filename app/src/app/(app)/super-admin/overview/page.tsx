"use client";

import { Building2, UserPlus, CreditCard, AlertCircle } from "lucide-react";
import { KpiCard } from "@/components/ui";
import { LineChart } from "@/components/charts";
import { platformApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { formatIdr, formatCount } from "@/lib/format";

/* 6 bulan terakhir sebagai bucket tetap agar LineChart selalu punya banyak titik */
function lastSixMonths() {
  const out: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: d.toLocaleDateString("id-ID", { month: "short" }),
    });
  }
  return out;
}

const events = [
  { icon: Building2, text: "PT Global Solusi upgrade ke Business", time: "12 menit lalu" },
  { icon: UserPlus, text: "1,240 user baru terdaftar hari ini", time: "1 jam lalu" },
  { icon: CreditCard, text: "Invoice Rp 24jt dibayar oleh PT Maju Bersama", time: "3 jam lalu" },
  { icon: AlertCircle, text: "Startup Kreatif mendekati batas trial", time: "5 jam lalu" },
];

export default function PlatformOverview() {
  const { data } = useApi(() => platformApi.overview());
  const { data: snapshots } = useApi(() => platformApi.metricsMonthly());

  // Pertumbuhan MRR (Rp Juta) dari snapshot bulanan yang terakumulasi
  const snapByMonth = new Map((snapshots ?? []).map((s) => [s.month, s.mrrIdr]));
  const mrrGrowth = lastSixMonths().map(({ key, label }) => ({
    label,
    value: Math.round((snapByMonth.get(key) ?? 0) / 1_000_000),
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-[-1px] text-forest-dark">
          Platform Overview
        </h1>
        <p className="mt-1 text-sm text-text-secondary">Kondisi seluruh platform Cosmora.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiCard label="Companies" value={data ? data.companies : "—"} />
        <KpiCard label="Total Learners" value={data ? formatCount(data.learners) : "—"} />
        <KpiCard label="MRR" value={data ? formatIdr(data.mrrIdr) : "—"} />
        <KpiCard label="Uptime" value="99.9%" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <h2 className="mb-5 text-lg font-bold text-forest-dark">Pertumbuhan MRR (Rp Juta)</h2>
          <LineChart data={mrrGrowth} />
        </div>

        <div className="rounded-[14px] border border-border-mid bg-white-off p-5">
          <h2 className="mb-4 text-sm font-bold text-forest-dark">Aktivitas Terbaru</h2>
          <div className="space-y-4">
            {events.map((event, i) => {
              const Icon = event.icon;
              return (
                <div key={i} className="flex gap-3">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[10px] bg-surface-light">
                    <Icon size={16} className="text-forest-mid" />
                  </div>
                  <div>
                    <p className="text-sm text-forest-dark">{event.text}</p>
                    <p className="text-xs text-text-tertiary">{event.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
