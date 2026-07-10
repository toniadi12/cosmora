import { quizzesRepository } from "./quizzes.repository.js";
import type { UpsertQuizInput, SubmitAttemptInput } from "./quizzes.schema.js";
import type { AuthUser } from "@/lib/jwt.js";
import { requireCompanyId } from "@/lib/tenant.js";
import { NotFoundError, ForbiddenError, BadRequestError } from "@/lib/errors.js";
import { certificatesService } from "@/modules/certificates/certificates.service.js";

async function assertCourseEditable(user: AuthUser, courseId: string) {
  const companyId = requireCompanyId(user);
  const course = await quizzesRepository.courseForQuiz(courseId, companyId);
  if (!course) throw new NotFoundError("Kursus tidak ditemukan");
  const owner = user.role === "company_admin" || (user.role === "instructor" && course.instructorId === user.userId);
  if (!owner) throw new ForbiddenError("Kamu tidak boleh mengubah kuis ini");
  return course;
}

async function assertEnrolled(user: AuthUser, courseId: string) {
  requireCompanyId(user);
  const enrollment = await quizzesRepository.enrollmentExists(user.userId, courseId);
  if (!enrollment) throw new ForbiddenError("Kamu belum terdaftar di kursus ini");
}

export const quizzesService = {
  /* Builder view — untuk admin/instructor, termasuk kunci jawaban */
  async getForBuilder(user: AuthUser, courseId: string) {
    await assertCourseEditable(user, courseId);
    return quizzesRepository.getByCourse(courseId);
  },

  /* Taking view — untuk peserta, kunci jawaban DIBUANG + info sisa percobaan.
     Urutan soal diacak server-side bila shuffle aktif (skor tetap aman: by questionId). */
  async getForTaking(user: AuthUser, courseId: string) {
    await assertEnrolled(user, courseId);
    const quiz = await quizzesRepository.getByCourse(courseId);
    if (!quiz) throw new NotFoundError("Kuis belum tersedia untuk kursus ini");

    const attemptsUsed = await quizzesRepository.countAttempts(quiz.id, user.userId);
    let questions = quiz.questions.map((q) => ({ id: q.id, text: q.text, options: q.options }));
    if (quiz.shuffle) {
      questions = [...questions];
      for (let i = questions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [questions[i], questions[j]] = [questions[j], questions[i]];
      }
    }

    return {
      id: quiz.id,
      passingScore: quiz.passingScore,
      maxAttempts: quiz.maxAttempts,
      timeLimitMin: quiz.timeLimitMin,
      shuffle: quiz.shuffle,
      attemptsUsed,
      questions,
    };
  },

  async upsert(user: AuthUser, courseId: string, input: UpsertQuizInput) {
    await assertCourseEditable(user, courseId);
    const { questions, ...settings } = input;
    return quizzesRepository.upsert(courseId, settings, questions);
  },

  /* Submit percobaan — hitung skor, tegakkan batas percobaan, simpan hasil */
  async submit(user: AuthUser, courseId: string, input: SubmitAttemptInput) {
    await assertEnrolled(user, courseId);
    const quiz = await quizzesRepository.getByCourse(courseId);
    if (!quiz) throw new NotFoundError("Kuis belum tersedia untuk kursus ini");

    const used = await quizzesRepository.countAttempts(quiz.id, user.userId);
    if (used >= quiz.maxAttempts) throw new BadRequestError("Batas percobaan sudah tercapai");

    const answerMap = new Map(input.answers.map((a) => [a.questionId, a.answerIndex]));
    const total = quiz.questions.length;
    const correct = quiz.questions.reduce(
      (acc, q) => acc + (answerMap.get(q.id) === q.correctIndex ? 1 : 0),
      0,
    );
    const score = Math.round((correct / total) * 100);
    const passed = score >= quiz.passingScore;

    // Simpan jawaban dalam urutan soal di DB (-1 = tidak dijawab)
    await quizzesRepository.createAttempt({
      quizId: quiz.id,
      userId: user.userId,
      score,
      passed,
      answers: quiz.questions.map((q) => answerMap.get(q.id) ?? -1),
    });

    // Bila lulus & course sudah selesai, sertifikat terbit otomatis (idempotent)
    if (passed) await certificatesService.tryIssue(user.userId, courseId);

    return { score, passed, correct, total, attemptsUsed: used + 1, maxAttempts: quiz.maxAttempts };
  },

  async myAttempts(user: AuthUser, courseId: string) {
    await assertEnrolled(user, courseId);
    const quiz = await quizzesRepository.getByCourse(courseId);
    if (!quiz) return [];
    return quizzesRepository.listAttempts(quiz.id, user.userId);
  },
};
