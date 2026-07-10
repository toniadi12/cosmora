import { z } from "zod";

export const updateCompanySchema = z.object({
  name: z.string().min(2).optional(),
  industry: z.string().optional(),
  website: z.string().optional(),
});

export const updateCompanySettingsSchema = z.record(
  z.string(),
  z.union([z.string(), z.boolean()]),
);

export type UpdateCompanyInput = z.infer<typeof updateCompanySchema>;
export type UpdateCompanySettingsInput = z.infer<typeof updateCompanySettingsSchema>;
