import { prisma } from "@/lib/prisma.js";

const courseSummary = { select: { id: true, title: true, category: true } };
const userSummary = { select: { id: true, name: true, department: true } };

export const certificatesRepository = {
  findManyByUser(userId: string) {
    return prisma.certificate.findMany({
      where: { userId },
      include: { course: courseSummary },
      orderBy: { issuedAt: "desc" },
    });
  },

  findManyByCompany(companyId: string) {
    return prisma.certificate.findMany({
      where: { course: { companyId } },
      include: { course: courseSummary, user: userSummary },
      orderBy: { issuedAt: "desc" },
    });
  },

  findByUserCourse(userId: string, courseId: string) {
    return prisma.certificate.findUnique({ where: { userId_courseId: { userId, courseId } } });
  },

  create(userId: string, courseId: string, score: number) {
    return prisma.certificate.create({ data: { userId, courseId, score } });
  },

  // Data pendukung logika penerbitan
  enrollment(userId: string, courseId: string) {
    return prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId } } });
  },

  quizIdByCourse(courseId: string) {
    return prisma.quiz.findUnique({ where: { courseId }, select: { id: true } });
  },

  bestPassedScore(quizId: string, userId: string) {
    return prisma.quizAttempt.aggregate({
      where: { quizId, userId, passed: true },
      _max: { score: true },
    });
  },
};
