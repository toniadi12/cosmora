"use client";

import { useRef, useState } from "react";
import { Upload, Video, File, Presentation, Image as ImageIcon, ExternalLink } from "lucide-react";
import { SectionHeader, FilterTabs, Button } from "@/components/ui";
import { libraryApi, assetUrl, ApiError } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { ApiLibraryItem } from "@/types";

const filters = ["Semua", "Video", "PDF", "Slide", "Gambar"];

const typeMeta: Record<ApiLibraryItem["type"], { label: string; icon: typeof Video }> = {
  video: { label: "Video", icon: Video },
  pdf: { label: "PDF", icon: File },
  slide: { label: "Slide", icon: Presentation },
  image: { label: "Gambar", icon: ImageIcon },
};

function formatSize(bytes: number) {
  if (bytes >= 1_073_741_824) return `${(bytes / 1_073_741_824).toFixed(1)} GB`;
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

export default function ContentLibrary() {
  const [filter, setFilter] = useState("Semua");
  const [refresh, setRefresh] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { data, loading, error } = useApi(() => libraryApi.list(), [refresh]);

  async function onFilePicked(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      await libraryApi.upload(file);
      setRefresh((n) => n + 1);
    } catch (e) {
      setUploadError(e instanceof ApiError ? e.message : "Upload gagal");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const items = (data ?? []).filter(
    (item) => filter === "Semua" || typeMeta[item.type].label === filter,
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader
        title="Konten Library"
        subtitle="Semua aset konten yang bisa dipakai lintas kursus."
        action={
          <>
            <input
              ref={fileRef}
              type="file"
              accept="video/mp4,video/webm,application/pdf,image/png,image/jpeg,image/webp,.ppt,.pptx"
              className="hidden"
              onChange={(e) => onFilePicked(e.target.files?.[0])}
            />
            <Button variant="primary" onClick={() => fileRef.current?.click()} disabled={uploading}>
              <Upload size={16} /> {uploading ? "Mengunggah..." : "Upload"}
            </Button>
          </>
        }
      />

      <FilterTabs options={filters} active={filter} onChange={setFilter} />

      {uploadError && <p className="text-sm text-text-secondary">{uploadError}</p>}
      {loading && <p className="text-sm text-text-secondary">Memuat library...</p>}
      {error && <p className="text-sm text-text-secondary">{error}</p>}
      {data && items.length === 0 && (
        <div className="grid place-items-center rounded-[14px] border border-border-mid bg-white-off py-16 text-sm text-text-secondary">
          Tidak ada aset {filter !== "Semua" ? filter.toLowerCase() : ""} di library.
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {items.map((item) => {
          const Icon = typeMeta[item.type].icon;
          const href = assetUrl(item.url);
          return (
            <div key={item.id} className="overflow-hidden rounded-[14px] border border-border-mid bg-white-off">
              {item.type === "image" && href ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={href} alt={item.name} className="h-24 w-full object-cover" />
              ) : (
                <div className="grid h-24 place-items-center" style={{ backgroundColor: item.color }}>
                  <Icon size={26} className="text-white-off/80" />
                </div>
              )}
              <div className="p-3">
                <p className="truncate text-sm font-semibold text-forest-dark">{item.name}</p>
                <p className="mt-1 text-xs text-text-tertiary">
                  {formatSize(item.sizeBytes)} · dipakai {item.usedInCount} kursus
                </p>
                {href && (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-forest-mid hover:text-forest-dark"
                  >
                    <ExternalLink size={11} /> Buka file
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
