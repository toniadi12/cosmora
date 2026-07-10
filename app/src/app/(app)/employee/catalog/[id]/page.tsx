"use client";

import { use } from "react";
import Link from "next/link";
import { ChevronLeft, Play, Clock, Globe, Award, Target } from "lucide-react";
import { Button, DonutProgress } from "@/components/ui";
import { Curriculum } from "@/components/employee/Curriculum";
import { coursesApi, enrollmentsApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { toCurriculum } from "@/lib/curriculum";

function formatDuration(min: number) {
  const h = Math.floor(min / 60);
  return h > 0 ? `${h}h ${min % 60}m` : `${min}m`;
}

export default function CourseDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: course, loading, error } = useApi(() => coursesApi.get(id), [id]);
  const { data: enrollments } = useApi(() => enrollmentsApi.listMine());

  const enrollment = (enrollments ?? []).find((e) => e.course.id === id) ?? null;
  const progress = enrollment?.progress ?? 0;

  if (loading) {
    return <p className="mx-auto max-w-6xl text-sm text-text-secondary">Memuat kursus...</p>;
  }
  if (error || !course) {
    return <p className="mx-auto max-w-6xl text-sm text-text-secondary">{error ?? "Kursus tidak ditemukan."}</p>;
  }

  return (
    <div className="mx-auto max-w-6xl">
      <Link
        href="/employee/catalog"
        className="mb-4 inline-flex items-center gap-1 text-sm text-text-secondary hover:text-forest-dark"
      >
        <ChevronLeft size={16} /> Katalog
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <div
            className="relative flex h-56 items-center justify-center rounded-[16px]"
            style={{ backgroundColor: course.thumbnail }}
          >
            <div className="grid h-16 w-16 place-items-center rounded-full bg-white-off/15">
              <Play size={26} className="text-white-off" />
            </div>
          </div>

          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wide text-text-tertiary">
              {course.category}
            </span>
            <h1 className="mt-1 text-2xl font-extrabold tracking-[-0.5px] text-forest-dark">
              {course.title}
            </h1>
            {course.description && (
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{course.description}</p>
            )}
          </div>

          <div>
            <h2 className="mb-4 text-lg font-bold text-forest-dark">Materi Kursus</h2>
            {course.modules.length > 0 ? (
              <Curriculum modules={toCurriculum(course.modules, enrollment?.completedLessonIds ?? [])} />
            ) : (
              <p className="text-sm text-text-tertiary">Materi belum tersedia.</p>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-[76px] lg:self-start">
          <div className="space-y-5 rounded-[14px] border border-border-mid bg-white-off p-5">
            <div className="flex flex-col items-center gap-3">
              <DonutProgress value={progress} />
              {enrollment ? (
                <Link href={`/employee/player/${id}`} className="w-full">
                  <Button variant="primary" fullWidth>
                    <Play size={16} /> {progress > 0 ? "Lanjutkan" : "Mulai Kursus"}
                  </Button>
                </Link>
              ) : (
                <p className="text-center text-xs text-text-tertiary">
                  Kursus ini belum di-assign ke kamu. Hubungi manager atau admin untuk penugasan.
                </p>
              )}
            </div>

            <div className="space-y-3 border-t border-border-light pt-4 text-sm">
              <InfoRow icon={Clock} label="Durasi" value={formatDuration(course.durationMin)} />
              <InfoRow icon={Globe} label="Bahasa" value="Indonesia" />
              <InfoRow icon={Award} label="Sertifikat" value="Ya" />
              <InfoRow icon={Target} label="Nilai lulus" value={`${course.passingScore}%`} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-text-secondary">
        <Icon size={15} className="text-text-tertiary" /> {label}
      </span>
      <span className="font-semibold text-forest-dark">{value}</span>
    </div>
  );
}
