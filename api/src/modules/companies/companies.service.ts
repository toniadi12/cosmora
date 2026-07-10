import { companiesRepository } from "./companies.repository.js";
import type { UpdateCompanyInput, UpdateCompanySettingsInput } from "./companies.schema.js";
import type { Prisma } from "@prisma/client";
import type { AuthUser } from "@/lib/jwt.js";
import { requireCompanyId } from "@/lib/tenant.js";
import { NotFoundError, BadRequestError } from "@/lib/errors.js";

export const companiesService = {
  /* Ambil perusahaan milik user yang login, plus jumlah user */
  async getCurrent(user: AuthUser) {
    const companyId = requireCompanyId(user);
    const company = await companiesRepository.findById(companyId);
    if (!company) throw new NotFoundError("Perusahaan tidak ditemukan");
    const userCount = await companiesRepository.countUsers(companyId);
    return { ...company, userCount };
  },

  async update(user: AuthUser, input: UpdateCompanyInput) {
    const companyId = requireCompanyId(user);
    return companiesRepository.update(companyId, input);
  },

  /* Upload logo perusahaan (gambar) */
  async setLogo(user: AuthUser, file?: Express.Multer.File) {
    const companyId = requireCompanyId(user);
    if (!file) throw new BadRequestError("File wajib dilampirkan (field 'file')");
    if (!file.mimetype.startsWith("image/")) throw new BadRequestError("Logo harus berupa gambar");
    return companiesRepository.update(companyId, { logoUrl: `/uploads/${file.filename}` });
  },

  /* Merge preferensi perusahaan (mis. toggle notifikasi) ke kolom settings JSON */
  async updateSettings(user: AuthUser, entries: UpdateCompanySettingsInput) {
    const companyId = requireCompanyId(user);
    const company = await companiesRepository.findById(companyId);
    if (!company) throw new NotFoundError("Perusahaan tidak ditemukan");
    const merged = { ...(company.settings as Record<string, unknown>), ...entries };
    return companiesRepository.update(companyId, { settings: merged as Prisma.InputJsonValue });
  },

  /* Snapshot bulan berjalan di-upsert saat dibaca — terakumulasi jadi data tren */
  async monthlyMetrics(user: AuthUser) {
    const companyId = requireCompanyId(user);
    const [avg, activeLearners] = await Promise.all([
      companiesRepository.avgProgress(companyId),
      companiesRepository.countActiveLearners(companyId),
    ]);
    const month = new Date().toISOString().slice(0, 7);
    await companiesRepository.upsertSnapshot(companyId, month, {
      avgProgress: Math.round(avg._avg.progress ?? 0),
      activeLearners,
    });
    const rows = await companiesRepository.listSnapshots(companyId);
    return rows.map((r) => ({
      month: r.month,
      avgProgress: r.avgProgress,
      activeLearners: r.activeLearners,
    }));
  },
};
