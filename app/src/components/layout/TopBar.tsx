"use client";

import { Bell, LogOut, Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui";
import { GlobalSearch } from "./GlobalSearch";
import { useAppStore } from "@/store/useAppStore";

interface TopBarProps {
  dark: boolean;
  userName: string;
  streak?: number;
  onMenu?: () => void;
}

export function TopBar({ dark, userName, streak, onMenu }: TopBarProps) {
  const router = useRouter();
  const logout = useAppStore((s) => s.logout);

  function onLogout() {
    logout();
    router.replace("/login");
  }

  return (
    <header
      className={cn(
        "fixed left-0 right-0 top-0 z-10 flex h-[60px] items-center gap-3 border-b px-4 sm:gap-4 sm:px-6 lg:left-60",
        dark
          ? "border-white-off/10 bg-forest-dark"
          : "border-border-light bg-white-off",
      )}
    >
      <button
        onClick={onMenu}
        className={cn(
          "grid h-9 w-9 shrink-0 place-items-center rounded-[8px] transition-colors lg:hidden",
          dark ? "hover:bg-white-off/[0.06]" : "hover:bg-surface-light",
        )}
        aria-label="Buka menu"
      >
        <Menu size={19} className={dark ? "text-white-off/70" : "text-text-secondary"} />
      </button>

      <GlobalSearch dark={dark} />

      <span className="flex-1 sm:hidden" />
      {streak !== undefined && (
        <span className="flex items-center gap-1 text-sm font-semibold text-forest-dark">
          🔥 {streak}
        </span>
      )}

      <button
        className={cn(
          "grid h-9 w-9 place-items-center rounded-[8px] transition-colors",
          dark ? "hover:bg-white-off/[0.06]" : "hover:bg-surface-light",
        )}
        aria-label="Notifikasi"
      >
        <Bell size={17} className={dark ? "text-white-off/70" : "text-text-secondary"} />
      </button>

      <Avatar name={userName} size={34} />

      <button
        onClick={onLogout}
        className={cn(
          "grid h-9 w-9 place-items-center rounded-[8px] transition-colors",
          dark ? "hover:bg-white-off/[0.06]" : "hover:bg-surface-light",
        )}
        aria-label="Keluar"
        title="Keluar"
      >
        <LogOut size={17} className={dark ? "text-white-off/70" : "text-text-secondary"} />
      </button>
    </header>
  );
}
