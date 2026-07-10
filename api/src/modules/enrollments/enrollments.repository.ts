import { prisma } from "@/lib/prisma.js";
import type { Prisma, EnrollmentStatus } from "@prisma/client";

const courseSummary = { select: { id: true, title: true, category: true, thumbnail: true, durationMin: true } };
const userSummary = { select: { id: true, name: true, department: true } };

export const enrollmentsRepository = {
  createMany(data: Prisma.EnrollmentCreateManyInput[]) {
    return prisma.enrollment.createMany({ data, skipDuplicates: true });
  },

  findManyByUser(userId: string) {
    return prisma.enrollment.findMany({
      where: { userId },
      include: { course: courseSummary, lessonProgress: { select: { lessonId: true } } },
      orderBy: { createdAt: "desc" },
    });
  },

  findManyByCompany(companyId: string, filters: Prisma.EnrollmentWhereInput = {}) {
    return prisma.enrollment.findMany({
      where: { course: { companyId }, ...filters },
      include: { course: courseSummary, user: userSummary },
      orderBy: { createdAt: "desc" },
    });
  },

  findManyByManager(managerId: string, filters: Prisma.EnrollmentWhereInput = {}) {
    return prisma.enrollment.findMany({
      where: { user: { managerId }, ...filters },
      include: { course: courseSummary, user: userSummary },
      orderBy: { createdAt: "desc" },
    });
  },

  findByIdOwned(id: string, userId: string) {
    return prisma.enrollment.findFirst({ where: { id, userId } });
  },

  updateProgress(id: string, progress: number, status: EnrollmentStatus) {
    return prisma.enrollment.update({
      where: { id },
      data: { progress, status },
      include: { course: courseSummary },
    });
  },

  // Tracking per-lesson
  lessonInCourse(lessonId: string, courseId: string) {
    return prisma.lesson.findFirst({ where: { id: lessonId, module: { courseId } }, select: { id: true } });
  },
  countLessons(courseId: string) {
    return prisma.lesson.count({ where: { module: { courseId } } });
  },
  markLessonComplete(enrollmentId: string, lessonId: string) {
    return prisma.lessonProgress.upsert({
      where: { enrollmentId_lessonId: { enrollmentId, lessonId } },
      create: { enrollmentId, lessonId },
      update: {},
    });
  },
  countCompletedLessons(enrollmentId: string) {
    return prisma.lessonProgress.count({ where: { enrollmentId } });
  },

  // Validasi assign
  courseInCompany(courseId: string, companyId: string) {
    return prisma.course.findFirst({ where: { id: courseId, companyId }, select: { id: true } });
  },

  countUsersInScope(userIds: string[], where: Prisma.UserWhereInput) {
    return prisma.user.count({ where: { id: { in: userIds }, ...where } });
  },
};
