"use client";

import Link from "next/link";
import { Download, Award, Plus } from "lucide-react";
import { SectionHeader, Button } from "@/components/ui";
import { certificatesApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default function Certificates() {
  const { data, loading, error } = useApi(() => certificatesApi.listMine());

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Sertifikat" subtitle="Semua sertifikat yang sudah kamu raih." />

      {loading && <p className="text-sm text-text-secondary">Memuat sertifikat...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {(data ?? []).map((cert) => (
          <div key={cert.id} className="flex flex-col gap-4 rounded-[14px] bg-forest-dark p-6">
            <Award size={28} className="text-white-off/70" />
            <div className="flex-1">
              <h3 className="text-base font-bold text-white-off">{cert.course.title}</h3>
              <p className="mt-1 text-xs text-white-off/50">
                Diterbitkan {formatDate(cert.issuedAt)} · Skor {cert.score}
              </p>
            </div>
            <Link href={`/employee/certificates/${cert.id}`}>
              <Button variant="inverse" size="sm" className="w-fit">
                <Download size={14} /> Download PDF
              </Button>
            </Link>
          </div>
        ))}

        <div className="flex flex-col items-center justify-center gap-2 rounded-[14px] border border-dashed border-border-mid p-6 text-center">
          <div className="grid h-11 w-11 place-items-center rounded-full bg-surface-light">
            <Plus size={20} className="text-text-tertiary" />
          </div>
          <p className="text-sm font-semibold text-forest-dark">Selesaikan kursus berikutnya</p>
          <p className="text-xs text-text-tertiary">Raih sertifikat baru untuk koleksimu.</p>
        </div>
      </div>
    </div>
  );
}
