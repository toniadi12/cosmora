import { prisma } from "@/lib/prisma.js";
import type { Prisma } from "@prisma/client";

interface QuizSettings {
  passingScore: number;
  maxAttempts: number;
  timeLimitMin: number;
  shuffle: boolean;
}

export const quizzesRepository = {
  courseForQuiz(courseId: string, companyId: string) {
    return prisma.course.findFirst({
      where: { id: courseId, companyId },
      select: { id: true, instructorId: true },
    });
  },

  enrollmentExists(userId: string, courseId: string) {
    return prisma.enrollment.findUnique({ where: { userId_courseId: { userId, courseId } } });
  },

  getByCourse(courseId: string) {
    return prisma.quiz.findUnique({
      where: { courseId },
      include: { questions: { orderBy: { order: "asc" } } },
    });
  },

  /* Simpan quiz + soal (soal lama diganti total agar builder idempotent) */
  upsert(courseId: string, settings: QuizSettings, questions: Prisma.QuestionCreateManyQuizInput[]) {
    return prisma.quiz.upsert({
      where: { courseId },
      create: { courseId, ...settings, questions: { create: questions } },
      update: { ...settings, questions: { deleteMany: {}, create: questions } },
      include: { questions: { orderBy: { order: "asc" } } },
    });
  },

  countAttempts(quizId: string, userId: string) {
    return prisma.quizAttempt.count({ where: { quizId, userId } });
  },

  createAttempt(data: Prisma.QuizAttemptUncheckedCreateInput) {
    return prisma.quizAttempt.create({ data });
  },

  listAttempts(quizId: string, userId: string) {
    return prisma.quizAttempt.findMany({
      where: { quizId, userId },
      orderBy: { createdAt: "desc" },
    });
  },
};
