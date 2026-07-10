import { prisma } from "@/lib/prisma.js";
import type { Prisma } from "@prisma/client";

export const libraryRepository = {
  findManyByCompany(companyId: string) {
    return prisma.libraryItem.findMany({
      where: { companyId },
      orderBy: { name: "asc" },
    });
  },

  create(data: Prisma.LibraryItemUncheckedCreateInput) {
    return prisma.libraryItem.create({ data });
  },
};
