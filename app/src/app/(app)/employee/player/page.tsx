"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { enrollmentsApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

/* Route lama tanpa konteks — arahkan ke kursus berjalan terbaru */
export default function PlayerRedirect() {
  const router = useRouter();
  const { data: enrollments } = useApi(() => enrollmentsApi.listMine());

  useEffect(() => {
    if (!enrollments) return;
    const current =
      [...enrollments]
        .filter((e) => e.status === "in_progress")
        .sort((a, b) => b.progress - a.progress)[0] ?? enrollments[0];
    router.replace(current ? `/employee/player/${current.course.id}` : "/employee/courses");
  }, [enrollments, router]);

  return <p className="mx-auto max-w-6xl text-sm text-text-secondary">Membuka kursus...</p>;
}
