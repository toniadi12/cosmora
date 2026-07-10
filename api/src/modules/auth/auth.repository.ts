import { prisma } from "@/lib/prisma.js";
import type { Plan } from "@prisma/client";

interface CreateTenantInput {
  companyName: string;
  industry?: string;
  website?: string;
  adminName: string;
  adminEmail: string;
  passwordHash: string;
}

export const authRepository = {
  findByEmail(email: string) {
    return prisma.user.findUnique({ where: { email }, include: { company: true } });
  },

  /* Bikin tenant baru + Company Admin pertama dalam satu transaksi */
  createTenantWithAdmin(input: CreateTenantInput) {
    return prisma.company.create({
      data: {
        name: input.companyName,
        industry: input.industry,
        website: input.website,
        plan: "Starter" satisfies Plan,
        users: {
          create: {
            name: input.adminName,
            email: input.adminEmail,
            passwordHash: input.passwordHash,
            role: "company_admin",
          },
        },
      },
      include: { users: true },
    });
  },

  updateLastLogin(userId: string) {
    return prisma.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });
  },
};
