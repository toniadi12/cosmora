"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Plus } from "lucide-react";
import { SectionHeader, FilterTabs, CourseCard, Button } from "@/components/ui";
import { coursesApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { ApiCourse, Course } from "@/types";

const filters = ["Semua", "Published", "Draft"];

function formatDuration(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

/* Petakan course dari API ke bentuk yang dipakai CourseCard */
function toCard(c: ApiCourse): Course {
  return {
    id: c.id,
    title: c.title,
    category: c.category,
    thumbnail: c.thumbnail,
    status: c.status,
    duration: formatDuration(c.durationMin),
  };
}

export default function CourseManagement() {
  const [filter, setFilter] = useState("Semua");
  const [query, setQuery] = useState("");
  const { data, loading, error } = useApi(() => coursesApi.list());

  const courses = (data ?? []).filter((c) => {
    const matchFilter =
      filter === "Semua" ||
      (filter === "Published" && c.status === "published") ||
      (filter === "Draft" && c.status === "draft");
    const matchQuery = c.title.toLowerCase().includes(query.toLowerCase());
    return matchFilter && matchQuery;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader
        title="Kelola Kursus"
        subtitle="Buat dan atur kursus untuk perusahaan."
        action={
          <Link href="/admin/courses/editor">
            <Button variant="primary">
              <Plus size={16} /> Kursus Baru
            </Button>
          </Link>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <FilterTabs options={filters} active={filter} onChange={setFilter} />
        <div className="flex h-10 items-center gap-2 rounded-[8px] border border-border-mid bg-white-off px-3">
          <Search size={15} className="text-text-tertiary" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kursus..."
            className="w-48 bg-transparent text-sm text-forest-dark placeholder:text-text-tertiary focus:outline-none"
          />
        </div>
      </div>

      {loading && <p className="text-sm text-text-secondary">Memuat kursus...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {courses.map((course) => (
          <Link key={course.id} href="/admin/courses/editor">
            <CourseCard course={toCard(course)} />
          </Link>
        ))}
        <Link
          href="/admin/courses/editor"
          className="flex min-h-[180px] flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-border-mid text-center transition-colors hover:bg-white-off"
        >
          <div className="grid h-11 w-11 place-items-center rounded-full bg-surface-light">
            <Plus size={20} className="text-text-tertiary" />
          </div>
          <p className="text-sm font-semibold text-forest-dark">Buat kursus baru</p>
        </Link>
      </div>
    </div>
  );
}
