"use client";

import { SectionHeader } from "@/components/ui";
import { LineChart, BarChart } from "@/components/charts";
import { platformApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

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

export default function PlatformAnalytics() {
  const { data } = useApi(() => platformApi.analytics());
  const { data: snapshots } = useApi(() => platformApi.metricsMonthly());

  const completionByTier = (data?.completionByTier ?? []).map((t) => ({
    label: t.plan,
    value: t.avgProgress,
  }));

  // Learner aktif per bulan dari snapshot yang terakumulasi
  const snapByMonth = new Map((snapshots ?? []).map((s) => [s.month, s.activeLearners]));
  const activeLearners = lastSixMonths().map(({ key, label }) => ({
    label,
    value: snapByMonth.get(key) ?? 0,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Analytics" subtitle="Metrik penggunaan lintas perusahaan." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <h2 className="mb-5 text-lg font-bold text-forest-dark">Active Learners per Bulan</h2>
          <LineChart data={activeLearners} />
        </div>
        <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <h2 className="mb-5 text-lg font-bold text-forest-dark">Completion per Tier</h2>
          {completionByTier.length > 0 ? (
            <BarChart data={completionByTier} max={100} suffix="%" />
          ) : (
            <p className="text-sm text-text-tertiary">Memuat data...</p>
          )}
        </div>
      </div>
    </div>
  );
}
