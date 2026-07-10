"use client";

import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { cn } from "@/lib/cn";
import { SectionHeader, Input, Button, Toggle } from "@/components/ui";
import { companiesApi, assetUrl, ApiError } from "@/lib/api";
import { useApi } from "@/lib/useApi";

const menu = ["Profil", "Notifikasi", "Integrasi", "SSO", "Keamanan"];

const notifOptions = [
  { key: "notifyDeadline", label: "Email pengingat deadline", desc: "Kirim email ke karyawan menjelang deadline kursus." },
  { key: "weeklyDigest", label: "Ringkasan mingguan", desc: "Kirim ringkasan progress tim ke manager tiap Senin." },
  { key: "notifyCertificate", label: "Notifikasi sertifikat", desc: "Beritahu karyawan saat sertifikat terbit." },
];

export default function AdminSettings() {
  const [active, setActive] = useState("Profil");
  const [refresh, setRefresh] = useState(0);
  const { data: company } = useApi(() => companiesApi.me(), [refresh]);

  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [industry, setIndustry] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [notif, setNotif] = useState<Record<string, boolean>>({});
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (company) {
      setName(company.name);
      setWebsite(company.website ?? "");
      setIndustry(company.industry ?? "");
      setNotif(
        Object.fromEntries(notifOptions.map((o) => [o.key, company.settings?.[o.key] === true])),
      );
    }
  }, [company]);

  async function save() {
    setBusy(true);
    setSaved(false);
    try {
      await companiesApi.update({ name, website, industry });
      setSaved(true);
    } finally {
      setBusy(false);
    }
  }

  async function onLogoPicked(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      await companiesApi.uploadLogo(file);
      setRefresh((n) => n + 1);
    } catch (e) {
      setUploadError(e instanceof ApiError ? e.message : "Upload gagal");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function toggleNotif(key: string, value: boolean) {
    setNotif((prev) => ({ ...prev, [key]: value }));
    await companiesApi.updateSettings({ [key]: value });
  }

  const logo = assetUrl(company?.logoUrl);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Pengaturan" subtitle="Kelola profil dan preferensi perusahaan." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="flex flex-col gap-1">
          {menu.map((item) => (
            <button
              key={item}
              onClick={() => setActive(item)}
              className={cn(
                "rounded-[8px] px-3 py-2.5 text-left text-sm font-medium transition-colors",
                active === item
                  ? "bg-forest-dark text-white-off"
                  : "text-text-secondary hover:bg-surface-light",
              )}
            >
              {item}
            </button>
          ))}
        </nav>

        <div className="rounded-[14px] border border-border-mid bg-white-off p-6">
          {active === "Profil" && (
            <div className="max-w-lg space-y-5">
              <div className="flex items-center gap-4">
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt="Logo perusahaan" className="h-16 w-16 rounded-[12px] border border-border-mid object-cover" />
                ) : (
                  <div className="grid h-16 w-16 place-items-center rounded-[12px] bg-surface-light">
                    <Upload size={20} className="text-text-tertiary" />
                  </div>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => onLogoPicked(e.target.files?.[0])}
                />
                <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                  {uploading ? "Mengunggah..." : "Upload Logo"}
                </Button>
              </div>
              {uploadError && <p className="text-sm text-text-secondary">{uploadError}</p>}
              <Input id="company" label="Nama perusahaan" value={name} onChange={(e) => setName(e.target.value)} />
              <Input id="website" label="Website" value={website} onChange={(e) => setWebsite(e.target.value)} />
              <Input id="industry" label="Industri" value={industry} onChange={(e) => setIndustry(e.target.value)} />
              <div className="flex items-center gap-3">
                <Button variant="primary" onClick={save} disabled={busy || !name.trim()}>
                  {busy ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
                {saved && <span className="text-sm font-medium text-forest-mid">Tersimpan</span>}
              </div>
            </div>
          )}

          {active === "Notifikasi" && (
            <div className="max-w-lg space-y-4">
              {notifOptions.map((o) => (
                <div key={o.key} className="flex items-center justify-between rounded-[12px] bg-surface-light p-4">
                  <div>
                    <p className="text-sm font-semibold text-forest-dark">{o.label}</p>
                    <p className="text-xs text-text-tertiary">{o.desc}</p>
                  </div>
                  <Toggle checked={notif[o.key] ?? false} onChange={(v) => toggleNotif(o.key, v)} />
                </div>
              ))}
              <p className="text-xs text-text-tertiary">
                Preferensi tersimpan otomatis. Pengiriman email menyusul saat integrasi email aktif.
              </p>
            </div>
          )}

          {active !== "Profil" && active !== "Notifikasi" && (
            <div className="flex h-40 items-center justify-center text-sm text-text-tertiary">
              Pengaturan {active} akan tersedia di sini.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
