import { prisma } from "@/lib/prisma.js";
import type { Plan } from "@prisma/client";

export const billingRepository = {
  getPlan(companyId: string) {
    return prisma.company.findUnique({ where: { id: companyId }, select: { plan: true } });
  },

  countUsers(companyId: string) {
    return prisma.user.count({ where: { companyId } });
  },

  countCourses(companyId: string) {
    return prisma.course.count({ where: { companyId } });
  },

  sumStorage(companyId: string) {
    return prisma.libraryItem.aggregate({ where: { companyId }, _sum: { sizeBytes: true } });
  },

  listInvoices(companyId: string) {
    return prisma.invoice.findMany({ where: { companyId }, orderBy: { createdAt: "desc" } });
  },

  updatePlan(companyId: string, plan: Plan) {
    return prisma.company.update({ where: { id: companyId }, data: { plan }, select: { plan: true } });
  },
};
