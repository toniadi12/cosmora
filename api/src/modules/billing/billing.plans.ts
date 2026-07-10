import type { Plan } from "@prisma/client";

const GB = 1024 ** 3;

export interface PlanConfig {
  priceIdr: number;
  maxUsers: number;
  maxCourses: number | null; // null = tak terbatas
  maxStorageBytes: number;
}

/* Batas & harga per paket — sumber kebenaran untuk metrik usage */
export const PLAN_CONFIG: Record<Plan, PlanConfig> = {
  Starter: { priceIdr: 1_200_000, maxUsers: 50, maxCourses: 10, maxStorageBytes: 5 * GB },
  Business: { priceIdr: 8_500_000, maxUsers: 500, maxCourses: 100, maxStorageBytes: 50 * GB },
  Enterprise: { priceIdr: 24_000_000, maxUsers: 1500, maxCourses: null, maxStorageBytes: 500 * GB },
};
