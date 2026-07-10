import { prisma } from "@/lib/prisma.js";
import type { Prisma } from "@prisma/client";

// Field publik user (jangan bocorkan passwordHash)
const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  status: true,
  department: true,
  jobTitle: true,
  managerId: true,
  lastLoginAt: true,
  createdAt: true,
} satisfies Prisma.UserSelect;

export const usersRepository = {
  findManyByCompany(companyId: string, filters: Prisma.UserWhereInput = {}) {
    return prisma.user.findMany({
      where: { companyId, ...filters },
      select: userSelect,
      orderBy: { createdAt: "desc" },
    });
  },

  findManyByManager(managerId: string) {
    return prisma.user.findMany({
      where: { managerId },
      select: userSelect,
      orderBy: { name: "asc" },
    });
  },

  /* Anggota tim + enrollment-nya untuk hitung progress agregat */
  teamWithEnrollments(managerId: string) {
    return prisma.user.findMany({
      where: { managerId },
      select: {
        id: true,
        name: true,
        department: true,
        enrollments: { select: { progress: true, status: true, dueAt: true } },
      },
      orderBy: { name: "asc" },
    });
  },

  findByIdInCompany(id: string, companyId: string) {
    return prisma.user.findFirst({ where: { id, companyId }, select: userSelect });
  },

  findRawByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },

  /* Timestamp aktivitas belajar (lesson selesai + attempt kuis) untuk hitung streak */
  activityTimestamps(userId: string) {
    return Promise.all([
      prisma.lessonProgress.findMany({
        where: { enrollment: { userId } },
        select: { completedAt: true },
      }),
      prisma.quizAttempt.findMany({ where: { userId }, select: { createdAt: true } }),
    ]);
  },

  create(data: Prisma.UserUncheckedCreateInput) {
    return prisma.user.create({ data, select: userSelect });
  },

  update(id: string, data: Prisma.UserUpdateInput) {
    return prisma.user.update({ where: { id }, data, select: userSelect });
  },
};
