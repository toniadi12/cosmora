import { usersRepository } from "./users.repository.js";
import type { InviteUserInput, UpdateUserInput, ListUsersQuery } from "./users.schema.js";
import type { AuthUser } from "@/lib/jwt.js";
import { requireCompanyId } from "@/lib/tenant.js";
import { hashPassword } from "@/lib/password.js";
import { NotFoundError, ConflictError, BadRequestError } from "@/lib/errors.js";

export const usersService = {
  /* Semua user dalam tenant (admin). */
  list(user: AuthUser, filters: ListUsersQuery) {
    const companyId = requireCompanyId(user);
    return usersRepository.findManyByCompany(companyId, filters);
  },

  /* Anggota tim milik manager + progress agregat (rata-rata progress, kursus aktif, status). */
  async listTeam(user: AuthUser) {
    requireCompanyId(user);
    const members = await usersRepository.teamWithEnrollments(user.userId);
    const now = Date.now();

    return members.map((m) => {
      const enrs = m.enrollments;
      const progress = enrs.length
        ? Math.round(enrs.reduce((sum, e) => sum + e.progress, 0) / enrs.length)
        : 0;
      const activeCourses = enrs.filter((e) => e.status === "in_progress").length;
      const overdue = enrs.some(
        (e) => e.dueAt && e.dueAt.getTime() < now && e.status !== "completed",
      );
      const allCompleted = enrs.length > 0 && enrs.every((e) => e.status === "completed");
      const status = overdue ? "overdue" : allCompleted ? "completed" : "on_track";

      return { id: m.id, name: m.name, department: m.department, progress, activeCourses, status };
    });
  },

  /* Streak = hari beruntun (berakhir hari ini/kemarin) dengan aktivitas belajar */
  async streak(user: AuthUser) {
    const [lessons, attempts] = await usersRepository.activityTimestamps(user.userId);
    const days = new Set(
      [...lessons.map((l) => l.completedAt), ...attempts.map((a) => a.createdAt)].map((d) =>
        new Date(d).toDateString(),
      ),
    );
    let streak = 0;
    const cursor = new Date();
    if (!days.has(cursor.toDateString())) cursor.setDate(cursor.getDate() - 1);
    while (days.has(cursor.toDateString())) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return { streak };
  },

  /* User mengubah profilnya sendiri (hanya nama) */
  updateSelf(user: AuthUser, name: string) {
    return usersRepository.update(user.userId, { name });
  },

  async get(user: AuthUser, id: string) {
    const companyId = requireCompanyId(user);
    const found = await usersRepository.findByIdInCompany(id, companyId);
    if (!found) throw new NotFoundError("User tidak ditemukan");
    return found;
  },

  /* Undang karyawan baru ke tenant (admin). */
  async invite(user: AuthUser, input: InviteUserInput) {
    const companyId = requireCompanyId(user);

    const existing = await usersRepository.findRawByEmail(input.email);
    if (existing) throw new ConflictError("Email sudah terdaftar");

    if (input.managerId) await this.assertManagerInTenant(input.managerId, companyId);

    const passwordHash = await hashPassword(input.password);
    return usersRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
      department: input.department,
      jobTitle: input.jobTitle,
      managerId: input.managerId,
      companyId,
    });
  },

  async update(user: AuthUser, id: string, input: UpdateUserInput) {
    const companyId = requireCompanyId(user);

    const target = await usersRepository.findByIdInCompany(id, companyId);
    if (!target) throw new NotFoundError("User tidak ditemukan");

    if (input.managerId) await this.assertManagerInTenant(input.managerId, companyId);

    return usersRepository.update(id, input);
  },

  /* Manager yang ditugaskan harus berada di tenant yang sama */
  async assertManagerInTenant(managerId: string, companyId: string) {
    const manager = await usersRepository.findByIdInCompany(managerId, companyId);
    if (!manager) throw new BadRequestError("Manager tidak ditemukan di perusahaan ini");
  },
};
