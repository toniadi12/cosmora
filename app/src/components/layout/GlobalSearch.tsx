"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, BookOpen, User as UserIcon, Building2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { coursesApi, usersApi, platformApi } from "@/lib/api";
import { useAppStore } from "@/store/useAppStore";
import type { Role } from "@/types";

interface Result {
  id: string;
  label: string;
  sub: string;
  kind: "course" | "user" | "company";
  href: string;
}

const courseHref: Record<Role, string> = {
  employee: "/employee/catalog",
  instructor: "/instructor/builder",
  company_admin: "/admin/courses",
  manager: "/manager/assign",
  super_admin: "/super-admin/companies",
};

const kindIcon = { course: BookOpen, user: UserIcon, company: Building2 };

export function GlobalSearch({ dark }: { dark: boolean }) {
  const router = useRouter();
  const currentUser = useAppStore((s) => s.currentUser);
  const [query, setQuery] = useState("");
  const [pool, setPool] = useState<Result[] | null>(null);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  /* Muat data sekali saat pertama fokus, lalu filter lokal saat mengetik */
  async function loadPool() {
    if (pool || !currentUser) return;
    const role = currentUser.role;
    const results: Result[] = [];
    try {
      if (role === "super_admin") {
        const [companies, users] = await Promise.all([platformApi.companies(), platformApi.users()]);
        results.push(
          ...companies.map((c) => ({
            id: c.id, label: c.name, sub: c.plan, kind: "company" as const, href: "/super-admin/companies",
          })),
          ...users.users.map((u) => ({
            id: u.id, label: u.name, sub: u.company?.name ?? "Platform", kind: "user" as const, href: "/super-admin/users",
          })),
        );
      } else {
        const courses = await coursesApi.list();
        results.push(
          ...courses.map((c) => ({
            id: c.id,
            label: c.title,
            sub: c.category,
            kind: "course" as const,
            href: role === "employee" ? `/employee/catalog/${c.id}` : courseHref[role],
          })),
        );
        if (role === "company_admin") {
          const users = await usersApi.list();
          results.push(
            ...users.map((u) => ({
              id: u.id, label: u.name, sub: u.department ?? u.role, kind: "user" as const, href: "/admin/employees",
            })),
          );
        }
        if (role === "manager") {
          const team = await usersApi.team();
          results.push(
            ...team.map((m) => ({
              id: m.id, label: m.name, sub: m.department ?? "Tim", kind: "user" as const, href: "/manager/team",
            })),
          );
        }
      }
    } catch {
      // biarkan kosong bila salah satu sumber gagal
    }
    setPool(results);
  }

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const matches =
    query.trim().length >= 2 && pool
      ? pool.filter((r) => r.label.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 8)
      : [];

  function go(r: Result) {
    setOpen(false);
    setQuery("");
    router.push(r.href);
  }

  return (
    <div ref={boxRef} className="relative hidden flex-1 sm:block">
      <div
        className={cn(
          "flex h-9 items-center gap-2 rounded-[8px] px-3 text-sm",
          dark ? "bg-white-off/[0.06]" : "bg-surface-light",
        )}
      >
        <Search size={15} className={dark ? "text-white-off/40" : "text-text-tertiary"} />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            loadPool();
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            if (e.key === "Enter" && matches[0]) go(matches[0]);
          }}
          placeholder="Cari kursus, karyawan, laporan..."
          className={cn(
            "flex-1 bg-transparent focus:outline-none",
            dark ? "text-white-off placeholder:text-white-off/40" : "text-forest-dark placeholder:text-text-tertiary",
          )}
        />
      </div>

      {open && query.trim().length >= 2 && (
        <div className="absolute inset-x-0 top-11 z-40 overflow-hidden rounded-[10px] border border-border-mid bg-white-off shadow-lg">
          {matches.length === 0 ? (
            <p className="px-4 py-3 text-sm text-text-tertiary">
              {pool === null ? "Memuat..." : "Tidak ada hasil."}
            </p>
          ) : (
            matches.map((r) => {
              const Icon = kindIcon[r.kind];
              return (
                <button
                  key={`${r.kind}-${r.id}`}
                  onClick={() => go(r)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface-light"
                >
                  <Icon size={15} className="shrink-0 text-text-tertiary" />
                  <span className="truncate text-sm font-medium text-forest-dark">{r.label}</span>
                  <span className="ml-auto shrink-0 text-xs text-text-tertiary">{r.sub}</span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
