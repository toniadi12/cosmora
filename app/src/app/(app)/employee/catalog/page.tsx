"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { SectionHeader, FilterTabs, CourseCard } from "@/components/ui";
import { coursesApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { ApiCourse, Course } from "@/types";

const categories = ["Semua", "Compliance", "Soft Skills", "Leadership", "Teknis"];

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

export default function Catalog() {
  const [category, setCategory] = useState("Semua");
  const [query, setQuery] = useState("");
  const { data, loading, error } = useApi(() => coursesApi.list());

  const courses = (data ?? []).filter((c) => {
    const matchCategory = category === "Semua" || c.category === category;
    const matchQuery = c.title.toLowerCase().includes(query.toLowerCase());
    return matchCategory && matchQuery;
  });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Katalog Kursus" subtitle="Jelajahi dan mulai kursus baru." />

      <div className="flex flex-col gap-4">
        <div className="flex h-11 items-center gap-2 rounded-[10px] border border-border-mid bg-white-off px-3.5">
          <Search size={16} className="text-text-tertiary" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari kursus..."
            className="flex-1 bg-transparent text-sm text-forest-dark placeholder:text-text-tertiary focus:outline-none"
          />
        </div>
        <FilterTabs options={categories} active={category} onChange={setCategory} />
      </div>

      {loading && <p className="text-sm text-text-secondary">Memuat katalog...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}
      {data && courses.length === 0 && (
        <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
          Tidak ada kursus yang cocok.
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {courses.map((course) => (
          <Link key={course.id} href={`/employee/catalog/${course.id}`}>
            <CourseCard course={toCard(course)} />
          </Link>
        ))}
      </div>
    </div>
  );
}
