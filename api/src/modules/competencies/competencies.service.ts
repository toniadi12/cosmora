import { competenciesRepository } from "./competencies.repository.js";
import type {
  CreateCompetencyInput,
  UpdateCompetencyInput,
  RequirementInput,
  AssessmentInput,
} from "./competencies.schema.js";
import type { AuthUser } from "@/lib/jwt.js";
import { requireCompanyId } from "@/lib/tenant.js";
import { NotFoundError, ForbiddenError, BadRequestError } from "@/lib/errors.js";

interface UserRef {
  id: string;
  name: string;
  department: string | null;
  managerId: string | null;
}
interface RequirementRow {
  competencyId: string;
  department: string;
  requiredLevel: number;
  competency: { id: string; name: string; category: string };
}

function levelsByUser(assessments: { userId: string; competencyId: string; actualLevel: number }[]) {
  const map = new Map<string, Map<string, number>>();
  for (const a of assessments) {
    if (!map.has(a.userId)) map.set(a.userId, new Map());
    map.get(a.userId)!.set(a.competencyId, a.actualLevel);
  }
  return map;
}

export const competenciesService = {
  // ── Competency CRUD (admin tenant) ──────────
  list(user: AuthUser) {
    const companyId = requireCompanyId(user);
    return competenciesRepository.listForTenant(companyId);
  },

  create(user: AuthUser, input: CreateCompetencyInput) {
    // Super admin membuat template global; admin membuat kompetensi tenant-nya
    if (user.role === "super_admin") {
      return competenciesRepository.create({ ...input, companyId: null });
    }
    const companyId = requireCompanyId(user);
    return competenciesRepository.create({ ...input, companyId });
  },

  async update(user: AuthUser, id: string, input: UpdateCompetencyInput) {
    await this.loadEditableCompetency(user, id);
    return competenciesRepository.update(id, input);
  },

  async remove(user: AuthUser, id: string) {
    await this.loadEditableCompetency(user, id);
    await competenciesRepository.delete(id);
  },

  /* Super admin hanya boleh edit template global; admin hanya kompetensi tenant-nya */
  async loadEditableCompetency(user: AuthUser, id: string) {
    const found = await competenciesRepository.findById(id);
    if (user.role === "super_admin") {
      if (!found || found.companyId !== null) throw new NotFoundError("Kompetensi tidak ditemukan");
      return found;
    }
    const companyId = requireCompanyId(user);
    if (!found || found.companyId !== companyId) throw new NotFoundError("Kompetensi tidak ditemukan");
    return found;
  },

  /* Kompetensi yang boleh dipakai tenant: miliknya sendiri ATAU template global. */
  async assertCompetencyVisible(id: string, companyId: string) {
    const found = await competenciesRepository.findById(id);
    if (!found || (found.companyId !== companyId && found.companyId !== null)) {
      throw new NotFoundError("Kompetensi tidak ditemukan");
    }
    return found;
  },

  // ── Templates global (super admin) ──────────
  listTemplates(user: AuthUser) {
    if (user.role !== "super_admin") throw new ForbiddenError("Hanya super admin");
    return competenciesRepository.listTemplates();
  },

  // ── Requirements (admin) ────────────────────
  listRequirements(user: AuthUser) {
    const companyId = requireCompanyId(user);
    return competenciesRepository.listRequirements(companyId);
  },

  async upsertRequirement(user: AuthUser, input: RequirementInput) {
    const companyId = requireCompanyId(user);
    await this.assertCompetencyVisible(input.competencyId, companyId);
    return competenciesRepository.upsertRequirement(
      companyId,
      input.competencyId,
      input.department,
      input.requiredLevel,
    );
  },

  async removeRequirement(user: AuthUser, id: string) {
    const companyId = requireCompanyId(user);
    const req = await competenciesRepository.findRequirement(id, companyId);
    if (!req) throw new NotFoundError("Kebutuhan tidak ditemukan");
    await competenciesRepository.deleteRequirement(id);
  },

  // ── Assessments ─────────────────────────────
  listAssessments(user: AuthUser) {
    const companyId = requireCompanyId(user);
    if (user.role === "manager") return competenciesRepository.listAssessmentsByManager(user.userId);
    return competenciesRepository.listAssessmentsByCompany(companyId);
  },

  async createAssessment(user: AuthUser, input: AssessmentInput) {
    const companyId = requireCompanyId(user);
    const subject = await competenciesRepository.findUserInCompany(input.userId, companyId);
    if (!subject) throw new NotFoundError("User tidak ditemukan");
    if (user.role === "manager" && subject.managerId !== user.userId) {
      throw new ForbiddenError("Kamu hanya boleh menilai anggota timmu");
    }
    await this.assertCompetencyVisible(input.competencyId, companyId);
    return competenciesRepository.upsertAssessment(
      input.userId,
      input.competencyId,
      input.actualLevel,
      user.userId,
    );
  },

  // ── Course → competency mapping ─────────────
  async getCourseCompetencies(user: AuthUser, courseId: string) {
    const companyId = requireCompanyId(user);
    const course = await competenciesRepository.findCourseInCompany(courseId, companyId);
    if (!course) throw new NotFoundError("Kursus tidak ditemukan");
    const rows = await competenciesRepository.courseCompetencies(courseId);
    return rows.map((r) => r.competencyId);
  },

  async setCourseCompetencies(user: AuthUser, courseId: string, competencyIds: string[]) {
    const companyId = requireCompanyId(user);
    const course = await competenciesRepository.findCourseInCompany(courseId, companyId);
    if (!course) throw new NotFoundError("Kursus tidak ditemukan");
    if (user.role === "instructor" && course.instructorId !== user.userId) {
      throw new ForbiddenError("Kamu hanya boleh memetakan kursusmu sendiri");
    }
    for (const id of competencyIds) await this.assertCompetencyVisible(id, companyId);
    return competenciesRepository.replaceCourseCompetencies(courseId, competencyIds);
  },

  // ── Gap ─────────────────────────────────────
  async gaps(user: AuthUser, department?: string) {
    const companyId = requireCompanyId(user);
    const requirements = (await competenciesRepository.requirementsForCompany(companyId)) as RequirementRow[];

    if (user.role === "manager") {
      const members = (await competenciesRepository.usersByManager(user.userId)) as UserRef[];
      return this.gapsPerUser(members, requirements);
    }
    const users = (await competenciesRepository.usersInCompany(companyId)) as UserRef[];
    // Drill-down: admin minta rincian per user di satu departemen
    if (department) {
      return this.gapsPerUser(users.filter((u) => u.department === department), requirements);
    }
    return this.gapsByDepartment(users, requirements);
  },

  async gapsPerUser(members: UserRef[], requirements: RequirementRow[]) {
    const levels = levelsByUser(await competenciesRepository.assessmentsForUsers(members.map((m) => m.id)));
    return members.map((m) => ({
      user: { id: m.id, name: m.name, department: m.department },
      gaps: requirements
        .filter((r) => r.department === m.department)
        .map((r) => {
          const actual = levels.get(m.id)?.get(r.competencyId) ?? null;
          return {
            competency: r.competency,
            requiredLevel: r.requiredLevel,
            actualLevel: actual,
            gap: r.requiredLevel - (actual ?? 0),
          };
        }),
    }));
  },

  async gapsByDepartment(users: UserRef[], requirements: RequirementRow[]) {
    const levels = levelsByUser(await competenciesRepository.assessmentsForUsers(users.map((u) => u.id)));
    const departments = [...new Set(requirements.map((r) => r.department))];
    return departments.map((department) => {
      const deptUsers = users.filter((u) => u.department === department);
      const competencies = requirements
        .filter((r) => r.department === department)
        .map((r) => {
          const actuals = deptUsers
            .map((u) => levels.get(u.id)?.get(r.competencyId))
            .filter((v): v is number => v !== undefined);
          const avgActual = actuals.length ? actuals.reduce((s, v) => s + v, 0) / actuals.length : 0;
          return {
            competency: r.competency,
            requiredLevel: r.requiredLevel,
            avgActual: Math.round(avgActual * 10) / 10,
            avgGap: Math.round((r.requiredLevel - avgActual) * 10) / 10,
            usersAssessed: actuals.length,
            usersTotal: deptUsers.length,
          };
        });
      return { department, competencies };
    });
  },

  // ── Recommendations ─────────────────────────
  async recommendations(user: AuthUser, userId: string) {
    if (!userId) throw new BadRequestError("userId wajib diisi");
    const companyId = requireCompanyId(user);
    const subject = await competenciesRepository.findUserInCompany(userId, companyId);
    if (!subject) throw new NotFoundError("User tidak ditemukan");
    if (user.role === "manager" && subject.managerId !== user.userId) {
      throw new ForbiddenError("Kamu hanya boleh melihat anggota timmu");
    }

    const requirements = (await competenciesRepository.requirementsForCompany(companyId)) as RequirementRow[];
    const deptReqs = requirements.filter((r) => r.department === subject.department);
    const levels = new Map(
      (await competenciesRepository.assessmentsForUsers([userId])).map((a) => [a.competencyId, a.actualLevel]),
    );
    const gapCompetencyIds = deptReqs
      .filter((r) => r.requiredLevel - (levels.get(r.competencyId) ?? 0) > 0)
      .map((r) => r.competencyId);
    if (gapCompetencyIds.length === 0) return [];

    const enrolled = new Set(
      (await competenciesRepository.enrolledCourseIds(userId)).map((e) => e.courseId),
    );
    const courses = await competenciesRepository.publishedCoursesForCompetencies(companyId, gapCompetencyIds);
    return courses
      .filter((c) => !enrolled.has(c.id))
      .map((c) => ({
        id: c.id,
        title: c.title,
        category: c.category,
        thumbnail: c.thumbnail,
        durationMin: c.durationMin,
        coversCompetencyIds: c.competencies
          .map((cc) => cc.competencyId)
          .filter((id) => gapCompetencyIds.includes(id)),
      }));
  },
};
