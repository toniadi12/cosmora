"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, Upload, Video, FileText, File, HelpCircle, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { Toggle, Button, Badge } from "@/components/ui";
import { coursesApi, libraryApi, assetUrl } from "@/lib/api";
import { youtubeEmbedUrl } from "@/lib/video";
import { useApi } from "@/lib/useApi";
import { useAppStore } from "@/store/useAppStore";
import type { ApiCourseDetail, ApiLessonDetail } from "@/types";

interface CourseBuilderProps {
  backHref: string;
  backLabel: string;
  treeWidth?: number;
  settingsWidth?: number;
  showInstructorNote?: boolean;
  onlyMine?: boolean;
}

type LessonType = "video" | "text" | "pdf" | "quiz";

const contentTypes: { id: LessonType; label: string; icon: typeof Video }[] = [
  { id: "video", label: "Video", icon: Video },
  { id: "text", label: "Teks", icon: FileText },
  { id: "pdf", label: "PDF", icon: File },
  { id: "quiz", label: "Kuis", icon: HelpCircle },
];

const selectClass =
  "h-10 rounded-[8px] border border-border-mid bg-white-off px-3 text-sm text-forest-dark focus:border-forest-mid focus:outline-none";

export function CourseBuilder({
  backHref,
  backLabel,
  treeWidth = 260,
  settingsWidth = 280,
  showInstructorNote = false,
  onlyMine = false,
}: CourseBuilderProps) {
  const currentUser = useAppStore((s) => s.currentUser);
  const { data: courses } = useApi(() => coursesApi.list());
  const { data: libraryItems } = useApi(() => libraryApi.list());
  const pickable = (courses ?? []).filter((c) => !onlyMine || c.instructor?.id === currentUser?.id);
  const libraryVideos = (libraryItems ?? []).filter((i) => i.type === "video" && i.url);

  const [courseId, setCourseId] = useState("");
  const [detail, setDetail] = useState<ApiCourseDetail | null>(null);
  const [activeLesson, setActiveLesson] = useState<ApiLessonDetail | null>(null);
  const [refresh, setRefresh] = useState(0);

  // Draft edit lesson terpilih
  const [title, setTitle] = useState("");
  const [contentType, setContentType] = useState<LessonType>("video");
  const [duration, setDuration] = useState(0);
  const [videoUrl, setVideoUrl] = useState("");
  const [required, setRequired] = useState(true);
  const [transcript, setTranscript] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!courseId && pickable.length > 0) setCourseId(pickable[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickable.length]);

  useEffect(() => {
    if (!courseId) return;
    let active = true;
    coursesApi.get(courseId).then((d) => {
      if (!active) return;
      setDetail(d);
      const first = d.modules[0]?.lessons[0] ?? null;
      setActiveLesson((prev) => {
        const stillExists = prev && d.modules.some((m) => m.lessons.some((l) => l.id === prev.id));
        return stillExists ? prev : first;
      });
    });
    return () => {
      active = false;
    };
  }, [courseId, refresh]);

  useEffect(() => {
    if (activeLesson) {
      setTitle(activeLesson.title);
      setContentType(activeLesson.type);
      setDuration(activeLesson.durationMin);
      setVideoUrl(activeLesson.videoUrl ?? "");
      setSaved(false);
    }
  }, [activeLesson]);

  const moduleOf = (lessonId: string) =>
    detail?.modules.find((m) => m.lessons.some((l) => l.id === lessonId));

  async function saveLesson() {
    if (!detail || !activeLesson) return;
    const mod = moduleOf(activeLesson.id);
    if (!mod) return;
    setBusy(true);
    try {
      await coursesApi.updateLesson(detail.id, mod.id, activeLesson.id, {
        title: title.trim() || activeLesson.title,
        type: contentType,
        durationMin: duration,
        videoUrl: contentType === "video" ? videoUrl || null : null,
      });
      setSaved(true);
      setRefresh((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  async function addModule() {
    if (!detail) return;
    const name = `Modul Baru ${detail.modules.length + 1}`;
    await coursesApi.addModule(detail.id, { title: name, order: detail.modules.length });
    setRefresh((n) => n + 1);
  }

  async function addLesson(moduleId: string, count: number) {
    if (!detail) return;
    await coursesApi.addLesson(detail.id, moduleId, { title: "Lesson Baru", order: count });
    setRefresh((n) => n + 1);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-forest-dark"
        >
          <ChevronLeft size={16} /> {backLabel}
        </Link>
        <select className={selectClass} value={courseId} onChange={(e) => setCourseId(e.target.value)}>
          {pickable.length === 0 && <option value="">Belum ada kursus</option>}
          {pickable.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        <aside
          className="w-full shrink-0 rounded-[14px] border border-border-mid bg-white-off p-4 lg:w-[var(--tree-w)]"
          style={{ "--tree-w": `${treeWidth}px` } as React.CSSProperties}
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-forest-dark">Struktur Kursus</h2>
            <button onClick={addModule} className="text-text-tertiary hover:text-forest-dark" title="Tambah modul">
              <Plus size={16} />
            </button>
          </div>
          <div className="space-y-4">
            {(detail?.modules ?? []).map((module, i) => (
              <div key={module.id}>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.5px] text-text-tertiary">
                  Modul {i + 1}
                </p>
                <p className="mb-2 text-sm font-semibold text-forest-dark">{module.title}</p>
                <div className="space-y-1">
                  {module.lessons.map((lesson) => (
                    <button
                      key={lesson.id}
                      onClick={() => setActiveLesson(lesson)}
                      className={cn(
                        "w-full rounded-[8px] px-3 py-2 text-left text-sm transition-colors",
                        activeLesson?.id === lesson.id
                          ? "bg-surface-light font-semibold text-forest-dark"
                          : "text-text-secondary hover:bg-surface-light",
                      )}
                    >
                      {lesson.title}
                    </button>
                  ))}
                  <button
                    onClick={() => addLesson(module.id, module.lessons.length)}
                    className="flex w-full items-center gap-1.5 rounded-[8px] px-3 py-2 text-left text-xs text-text-tertiary hover:bg-surface-light hover:text-forest-dark"
                  >
                    <Plus size={12} /> Tambah lesson
                  </button>
                </div>
              </div>
            ))}
            {detail && detail.modules.length === 0 && (
              <p className="text-xs text-text-tertiary">Belum ada modul — tambahkan dengan tombol +.</p>
            )}
          </div>
        </aside>

        <div className="flex-1 space-y-5 rounded-[14px] border border-border-mid bg-white-off p-6">
          {activeLesson ? (
            <>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xl font-extrabold tracking-[-0.5px] text-forest-dark focus:outline-none"
              />

              <div className="flex gap-2">
                {contentTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.id}
                      onClick={() => setContentType(type.id)}
                      className={cn(
                        "flex items-center gap-2 rounded-[8px] border px-3 py-2 text-sm font-medium transition-colors",
                        contentType === type.id
                          ? "border-forest-dark bg-forest-dark text-white-off"
                          : "border-border-mid text-text-secondary hover:bg-surface-light",
                      )}
                    >
                      <Icon size={15} /> {type.label}
                    </button>
                  );
                })}
              </div>

              {contentType === "video" ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-text-secondary">
                        Video dari Konten Library
                      </label>
                      <select
                        className={cn(selectClass, "w-full")}
                        value={libraryVideos.some((v) => v.url === videoUrl) ? videoUrl : ""}
                        onChange={(e) => setVideoUrl(e.target.value)}
                      >
                        <option value="">Pilih dari library...</option>
                        {libraryVideos.map((v) => (
                          <option key={v.id} value={v.url!}>{v.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-text-secondary">
                        Atau tempel link YouTube / URL video
                      </label>
                      <input
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://youtube.com/watch?v=..."
                        className="h-10 w-full rounded-[8px] border border-border-mid bg-white-off px-3 text-sm text-forest-dark placeholder:text-text-tertiary focus:border-forest-mid focus:outline-none"
                      />
                    </div>
                  </div>
                  {videoUrl && youtubeEmbedUrl(videoUrl) ? (
                    <iframe
                      key={videoUrl}
                      src={youtubeEmbedUrl(videoUrl)!}
                      title="Pratinjau video"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="aspect-video w-full rounded-[12px] bg-[#1a2320]"
                    />
                  ) : videoUrl ? (
                    <video
                      key={videoUrl}
                      controls
                      src={assetUrl(videoUrl) ?? undefined}
                      className="aspect-video w-full rounded-[12px] bg-[#1a2320]"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 rounded-[12px] border-2 border-dashed border-border-mid py-12 text-center">
                      <Upload size={24} className="text-text-tertiary" />
                      <p className="text-sm font-semibold text-forest-dark">Belum ada video terpasang</p>
                      <p className="text-xs text-text-tertiary">Upload MP4/WebM lewat menu Konten Library, lalu pilih di atas.</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 rounded-[12px] border-2 border-dashed border-border-mid py-12 text-center">
                  <Upload size={24} className="text-text-tertiary" />
                  <p className="text-sm font-semibold text-forest-dark">Seret file atau klik untuk upload</p>
                  <p className="text-xs text-text-tertiary">Kelola aset lewat menu Konten Library</p>
                </div>
              )}

              {showInstructorNote && (
                <div>
                  <label className="mb-2 block text-xs font-semibold text-text-secondary">
                    Catatan Instruktur (opsional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Catatan internal untuk tim kurikulum..."
                    className="w-full rounded-[8px] border border-border-mid bg-white-off p-3 text-sm text-forest-dark placeholder:text-text-tertiary focus:border-forest-mid focus:outline-none"
                  />
                </div>
              )}
            </>
          ) : (
            <div className="grid h-64 place-items-center text-sm text-text-tertiary">
              Pilih lesson di struktur kursus.
            </div>
          )}
        </div>

        <aside
          className="w-full shrink-0 space-y-5 rounded-[14px] border border-border-mid bg-white-off p-5 lg:w-[var(--settings-w)]"
          style={{ "--settings-w": `${settingsWidth}px` } as React.CSSProperties}
        >
          <h2 className="text-sm font-bold text-forest-dark">Pengaturan Lesson</h2>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-text-secondary">Durasi (menit)</label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="h-10 w-full rounded-[8px] border border-border-mid bg-white-off px-3 text-sm text-forest-dark focus:border-forest-mid focus:outline-none"
            />
          </div>

          <div className="space-y-3 border-t border-border-light pt-4">
            <SettingRow label="Wajib diselesaikan" checked={required} onChange={setRequired} />
            <SettingRow label="Aktifkan transkrip" checked={transcript} onChange={setTranscript} />
          </div>

          <div className="flex items-center justify-between border-t border-border-light pt-4">
            <span className="text-xs text-text-secondary">Status Kursus</span>
            <Badge variant={detail?.status === "published" ? "published" : "draft"}>
              {detail?.status === "published" ? "Published" : "Draft"}
            </Badge>
          </div>

          <Button variant="primary" fullWidth onClick={saveLesson} disabled={busy || !activeLesson}>
            {busy ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
          {saved && <p className="text-center text-xs font-medium text-forest-mid">Lesson tersimpan.</p>}
        </aside>
      </div>
    </div>
  );
}

function SettingRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-forest-dark">{label}</span>
      <Toggle checked={checked} onChange={onChange} />
    </div>
  );
}
