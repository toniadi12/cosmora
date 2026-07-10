import { platformRepository } from "./platform.repository.js";
import { PLAN_CONFIG } from "@/modules/billing/billing.plans.js";
import type { Plan } from "@prisma/client";

const PLANS: Plan[] = ["Starter", "Business", "Enterprise"];

export const platformService = {
  async overview() {
    const [companies, plans, totalUsers, activeUsers] = await Promise.all([
      platformRepository.countCompanies(),
      platformRepository.companyPlans(),
      platformRepository.countUsers(),
      platformRepository.countUsers({ where: { status: "active" } }),
    ]);
    const mrrIdr = plans.reduce((sum, c) => sum + PLAN_CONFIG[c.plan].priceIdr, 0);
    return { companies, learners: totalUsers, activeLearners: activeUsers, mrrIdr };
  },

  async listCompanies() {
    const companies = await platformRepository.companiesWithCounts();
    return companies.map((c) => ({
      id: c.id,
      name: c.name,
      plan: c.plan,
      userCount: c._count.users,
      courseCount: c._count.courses,
      mrrIdr: PLAN_CONFIG[c.plan].priceIdr,
    }));
  },

  async listUsers() {
    const [users, total, active, admins, suspended] = await Promise.all([
      platformRepository.usersWithCompany(),
      platformRepository.countUsers(),
      platformRepository.countUsers({ where: { status: "active" } }),
      platformRepository.countUsers({ where: { role: "company_admin" } }),
      platformRepository.countUsers({ where: { status: "suspended" } }),
    ]);
    return { kpis: { total, active, admins, suspended }, users };
  },

  async billing() {
    const [plans, distribution] = await Promise.all([
      platformRepository.companyPlans(),
      platformRepository.planDistribution(),
    ]);
    const mrrIdr = plans.reduce((sum, c) => sum + PLAN_CONFIG[c.plan].priceIdr, 0);
    return {
      mrrIdr,
      arrIdr: mrrIdr * 12,
      planDistribution: PLANS.map((plan) => ({
        plan,
        companies: distribution.find((d) => d.plan === plan)?._count._all ?? 0,
      })),
    };
  },

  async analytics() {
    const companies = await platformRepository.companyPlans();
    const byTier = await Promise.all(
      PLANS.map(async (plan) => {
        const ids = companies.filter((c) => c.plan === plan).map((c) => c.id);
        if (ids.length === 0) return { plan, avgProgress: 0 };
        const agg = await platformRepository.avgProgressForCompanies(ids);
        return { plan, avgProgress: Math.round(agg._avg.progress ?? 0) };
      }),
    );
    return { completionByTier: byTier };
  },

  // ── Settings platform (key-value, persist) ──
  async getSettings() {
    const rows = await platformRepository.listSettings();
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  },

  async saveSettings(entries: Record<string, string>) {
    await Promise.all(
      Object.entries(entries).map(([key, value]) => platformRepository.upsertSetting(key, value)),
    );
    return this.getSettings();
  },

  /* Snapshot bulan berjalan di-upsert saat dibaca — terakumulasi jadi data tren */
  async monthlyMetrics() {
    const [plans, activeLearners, avg] = await Promise.all([
      platformRepository.companyPlans(),
      platformRepository.countActiveLearnersPlatform(),
      platformRepository.avgProgressPlatform(),
    ]);
    const mrrIdr = plans.reduce((sum, c) => sum + PLAN_CONFIG[c.plan].priceIdr, 0);
    const month = new Date().toISOString().slice(0, 7);
    await platformRepository.upsertSnapshot("platform", month, {
      avgProgress: Math.round(avg._avg.progress ?? 0),
      activeLearners,
      mrrIdr: BigInt(mrrIdr),
    });
    const rows = await platformRepository.listSnapshots("platform");
    return rows.map((r) => ({ ...r, mrrIdr: Number(r.mrrIdr) }));
  },
};
