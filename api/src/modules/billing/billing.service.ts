import { billingRepository } from "./billing.repository.js";
import { PLAN_CONFIG } from "./billing.plans.js";
import type { ChangePlanInput } from "./billing.schema.js";
import type { AuthUser } from "@/lib/jwt.js";
import { requireCompanyId } from "@/lib/tenant.js";
import { NotFoundError } from "@/lib/errors.js";

export const billingService = {
  async getSubscription(user: AuthUser) {
    const companyId = requireCompanyId(user);
    const company = await billingRepository.getPlan(companyId);
    if (!company) throw new NotFoundError("Perusahaan tidak ditemukan");

    const config = PLAN_CONFIG[company.plan];
    const [users, courses, storage] = await Promise.all([
      billingRepository.countUsers(companyId),
      billingRepository.countCourses(companyId),
      billingRepository.sumStorage(companyId),
    ]);

    return {
      plan: company.plan,
      priceIdr: config.priceIdr,
      usage: {
        users: { used: users, limit: config.maxUsers },
        courses: { used: courses, limit: config.maxCourses },
        storageBytes: { used: Number(storage._sum.sizeBytes ?? 0), limit: config.maxStorageBytes },
      },
    };
  },

  async changePlan(user: AuthUser, input: ChangePlanInput) {
    const companyId = requireCompanyId(user);
    return billingRepository.updatePlan(companyId, input.plan);
  },

  async listInvoices(user: AuthUser) {
    const companyId = requireCompanyId(user);
    const invoices = await billingRepository.listInvoices(companyId);
    // amountIdr BigInt → number agar aman diserialisasi JSON
    return invoices.map((inv) => ({ ...inv, amountIdr: Number(inv.amountIdr) }));
  },
};
