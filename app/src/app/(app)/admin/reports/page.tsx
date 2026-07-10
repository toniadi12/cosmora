"use client";

import { SectionHeader, KpiCard } from "@/components/ui";
import { LineChart, BarChart } from "@/components/charts";
import { enrollmentsApi, certificatesApi, companiesApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

/* 6 bulan terakhir sebagai bucket tetap agar chart selalu punya banyak titik */
function lastSixMonths() {
  const out: { key: string; label: string }[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleDateString("id-ID", { month: "short" }),
    });
  }
  return out;
}

export default function AdminReports() {
  const { data: enrollments } = useApi(() => enrollmentsApi.listCompany());
  const { data: certificates } = useApi(() => certificatesApi.listCompany());
  const { data: snapshots } = useApi(() => companiesApi.metricsMonthly());

  const avgCompletion = enrollments?.length
    ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length)
    : 0;

  // Tren dari snapshot bulanan (terakumulasi tiap kali laporan dibuka)
  const months = lastSixMonths();
  const snapByMonth = new Map((snapshots ?? []).map((s) => [s.month, s.avgProgress]));
  const trend = months.map(({ key, label }) => {
    const [y, m] = key.split("-").map(Number);
    const monthKey = `${y}-${String(m + 1).padStart(2, "0")}`;
    return { label, value: snapByMonth.get(monthKey) ?? 0 };
  });

  // Top kursus berdasarkan rata-rata progress
  const courseMap = new Map<string, { title: string; values: number[] }>();
  for (const e of enrollments ?? []) {
    if (!courseMap.has(e.course.id)) courseMap.set(e.course.id, { title: e.course.title, values: [] });
    courseMap.get(e.course.id)!.values.push(e.progress);
  }
  const topCourses = [...courseMap.values()]
    .map((c) => ({
      label: c.title.split(" ")[0],
      value: Math.round(c.values.reduce((s, v) => s + v, 0) / c.values.length),
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Reports & Analytics" subtitle="Analitik pembelajaran perusahaan." />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <KpiCard label="Avg Completion" value={`${avgCompletion}%`} />
        <KpiCard label="Sertifikat Terbit" value={String(certificates?.length ?? 0)} />
        <KpiCard label="Total Penugasan" value={String(enrollments?.length ?? 0)} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <h2 className="mb-5 text-lg font-bold text-forest-dark">Tren Completion</h2>
          <LineChart data={trend} />
        </div>
        <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <h2 className="mb-5 text-lg font-bold text-forest-dark">Top Kursus</h2>
          {topCourses.length > 0 ? (
            <BarChart data={topCourses} max={100} suffix="%" />
          ) : (
            <p className="text-sm text-text-tertiary">Belum ada penugasan kursus.</p>
          )}
        </div>
      </div>
    </div>
  );
}
