import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-forest-dark">
      <nav className="fixed inset-x-0 top-0 flex h-[60px] items-center justify-between px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-[8px] bg-white-off" />
          <span className="text-lg font-extrabold tracking-[-0.5px] text-white-off">
            Cosmora
          </span>
        </Link>
        <div className="flex items-center gap-1 rounded-full bg-white-off/[0.06] p-1 text-sm">
          <Link
            href="/login"
            className="rounded-full px-4 py-1.5 font-semibold text-white-off/70 transition-colors hover:text-white-off"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-white-off px-4 py-1.5 font-semibold text-forest-dark"
          >
            Daftar
          </Link>
        </div>
      </nav>

      <main className="flex min-h-screen items-center justify-center px-6 py-24">
        {children}
      </main>
    </div>
  );
}
