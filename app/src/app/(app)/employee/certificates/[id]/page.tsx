"use client";

import { use } from "react";
import Link from "next/link";
import { ChevronLeft, Printer, Award } from "lucide-react";
import { Button } from "@/components/ui";
import { certificatesApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import { useAppStore } from "@/store/useAppStore";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
}

export default function CertificatePrint({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const currentUser = useAppStore((s) => s.currentUser);
  const { data, loading } = useApi(() => certificatesApi.listMine());
  const cert = (data ?? []).find((c) => c.id === id) ?? null;

  if (loading) return <p className="mx-auto max-w-4xl text-sm text-text-secondary">Memuat sertifikat...</p>;
  if (!cert) return <p className="mx-auto max-w-4xl text-sm text-text-secondary">Sertifikat tidak ditemukan.</p>;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Sembunyikan chrome aplikasi saat print — hanya lembar sertifikat yang tercetak */}
      <style>{`@media print {
        aside, header, nav, .print-hide { display: none !important; }
        main { margin: 0 !important; padding: 0 !important; background: white !important; }
        #certificate-sheet { border: 4px double #2D3630 !important; }
      }`}</style>

      <div className="print-hide flex items-center justify-between">
        <Link
          href="/employee/certificates"
          className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-forest-dark"
        >
          <ChevronLeft size={16} /> Sertifikat
        </Link>
        <Button variant="primary" onClick={() => window.print()}>
          <Printer size={15} /> Cetak / Simpan PDF
        </Button>
      </div>

      <div
        id="certificate-sheet"
        className="rounded-[18px] border-4 border-double border-forest-dark bg-white-off px-10 py-14 text-center sm:px-16"
      >
        <div className="mx-auto mb-8 flex w-fit items-center gap-2.5">
          <div className="grid h-8 w-8 place-items-center rounded-[8px] bg-forest-dark">
            <div className="h-3.5 w-3.5 rounded-[3px] bg-white-off" />
          </div>
          <span className="text-lg font-extrabold tracking-[-0.5px] text-forest-dark">Cosmora</span>
        </div>

        <p className="mb-2 font-mono text-[11px] uppercase tracking-[3px] text-text-tertiary">
          Sertifikat Penyelesaian
        </p>
        <p className="mb-6 text-sm text-text-secondary">Diberikan kepada</p>
        <h1 className="mb-6 text-4xl font-extrabold tracking-[-1px] text-forest-dark">
          {currentUser?.name}
        </h1>
        <p className="mb-2 text-sm text-text-secondary">atas keberhasilan menyelesaikan kursus</p>
        <h2 className="mb-8 text-2xl font-bold text-forest-dark">{cert.course.title}</h2>

        <div className="mx-auto mb-8 grid w-fit place-items-center rounded-full bg-surface-light p-4">
          <Award size={34} className="text-forest-mid" />
        </div>

        <div className="mx-auto flex max-w-md items-center justify-between text-sm">
          <div className="text-left">
            <p className="font-semibold text-forest-dark">Skor Akhir</p>
            <p className="text-text-secondary">{cert.score}%</p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-forest-dark">Tanggal Terbit</p>
            <p className="text-text-secondary">{formatDate(cert.issuedAt)}</p>
          </div>
        </div>

        <p className="mt-10 font-mono text-[10px] tracking-[1px] text-text-tertiary">
          ID Sertifikat: {cert.id}
        </p>
      </div>
    </div>
  );
}
