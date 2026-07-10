import Link from "next/link";
import { Info, ArrowLeft } from "lucide-react";
import { AuthCard, AuthField } from "@/components/auth";
import { Button } from "@/components/ui";

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Lupa Password"
      subtitle="Masukkan email kerja Anda, kami kirim link reset."
    >
      <form className="flex flex-col gap-4">
        <AuthField id="email" label="Email kerja" type="email" placeholder="nama@perusahaan.id" />

        <Button variant="inverse" fullWidth size="lg">
          Kirim Link Reset
        </Button>

        <div className="flex items-start gap-2.5 rounded-[10px] bg-white-off/[0.04] p-3.5 text-xs text-white-off/50">
          <Info size={15} className="mt-0.5 shrink-0" />
          <span>
            Cek folder spam jika email tidak muncul. Link reset berlaku selama 1 jam.
          </span>
        </div>

        <Link
          href="/login"
          className="flex items-center justify-center gap-1.5 text-sm text-white-off/70 hover:text-white-off"
        >
          <ArrowLeft size={15} /> Kembali ke halaman masuk
        </Link>
      </form>
    </AuthCard>
  );
}
