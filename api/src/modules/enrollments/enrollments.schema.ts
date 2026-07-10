import { z } from "zod";

export const assignSchema = z.object({
  courseId: z.string().min(1),
  userIds: z.array(z.string().min(1)).min(1),
  dueAt: z.coerce.date().optional(),
});

export const updateProgressSchema = z.object({
  progress: z.number().int().min(0).max(100),
});

export const listEnrollmentsQuery = z.object({
  courseId: z.string().optional(),
  status: z.enum(["not_started", "in_progress", "completed"]).optional(),
});

export type AssignInput = z.infer<typeof assignSchema>;
export type UpdateProgressInput = z.infer<typeof updateProgressSchema>;
export type ListEnrollmentsQuery = z.infer<typeof listEnrollmentsQuery>;
