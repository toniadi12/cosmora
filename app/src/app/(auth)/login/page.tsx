"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthCard, AuthField } from "@/components/auth";
import { Button } from "@/components/ui";
import { authApi, ApiError } from "@/lib/api";
import { useAppStore } from "@/store/useAppStore";
import { roleHome } from "@/lib/navigation";

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAppStore((s) => s.setSession);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, user } = await authApi.login(email, password);
      setSession(token, user);
      router.push(roleHome[user.role]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal terhubung ke server");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard title="Masuk ke Cosmora" subtitle="Lanjutkan proses belajar tim Anda.">
      <form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <AuthField
          id="email"
          label="Email kerja"
          type="email"
          placeholder="nama@perusahaan.id"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <AuthField
          id="password"
          label="Password"
          password
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && (
          <p className="rounded-[8px] bg-white-off/[0.06] px-3 py-2 text-sm text-white-off/80">
            {error}
          </p>
        )}

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-white-off/60">
            <input type="checkbox" className="h-4 w-4 accent-white-off" />
            Ingat saya
          </label>
          <Link href="/forgot-password" className="text-white-off/70 hover:text-white-off">
            Lupa password?
          </Link>
        </div>

        <Button type="submit" variant="inverse" fullWidth size="lg" className="mt-2" disabled={loading}>
          {loading ? "Memproses..." : "Masuk"}
        </Button>

        <p className="text-center text-sm text-white-off/50">
          Belum punya akun?{" "}
          <Link href="/register" className="font-semibold text-white-off hover:underline">
            Daftar perusahaan
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
