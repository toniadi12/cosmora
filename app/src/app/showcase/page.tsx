"use client";

import { useState } from "react";
import {
  Button,
  Input,
  Badge,
  Avatar,
  ProgressBar,
  Toggle,
  KpiCard,
  CourseCard,
  Table,
  type Column,
} from "@/components/ui";
import { mockCourses, mockEmployees } from "@/data/mock";
import type { Employee } from "@/types";

const employeeColumns: Column<Employee>[] = [
  {
    key: "name",
    header: "Nama",
    render: (row) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.name} size={32} />
        <span className="font-semibold">{row.name}</span>
      </div>
    ),
  },
  { key: "department", header: "Departemen", render: (row) => row.department },
  { key: "role", header: "Role", render: (row) => row.role },
  {
    key: "status",
    header: "Status",
    render: (row) => (
      <Badge variant={row.status === "active" ? "published" : "draft"}>
        {row.status}
      </Badge>
    ),
  },
];

export default function ComponentShowcase() {
  const [toggled, setToggled] = useState(true);

  return (
    <main className="mx-auto max-w-6xl space-y-12 p-10">
      <header>
        <h1 className="text-3xl font-extrabold tracking-[-1px] text-forest-dark">
          Cosmora — UI Components
        </h1>
        <p className="mt-1 text-sm text-text-secondary">Phase 1 showcase</p>
      </header>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-tertiary">
          Buttons
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Masuk</Button>
          <Button variant="secondary">Batal</Button>
          <Button variant="ghost">Lewati</Button>
          <Button variant="primary" size="sm">Kecil</Button>
          <Button variant="primary" size="lg">Besar</Button>
        </div>
      </section>

      <section className="grid max-w-md gap-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-tertiary">
          Inputs
        </h2>
        <Input id="email" label="Email kerja" placeholder="nama@perusahaan.id" />
        <Input id="pw" label="Password" type="password" error="Password minimal 8 karakter" />
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-tertiary">
          Badges & Toggle
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="published">Published</Badge>
          <Badge variant="draft">Draft</Badge>
          <Badge variant="enterprise">Enterprise</Badge>
          <Badge variant="business">Business</Badge>
          <Badge variant="mono">ADMIN</Badge>
          <Toggle checked={toggled} onChange={setToggled} />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-tertiary">
          Avatars & Progress
        </h2>
        <div className="flex items-center gap-3">
          <Avatar name="Ayu Lestari" />
          <Avatar name="Budi Santoso" />
          <Avatar name="Cosmora" shape="square" />
        </div>
        <div className="max-w-sm space-y-2">
          <ProgressBar value={88} showLabel />
          <ProgressBar value={55} showLabel />
          <ProgressBar value={22} showLabel />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-tertiary">
          KPI Cards
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <KpiCard label="Total Karyawan" value="1,248" sub="+12% bulan ini" />
          <KpiCard label="Aktif Belajar" value="843" sub="68% dari total" />
          <KpiCard label="Avg Completion" value="78%" />
          <KpiCard label="Kursus Aktif" value="34" />
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-tertiary">
          Course Cards
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {mockCourses.slice(0, 3).map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-text-tertiary">
          Table
        </h2>
        <Table columns={employeeColumns} data={mockEmployees} rowKey={(row) => row.id} />
      </section>
    </main>
  );
}
