"use client";

import { useState } from "react";
import { AuthCard, AuthField, PasswordStrength } from "@/components/auth";
import { Button } from "@/components/ui";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const mismatch = confirm.length > 0 && password !== confirm;

  return (
    <AuthCard title="Reset Password" subtitle="Buat password baru untuk akun Anda.">
      <form className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <AuthField
            id="password"
            label="Password baru"
            password
            placeholder="Minimal 8 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <PasswordStrength password={password} />
        </div>

        <AuthField
          id="confirm"
          label="Konfirmasi password"
          password
          placeholder="Ulangi password baru"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        {mismatch && (
          <span className="text-xs text-white-off/60">Password tidak cocok.</span>
        )}

        <Button variant="inverse" fullWidth size="lg" className="mt-2">
          Simpan Password Baru
        </Button>
      </form>
    </AuthCard>
  );
}
