"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { SectionHeader, Input, Toggle, Button } from "@/components/ui";
import { platformApi } from "@/lib/api";
import { useApi } from "@/lib/useApi";

const menu = ["General", "Security", "Email", "API Keys", "Maintenance"];

export default function PlatformSettings() {
  const [active, setActive] = useState("General");
  const { data: settings } = useApi(() => platformApi.settings());

  const [platformName, setPlatformName] = useState("Cosmora");
  const [supportEmail, setSupportEmail] = useState("support@cosmora.id");
  const [domain, setDomain] = useState("app.cosmora.id");
  const [maintenance, setMaintenance] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState("60");
  const [enforce2fa, setEnforce2fa] = useState(false);
  const [senderName, setSenderName] = useState("Cosmora");
  const [senderEmail, setSenderEmail] = useState("no-reply@cosmora.id");
  const [apiKey, setApiKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    if (!settings) return;
    if (settings.platformName) setPlatformName(settings.platformName);
    if (settings.supportEmail) setSupportEmail(settings.supportEmail);
    if (settings.domain) setDomain(settings.domain);
    if (settings.sessionTimeoutMin) setSessionTimeout(settings.sessionTimeoutMin);
    if (settings.senderName) setSenderName(settings.senderName);
    if (settings.senderEmail) setSenderEmail(settings.senderEmail);
    if (settings.apiKey) setApiKey(settings.apiKey);
    setMaintenance(settings.maintenance === "true");
    setEnforce2fa(settings.enforce2fa === "true");
  }, [settings]);

  async function persist(entries: Record<string, string>, tab: string) {
    setBusy(true);
    setSaved(null);
    try {
      await platformApi.saveSettings(entries);
      setSaved(tab);
    } finally {
      setBusy(false);
    }
  }

  async function toggleMaintenance(value: boolean) {
    setMaintenance(value);
    await platformApi.saveSettings({ maintenance: String(value) });
  }

  async function toggle2fa(value: boolean) {
    setEnforce2fa(value);
    await platformApi.saveSettings({ enforce2fa: String(value) });
  }

  async function regenerateApiKey() {
    const key = `csm_${crypto.randomUUID().replace(/-/g, "")}`;
    setApiKey(key);
    await platformApi.saveSettings({ apiKey: key });
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <SectionHeader title="Platform Settings" subtitle="Konfigurasi seluruh platform." />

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
          {active === "General" && (
            <div className="max-w-lg space-y-5">
              <Input id="platform-name" label="Nama Platform" value={platformName} onChange={(e) => setPlatformName(e.target.value)} />
              <Input id="support-email" label="Email Support" value={supportEmail} onChange={(e) => setSupportEmail(e.target.value)} />
              <Input id="domain" label="Domain" value={domain} onChange={(e) => setDomain(e.target.value)} />
              <div className="flex items-center gap-3">
                <Button
                  variant="primary"
                  onClick={() => persist({ platformName, supportEmail, domain }, "General")}
                  disabled={busy}
                >
                  {busy ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
                {saved === "General" && <span className="text-sm font-medium text-forest-mid">Tersimpan</span>}
              </div>
            </div>
          )}

          {active === "Security" && (
            <div className="max-w-lg space-y-5">
              <Input
                id="session-timeout"
                label="Timeout sesi (menit)"
                type="number"
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(e.target.value)}
              />
              <div className="flex items-center justify-between rounded-[12px] bg-surface-light p-4">
                <div>
                  <p className="text-sm font-semibold text-forest-dark">Wajibkan 2FA</p>
                  <p className="text-xs text-text-tertiary">Semua admin perusahaan harus mengaktifkan 2FA.</p>
                </div>
                <Toggle checked={enforce2fa} onChange={toggle2fa} />
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="primary"
                  onClick={() => persist({ sessionTimeoutMin: sessionTimeout }, "Security")}
                  disabled={busy}
                >
                  {busy ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
                {saved === "Security" && <span className="text-sm font-medium text-forest-mid">Tersimpan</span>}
              </div>
            </div>
          )}

          {active === "Email" && (
            <div className="max-w-lg space-y-5">
              <Input id="sender-name" label="Nama Pengirim" value={senderName} onChange={(e) => setSenderName(e.target.value)} />
              <Input id="sender-email" label="Email Pengirim" value={senderEmail} onChange={(e) => setSenderEmail(e.target.value)} />
              <div className="flex items-center gap-3">
                <Button
                  variant="primary"
                  onClick={() => persist({ senderName, senderEmail }, "Email")}
                  disabled={busy}
                >
                  {busy ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
                {saved === "Email" && <span className="text-sm font-medium text-forest-mid">Tersimpan</span>}
              </div>
            </div>
          )}

          {active === "API Keys" && (
            <div className="max-w-lg space-y-5">
              <div className="rounded-[12px] bg-surface-light p-4">
                <p className="mb-1 text-xs font-semibold uppercase tracking-[0.5px] text-text-tertiary">
                  API Key Platform
                </p>
                <p className="break-all font-mono text-sm text-forest-dark">
                  {apiKey || "Belum ada API key — generate dulu."}
                </p>
              </div>
              <Button variant="primary" onClick={regenerateApiKey}>
                {apiKey ? "Regenerate Key" : "Generate Key"}
              </Button>
              <p className="text-xs text-text-tertiary">
                Key lama langsung tidak berlaku saat regenerate.
              </p>
            </div>
          )}

          {active === "Maintenance" && (
            <div className="max-w-lg space-y-5">
              <div className="flex items-center justify-between rounded-[12px] bg-surface-light p-4">
                <div>
                  <p className="text-sm font-semibold text-forest-dark">Maintenance Mode</p>
                  <p className="text-xs text-text-tertiary">
                    Nonaktifkan akses seluruh pengguna sementara.
                  </p>
                </div>
                <Toggle checked={maintenance} onChange={toggleMaintenance} />
              </div>
              {maintenance && (
                <p className="text-sm text-text-secondary">
                  Platform sedang dalam mode maintenance. Hanya Super Admin yang dapat mengakses.
                </p>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
