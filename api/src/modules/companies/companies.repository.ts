import { prisma } from "@/lib/prisma.js";
import type { Prisma } from "@prisma/client";

export const companiesRepository = {
  findById(id: string) {
    return prisma.company.findUnique({ where: { id } });
  },

  countUsers(companyId: string) {
    return prisma.user.count({ where: { companyId } });
  },

  update(id: string, data: Prisma.CompanyUpdateInput) {
    return prisma.company.update({ where: { id }, data });
  },

  // ── Snapshot metrik bulanan tenant ─────────
  avgProgress(companyId: string) {
    return prisma.enrollment.aggregate({
      where: { course: { companyId } },
      _avg: { progress: true },
    });
  },
  countActiveLearners(companyId: string) {
    return prisma.enrollment
      .findMany({
        where: { status: "in_progress", course: { companyId } },
        select: { userId: true },
        distinct: ["userId"],
      })
      .then((rows) => rows.length);
  },
  upsertSnapshot(companyId: string, month: string, data: { avgProgress: number; activeLearners: number }) {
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
