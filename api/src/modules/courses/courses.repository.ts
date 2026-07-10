import { prisma } from "@/lib/prisma.js";
import type { Prisma } from "@prisma/client";

export const coursesRepository = {
  findManyByCompany(companyId: string, filters: Prisma.CourseWhereInput = {}) {
    return prisma.course.findMany({
      where: { companyId, ...filters },
      include: {
        instructor: { select: { id: true, name: true } },
        _count: { select: { modules: true, enrollments: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  findByIdInCompany(id: string, companyId: string) {
    return prisma.course.findFirst({
      where: { id, companyId },
      include: {
        instructor: { select: { id: true, name: true } },
        modules: {
          orderBy: { order: "asc" },
          include: { lessons: { orderBy: { order: "asc" } } },
        },
      },
    });
  },

  /* Kursus + progres enrollment + hasil kuis untuk analytics instruktur */
  analyticsByInstructor(companyId: string, instructorId?: string) {
    return prisma.course.findMany({
      where: { companyId, ...(instructorId ? { instructorId } : {}) },
      select: {
        id: true,
        title: true,
        status: true,
        enrollments: { select: { progress: true, status: true } },
        quiz: { select: { attempts: { select: { passed: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  create(data: Prisma.CourseCreateInput) {
    return prisma.course.create({ data });
  },

  update(id: string, data: Prisma.CourseUpdateInput) {
    return prisma.course.update({ where: { id }, data });
  },

  delete(id: string) {
    return prisma.course.delete({ where: { id } });
  },

  // Module & lesson sub-resource
  createModule(data: Prisma.ModuleUncheckedCreateInput) {
    return prisma.module.create({ data });
  },
  findModule(moduleId: string, courseId: string) {
    return prisma.module.findFirst({ where: { id: moduleId, courseId } });
  },
  updateModule(id: string, data: Prisma.ModuleUpdateInput) {
    return prisma.module.update({ where: { id }, data });
  },
  deleteModule(id: string) {
    return prisma.module.delete({ where: { id } });
  },

  createLesson(data: Prisma.LessonUncheckedCreateInput) {
    return prisma.lesson.create({ data });
  },
  findLesson(lessonId: string, moduleId: string) {
    return prisma.lesson.findFirst({ where: { id: lessonId, moduleId } });
  },
  updateLesson(id: string, data: Prisma.LessonUpdateInput) {
    return prisma.lesson.update({ where: { id }, data });
  },
  deleteLesson(id: string) {
    return prisma.lesson.delete({ where: { id } });
  },
};
