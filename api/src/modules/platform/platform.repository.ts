import { prisma } from "@/lib/prisma.js";

/* Query lintas-tenant — HANYA dipakai super_admin (tanpa filter companyId) */
export const platformRepository = {
  companiesWithCounts() {
    return prisma.company.findMany({
      include: { _count: { select: { users: true, courses: true } } },
      orderBy: { createdAt: "desc" },
    });
  },

  companyPlans() {
    return prisma.company.findMany({ select: { id: true, plan: true } });
  },

  countCompanies() {
    return prisma.company.count();
  },

  countUsers(where: Parameters<typeof prisma.user.count>[0] = {}) {
    return prisma.user.count(where);
  },

  usersWithCompany(take = 100) {
    return prisma.user.findMany({
      take,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        lastLoginAt: true,
        company: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  planDistribution() {
    return prisma.company.groupBy({ by: ["plan"], _count: { _all: true } });
  },

  avgProgressForCompanies(companyIds: string[]) {
    return prisma.enrollment.aggregate({
      where: { course: { companyId: { in: companyIds } } },
      _avg: { progress: true },
    });
  },

  // ── Platform settings (key-value) ──────────
  listSettings() {
    return prisma.platformSetting.findMany();
  },
  upsertSetting(key: string, value: string) {
    return prisma.platformSetting.upsert({ where: { key }, create: { key, value }, update: { value } });
  },

  // ── Snapshot metrik bulanan lintas-tenant ──
  countActiveLearnersPlatform() {
    return prisma.enrollment
      .findMany({ where: { status: "in_progress" }, select: { userId: true }, distinct: ["userId"] })
      .then((rows) => rows.length);
  },
  avgProgressPlatform() {
    return prisma.enrollment.aggregate({ _avg: { progress: true } });
  },
  upsertSnapshot(companyId: string, month: string, data: { avgProgress: number; activeLearners: number; mrrIdr: bigint }) {
    return prisma.metricSnapshot.upsert({
      where: { companyId_month: { companyId, month } },
      create: { companyId, month, ...data },
      update: data,
    });
  },
  listSnapshots(companyId: string) {
    return prisma.metricSnapshot.findMany({ where: { companyId }, orderBy: { month: "asc" } });
  },
};
