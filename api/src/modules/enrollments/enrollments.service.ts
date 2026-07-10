import { enrollmentsRepository } from "./enrollments.repository.js";
import type { AssignInput, ListEnrollmentsQuery } from "./enrollments.schema.js";
import type { AuthUser } from "@/lib/jwt.js";
import type { EnrollmentStatus, Prisma } from "@prisma/client";
import { requireCompanyId } from "@/lib/tenant.js";
import { NotFoundError, BadRequestError } from "@/lib/errors.js";
import { certificatesService } from "@/modules/certificates/certificates.service.js";

function deriveStatus(progress: number): EnrollmentStatus {
  if (progress <= 0) return "not_started";
  if (progress >= 100) return "completed";
  return "in_progress";
}

export const enrollmentsService = {
  /* Assign kursus ke sejumlah user. Admin: seluruh tenant. Manager: hanya timnya. */
  async assign(user: AuthUser, input: AssignInput) {
    const companyId = requireCompanyId(user);

    const course = await enrollmentsRepository.courseInCompany(input.courseId, companyId);
    if (!course) throw new NotFoundError("Kursus tidak ditemukan di perusahaan ini");

    const scope: Prisma.UserWhereInput =
      user.role === "manager" ? { companyId, managerId: user.userId } : { companyId };

    const valid = await enrollmentsRepository.countUsersInScope(input.userIds, scope);
    if (valid !== input.userIds.length) {
      throw new BadRequestError("Sebagian user tidak valid atau di luar cakupan kamu");
    }

    const result = await enrollmentsRepository.createMany(
      input.userIds.map((userId) => ({
        userId,
        courseId: input.courseId,
        dueAt: input.dueAt,
        progress: 0,
        status: "not_started" as EnrollmentStatus,
      })),
    );
    return { assigned: result.count };
  },

  /* Enrollment milik user + daftar lesson yang sudah selesai */
  async listMine(user: AuthUser) {
    const rows = await enrollmentsRepository.findManyByUser(user.userId);
    return rows.map(({ lessonProgress, ...e }) => ({
      ...e,
      completedLessonIds: lessonProgress.map((lp) => lp.lessonId),
    }));
  },

  list(user: AuthUser, filters: ListEnrollmentsQuery) {
    const companyId = requireCompanyId(user);
    const where: Prisma.EnrollmentWhereInput = {
      ...(filters.courseId ? { courseId: filters.courseId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    };
    return user.role === "manager"
      ? enrollmentsRepository.findManyByManager(user.userId, where)
      : enrollmentsRepository.findManyByCompany(companyId, where);
  },

  /* Tandai lesson selesai — progress dihitung ulang dari jumlah lesson selesai,
     jadi menambah lesson baru tidak menggeser milestone peserta lain. */
  async completeLesson(user: AuthUser, enrollmentId: string, lessonId: string) {
    const enrollment = await enrollmentsRepository.findByIdOwned(enrollmentId, user.userId);
    if (!enrollment) throw new NotFoundError("Enrollment tidak ditemukan");

    const lesson = await enrollmentsRepository.lessonInCourse(lessonId, enrollment.courseId);
    if (!lesson) throw new NotFoundError("Lesson tidak ditemukan di kursus ini");

    await enrollmentsRepository.markLessonComplete(enrollmentId, lessonId);

    const total = await enrollmentsRepository.countLessons(enrollment.courseId);
    const done = await enrollmentsRepository.countCompletedLessons(enrollmentId);
    const progress = total ? Math.round((done / total) * 100) : 0;
    const status = deriveStatus(progress);
    const updated = await enrollmentsRepository.updateProgress(enrollmentId, progress, status);

    if (status === "completed") await certificatesService.tryIssue(user.userId, enrollment.courseId);
    return updated;
  },

  /* Update progress — hanya pemilik enrollment. Status diturunkan dari progress. */
  async updateProgress(user: AuthUser, id: string, progress: number) {
    const enrollment = await enrollmentsRepository.findByIdOwned(id, user.userId);
    if (!enrollment) throw new NotFoundError("Enrollment tidak ditemukan");

    const status = deriveStatus(progress);
    const updated = await enrollmentsRepository.updateProgress(id, progress, status);

    // Terbitkan sertifikat otomatis saat course selesai (idempotent)
    if (status === "completed") await certificatesService.tryIssue(user.userId, enrollment.courseId);

    return updated;
  },
};
