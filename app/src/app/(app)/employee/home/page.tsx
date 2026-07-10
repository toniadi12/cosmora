"use client";

import Link from "next/link";
import { Play, Clock, ArrowRight } from "lucide-react";
import { KpiCard, Button, ProgressBar } from "@/components/ui";
import { enrollmentsApi, certificatesApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useAppStore } from "@/store/useAppStore";

function formatDue(iso: string) {
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
  if (days < 0) return `Terlambat ${Math.abs(days)} hari`;
  if (days === 0) return "Jatuh tempo hari ini";
  return `${days} hari lagi`;
}

export default function EmployeeHome() {
  const currentUser = useAppStore((s) => s.currentUser);
  const { data: enrollments } = useApi(() => enrollmentsApi.listMine());
  const { data: certificates } = useApi(() => certificatesApi.listMine());

  const running = (enrollments ?? []).filter((e) => e.status === "in_progress");
  const completed = (enrollments ?? []).filter((e) => e.status === "completed");
  const continueCourse = [...running].sort((a, b) => b.progress - a.progress)[0] ?? null;
  const remainingMin = continueCourse
    ? Math.round(continueCourse.course.durationMin * (1 - continueCourse.progress / 100))
    : 0;

  const totalMinutes = (enrollments ?? []).reduce(
    (s, e) => s + Math.round((e.course.durationMin * e.progress) / 100),
    0,
  );
  const withDeadline = (enrollments ?? [])
    .filter((e) => e.dueAt && e.status !== "completed")
    .sort((a, b) => new Date(a.dueAt!).getTime() - new Date(b.dueAt!).getTime());

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-[28px] font-extrabold tracking-[-1px] text-forest-dark">
          Halo, {currentUser?.name?.split(" ")[0] ?? ""} 👋
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          {withDeadline.length > 0
            ? `Kamu punya ${withDeadline.length} kursus dengan deadline. Ayo lanjutkan.`
            : "Tidak ada deadline mendesak. Waktu yang pas untuk belajar."}
        </p>
      </div>

      {continueCourse && (
        <div className="flex flex-col gap-5 rounded-[16px] bg-forest-dark p-6 md:flex-row md:items-center">
          <div className="flex-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.5px] text-white-off/50">
              Lanjutkan belajar
            </span>
            <h2 className="mt-1.5 text-xl font-extrabold text-white-off">
              {continueCourse.course.title}
            </h2>
            <div className="mt-2 flex items-center gap-3 text-sm text-white-off/60">
              <span className="flex items-center gap-1.5">
                <Clock size={14} /> ~{remainingMin} menit tersisa
              </span>
              <span>{continueCourse.course.category}</span>
            </div>
            <div className="mt-4 max-w-sm">
              <ProgressBar value={continueCourse.progress} />
            </div>
          </div>
          <Link href={`/employee/player/${continueCourse.course.id}`}>
            <Button variant="inverse" size="lg">
              <Play size={16} /> Lanjutkan
            </Button>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <KpiCard label="Sedang Berjalan" value={String(running.length)} />
        <KpiCard label="Selesai" value={String(completed.length)} />
        <KpiCard label="Total Belajar" value={`${Math.round(totalMinutes / 60)}h`} />
        <KpiCard label="Sertifikat" value={String(certificates?.length ?? 0)} />
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-forest-dark">Deadline Terdekat</h2>
          <Link
            href="/employee/courses"
            className="flex items-center gap-1 text-sm font-semibold text-text-secondary hover:text-forest-dark"
          >
            Lihat semua <ArrowRight size={14} />
          </Link>
        </div>
        {withDeadline.length === 0 ? (
          <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-10 text-sm text-text-secondary">
            Tidak ada deadline aktif.
          </div>
        ) : (
          <div className="divide-y divide-border-light overflow-hidden rounded-[14px] border border-border-mid bg-white-off">
            {withDeadline.map((e) => (
              <div key={e.id} className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-forest-dark">{e.course.title}</p>
                  <p className="mt-0.5 text-xs text-text-tertiary">{formatDue(e.dueAt!)}</p>
                </div>
                <div className="hidden w-40 sm:block">
                  <ProgressBar value={e.progress} showLabel />
                </div>
                <Link href={`/employee/player/${e.course.id}`}>
                  <Button variant="secondary" size="sm">
                    {e.progress > 0 ? "Lanjutkan" : "Mulai"}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
