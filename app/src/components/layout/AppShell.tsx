"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { roleConfig } from "@/lib/navigation";
import { usersApi } from "@/lib/api";
import { useAppStore } from "@/store/useAppStore";

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const isAuthenticated = useAppStore((s) => s.isAuthenticated);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [streak, setStreak] = useState<number | undefined>(undefined);

  // Tunggu hydrate localStorage sebelum menilai status login (hindari redirect palsu)
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  // Streak asli dari aktivitas belajar (khusus employee)
  useEffect(() => {
    if (ready && currentUser?.role === "employee") {
      usersApi.streak().then((r) => setStreak(r.streak)).catch(() => setStreak(undefined));
    }
  }, [ready, currentUser?.role]);

  useEffect(() => {
    if (ready && !isAuthenticated) router.replace("/login");
  }, [ready, isAuthenticated, router]);

  if (!ready || !currentUser) return null;

  const config = roleConfig[currentUser.role];

  return (
    <div className="min-h-screen">
      <Sidebar config={config} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-forest-dark/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <TopBar
        dark={config.topbarDark}
        userName={currentUser.name}
        streak={streak}
        onMenu={() => setSidebarOpen(true)}
      />
      <main className="mt-[60px] min-h-[calc(100vh-60px)] bg-surface-light px-4 py-5 sm:px-6 lg:ml-60 lg:px-8 lg:py-7">
        {children}
      </main>
    </div>
  );
}
