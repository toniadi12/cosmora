"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import type { RoleConfig } from "@/lib/navigation";

interface SidebarProps {
  config: RoleConfig;
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ config, open = false, onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-30 flex h-screen w-60 flex-col px-4 py-6 transition-transform duration-200 lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full",
      )}
      style={{ backgroundColor: config.sidebarBg }}
    >
      <div className="mb-8 flex items-center gap-2.5 px-3">
        <div className="h-7 w-7 rounded-[8px] bg-white-off" />
        <span className="text-lg font-extrabold tracking-[-0.5px] text-white-off">
          Cosmora
        </span>
        {config.badge && (
          <span className="ml-auto rounded-[4px] bg-white-off/[0.13] px-2 py-0.5 font-mono text-[9px] tracking-[2px] text-white-off/85">
            {config.badge}
          </span>
        )}
      </div>

      <nav className="flex flex-col gap-1">
        {config.nav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex h-[38px] items-center gap-2.5 rounded-[8px] px-3 text-sm transition-colors",
                active
                  ? "bg-white-off/[0.13] font-semibold text-white-off"
                  : "font-normal text-text-tertiary hover:bg-white-off/[0.05]",
              )}
            >
              <Icon
                size={16}
                className={active ? "text-white-off/85" : "text-text-tertiary/35"}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
