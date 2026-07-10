import { z } from "zod";

export const changePlanSchema = z.object({
  plan: z.enum(["Starter", "Business", "Enterprise"]),
});

export type ChangePlanInput = z.infer<typeof changePlanSchema>;
