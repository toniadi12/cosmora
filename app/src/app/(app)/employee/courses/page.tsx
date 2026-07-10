"use client";

import { useState } from "react";
import Link from "next/link";
import { SectionHeader, FilterTabs, ProgressBar, Button } from "@/components/ui";
import { enrollmentsApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

const filters = ["Semua", "Berjalan", "Selesai"];

export default function MyCourses() {
  const [filter, setFilter] = useState("Semua");
  const { data, loading, error } = useApi(() => enrollmentsApi.listMine());

  const enrollments = (data ?? []).filter((e) => {
    if (filter === "Berjalan") return e.status === "in_progress";
    if (filter === "Selesai") return e.status === "completed";
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <SectionHeader title="Kursus Saya" subtitle="Semua kursus yang sedang kamu ikuti." />
      <FilterTabs options={filters} active={filter} onChange={setFilter} />

      {loading && <p className="text-sm text-text-secondary">Memuat kursus...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}
      {data && enrollments.length === 0 && (
        <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
          Belum ada kursus di kategori ini.
        </div>
      )}

      <div className="space-y-3">
        {enrollments.map((e) => (
          <div
            key={e.id}
            className="flex items-center gap-4 rounded-[14px] border border-border-mid bg-white-off p-4"
          >
            <div
              className="h-16 w-24 shrink-0 rounded-[10px]"
              style={{ backgroundColor: e.course.thumbnail }}
            />
            <div className="flex-1">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-text-tertiary">
                {e.course.category}
              </span>
              <h3 className="text-sm font-bold text-forest-dark">{e.course.title}</h3>
              <div className="mt-2 max-w-md">
                <ProgressBar value={e.progress} showLabel />
              </div>
            </div>
            <Link href={`/employee/player/${e.course.id}`}>
              <Button variant="secondary" size="sm">
                {e.status === "completed" ? "Ulangi" : "Lanjutkan"}
              </Button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
