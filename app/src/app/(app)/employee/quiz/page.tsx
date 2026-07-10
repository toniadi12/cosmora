"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { enrollmentsApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

/* Route lama tanpa konteks — arahkan ke kuis kursus berjalan terbaru */
export default function QuizRedirect() {
  const router = useRouter();
  const { data: enrollments } = useApi(() => enrollmentsApi.listMine());

  useEffect(() => {
    if (!enrollments) return;
    const current =
      [...enrollments]
        .filter((e) => e.status === "in_progress")
        .sort((a, b) => b.progress - a.progress)[0] ?? enrollments[0];
    router.replace(current ? `/employee/quiz/${current.course.id}` : "/employee/courses");
  }, [enrollments, router]);

  return <p className="mx-auto max-w-2xl text-sm text-text-secondary">Membuka kuis...</p>;
}
