import { prisma } from "@/lib/prisma.js";
import type { Prisma } from "@prisma/client";

const competencySelect = {
  id: true,
  name: true,
  category: true,
  description: true,
  companyId: true,
  createdAt: true,
} satisfies Prisma.CompetencySelect;

const requirementCompetency = { select: { id: true, name: true, category: true } };

export const competenciesRepository = {
  // ── Competency ─────────────────────────────
  listForTenant(companyId: string) {
    return prisma.competency.findMany({
      where: { OR: [{ companyId }, { companyId: null }] },
      select: competencySelect,
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });
  },
  listTemplates() {
    return prisma.competency.findMany({
      where: { companyId: null },
      select: competencySelect,
      orderBy: [{ category: "asc" }, { name: "asc" }],
    });
  },
  findById(id: string) {
    return prisma.competency.findUnique({ where: { id }, select: competencySelect });
  },
  create(data: Prisma.CompetencyUncheckedCreateInput) {
    return prisma.competency.create({ data, select: competencySelect });
  },
  update(id: string, data: Prisma.CompetencyUpdateInput) {
    return prisma.competency.update({ where: { id }, data, select: competencySelect });
  },
  delete(id: string) {
    return prisma.competency.delete({ where: { id } });
  },

  // ── Requirement ────────────────────────────
  listRequirements(companyId: string) {
    return prisma.competencyRequirement.findMany({
      where: { companyId },
      include: { competency: requirementCompetency },
      orderBy: [{ department: "asc" }],
    });
  },
  upsertRequirement(companyId: string, competencyId: string, department: string, requiredLevel: number) {
    return prisma.competencyRequirement.upsert({
      where: { competencyId_department: { competencyId, department } },
      create: { companyId, competencyId, department, requiredLevel },
      update: { requiredLevel },
    });
  },
  findRequirement(id: string, companyId: string) {
    return prisma.competencyRequirement.findFirst({ where: { id, companyId } });
  },
  deleteRequirement(id: string) {
    return prisma.competencyRequirement.delete({ where: { id } });
  },
  requirementsForCompany(companyId: string) {
    return prisma.competencyRequirement.findMany({
      where: { companyId },
      include: { competency: requirementCompetency },
    });
  },

  // ── Assessment ─────────────────────────────
  listAssessmentsByCompany(companyId: string) {
    return prisma.competencyAssessment.findMany({
      where: { user: { companyId } },
      include: {
        competency: { select: { id: true, name: true } },
        user: { select: { id: true, name: true, department: true } },
      },
      orderBy: { assessedAt: "desc" },
    });
  },
  listAssessmentsByManager(managerId: string) {
    return prisma.competencyAssessment.findMany({
      where: { user: { managerId } },
      include: {
        competency: { select: { id: true, name: true } },
        user: { select: { id: true, name: true, department: true } },
      },
      orderBy: { assessedAt: "desc" },
    });
  },
  upsertAssessment(userId: string, competencyId: string, actualLevel: number, assessedById: string) {
    return prisma.competencyAssessment.upsert({
      where: { userId_competencyId: { userId, competencyId } },
      create: { userId, competencyId, actualLevel, source: "manager", assessedById },
      update: { actualLevel, source: "manager", assessedById, assessedAt: new Date() },
    });
  },
  assessmentsForUsers(userIds: string[]) {
    return prisma.competencyAssessment.findMany({
      where: { userId: { in: userIds } },
      select: { userId: true, competencyId: true, actualLevel: true },
    });
  },

  // ── Course mapping ─────────────────────────
  findCourseInCompany(courseId: string, companyId: string) {
    return prisma.course.findFirst({
      where: { id: courseId, companyId },
      select: { id: true, instructorId: true },
    });
  },
  courseCompetencies(courseId: string) {
    return prisma.courseCompetency.findMany({ where: { courseId }, select: { competencyId: true } });
  },
  async replaceCourseCompetencies(courseId: string, competencyIds: string[]) {
    await prisma.$transaction([
      prisma.courseCompetency.deleteMany({ where: { courseId } }),
      prisma.courseCompetency.createMany({
        data: competencyIds.map((competencyId) => ({ courseId, competencyId })),
        skipDuplicates: true,
      }),
    ]);
    return prisma.courseCompetency.findMany({ where: { courseId }, select: { competencyId: true } });
  },

  // ── Gap & recommendations ──────────────────
  usersInCompany(companyId: string) {
    return prisma.user.findMany({
      where: { companyId, role: { in: ["employee", "manager"] } },
      select: { id: true, name: true, department: true, managerId: true },
    });
  },
  findUserInCompany(userId: string, companyId: string) {
    return prisma.user.findFirst({
      where: { id: userId, companyId },
      select: { id: true, name: true, department: true, managerId: true },
    });
  },
  usersByManager(managerId: string) {
    return prisma.user.findMany({
      where: { managerId },
      select: { id: true, name: true, department: true, managerId: true },
    });
  },
  publishedCoursesForCompetencies(companyId: string, competencyIds: string[]) {
    return prisma.course.findMany({
      where: {
        companyId,
        status: "published",
        competencies: { some: { competencyId: { in: competencyIds } } },
      },
      select: {
        id: true,
        title: true,
        category: true,
        thumbnail: true,
        durationMin: true,
        competencies: { select: { competencyId: true } },
      },
    });
  },
  enrolledCourseIds(userId: string) {
    return prisma.enrollment.findMany({ where: { userId }, select: { courseId: true } });
  },
};
