import { coursesRepository } from "./courses.repository.js";
import type {
  CreateCourseInput,
  UpdateCourseInput,
  ListCoursesQuery,
  ModuleBody,
  LessonBody,
} from "./courses.schema.js";
import type { AuthUser } from "@/lib/jwt.js";
import { requireCompanyId } from "@/lib/tenant.js";
import { NotFoundError, ForbiddenError } from "@/lib/errors.js";

async function loadCourseOrThrow(id: string, companyId: string) {
  const course = await coursesRepository.findByIdInCompany(id, companyId);
  if (!course) throw new NotFoundError("Kursus tidak ditemukan");
  return course;
}

/* Admin boleh edit semua kursus tenant; instructor hanya miliknya sendiri */
function assertCanEdit(user: AuthUser, instructorId: string | null) {
  if (user.role === "company_admin") return;
  if (user.role === "instructor" && instructorId === user.userId) return;
  throw new ForbiddenError("Kamu tidak boleh mengubah kursus ini");
}

export const coursesService = {
  list(user: AuthUser, filters: ListCoursesQuery) {
    const companyId = requireCompanyId(user);
    return coursesRepository.findManyByCompany(companyId, filters);
  },

  get(user: AuthUser, id: string) {
    const companyId = requireCompanyId(user);
    return loadCourseOrThrow(id, companyId);
  },

  /* Analytics per kursus milik instructor (admin: seluruh tenant) */
  async analyticsMine(user: AuthUser) {
    const companyId = requireCompanyId(user);
    const rows = await coursesRepository.analyticsByInstructor(
      companyId,
      user.role === "instructor" ? user.userId : undefined,
    );
    return rows.map((c) => {
      const enr = c.enrollments;
      const avgProgress = enr.length
        ? Math.round(enr.reduce((s, e) => s + e.progress, 0) / enr.length)
        : 0;
      const attempts = c.quiz?.attempts ?? [];
      const passRate = attempts.length
        ? Math.round((attempts.filter((a) => a.passed).length / attempts.length) * 100)
        : null;
      return {
        id: c.id,
        title: c.title,
        status: c.status,
        enrolled: enr.length,
        avgProgress,
        completed: enr.filter((e) => e.status === "completed").length,
        passRate,
      };
    });
  },

  create(user: AuthUser, input: CreateCourseInput) {
    const companyId = requireCompanyId(user);
    // Instructor yang bikin kursus otomatis jadi pemilik, kecuali admin menunjuk lain
    const instructorId =
      user.role === "instructor" ? user.userId : input.instructorId ?? null;

    return coursesRepository.create({
      title: input.title,
      category: input.category,
      description: input.description,
      thumbnail: input.thumbnail,
      status: input.status,
      durationMin: input.durationMin,
      passingScore: input.passingScore,
      company: { connect: { id: companyId } },
      ...(instructorId ? { instructor: { connect: { id: instructorId } } } : {}),
      ...(input.modules
        ? {
            modules: {
              create: input.modules.map((m) => ({
                title: m.title,
                order: m.order,
                lessons: { create: m.lessons },
              })),
            },
          }
        : {}),
    });
  },

  async update(user: AuthUser, id: string, input: UpdateCourseInput) {
    const companyId = requireCompanyId(user);
    const course = await loadCourseOrThrow(id, companyId);
    assertCanEdit(user, course.instructorId);

    const { instructorId, ...rest } = input;
    return coursesRepository.update(id, {
      ...rest,
      ...(instructorId !== undefined
        ? { instructor: instructorId ? { connect: { id: instructorId } } : { disconnect: true } }
        : {}),
    });
  },

  async remove(user: AuthUser, id: string) {
    const companyId = requireCompanyId(user);
    const course = await loadCourseOrThrow(id, companyId);
    assertCanEdit(user, course.instructorId);
    await coursesRepository.delete(id);
  },

  // ── Modules ──────────────────────────────────────────────
  async addModule(user: AuthUser, courseId: string, body: ModuleBody) {
    const companyId = requireCompanyId(user);
    const course = await loadCourseOrThrow(courseId, companyId);
    assertCanEdit(user, course.instructorId);
    return coursesRepository.createModule({ ...body, courseId });
  },

  async updateModule(user: AuthUser, courseId: string, moduleId: string, body: Partial<ModuleBody>) {
    const course = await this.loadEditable(user, courseId);
    const mod = await coursesRepository.findModule(moduleId, course.id);
    if (!mod) throw new NotFoundError("Modul tidak ditemukan");
    return coursesRepository.updateModule(moduleId, body);
  },

  async removeModule(user: AuthUser, courseId: string, moduleId: string) {
    const course = await this.loadEditable(user, courseId);
    const mod = await coursesRepository.findModule(moduleId, course.id);
    if (!mod) throw new NotFoundError("Modul tidak ditemukan");
    await coursesRepository.deleteModule(moduleId);
  },

  // ── Lessons ──────────────────────────────────────────────
  async addLesson(user: AuthUser, courseId: string, moduleId: string, body: LessonBody) {
    const course = await this.loadEditable(user, courseId);
    const mod = await coursesRepository.findModule(moduleId, course.id);
    if (!mod) throw new NotFoundError("Modul tidak ditemukan");
    return coursesRepository.createLesson({ ...body, moduleId });
  },

  async updateLesson(user: AuthUser, courseId: string, moduleId: string, lessonId: string, body: Partial<LessonBody>) {
    const course = await this.loadEditable(user, courseId);
    const mod = await coursesRepository.findModule(moduleId, course.id);
    if (!mod) throw new NotFoundError("Modul tidak ditemukan");
    const lesson = await coursesRepository.findLesson(lessonId, moduleId);
    if (!lesson) throw new NotFoundError("Lesson tidak ditemukan");
    return coursesRepository.updateLesson(lessonId, body);
  },

  async removeLesson(user: AuthUser, courseId: string, moduleId: string, lessonId: string) {
    const course = await this.loadEditable(user, courseId);
    const mod = await coursesRepository.findModule(moduleId, course.id);
    if (!mod) throw new NotFoundError("Modul tidak ditemukan");
    const lesson = await coursesRepository.findLesson(lessonId, moduleId);
    if (!lesson) throw new NotFoundError("Lesson tidak ditemukan");
    await coursesRepository.deleteLesson(lessonId);
  },

  /* Load kursus dalam tenant + pastikan user berhak mengedit */
  async loadEditable(user: AuthUser, courseId: string) {
    const companyId = requireCompanyId(user);
    const course = await loadCourseOrThrow(courseId, companyId);
    assertCanEdit(user, course.instructorId);
    return course;
  },
};
