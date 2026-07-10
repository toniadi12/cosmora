import { certificatesRepository } from "./certificates.repository.js";
import type { AuthUser } from "@/lib/jwt.js";
import { requireCompanyId } from "@/lib/tenant.js";
import { BadRequestError } from "@/lib/errors.js";

export const certificatesService = {
  listMine(user: AuthUser) {
    return certificatesRepository.findManyByUser(user.userId);
  },

  listCompany(user: AuthUser) {
    const companyId = requireCompanyId(user);
    return certificatesRepository.findManyByCompany(companyId);
  },

  /* Penerbitan idempotent. Dipanggil otomatis saat course selesai / kuis lulus.
     Aturan: kursus dengan kuis butuh attempt lulus; tanpa kuis cukup enrollment selesai.
     Return sertifikat baru, null bila belum memenuhi syarat / sudah ada. */
  async tryIssue(userId: string, courseId: string) {
    const existing = await certificatesRepository.findByUserCourse(userId, courseId);
    if (existing) return null;

    const enrollment = await certificatesRepository.enrollment(userId, courseId);
    if (!enrollment || enrollment.status !== "completed") return null;

    const quiz = await certificatesRepository.quizIdByCourse(courseId);
    let score = 100;
    if (quiz) {
      const best = await certificatesRepository.bestPassedScore(quiz.id, userId);
      if (best._max.score === null) return null; // ada kuis tapi belum lulus
      score = best._max.score;
    }

    return certificatesRepository.create(userId, courseId, score);
  },

  /* Klaim manual oleh peserta — sama seperti tryIssue tapi memberi error jelas */
  async claim(user: AuthUser, courseId: string) {
    const existing = await certificatesRepository.findByUserCourse(user.userId, courseId);
    if (existing) return existing;

    const cert = await this.tryIssue(user.userId, courseId);
    if (!cert) {
      throw new BadRequestError("Belum memenuhi syarat sertifikat (selesaikan kursus & lulus kuis)");
    }
    return cert;
  },
};
