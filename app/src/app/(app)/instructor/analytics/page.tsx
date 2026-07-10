"use client";

import { SectionHeader, KpiCard } from "@/components/ui";
import { BarChart } from "@/components/charts";
import { coursesApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

export default function InstructorAnalytics() {
  const { data, loading } = useApi(() => coursesApi.analyticsMine());

  const courses = data ?? [];
  const totalEnrolled = courses.reduce((s, c) => s + c.enrolled, 0);
  const totalCompleted = courses.reduce((s, c) => s + c.completed, 0);
  const completionRate = totalEnrolled ? Math.round((totalCompleted / totalEnrolled) * 100) : 0;
  const published = courses.filter((c) => c.status === "published").length;
  const passRates = courses.map((c) => c.passRate).filter((v): v is number => v !== null);
  const passRate = passRates.length
    ? Math.round(passRates.reduce((s, v) => s + v, 0) / passRates.length)
    : null;

  const progressPerCourse = courses.map((c) => ({
    label: c.title.split(" ")[0],
    value: c.avgProgress,
  }));
  const enrolledPerCourse = courses.map((c) => ({
    label: c.title.split(" ")[0],
    value: c.enrolled,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Analytics" subtitle="Performa kursus dan peserta kamu." />

      {loading && <p className="text-sm text-text-secondary">Memuat analytics...</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiCard label="Total Peserta" value={String(totalEnrolled)} />
        <KpiCard label="Completion" value={`${completionRate}%`} />
        <KpiCard label="Kursus Published" value={String(published)} sub={`dari ${courses.length} kursus`} />
        <KpiCard label="Pass Rate Kuis" value={passRate === null ? "—" : `${passRate}%`} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <h2 className="mb-5 text-lg font-bold text-forest-dark">Rata-rata Progress per Kursus</h2>
          {progressPerCourse.length > 0 ? (
            <BarChart data={progressPerCourse} max={100} suffix="%" />
          ) : (
            <p className="text-sm text-text-tertiary">Belum ada kursus.</p>
          )}
        </div>

        <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <h2 className="mb-5 text-lg font-bold text-forest-dark">Peserta per Kursus</h2>
          {enrolledPerCourse.length > 0 ? (
            <BarChart
              data={enrolledPerCourse}
              max={Math.max(...enrolledPerCourse.map((c) => c.value), 1)}
            />
          ) : (
            <p className="text-sm text-text-tertiary">Belum ada peserta.</p>
          )}
        </div>
      </div>
    </div>
  );
}
