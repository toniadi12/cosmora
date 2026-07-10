"use client";

import { Avatar, KpiCard, ProgressBar } from "@/components/ui";
import { BarChart } from "@/components/charts";
import { usersApi, coursesApi, enrollmentsApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useAppStore } from "@/store/useAppStore";

const dayLabels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function timeAgo(iso: string) {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins} menit lalu`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} jam lalu`;
  return `${Math.round(hours / 24)} hari lalu`;
}

export default function AdminDashboard() {
  const currentUser = useAppStore((s) => s.currentUser);
  const { data: users } = useApi(() => usersApi.list());
  const { data: courses } = useApi(() => coursesApi.list());
  const { data: enrollments } = useApi(() => enrollmentsApi.listCompany());

  const totalUsers = users?.length ?? 0;
  const activeLearnerIds = new Set((enrollments ?? []).filter((e) => e.status === "in_progress").map((e) => e.user.id));
  const avgCompletion = enrollments?.length
    ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length)
    : 0;
  const activeCourses = (courses ?? []).filter((c) => c.status === "published").length;

  // Aktivitas per hari (Sen–Min) dari tanggal enrollment dibuat
  const activity = dayLabels.map((label) => ({ label, value: 0 }));
  for (const e of enrollments ?? []) {
    const day = (new Date(e.createdAt).getDay() + 6) % 7; // Senin = 0
    activity[day].value += 1;
  }

  // Progress rata-rata per departemen
  const deptMap = new Map<string, number[]>();
  for (const e of enrollments ?? []) {
    const dept = e.user.department ?? "Lainnya";
    if (!deptMap.has(dept)) deptMap.set(dept, []);
    deptMap.get(dept)!.push(e.progress);
  }
  const departments = [...deptMap.entries()].map(([name, values]) => ({
    name,
    progress: Math.round(values.reduce((s, v) => s + v, 0) / values.length),
  }));

  const recent = [...(enrollments ?? [])]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-[-1px] text-forest-dark">
          Selamat datang, {currentUser?.name?.split(" ")[0] ?? "Admin"} 👋
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          {activeCourses} kursus aktif dengan {enrollments?.length ?? 0} penugasan berjalan.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiCard label="Total Karyawan" value={String(totalUsers)} />
        <KpiCard
          label="Aktif Belajar"
          value={String(activeLearnerIds.size)}
          sub={totalUsers ? `${Math.round((activeLearnerIds.size / totalUsers) * 100)}% dari total` : undefined}
        />
        <KpiCard label="Avg Completion" value={`${avgCompletion}%`} />
        <KpiCard label="Kursus Aktif" value={String(activeCourses)} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
          <h2 className="mb-5 text-lg font-bold text-forest-dark">Aktivitas Penugasan per Hari</h2>
          <BarChart data={activity} max={Math.max(...activity.map((a) => a.value), 1)} />
        </div>

        <div className="rounded-[14px] border border-border-mid bg-white-off p-5">
          <h2 className="mb-4 text-sm font-bold text-forest-dark">Progress per Departemen</h2>
          {departments.length === 0 && <p className="text-sm text-text-tertiary">Belum ada data.</p>}
          <div className="space-y-4">
            {departments.map((dept) => (
              <div key={dept.name}>
                <div className="mb-1.5 flex justify-between text-sm">
                  <span className="font-medium text-forest-dark">{dept.name}</span>
                </div>
                <ProgressBar value={dept.progress} showLabel />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
        <h2 className="mb-4 text-lg font-bold text-forest-dark">Aktivitas Terbaru</h2>
        {recent.length === 0 && <p className="text-sm text-text-tertiary">Belum ada aktivitas.</p>}
        <div className="space-y-3">
          {recent.map((e) => (
            <div key={e.id} className="flex items-center gap-3 text-sm">
              <Avatar name={e.user.name} size={30} />
              <span className="font-medium text-forest-dark">{e.user.name}</span>
              <span className="text-text-secondary">
                {e.status === "completed" ? "menyelesaikan" : "ditugaskan"} "{e.course.title}"
              </span>
              <span className="ml-auto text-xs text-text-tertiary">{timeAgo(e.createdAt)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
