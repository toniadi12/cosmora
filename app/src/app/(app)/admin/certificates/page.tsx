"use client";

import Link from "next/link";
import { Download } from "lucide-react";
import { SectionHeader, Table, Avatar, Button, type Column } from "@/components/ui";
import { certificatesApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { ApiCompanyCertificate } from "@/types";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

const columns: Column<ApiCompanyCertificate>[] = [
  {
    key: "employee",
    header: "Karyawan",
    render: (row) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.user.name} size={32} />
        <span className="font-semibold">{row.user.name}</span>
      </div>
    ),
  },
  { key: "course", header: "Kursus", render: (row) => row.course.title },
  { key: "date", header: "Tanggal", render: (row) => formatDate(row.issuedAt) },
  { key: "score", header: "Skor", render: (row) => `${row.score}%` },
  {
    key: "action",
    header: "",
    align: "right",
    render: (row) => (
      <Link href={`/admin/certificates/${row.id}`}>
        <Button variant="ghost" size="sm">
          <Download size={14} /> PDF
        </Button>
      </Link>
    ),
  },
];

export default function AdminCertificates() {
  const { data, loading, error } = useApi(() => certificatesApi.listCompany());

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Sertifikat" subtitle="Sertifikat yang diterbitkan karyawan." />

      {loading && <p className="text-sm text-text-secondary">Memuat...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}
      {data && data.length === 0 && (
        <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
          Belum ada sertifikat diterbitkan.
        </div>
      )}
      {data && data.length > 0 && (
        <Table columns={columns} data={data} rowKey={(row) => row.id} />
      )}
    </div>
  );
}
