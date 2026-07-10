"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Play, SkipBack, SkipForward, CheckCircle2, FileQuestion } from "lucide-react";
import { Button } from "@/components/ui";
import { Curriculum } from "@/components/employee/Curriculum";
import { coursesApi, enrollmentsApi, assetUrl } from "@/lib/api";
import { youtubeEmbedUrl } from "@/lib/video";
import { useApi } from "@/lib/useApi";
import { toCurriculum, activeLessonOf } from "@/lib/curriculum";
import type { ApiCourseDetail } from "@/types";

export default function Player({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [refresh, setRefresh] = useState(0);
  const { data: enrollments } = useApi(() => enrollmentsApi.listMine(), [refresh]);
  const [course, setCourse] = useState<ApiCourseDetail | null>(null);
  const [busy, setBusy] = useState(false);

  const enrollment = (enrollments ?? []).find((e) => e.course.id === id) ?? null;

  useEffect(() => {
    let active = true;
    coursesApi.get(id).then((d) => active && setCourse(d));
    return () => {
      active = false;
    };
  }, [id]);

  if (enrollments && !enrollment) {
    return (
      <div className="mx-auto grid max-w-6xl place-items-center py-24 text-sm text-text-secondary">
        Kursus ini belum di-assign ke kamu.
      </div>
    );
  }

  const completedIds = enrollment?.completedLessonIds ?? [];
  const pos = course ? activeLessonOf(course.modules, completedIds) : null;

  async function completeLesson() {
    if (!enrollment || !pos) return;
    setBusy(true);
    try {
      await enrollmentsApi.completeLesson(enrollment.id, pos.lesson.id);
      setRefresh((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <Link
        href="/employee/courses"
        className="mb-4 inline-flex items-center gap-1 text-sm text-text-secondary hover:text-forest-dark"
      >
        <ChevronLeft size={16} /> Kursus Saya
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          {pos?.lesson.videoUrl && youtubeEmbedUrl(pos.lesson.videoUrl) ? (
            <iframe
              key={pos.lesson.id}
              src={youtubeEmbedUrl(pos.lesson.videoUrl)!}
              title={pos.lesson.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="aspect-video w-full rounded-[16px] bg-[#1a2320]"
            />
          ) : pos?.lesson.videoUrl ? (
            <video
              key={pos.lesson.id}
              controls
              src={assetUrl(pos.lesson.videoUrl) ?? undefined}
              className="aspect-video w-full rounded-[16px] bg-[#1a2320]"
            />
          ) : (
            <div className="relative flex aspect-video items-center justify-center rounded-[16px] bg-[#1a2320]">
              <div className="flex flex-col items-center gap-2 text-center">
                <div className="grid h-16 w-16 place-items-center rounded-full bg-white-off/15">
                  <Play size={26} className="text-white-off" />
                </div>
                <p className="text-xs text-white-off/50">Video belum dipasang instruktur untuk lesson ini.</p>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-4">
                <div className="h-1 rounded-full bg-white-off/20">
                  <div
                    className="h-full rounded-full bg-white-off"
                    style={{ width: `${enrollment?.progress ?? 0}%` }}
                  />
                </div>
                <div className="mt-3 flex items-center gap-4 text-white-off/80">
                  <SkipBack size={18} className="opacity-50" />
                  <Play size={18} className="opacity-50" />
                  <SkipForward size={18} className="opacity-50" />
                  <span className="ml-auto text-xs tabular-nums">
                    Progress {enrollment?.progress ?? 0}%
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wide text-text-tertiary">
                {pos ? `Modul ${pos.lesson.moduleIndex + 1} · ${course?.title}` : course?.title}
              </span>
              <h1 className="mt-1 text-xl font-extrabold text-forest-dark">
                {pos?.lesson.title ?? "Memuat..."}
              </h1>
              {course?.description && (
                <p className="mt-2 text-sm leading-relaxed text-text-secondary">{course.description}</p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {enrollment && enrollment.progress < 100 && (
                <Button variant="primary" onClick={completeLesson} disabled={busy || !pos}>
                  <CheckCircle2 size={15} /> {busy ? "Menyimpan..." : "Tandai Selesai"}
                </Button>
              )}
              {enrollment && enrollment.progress >= 100 && (
                <span className="rounded-[8px] bg-surface-light px-3 py-2 text-sm font-semibold text-forest-mid">
                  Kursus selesai 🎉
                </span>
              )}
              <Link href={`/employee/quiz/${id}`}>
                <Button variant="secondary">
                  <FileQuestion size={15} /> Kuis
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <aside className="rounded-[14px] border border-border-mid bg-white-off p-5">
          <h2 className="mb-4 text-sm font-bold text-forest-dark">Materi Kursus</h2>
          {course ? (
            <Curriculum modules={toCurriculum(course.modules, completedIds)} />
          ) : (
            <p className="text-sm text-text-tertiary">Memuat materi...</p>
          )}
        </aside>
      </div>
    </div>
  );
}
