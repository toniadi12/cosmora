import {
  LayoutDashboard,
  Building2,
  CreditCard,
  BarChart3,
  Users,
  Settings,
  BookOpen,
  GraduationCap,
  Award,
  UserCog,
  ClipboardList,
  FolderOpen,
  FileQuestion,
  Target,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface RoleConfig {
  badge: string | null;
  sidebarBg: string;
  topbarDark: boolean;
  nav: NavItem[];
}

/* Route segment (first path part) → shell config, nav, and theme per design spec */
export const roleConfig: Record<Role, RoleConfig> = {
  super_admin: {
    badge: "SUPER",
    sidebarBg: "#1a2320",
    topbarDark: true,
    nav: [
      { label: "Overview", href: "/super-admin/overview", icon: LayoutDashboard },
      { label: "Companies", href: "/super-admin/companies", icon: Building2 },
      { label: "Billing", href: "/super-admin/billing", icon: CreditCard },
      { label: "Analytics", href: "/super-admin/analytics", icon: BarChart3 },
      { label: "Manajemen User", href: "/super-admin/users", icon: Users },
      { label: "Template Kompetensi", href: "/super-admin/competency-templates", icon: Target },
      { label: "Platform Settings", href: "/super-admin/settings", icon: Settings },
    ],
  },
  company_admin: {
    badge: "ADMIN",
    sidebarBg: "#2D3630",
    topbarDark: false,
    nav: [
      { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
      { label: "Kursus", href: "/admin/courses", icon: BookOpen },
      { label: "Assign Kursus", href: "/admin/assign", icon: ClipboardList },
      { label: "Karyawan", href: "/admin/employees", icon: Users },
      { label: "Reports", href: "/admin/reports", icon: BarChart3 },
      { label: "Analisis Kebutuhan", href: "/admin/tna", icon: Target },
      { label: "Sertifikat", href: "/admin/certificates", icon: Award },
      { label: "Billing", href: "/admin/billing", icon: CreditCard },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
  manager: {
    badge: "MANAGER",
    sidebarBg: "#2D3630",
    topbarDark: false,
    nav: [
      { label: "Team Overview", href: "/manager/overview", icon: LayoutDashboard },
      { label: "Anggota Tim", href: "/manager/team", icon: Users },
      { label: "Assign Kursus", href: "/manager/assign", icon: ClipboardList },
      { label: "Kebutuhan Tim", href: "/manager/tna", icon: Target },
      { label: "Laporan Tim", href: "/manager/reports", icon: BarChart3 },
    ],
  },
  employee: {
    badge: null,
    sidebarBg: "#2D3630",
    topbarDark: false,
    nav: [
      { label: "Home", href: "/employee/home", icon: LayoutDashboard },
      { label: "Kursus Saya", href: "/employee/courses", icon: BookOpen },
      { label: "Katalog", href: "/employee/catalog", icon: GraduationCap },
      { label: "Sertifikat", href: "/employee/certificates", icon: Award },
      { label: "Profil", href: "/employee/profile", icon: UserCog },
    ],
  },
  instructor: {
    badge: "INSTRUKTUR",
    sidebarBg: "#2D3630",
    topbarDark: false,
    nav: [
      { label: "Kursus Saya", href: "/instructor/courses", icon: BookOpen },
      { label: "Course Builder", href: "/instructor/builder", icon: ClipboardList },
      { label: "Kuis & Soal", href: "/instructor/quiz", icon: FileQuestion },
      { label: "Peta Kompetensi", href: "/instructor/competencies", icon: Target },
      { label: "Konten Library", href: "/instructor/library", icon: FolderOpen },
      { label: "Analytics", href: "/instructor/analytics", icon: BarChart3 },
    ],
  },
};

/* Maps the first URL segment to its role key */
export const segmentToRole: Record<string, Role> = {
  "super-admin": "super_admin",
  admin: "company_admin",
  manager: "manager",
  employee: "employee",
  instructor: "instructor",
};

/* Halaman utama tiap role — tujuan redirect setelah login */
export const roleHome: Record<Role, string> = {
  super_admin: "/super-admin/overview",
  company_admin: "/admin/dashboard",
  manager: "/manager/overview",
  employee: "/employee/home",
  instructor: "/instructor/courses",
};
