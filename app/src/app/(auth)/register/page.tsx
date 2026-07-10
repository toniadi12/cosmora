"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { AuthCard, AuthField, StepIndicator } from "@/components/auth";
import { Button } from "@/components/ui";
import { authApi, ApiError } from "@/lib/api";
import { useAppStore } from "@/store/useAppStore";
import { roleHome } from "@/lib/navigation";

const steps = ["Perusahaan", "Admin", "Selesai"];

const initialForm = {
  companyName: "",
  industry: "",
  website: "",
  name: "",
  email: "",
  password: "",
};

export default function RegisterPage() {
  const router = useRouter();
  const setSession = useAppStore((s) => s.setSession);

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, user } = await authApi.register(form);
      setSession(token, user);
      router.push(roleHome[user.role]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      title="Daftar Perusahaan"
      subtitle="Mulai trial gratis 30 hari, tanpa kartu kredit."
      width={520}
    >
      <StepIndicator steps={steps} current={step} />

      <form className="flex flex-col gap-4" onSubmit={onSubmit}>
        {step === 0 && (
          <>
            <AuthField id="company" label="Nama perusahaan" placeholder="PT Maju Bersama" value={form.companyName} onChange={set("companyName")} />
            <div className="grid grid-cols-2 gap-4">
              <AuthField id="industry" label="Industri" placeholder="Teknologi" value={form.industry} onChange={set("industry")} />
              <AuthField id="website" label="Website" placeholder="perusahaan.id" value={form.website} onChange={set("website")} />
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <AuthField id="fullname" label="Nama lengkap" placeholder="Nama Anda" value={form.name} onChange={set("name")} />
            <AuthField id="email" label="Email kerja" type="email" placeholder="nama@perusahaan.id" value={form.email} onChange={set("email")} />
            <AuthField id="password" label="Password" password placeholder="Minimal 8 karakter" value={form.password} onChange={set("password")} />
          </>
        )}

        {step === 2 && (
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-full bg-white-off/10 text-2xl">🎉</div>
            <h2 className="text-lg font-bold text-white-off">Hampir selesai!</h2>
            <p className="max-w-xs text-sm text-white-off/50">
              Klik tombol di bawah untuk membuat workspace dan memulai trial gratis Anda.
            </p>
          </div>
        )}

        {error && (
          <p className="rounded-[8px] bg-white-off/[0.06] px-3 py-2 text-sm text-white-off/80">{error}</p>
        )}

        <div className="mt-2 flex items-center gap-3">
          {step > 0 && (
            <Button type="button" variant="ghost" onClick={back} className="text-white-off/70 hover:bg-white-off/[0.06]">
              <ArrowLeft size={16} /> Kembali
            </Button>
          )}
          {step < steps.length - 1 ? (
            <Button type="button" variant="inverse" fullWidth onClick={next}>
              Lanjut <ArrowRight size={16} />
            </Button>
          ) : (
            <Button type="submit" variant="inverse" fullWidth disabled={loading}>
              {loading ? "Memproses..." : "Mulai Trial Gratis"} <ArrowRight size={16} />
            </Button>
          )}
        </div>

        <p className="text-center text-sm text-white-off/50">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-white-off hover:underline">
            Masuk
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
