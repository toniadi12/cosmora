import { prisma } from "@/lib/prisma.js";

export const healthService = {
  async check() {
    let database = "up";
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch {
      database = "down";
    }
    return { status: "ok", database, timestamp: new Date().toISOString() };
  },
};
