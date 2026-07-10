import { z } from "zod";

const level = z.number().int().min(1).max(5);

export const createCompetencySchema = z.object({
  name: z.string().min(2),
  category: z.string().min(1),
  description: z.string().optional(),
});

export const updateCompetencySchema = createCompetencySchema.partial();

export const requirementSchema = z.object({
  competencyId: z.string().min(1),
  department: z.string().min(1),
  requiredLevel: level,
});

export const assessmentSchema = z.object({
  userId: z.string().min(1),
  competencyId: z.string().min(1),
  actualLevel: level,
});

export const courseCompetenciesSchema = z.object({
  competencyIds: z.array(z.string().min(1)).default([]),
});

export type CreateCompetencyInput = z.infer<typeof createCompetencySchema>;
export type UpdateCompetencyInput = z.infer<typeof updateCompetencySchema>;
export type RequirementInput = z.infer<typeof requirementSchema>;
export type AssessmentInput = z.infer<typeof assessmentSchema>;
export type CourseCompetenciesInput = z.infer<typeof courseCompetenciesSchema>;
