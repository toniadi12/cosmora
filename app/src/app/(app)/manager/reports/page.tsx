"use client";

import { SectionHeader } from "@/components/ui";
import { BarChart, LineChart } from "@/components/charts";
import { enrollmentsApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

const dayLabels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export default function TeamReports() {
  const { data: enrollments, loading } = useApi(() => enrollmentsApi.listCompany());

  // Completion rata-rata per kursus di tim
  const courseMap = new Map<string, { title: string; values: number[] }>();
  for (const e of enrollments ?? []) {
    if (!courseMap.has(e.course.id)) courseMap.set(e.course.id, { title: e.course.title, values: [] });
    courseMap.get(e.course.id)!.values.push(e.progress);
  }
  const completionPerCourse = [...courseMap.values()].map((c) => ({
    label: c.title.split(" ")[0],
    value: Math.round(c.values.reduce((s, v) => s + v, 0) / c.values.length),
  }));

  // Aktivitas penugasan per hari (Sen–Min)
  const weekly = dayLabels.map((label) => ({ label, value: 0 }));
  for (const e of enrollments ?? []) {
    const day = (new Date(e.createdAt).getDay() + 6) % 7;
    weekly[day].value += 1;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Laporan Tim" subtitle="Analitik performa belajar tim." />

      {loading && <p className="text-sm text-text-secondary">Memuat laporan...</p>}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <h2 className="mb-5 text-lg font-bold text-forest-dark">Completion per Kursus</h2>
          {completionPerCourse.length > 0 ? (
            <BarChart data={completionPerCourse} max={100} suffix="%" />
          ) : (
            <p className="text-sm text-text-tertiary">Belum ada penugasan di tim.</p>
          )}
        </div>

        <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <h2 className="mb-5 text-lg font-bold text-forest-dark">Aktivitas Mingguan</h2>
          <LineChart data={weekly} />
        </div>
      </div>
    </div>
  );
}
