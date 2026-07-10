"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Inbox } from "lucide-react";
import { SectionHeader, FilterTabs, CourseCard, Button } from "@/components/ui";
import { coursesApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useAppStore } from "@/store/useAppStore";
import type { ApiCourse, Course } from "@/types";

const filters = ["Semua", "Published", "Draft"];

function toCard(c: ApiCourse): Course {
  const h = Math.floor(c.durationMin / 60);
  const m = c.durationMin % 60;
  return {
    id: c.id,
    title: c.title,
    category: c.category,
    thumbnail: c.thumbnail,
    status: c.status,
    duration: h > 0 ? `${h}h ${m}m` : `${m}m`,
  };
}

export default function InstructorCourses() {
  const [filter, setFilter] = useState("Semua");
  const currentUser = useAppStore((s) => s.currentUser);
  const { data, loading, error } = useApi(() => coursesApi.list());

  const courses = (data ?? [])
    .filter((c) => c.instructor?.id === currentUser?.id)
    .filter(
      (c) =>
        filter === "Semua" ||
        (filter === "Published" && c.status === "published") ||
        (filter === "Draft" && c.status === "draft"),
    );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader
        title="Kursus Saya"
        subtitle="Kelola kursus yang kamu buat."
        action={
          <Link href="/instructor/builder">
            <Button variant="primary">
              <Plus size={16} /> Kursus Baru
            </Button>
          </Link>
        }
      />

      <FilterTabs options={filters} active={filter} onChange={setFilter} />

      {loading && <p className="text-sm text-text-secondary">Memuat kursus...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}
      {data && courses.length === 0 && (
        <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
          Belum ada kursus.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {courses.map((course) => (
          <Link key={course.id} href="/instructor/builder">
            <CourseCard course={toCard(course)} />
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-4 rounded-[14px] border border-border-mid bg-white-off p-5">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-surface-light">
          <Inbox size={20} className="text-forest-mid" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-forest-dark">
            2 permintaan review dari Company Admin
          </p>
          <p className="text-xs text-text-tertiary">
            Kursus "Data Privacy" dan "Anti-Korupsi" menunggu revisi kamu.
          </p>
        </div>
        <Button variant="secondary" size="sm">Lihat</Button>
      </div>
    </div>
  );
}
